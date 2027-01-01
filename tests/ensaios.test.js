// O passeio continua nas salas. Usamos dois perfis fictícios, sem sessão iniciada.
// O cesto mostra as sugestões na sala ou uma nota. Nunca seguimos ligações da loja.
const { open, state, saved, ok } = require('./lib');
const rooms = { cozinha: 'receitas', casa: 'estante', arvore: 'progresso', horta: 'cenoura', pomar: 'maca', monte: 'pedra', mercado: 'cesto0' };
const screens = [['pt', 390, 844], ['en', 375, 667], ['es', 390, 664], ['fr', 320, 568]];
const pos = p => p.locator('.inside .insideNv').evaluate(n => {
  // A posição no plano da sala, independente do movimento da câmara.
  const transform = new DOMMatrixReadOnly(getComputedStyle(n).transform);
  return n.offsetLeft + transform.m41;
});
const moved = async (p, from, sign) => {
  const end = Date.now() + 1800;
  while (Date.now() < end) {
    if (sign * (await pos(p) - from) > 2) return true;
    await p.waitForTimeout(20);
  }
  return false;
};
const controls = async (p, lang) => {
  const pad = p.locator('.inside .insidePad');
  await pad.focus();
  ok(await p.locator('.insideNv').evaluate(n => {
    const r = n.getBoundingClientRect();
    const hit = (x, y) => document.elementFromPoint(r.left + x * r.width, r.top + y * r.height)?.closest('.insideNv') === n;
    return hit(.5, .5) && !hit(.92, .14) && !hit(.08, .14);
  }), lang + ' · é possível arrastar a Nuvem e tocar nos objetos nas margens transparentes');
  const start = await pos(p);
  await p.keyboard.down('ArrowLeft');
  let left;
  try { left = await moved(p, start, -1); }
  finally { await p.keyboard.up('ArrowLeft'); }
  const end = await pos(p);
  await p.waitForTimeout(100);
  ok(left && Math.abs(await pos(p) - end) < 1, lang + ' · a seta move a Nuvem dentro da sala e largar a tecla fá-la parar');
  const b = await pad.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
  await p.mouse.move(x, y); await p.mouse.down();
  let right;
  try {
    await p.mouse.move(x + b.width * .42, y);
    right = await moved(p, end, 1);
  } finally { await p.mouse.up(); }
  const stop = await pos(p);
  await p.waitForTimeout(100);
  ok(right && Math.abs(await pos(p) - stop) < 1, lang + ' · arrastar o comando inverte o sentido e largar interrompe o movimento');
};
module.exports = async ({ browser, base }) => {
  for (const [lang, width, height] of screens) {
    const st = state({ lang }, 9);
    st.babies[0].ilhaDeco = { map: 2, said: 99, items: [{ id: 'flor', kind: 'flores', x: .23, y: .49 }] };
    st.babies[0].journal = [{ id: 'm1', date: '2026-09-11', text: 'Página de teste' }];
    st.babies.push({ ...state({}, 2).babies[0], id: 'b2', name: 'Outro perfil' });
    const p = await open(browser, base, { st, wait: 220, ctx: { viewport: { width, height }, reducedMotion: 'reduce' },
      init: "localStorage.setItem('pn-frase-dia',new Date().toLocaleDateString('sv-SE'));" });
    try {
      p.setDefaultTimeout(5500);
      const before = await saved(p), map = await p.locator('#isleWorld .wstage').elementHandle();
      const pad = p.locator('.inside .insidePad'), back = p.locator('.zback:visible');
      const action = p.locator('.inside .insideAction'), book = p.locator('.roompages .bookreturn');
      const leave = async label => {
        await back.click();
        await p.locator('body:not(.zoning) #isleWorld').waitFor();
        ok(!await p.locator('.inside').count() && !await back.count() &&
          await map.evaluate(n => n === document.querySelector('#isleWorld .wstage')),
          label + ' · o único botão de voltar retira a sala e recupera o mesmo mapa');
      };
      for (const [room, object] of Object.entries(rooms)) {
        const label = lang + ' · ' + room;
        await p.locator('.walkStart').click();
        const sign = p.locator('#isleWorld button[data-z=' + room + '] .isignb').first();
        if (room === 'pomar') {
          const name = await p.evaluate(k => window.DiaryI18n[k].garden.orchard, lang);
          ok(await sign.isVisible() && (await sign.innerText()).includes(name), label + ' · a placa da ilha dá acesso ao Pomar no idioma do perfil');
        }
        await sign.click();
        await pad.waitFor();
        if (room === 'horta' || room === 'pomar') {
          const place = p.locator('.inside[data-place=' + room + '][data-garden=' + room + ']');
          await place.locator('.insideStart:enabled').waitFor({ state: 'attached' });
          ok(await place.locator('.insideCrop[data-food]').count() === (room === 'horta' ? 28 : 24) &&
            !await place.locator('.insideCrop[data-food=' + (room === 'horta' ? 'apple' : 'carrot') + ']').count(),
            label + ' · cada ilha tem os seus canteiros');
        }
        const target = p.locator('.inside .insideObject[data-object=' + object + ']');
        ok(await target.count() === 1 && await back.count() === 1 && await p.locator('.inside .insideNv').isVisible() &&
          await p.locator('.inside .insideDone').isVisible() && await p.evaluate(() =>
            document.documentElement.scrollWidth <= innerWidth && !document.querySelector('.inside').innerText.includes('undefined')),
          label + ' · a entrada abre o passeio interior com personagem, objeto, comando e saída sem corte lateral');
        if (room === 'cozinha') await controls(p, lang);
        // O foco de teclado enquadra também os objetos que começam fora da câmara.
        await pad.focus(); await p.keyboard.press('Tab');
        await target.focus(); await target.click();
        if (['cozinha', 'casa', 'arvore'].includes(room)) {
          await book.waitFor();
          const selector = { cozinha: '.recipe', casa: '.jwriter', arvore: '.scard' }[room];
          ok(await p.locator('.roombody ' + selector).first().isVisible(), label + ' · o objeto abre a página correspondente dentro da sala');
          await book.click(); await pad.waitFor();
          if (room === 'cozinha') {
            await pad.focus(); await p.keyboard.press('Enter'); await book.waitFor();
            ok(await p.locator('.roombody .recipe').first().isVisible(), label + ' · Enter junto ao livro volta a abrir as receitas');
            await book.click(); await action.click(); await book.waitFor();
            ok(await p.locator('.roombody .recipe').first().isVisible(), label + ' · o botão de interação faz a mesma ação');
            await book.click();
          }
        } else if (room === 'horta' || room === 'pomar') {
          const sheet = p.locator('#sheet[open]');
          await sheet.locator('.pickrow').first().waitFor();
          ok(await sheet.evaluate((s, key) => s.innerText.includes(window.DiaryI18n[document.documentElement.lang].isleGroups[key]), object),
            label + ' · tocar no objeto abre o grupo certo sem registar alimentos');
          await sheet.locator('.sheethead button').first().click();
          await sheet.waitFor({ state: 'detached' });
          if (room === 'pomar') {
            await p.locator('.inside .insideDone').click();
            await p.locator('.insideStart:visible').waitFor();
            const more = await p.evaluate(k => window.DiaryI18n[k].hortaFarm, lang);
            ok(!await pad.isVisible() && await p.locator('.hortascroll').isVisible() &&
              (await p.locator('.hortafarm .eyebrow').innerText()).toLocaleLowerCase() === more.toLocaleLowerCase(),
              label + ' · os atalhos conservam a lista de alimentos na mesma sala');
          }
        } else if (room === 'monte') {
          if (await p.locator('.stoneopen').isVisible()) await p.locator('.stoneopen').click();
          await p.locator('.stonearea').waitFor();
          ok(await p.locator('.stonearea').isEditable(), label + ' · a pedra abre a área de escrita');
        } else if (lang === 'pt') {
          await p.locator('.room[data-room=mercado] .mrow').first().waitFor();
          ok(!await pad.isVisible() && p.url() === base && p.context().pages().length === 1,
            label + ' · o cesto com artigos dá acesso à lista sem abrir a loja');
        } else {
          const note = p.locator('.inside .insideNote');
          await note.waitFor();
          ok(!!(await note.innerText()).trim() && p.context().pages().length === 1,
            label + ' · o cesto vazio mostra uma resposta no próprio mercado');
        }
        await leave(label);
        await p.locator('.walkExit').click();
      }
      await p.locator('.wdock .wadd').click();
      const start = p.locator('.insideStart:visible');
      await start.waitFor();
      ok(await p.locator('.hortascroll').isVisible() && !await pad.isVisible(), lang + ' · o atalho + continua a abrir diretamente a tarefa da Horta');
      await start.click(); await pad.waitFor();
      ok(await back.count() === 1 && await p.locator('.inside .insideNv').isVisible(), lang + ' · também é possível começar a andar a partir do atalho');
      await p.locator('.inside .insideDone').click(); await start.waitFor();
      ok(!await pad.isVisible() && await p.locator('.hortascroll').isVisible(), lang + ' · terminar o passeio volta à tarefa na mesma sala');
      await leave(lang + ' · atalho');
      const after = await saved(p);
      ok(after.current === before.current && after.babies.length === 2 && JSON.stringify(after.babies) === JSON.stringify(before.babies),
        lang + ' · os percursos conservam o perfil atual, os dois diários, a decoração e o progresso');
      ok(!p.errs.length, lang + ' · passeio nas salas sem erros de página ou ficheiros em falta ' + p.errs.join(' '));
    } finally { await p.context().close(); }
  }
};
