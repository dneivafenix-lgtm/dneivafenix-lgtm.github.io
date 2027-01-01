// Pesquisa local nas quatro traduções. Os favoritos e a idade são fictícios.
const { open, state, saved, ok } = require('./lib');
const { isDeepStrictEqual: same } = require('node:util');

module.exports = async ({ browser, base }) => {
  // A segunda palavra só aparece nos ingredientes da receita 0. Tirar a
  // primeira letra da primeira palavra não pode encontrar o meio da palavra.
  const cases = { pt: ['MACA', 'floc'], es: ['MANZA', 'copo'], en: ['APP', 'oats'], fr: ['POMM', 'floc'] };
  for (const [lang, [fruit, ingredient]] of Object.entries(cases)) {
    const st = state({ lang, favRecipes: [0, 2], nuvemVoice: false }, 0);
    st.babies[0].birth = '2026-06-05';
    const p = await open(browser, base, {
      st, time: new Date('2026-12-18T12:15:00Z'), wait: 180,
      ctx: { locale: lang, viewport: { width: 360, height: 740 }, reducedMotion: 'reduce' }
    });
    try {
      p.setDefaultTimeout(9000);
      await p.locator('#tabs button').nth(2).click();
      const view = p.locator('#view'), field = view.locator('input.search');
      const status = view.locator('.recipeResults'), rows = view.locator('.rlist .recipe');
      const time = n => view.locator('.recipeTimes button[data-minutes="' + n + '"]');
      const pressed = async button => await button.getAttribute('aria-pressed') === 'true';
      const count = async n => await rows.count() === n && (await status.innerText()).match(/\d+/g)?.includes(String(n));
      const names = () => rows.locator('.rname').allTextContents();
      const data = await p.evaluate(l => {
        const t = DiaryI18n[l], list = DiaryRecipes.list;
        const title = i => (l === 'pt' ? list : DiaryRecipesI18n[l])[i].t;
        return { stage: t.stage(6), fav: t.favs, first: title(0), second: title(2),
          six: list.filter(r => r.min === 6).map(r => title(r.id)),
          quick: list.filter(r => r.min === 6 && parseInt(r.tempo, 10) <= 15).map(r => title(r.id)) };
      }, lang);
      const chip = name => view.getByRole('button', { name, exact: true });
      const before = await saved(p);
      await p.context().setOffline(true);
      ok(await status.getAttribute('role') === 'status' && await pressed(chip(data.stage)) &&
        await pressed(time(0)) && same(await names(), data.six), lang + ' · fase inicial dos 6 meses');
      await time(15).click();
      ok(await pressed(time(15)) && !await pressed(time(0)) && await count(data.quick.length) &&
        same(await names(), data.quick), lang + ' · limite de 15 minutos inclusive');
      await field.fill('  ' + fruit + ',   ' + ingredient + '  ');
      ok(await count(1) && same(await names(), [data.first]), lang + ' · palavras e ingrediente localizados, sem acentos');
      await rows.first().click();
      const sheet = p.locator('#sheet[open]');
      await sheet.waitFor();
      ok((await sheet.innerText()).includes(data.first), lang + ' · abrir a receita encontrada sem rede');
      await p.keyboard.press('Escape');
      await sheet.waitFor({ state: 'hidden' });
      await field.fill(ingredient + ' ' + fruit);
      ok(await count(1) && await pressed(time(15)), lang + ' · regresso à lista e ordem inversa');
      await field.fill(fruit.slice(1) + ' ' + ingredient);
      ok(await count(0), lang + ' · rejeita uma correspondência no meio da palavra');
      await view.locator('.recipeClear').click();
      ok(await field.inputValue() === '' && await pressed(time(0)) && await pressed(chip(data.stage)) &&
        same(await names(), data.six), lang + ' · limpar mantém a fase');
      await chip(data.fav).click();
      await time(15).click();
      ok(await count(1) && same(await names(), [data.first]), lang + ' · favoritos até 15 minutos');
      await time(30).click();
      ok(await pressed(time(30)) && !await pressed(time(15)) && await count(2) &&
        same(await names(), [data.first, data.second]), lang + ' · favoritos até 30 minutos');
      await time(0).click();
      await rows.last().click();
      await sheet.waitFor();
      ok((await sheet.innerText()).includes(data.second), lang + ' · reabrir com outra receita');
      await p.keyboard.press('Escape');
      await sheet.waitFor({ state: 'hidden' });
      await chip(await p.evaluate(l => DiaryI18n[l].stage(12), lang)).click();
      await field.fill(ingredient + ' ' + fruit);
      await time(15).click();
      ok(await count(0) && await view.locator('.recipeAllStages').isVisible(), lang + ' · procura sem mudar de fase');
      await view.locator('.recipeAllStages').click();
      ok((await names()).includes(data.first) && await pressed(time(15)) &&
        await field.inputValue() === ingredient + ' ' + fruit, lang + ' · alargar só a pedido mantém pesquisa e tempo');
      const after = await saved(p);
      ok(same(after.babies, before.babies) && same(after.favRecipes, before.favRecipes) &&
        after.current === before.current && !p.errs.length, lang + ' · diário, perfil e favoritos intactos, sem erros');
    } finally { await p.context().close(); }
  }
};
