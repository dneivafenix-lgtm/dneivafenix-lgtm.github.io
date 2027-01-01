// Um alimento, quatro espaços, a mesma fonte de dados. Só perfis e notas de ensaio.
const { open, state, saved, ok } = require('./lib');
const rooms = ['horta', 'cozinha', 'casa', 'arvore'];
const screens = [['pt', 390, 844, 'Cenoura'], ['en', 375, 667, 'Carrot'], ['es', 390, 664, 'Zanahoria'], ['fr', 320, 568, 'Carotte']];
const today = '2026-12-14', note = 'Uma cenoura no prato';
const stFor = lang => {
  const st = state({ lang }, 0), b = state({}, 1).babies[0], e = b.log[0];
  // Duas descobertas do mesmo canteiro, por ordem de escrita diferente da ordem das provas.
  b.log = [
    { ...e, id: 'a', food: 'broccoli', date: '2026-12-09' },
    { ...e, id: 'b', food: 'cauliflower', date: '2026-12-06' },
    { ...e, id: 'c', food: 'broccoli', date: '2026-12-05', note: 'Outro perfil' }
  ];
  st.babies.push({ ...b, id: 'b2', name: 'Luz' });
  st.babies.forEach(x => { x.ilhaDeco = { map: 2, said: 99, items: [] }; });
  return st;
};
const sheet = p => p.locator('#sheet[open]');
const close = async p => {
  await sheet(p).locator('.sheethead .x').click();
  await sheet(p).waitFor({ state: 'detached' });
};
const enter = async (p, room) => {
  await p.locator('.walkStart').click();
  await p.locator('#isleWorld button[data-z=' + room + '] .isignb').first().click();
  await p.locator('.insidePad').waitFor();
};
const leave = async p => {
  await p.locator('.zback:visible').click();
  await p.locator('body:not(.zoning) .walkExit').click();
};
// O foco de teclado enquadra também os objetos que começam fora da câmara.
const touch = async (p, selector) => {
  await p.locator('.insidePad').focus();
  await p.keyboard.press('Tab');
  const obj = p.locator('.inside ' + selector);
  await obj.focus();
  await obj.click();
};
const record = async (p, meal) => {
  await sheet(p).locator('.pickrow').first().click();
  await sheet(p).locator('.zmeals .chip[data-m=' + meal + ']').click();
  await sheet(p).locator('.zsave').click();
};
const edit = async (p, remove = false) => {
  await p.locator('.whandle').press('ArrowUp');
  await p.locator('.mealtile.has').first().click();
  await sheet(p).locator('.dayfull .entry').first().locator('.del').nth(remove ? 1 : 0).click();
  if (remove) await close(p);
  else {
    await sheet(p).locator('textarea').fill(note);
    await sheet(p).locator('input[type=checkbox]').check();
    await sheet(p).locator('.btnrow .primary').click();
    await sheet(p).waitFor({ state: 'detached' });
  }
  await p.locator('.whandle').press('ArrowDown');
};
const profile = async (p, i) => {
  await p.locator('.wpill .babypick').click();
  await sheet(p).locator('.chips .chip').nth(i).click();
  await sheet(p).waitFor({ state: 'detached' });
};
const carrot = (p, n) => sheet(p).locator('.tasteDetail[data-food=carrot][data-date="' + today + '"][data-count="' + n + '"]').isVisible();
const travel = async (p, room, id) => {
  await sheet(p).locator('.tasteGo').click();
  await p.locator('.inside[data-place=' + room + '] .tasteSpot.near[data-food=' + id + ']').waitFor();
  await p.locator('.insideAction').click();
  const book = sheet(p).locator('.tasteBook[data-place=' + room + ']');
  await book.locator('.tasteDetail[data-food=' + id + ']').waitFor();
  return book;
};
const inspect = async (p, room) => {
  await enter(p, room);
  await touch(p, '.tasteSpot');
  return sheet(p).locator('.tasteBook[data-place=' + room + ']');
};
module.exports = async ({ browser, base }) => {
  for (const [lang, width, height, food] of screens) {
    const p = await open(browser, base, {
      st: stFor(lang), wait: 220, time: new Date(today + 'T14:10:00Z'), ctx: { viewport: { width, height }, reducedMotion: 'reduce' },
      init: "localStorage.setItem('pn-frase-dia','2026-12-14');"
    });
    try {
      p.setDefaultTimeout(5800);
      const before = await saved(p);
      await enter(p, 'horta');
      ok(!await p.locator('.inside .tasteSpot').count(), lang + ' · a Horta vazia não herda descobertas do outro perfil');
      await touch(p, '[data-object=cenoura]');
      await record(p, 'lunch');
      await p.locator('.inside .tasteSpot').waitFor();
      ok(await p.locator('.inside[data-place=horta] .insidePad').isVisible(), lang + ' · guardar mantém o passeio na Horta');
      const one = await saved(p);
      ok(one.babies[0].log.length === 1 && one.babies[0].log[0].food === 'carrot' && !one.babies[0].journal.length,
        lang + ' · uma prova real cria só a refeição, sem página artificial no diário');
      await touch(p, '.tasteSpot');
      for (const room of rooms) {
        const label = lang + ' · ' + room;
        const book = room === 'horta' ? sheet(p).locator('.tasteBook[data-place=horta]') : await travel(p, room, 'carrot');
        ok(await p.locator('.inside .tasteSpot[data-food=carrot][data-count="1"]').count() === 1 &&
          await carrot(p, 1) && (await book.innerText()).includes(food) && await sheet(p).evaluate(n => n.scrollWidth <= n.clientWidth + 1 &&
            !n.innerText.includes('undefined') && !n.innerText.includes('Outro perfil')), label + ' · identidade, idioma, primeira prova e folha sem excesso lateral');
        if (room === 'cozinha') {
          await book.locator('.tasteRecipe').click();
          ok(await sheet(p).locator('.ing').isVisible() && await sheet(p).locator('.pills .food', { hasText: food }).count() === 1,
            label + ' · a receita local inclui o ingrediente escolhido');
          await close(p);
          await touch(p, '.tasteSpot');
        }
        if (room === 'arvore') ok(await book.locator('.tasteRank[data-number="1"]').isVisible() &&
          await p.locator('.inside .tasteFlowers [data-food=carrot]').count() === 1, label + ' · uma flor pela primeira descoberta');
      }
      await close(p);
      await leave(p);
      // A saída da Horta grava no mapa a conquista vista. Não deve haver outra escrita nos perfis.
      const expected = { ...one.babies[0], sky: 1, ilha: ['cenoura'], ilhaVista: { g: 1, n: 1 } };
      ok(JSON.stringify((await saved(p)).babies) === JSON.stringify([expected, one.babies[1]]),
        lang + ' · a viagem conserva os diários e o outro perfil, com um canteiro e uma estrela na ilha');
      if (lang === 'pt') {
        await p.locator('.wdock .wadd').click();
        await p.locator('.tasteShortcut:visible').click();
        ok(await carrot(p, 1), 'a Horta também dá acesso à descoberta pelos atalhos');
        await close(p);
        await p.locator('.zplant[data-g=cenoura]').click();
        await record(p, 'dinner');
        await p.locator('body:not(.zoning) .walkStart').waitFor();
        ok((await saved(p)).babies[0].log.length === 2 && await p.locator('.whead .new').evaluate(n =>
          n.textContent === window.DiaryI18n.pt.sumNew(1)), 'dois registos no mesmo dia contam como um único alimento novo em Hoje');
        await edit(p);
        const home = await inspect(p, 'casa');
        ok(await carrot(p, 2) && await home.locator('.tastePick[data-food=carrot]').count() === 1 &&
          (await home.locator('.tasteMemory').innerText()).includes(note), 'a nota editada chega à memória da primeira prova sem duplicá-la');
        await home.locator('.tasteMemory button').click();
        const draft = p.locator('#sheet .tasteEdit');
        await draft.fill('Rascunho para cancelar');
        await close(p);
        await draft.waitFor({ state: 'detached' });
        ok(!await p.locator('#sheet .tasteBook,#sheet .tasteEdit').count() && (await saved(p)).babies[0].log[0].note === note,
          'cancelar a edição na Casinha descarta o formulário e conserva a nota da primeira prova');
        await leave(p);
        const kitchen = await inspect(p, 'cozinha');
        ok(await carrot(p, 2) && !await kitchen.locator('.tasteRecipe').count(), 'uma reação no histórico retira a sugestão de receita');
        await close(p); await leave(p);
        await profile(p, 1);
        const tree = await inspect(p, 'arvore');
        ok(await tree.locator('.tastePick').count() === 2 && !await tree.locator('[data-food=carrot]').count() &&
          await tree.locator('.tasteDetail[data-food=cauliflower][data-date="2026-12-06"]').isVisible(),
          'outro perfil · duas descobertas do mesmo grupo, a mais recente primeiro, sem cenoura');
        await tree.locator('.tastePick[data-food=broccoli]').click();
        ok(await tree.locator('.tasteDetail[data-food=broccoli][data-date="2026-12-05"][data-count="2"]').isVisible() &&
          await tree.locator('.tasteRank[data-number="1"]').isVisible(), 'a primeira prova segue a data, mesmo registada mais tarde');
        const garden = await travel(p, 'horta', 'broccoli');
        ok(await garden.locator('.tasteDetail[data-food=broccoli][data-count="2"]').isVisible(),
          'a viagem de regresso à Horta leva o alimento escolhido, mesmo sem ser o último');
        await close(p); await leave(p);
        await profile(p, 0);
        await edit(p, true);
        const book = await inspect(p, 'casa');
        ok(await carrot(p, 1) && !(await book.innerText()).includes(note), 'apagar a primeira prova deixa apenas a segunda, sem a nota apagada');
        await close(p); await leave(p);
        await edit(p, true);
        await p.reload();
        await enter(p, 'arvore');
        const end = await saved(p), b = end.babies[0];
        ok(end.current === 'b1' && !b.log.length && !b.journal.length && !await p.locator('.tasteSpot,.tasteShortcut').count() &&
          b.sky === 1 && b.ilha.includes('cenoura'), 'apagar a última prova retira a memória e conserva a conquista histórica da ilha');
        ok(!JSON.stringify(end).includes(note) && await p.evaluate(s => ![localStorage, sessionStorage].some(db =>
          Object.keys(db).some(k => db.getItem(k)?.includes(s))), note) && Object.keys(before.babies[0]).sort().join() === Object.keys(b).sort().join(),
          'sem segunda cópia da nota nem campos persistentes adicionais no perfil');
      }
      ok(!p.errs.length, lang + ' · sem erros de página ou ficheiros em falta nas descobertas');
    } finally { await p.context().close(); }
  }
};
