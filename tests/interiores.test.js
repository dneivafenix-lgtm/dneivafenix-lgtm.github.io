// As mesmas vistas e operações do diário, com o mapa e a sala sempre presentes.
// O direito Premium do perfil fictício serve apenas para testar planos e compras, sem sessão ou pedidos de conta.
const { open, state, saved, ok, tapMap } = require('./lib');
module.exports = async ({ browser, base }) => {
  for (const [lang, width, height] of [['pt', 390, 844], ['en', 375, 667], ['es', 390, 664], ['fr', 320, 568]]) {
    const st = state({ lang }, 1);
    Object.assign(st.babies[0], { birth: '2025-01-01', marcos: [], ilhaDeco: { map: 2, said: 99, items: [] } });
    const page = await open(browser, base, { st, wait: 220, ctx: { viewport: { width, height }, reducedMotion: 'reduce' },
      init: "localStorage.setItem('pn-account', JSON.stringify({paymentVerified: true, until:Date.now()+864e5}));localStorage.setItem('pn-frase-dia',new Date().toLocaleDateString('sv-SE'));" });
    try {
      page.setDefaultTimeout(5000);
      const body = page.locator('main .roombody'), main = page.locator('main .roompages');
      const inRoom = async kind => page.evaluate(k => document.body.dataset.zone === k && !!document.querySelector('#isleWorld') &&
        document.querySelectorAll('.roompages').length === 1 && document.getElementById('tabs').inert &&
        document.getElementById('isleWorld').inert && [...document.querySelectorAll('.zui')].every(e => e.inert) &&
        document.documentElement.scrollWidth <= innerWidth && document.querySelector('.roombody').scrollWidth <= document.querySelector('.roombody').clientWidth &&
        !document.querySelector('.roompages').innerText.includes('undefined'), kind);
      const back = async () => { await main.locator('.bookreturn').click(); };
      const leave = async () => { await page.locator('.zback').click(); await page.locator('.zui').first().waitFor({ state: 'detached' }); };
      const tap = k => tapMap(page, k);
      const names = await page.evaluate(() => {
        const lang = document.documentElement.lang, t = window.DiaryI18n[lang];
        return { recipes: t.tabRecipes, room: t.cozinhaTitle, path: t.pathTitle, allergens: t.algOpen, exportBook: t.jExportOpen, report: t.reportOpen };
      });

      await tap('cozinha');
      const all = page.locator('.roomall');
      await all.scrollIntoViewIfNeeded();
      const original = await page.evaluateHandle(() => {
        const r = document.querySelector('.room');
        return { map: document.getElementById('isleWorld'), room: r, pan: r.querySelector('.casapan').style.transform, y: r.scrollTop };
      });
      await all.click();
      ok(await inRoom('cozinha') && await main.getByRole('button', { name: '‹ ' + names.room }).count() === 1 &&
        await page.evaluate(() => document.activeElement.matches('.bookreturn')), lang + ' · receitas abertas dentro da cozinha, foco no regresso e sem corte lateral');
      const rows = body.locator('.recipe');
      const first = await rows.first().locator('.rname').innerText();
      await body.locator('input.search').fill(first);
      await rows.first().click();
      await page.locator('#sheet[open] .primary').first().click();
      await page.locator('#sheet[open] .addopt').nth(1).click();
      const b = (await saved(page)).babies[0];
      ok(b.log.length > 1 && b.log.slice(1).every(row => row.meal === 'lunch' && Number.isInteger(row.recipe)) &&
        await inRoom('cozinha') && (await body.locator('input.search').inputValue()) === first,
        lang + ' · registar a receita conserva a pesquisa, a refeição e o enquadramento');
      await rows.first().click();
      await page.locator('#sheet[open] .btnrow').first().locator('.ghost').click();
      await page.locator('#sheet[open] .daylist button').first().click();
      await body.locator('.seg .chip').nth(1).click();
      const planned = await body.locator('.pday .recipe').count();
      await body.locator('.seg .chip').nth(2).click();
      await body.locator('.shopline input').first().check();
      const baby = (await saved(page)).babies[0];
      ok(planned === 1 && Object.keys(baby.plan).length === 1 && baby.bought.lines.length === 1 && await inRoom('cozinha'),
        lang + ' · plano semanal e lista de compras continuam ligados ao perfil na cozinha');
      await back();
      ok(await page.evaluate(p => p.map === document.getElementById('isleWorld') && p.room === document.querySelector('.room') &&
        p.pan === p.room.querySelector('.casapan').style.transform && Math.abs(p.room.scrollTop - p.y) < 2 &&
        !p.room.inert && document.activeElement.matches('.roomall'), original), lang + ' · voltar à mesma cozinha, posição e botão');
      await original.dispose();
      await leave();
      await tap('casa');
      await page.locator('.casaarea').fill('Rascunho local');
      await page.locator('.casashelf').focus();
      await page.keyboard.press('Enter');
      await body.locator('.jwriter textarea').fill('Uma página fictícia');
      await body.locator('.jmoodrow .sticker').first().click();
      ok(await inRoom('casa') && await body.locator('.jwriter textarea').inputValue() === 'Uma página fictícia',
        lang + ' · a mudança de humor conserva o texto em edição na página');
      await body.locator('.jwriter .primary').click();
      await body.getByRole('button', { name: names.exportBook }).first().click();
      ok(await inRoom('casa') && (await body.locator('.bookday').innerText()).includes('Uma página fictícia'),
        lang + ' · o livro fica na casinha e inclui a nova página');
      await back();
      await back();
      ok((await saved(page)).babies[0].journal.length === 1 && (await page.locator('.casamoments').innerText()).includes('Uma página fictícia') &&
        await page.locator('.casaarea').inputValue() === 'Rascunho local', lang + ' · as páginas atualizam o quarto sem perder o rascunho da mesa');
      await leave();
      await tap('arvore');
      await page.locator('.arvtray .zall').click();
      const tree = await inRoom('arvore');
      await body.getByRole('button', { name: names.report }).first().click();
      ok(await inRoom('arvore') && await body.locator('.report').count() === 1,
        lang + ' · o relatório mantém o mesmo interior da árvore');
      await back();
      await body.getByRole('button', { name: names.path, exact: true }).click();
      await body.locator('.cats').waitFor();
      await page.keyboard.press('Escape');
      await body.getByRole('button', { name: names.allergens, exact: true }).click();
      await body.locator('.watch').waitFor();
      await back();
      ok(tree && await inRoom('arvore') && await body.locator('.scard').count() === 1,
        lang + ' · plano guiado e alergénios voltam ao progresso dentro da árvore');
      await page.keyboard.press('Escape');
      await leave();
      await page.locator('#tabs button').nth(2).click();
      ok(!await main.count() && !await page.locator('#isleWorld').count() && (await page.locator('main h1').innerText()) === names.recipes &&
        !page.errs.length, lang + ' · a navegação clássica continua acessível e sem erros ' + page.errs.join(' '));
    } finally { await page.context().close(); }
  }
  // Uma receita gratuita também se regista diretamente na sala, sem abrir a lista completa ou iniciar sessão.
  const st = state({}, 1);
  st.babies[0].birth = '';
  const p = await open(browser, base, { st, wait: 220, ctx: { reducedMotion: 'reduce' } });
  try {
    p.setDefaultTimeout(5000);
    await tapMap(p, 'cozinha');
    await p.locator('.roomcard .recipe').first().click();
    await p.locator('#sheet[open] .primary').first().click();
    await p.locator('#sheet[open] .addopt').nth(1).click();
    ok((await saved(p)).babies[0].log.length > 1 && await p.locator('.room[data-room=cozinha]').count() === 1 &&
      !await p.locator('.roompages').count() && !p.errs.length, 'a receita gratuita regista diretamente na cozinha e não expulsa a família da sala');
  } finally { await p.context().close(); }
};
