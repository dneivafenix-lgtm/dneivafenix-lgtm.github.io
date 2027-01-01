// As alternativas do livro não criam provas automáticas nem fichas inventadas.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok } = require('./lib');

const ids = items => items.evaluateAll(nodes => nodes.map(n => n.dataset.food).sort());
const profile = async (browser, base, lang, recipe, avoid = [], reaction) => {
  const st = state({ lang }, 0), baby = st.babies[0];
  Object.assign(baby, { birth: recipe === 35 ? '2026-02-20' : '2025-11-20',
    ilhaDeco: { map: 2, said: 99, items: [] }, avoid });
  if (reaction) baby.log.push({ id: 'a', food: reaction, date: '2026-12-10', like: null, reaction: true,
    checked: true, note: '', meal: 'lunch', recipe: null });
  const p = await open(browser, base, {
    st, time: new Date('2026-12-14T14:10:00Z'), wait: 220,
    ctx: { viewport: lang === 'fr' ? { width: 320, height: 568 } : { width: 390, height: 844 }, reducedMotion: 'reduce' },
    init: "localStorage.setItem('pn-account',JSON.stringify({paymentVerified: true, until: Date.now()+864e5*400}));localStorage.setItem('pn-frase-dia','2026-12-14');"
  });
  try {
    p.setDefaultTimeout(7500);
    await p.locator('.walkStart').tap();
    await p.locator('#isleWorld button[data-z=cozinha] .isignb').first().tap();
    await p.locator('.insideStart:enabled').waitFor({ state: 'attached' });
    await p.locator('.insidePad').focus();
    await p.keyboard.press('Tab');
    const book = p.locator('.insideObject[data-object=receitas]');
    await book.focus(); await book.tap();
    const name = await p.evaluate(([l, id]) =>
      (l === 'pt' ? window.DiaryRecipes.list : window.DiaryRecipesI18n[l])[id].t, [lang, recipe]);
    await p.locator('.roombody .recipe').filter({ hasText: name }).first().tap();
    await p.locator('#sheet[open] .ing, #sheet[open] .recipeHold').first().waitFor();
    return p;
  } catch (e) { await p.context().close(); throw e; }
};

module.exports = async ({ browser, base }) => {
  for (const [lang, avoid, chosen, withText, withoutText] of [
    ['pt', [], 'soycream', 'natas de soja', 'queijo fresco'],
    ['es', ['soy'], 'freshcheese', 'queso fresco', 'nata de soja'],
    ['en', ['milk'], 'soycream', 'soya cream', 'fresh cheese'],
    ['fr', [], 'freshcheese', 'fromage frais', 'crème de soja']
  ]) {
    const p = await profile(browser, base, lang, 44, avoid);
    try {
      const before = (await saved(p)).babies, tap = s => p.locator(s).tap();
      const other = chosen === 'soycream' ? 'freshcheese' : 'soycream';
      const pick = k => '.marketPick[data-food=' + k + ']';
      await tap('#sheet[open] .marketTrip');
      for (const k of ['peas', 'salmon', 'pasta']) await tap(pick(k));
      const back = p.locator('.marketReturn');
      ok(await back.isDisabled() && await p.locator(pick(other)).count() === (avoid.length ? 0 : 1),
        lang + ' · o molho é obrigatório e respeita as exclusões do perfil');
      if (!avoid.length) await tap(pick(other));
      await tap(pick(chosen));
      const expected = ['pasta', 'peas', 'salmon', chosen].sort();
      ok(await back.isEnabled() && same(await ids(p.locator('.marketPick[aria-pressed=true]')), expected) &&
        (await p.locator('.marketCount').innerText()).includes('4/4'), lang + ' · um único molho ocupa um lugar no cesto');
      await back.tap();
      await p.locator('.inside[data-place=cozinha] .tasteSpot.near').waitFor();
      if (!await p.locator('.basketBook').isVisible()) await tap('.insideAction');
      await p.locator('.basketBook').waitFor();
      ok(same(await ids(p.locator('.basketUsed [data-food]')), expected), lang + ' · o cesto conserva a alternativa');
      await tap('.basketBook .cookStart');
      await p.locator('.cookPanel').waitFor();
      if (!avoid.length) {
        await tap('.cookFood[data-food=peas]');
        await tap('.cookVariants [data-choice=' + other + ']');
        await tap('.cookVariants [data-choice=' + chosen + ']');
        ok(await p.locator('.cookFood[data-food=peas][aria-pressed=true]').count() === 1,
          lang + ' · trocar o molho conserva os outros ingredientes na taça');
      }
      ok(same(await ids(p.locator('.cookFood')), expected), lang + ' · a Nuvem pode mexer a peça escolhida');
      for (const k of await ids(p.locator('.cookFood[aria-pressed=false]'))) await tap('.cookFood[data-food=' + k + ']');
      await tap('.cookNext');
      const list = (await p.locator('.cookList').innerText()).toLowerCase();
      for (let i = 0; i < 3; i++) await tap('.cookNext');
      const step = (await p.locator('.cookStep').innerText()).toLowerCase();
      ok([list, step].every(s => s.includes(withText) && !s.includes(withoutText)),
        lang + ' · quantidades e último passo concordam com o molho escolhido');
      await tap('.cookNext'); await tap('.cookCarry'); await tap('.serveStart');
      await p.locator('.serveFood').first().waitFor();
      ok(same(await ids(p.locator('.serveFood')), expected.filter(k => k !== 'soycream')) &&
        await p.locator('.serveNext').isDisabled() && same((await saved(p)).babies, before) && !p.errs.length,
        lang + ' · a Casinha só apresenta fichas reais usadas e aguarda confirmação ' + p.errs.join(' '));
    } finally { await p.context().close(); }
  }
  for (const [recipe, avoid, reaction, choices] of [
    [44, ['milk', 'soy'], null, []], [44, ['milk'], 'tofu', []],
    [35, ['gluten'], 'peach', ['strawberry', 'yogurt']]
  ]) {
    const p = await profile(browser, base, 'pt', recipe, avoid, reaction);
    try {
      const trip = p.locator('#sheet[open] .marketTrip');
      if (!choices.length) ok(!await trip.count() && !await p.locator('#sheet[open] .ing, #sheet[open] .steps').count() &&
        await p.locator('#sheet[open] .recipeHold').isVisible(), '44 · sem molho compatível não há viagem nem instruções para preparar');
      else {
        const lines = await p.locator('#sheet[open] .ing').innerText();
        await trip.tap(); await p.locator('.marketPick').first().waitFor();
        ok(same(await ids(p.locator('.marketPick')), choices) && !/pêssego|aveia/i.test(lines) && /morangos/i.test(lines),
          '35 · a aveia opcional excluída e a fruta com reação ficam fora da lista e das bancas');
      }
    } finally { await p.context().close(); }
  }
  const p = await profile(browser, base, 'pt', 35);
  try {
    await p.locator('#sheet[open] .btnrow .primary').first().tap();
    const save = p.locator('#sheet[open] .addopt').first();
    ok(await save.isDisabled(), '35 · o registo direto exige uma fruta');
    await p.locator('.recipeLogChoice [data-choice=peach]').tap();
    await p.locator('.recipeLogChoice [data-choice=strawberry]').tap();
    await save.tap();
    ok(same((await saved(p)).babies[0].log.map(x => x.food).sort(), ['strawberry', 'yogurt']) && !p.errs.length,
      '35 · só a fruta confirmada e o iogurte chegam ao diário, sem aveia por defeito');
  } finally { await p.context().close(); }

  const st = state({}, 0), date = '2026-12-14';
  Object.assign(st.babies[0], { birth: '2025-11-20', plan: { [date]: [44] },
    log: [{ id: 'm', food: 'apple', date, meal: 'breakfast', recipe: null, like: null, reaction: false, checked: false, note: '' }] });
  const page = await open(browser, base, {
    st, time: new Date(date + 'T14:10:00Z'), wait: 220, ctx: { reducedMotion: 'reduce' },
    init: "localStorage.setItem('pn-account',JSON.stringify({paymentVerified: true, until: Date.now()+864e5*400}));localStorage.setItem('pn-frase-dia','2026-12-14');"
  });
  try {
    const tap = s => page.locator(s).first().tap();
    const day = async () => { await page.locator('.whandle').press('ArrowUp'); await tap('.mealtile.has'); };
    const logged = async n => (await saved(page)).babies[0].log.filter(e => e.recipe === n).map(e => e.food).sort();
    await day(); await tap('.quick');
    await tap('.recipeLogChoice [data-choice=soycream]'); await tap('.addopt');
    ok(same(await logged(44), ['pasta', 'peas', 'salmon']), '44 · o atalho do plano não regista queijo quando foram usadas natas de soja');
    if (await page.locator('.dayfull').isVisible()) await tap('#sheet .sheethead .x');
    await day(); await tap('.mealadd'); await page.locator('#sheet .chips.seg.two .chip').nth(1).tap();
    await page.locator('#sheet .search').fill(await page.evaluate(() => window.DiaryRecipes.list[35].t));
    await tap('#sheet .rpick'); await tap('.recipeLogChoice [data-choice=peach]');
    await tap('.recipeLogChoice [data-optional=oats]'); await tap('.pickbar .primary');
    ok(same(await logged(35), ['oats', 'peach', 'yogurt']) && !page.errs.length,
      '35 · a seleção múltipla inclui a aveia escolhida e uma única fruta');
  } finally { await page.context().close(); }
};
