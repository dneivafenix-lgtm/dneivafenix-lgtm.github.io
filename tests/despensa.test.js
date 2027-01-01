// Escolhas temporárias em Receitas. Perfis e acesso simulados, sem compras.
const { open, state, saved, ok } = require('./lib');
const { isDeepStrictEqual: same } = require('node:util');

module.exports = async ({ browser, base }) => {
  const cases = [
    { lang: 'pt' }, { lang: 'es' }, { lang: 'en' }, { lang: 'fr' },
    { name: 'acesso gratuito', free: true },
    { name: 'alimentação vegetal', baby: { diet: 'vegan' } },
    { name: 'ovo excluído e reação à pera', baby: { avoid: ['egg'], log: [
      { id: 'm1', date: '2026-12-11', meal: 'lunch', food: 'pear', checked: true,
        reaction: true, note: 'Teste local', like: -1, recipe: null }
    ] } },
    { name: 'sem idade', baby: { birth: '' }, unavailable: true },
    { name: 'prematuridade', baby: { premature: true }, unavailable: true }
  ];
  for (const { lang = 'pt', name = lang, baby = {}, free, unavailable } of cases) {
    const st = state({ lang, favRecipes: [3], nuvemVoice: false }, 0);
    Object.assign(st.babies[0], { birth: '2025-11-05', plan: { '2026-12-14': [3] },
      bought: { week: '2026-12-14', lines: ['1/2 banana madura'] } }, baby);
    const p = await open(browser, base, {
      st, time: new Date('2026-12-14T12:15:00Z'), wait: 220,
      init: "localStorage.setItem('pn-descanso', '1');" + (free ? '' :
        "localStorage.setItem('pn-account', JSON.stringify({paymentVerified:true, until:Date.now()+864e5*400}));"),
      ctx: { locale: lang, viewport: { width: lang === 'fr' ? 320 : 375, height: 720 }, reducedMotion: 'reduce' }
    });
    try {
      p.setDefaultTimeout(9000);
      await p.locator('#tabs button').nth(2).click();
      const before = await saved(p);
      const view = p.locator('#view'), toggle = view.locator('.stockOpen'), panel = view.locator('.stockPanel');
      const field = panel.locator('input.stockSearch'), all = panel.locator('.stockAll');
      const results = panel.locator('.stockResult');
      const ids = () => results.evaluateAll(rows => rows.map(r => Number(r.dataset.recipe)));
      const pressed = async b => await b.getAttribute('aria-pressed') === 'true';
      const time = n => panel.locator('.recipeTimes button[data-minutes="' + n + '"]');
      const choose = async id => {
        const word = await p.evaluate(([k, l]) => DiaryFoods.name(DiaryFoods.byId.get(k), l)
          .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(), [id, lang]);
        await field.fill(word);
        await panel.locator('.stockPick[data-food="' + id + '"]').press('Enter');
      };
      const reset = () => panel.locator('.stockReset').click();
      const check = (cond, msg) => ok(cond, name + ' · ' + msg);
      await p.context().setOffline(true);
      await toggle.press('Enter');
      await panel.waitFor();
      check(await toggle.getAttribute('aria-expanded') === 'true', 'abrir a despensa pelo teclado');
      if (unavailable) {
        check(await panel.locator('.stockUnavailable').isVisible() && !await results.count(),
          'a despensa não recomenda receitas');
      } else {
        await choose('banana');
        const banana = await ids();
        check(await field.inputValue() === '' && banana.includes(3), 'pesquisa local e escolha sem acentos');
        await choose('oats');
        const found = await ids();
        if (free) {
          check(found.includes(14) && found.includes(3) && found.includes(0) &&
            await p.evaluate(rows => rows.every(i => DiaryRecipes.list[i].min <= 6), found),
          'só aparecem receitas da fase gratuita da web');
        } else if (baby.diet) {
          check(found.includes(6) && found.includes(0) && ![14, 30, 38, 41, 53].some(i => found.includes(i)),
            'respeita o regime vegetal e o critério das papas com opção de leite');
        } else if (baby.avoid) {
          check(found.includes(6) && found.includes(14) && ![21, 30, 38, 53].some(i => found.includes(i)),
            'exclui as receitas com ovo ou com a fruta assinalada');
        } else {
          check(same(found.slice(0, 4), [14, 30, 6, 53]) && found.indexOf(3) >= 4 && found.indexOf(0) >= 4,
            'primeiro os pratos que usam mais escolhas, depois os mais rápidos');
          await all.click();
          check(await pressed(all) && same(await ids(), [14, 30, 6, 53]), 'exigir todas as escolhas');
          await time(15).click();
          check(await pressed(time(15)) && same(await ids(), [14, 30]), 'limite de 15 minutos inclusive');
          const card = panel.locator('.stockResult[data-recipe="14"]'), detail = card.locator('details.stockDetails');
          await detail.locator('summary').click();
          const marked = await detail.locator('li[data-used="true"]').allTextContents();
          const recipe = await p.evaluate(l => (l === 'pt' ? DiaryRecipes.list : DiaryRecipesI18n[l])[14], lang);
          check(marked.length === 2 && [0, 2].every(i => marked.some(s => s.includes(recipe.ing[i]))),
            'marca a aveia e a banana, sem dar o líquido por confirmado');
          await card.locator('.recipe').click();
          const sheet = p.locator('#sheet[open]');
          await sheet.waitFor();
          check((await sheet.innerText()).includes(recipe.t) &&
            same(await sheet.locator('.ing li').allTextContents(), recipe.ing), 'abre a ficha completa no idioma ativo');
          await p.keyboard.press('Escape');
          await sheet.waitFor({ state: 'hidden' });
          check(await panel.isVisible() && await pressed(all) && await pressed(time(15)) && same(await ids(), [14, 30]),
            'fechar a ficha mantém escolhas e filtros');
          await panel.locator('.stockRemove[data-food="banana"]').click();
          check((await ids()).includes(0) && await panel.locator('.stockRemove').count() === 1,
            'retirar apenas a banana volta a mostrar a papa de maçã');
          await reset();
          check(!await panel.locator('.stockRemove').count() && !await results.count(), 'limpar as escolhas');
          if (lang === 'pt') {
            await choose('apple');
            check((await ids()).includes(0), 'maçã sem cedilha nem til');
            await reset();
            await choose('rice');
            const rice = await ids();
            check(rice.includes(5) && !rice.includes(10), 'arroz não equivale a farinha de arroz');
            await reset();
            await choose('cinnamon');
            const cinnamon = await ids();
            check(cinnamon.includes(21) && !cinnamon.includes(0) && !cinnamon.includes(11),
              'um ingrediente opcional não basta para sugerir o prato');
          }
        }
      }
      await toggle.click();
      check(await toggle.getAttribute('aria-expanded') === 'false' && !await panel.isVisible() &&
        await view.locator('input.search:visible').first().isVisible(), 'regresso ao catálogo');
      const after = await saved(p);
      check(same(before.babies, after.babies) && same(before.favRecipes, after.favRecipes) &&
        before.current === after.current && !p.errs.length, 'perfil, refeições, compras e favoritos intactos, sem erros');
    } finally { await p.context().close(); }
  }
};
