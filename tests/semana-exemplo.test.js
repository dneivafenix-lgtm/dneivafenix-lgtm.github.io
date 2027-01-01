// Prévia de sete dias. Só usa receitas livres, com quantidades e estado locais à folha.
const { open, state, saved, ok } = require('./lib');
const assert = require('node:assert/strict');

module.exports = async ({ browser, base }) => {
  for (const [lang, width, blank] of [['pt', 390, false], ['es', 375, true], ['fr', 320, false], ['en', 360, true]]) {
    const st = state({ lang, nuvemVoice: false }, 0);
    const baby = st.babies[0];
    baby.name = 'FICTICIO-889';
    if (blank) baby.birth = '';
    baby.plan = { '2026-12-14': [1] };
    const p = await open(browser, base, {
      st, wait: 230, time: new Date('2026-12-15T14:00:00Z'),
      ctx: { reducedMotion: 'reduce', viewport: { width, height: 667 } }
    });
    try {
      p.setDefaultTimeout(5000);
      const sheet = p.locator('#sheet[open]'), demo = sheet.locator('.demoWeek');
      const click = async s => sheet.locator(s).first().click();
      const fits = () => sheet.evaluate(root => [...root.querySelectorAll('#sheetBody,.demoWeek,.demoWeekMeal,.demoWeekDelta,.pantryBoard')]
        .every(e => e.scrollWidth <= e.clientWidth + 1));
      const ids = () => demo.locator('.demoWeekMeal').evaluateAll(rows => rows.map(e => Number(e.dataset.recipe)));
      const lines = () => demo.locator('.shopItem').allTextContents();
      const enter = () => click('.demoWeekOpen');
      const snapshots = () => p.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
      await p.locator('#tabs button').nth(2).click();
      await p.locator('.seg button').nth(blank ? 2 : 1).click();
      if (!blank) await p.locator('#view .freeWeekPreview').click();
      await sheet.locator(blank ? '.sampleUnavailable' : '.samplePlan').waitFor();
      const before = await saved(p), store = await snapshots();
      await enter();
      await demo.waitFor();
      const initial = await ids();
      assert.equal(new Set(initial).size, 7);
      ok(await demo.locator(blank ? '.demoWeekBoard' : '.demoWeekPlan').isVisible() &&
        !/FICTICIO-889|undefined|null|€|EUR/.test(await sheet.innerText()) && await fits() &&
        !await sheet.locator('.planopt,.sampleActions,.skipPremium,.planAdd,.samplePlan').count(),
        lang + ' · sete dias de exemplo sem perfil real, preço ou desbloqueio');
      const toPlan = () => click('.demoWeekTabs [data-segment=plan]');
      const toShop = () => click('.demoWeekTabs [data-segment=shop]');
      if (!blank) await toShop();
      const first = await lines();
      const [apples, fruit] = await p.evaluate(() => {
        const R = window.DiaryRecipes, l = JSON.parse(localStorage.getItem('pn-food-diary')).lang;
        const list = R.lang === l ? R.list : window.DiaryRecipesI18n[l];
        return [list[0].ing[2], list[3].ing[0]];
      });
      const boxes = demo.locator('.shopline input');
      const apple = first.indexOf(apples);
      assert.notEqual(apple, -1);
      await boxes.nth(apple).check();
      const other = first.indexOf(fruit);
      assert.notEqual(other, -1);
      await boxes.nth(other).check();
      await toPlan();
      await demo.locator('.demoWeekSwap').first().press('Enter');
      const changed = await ids();
      assert.deepEqual(changed.slice(1), initial.slice(1));
      ok(changed[0] !== initial[0] && new Set(changed).size === 7 &&
        await demo.locator('.demoWeekSwap:focus').count() === 1 && await demo.locator('.demoWeekDelta').isVisible() &&
        (await demo.locator('.demoWeekDelta').textContent()).includes(apples) && await fits(),
        lang + ' · troca com teclado e linhas acrescentadas e retiradas');
      await click('.demoWeekToList');
      const after = await lines();
      ok(!after.includes(apples) && after.some(s => !first.includes(s)) && await boxes.nth(after.indexOf(fruit)).isChecked() &&
        await demo.locator('.demoWeekTabs [data-segment=shop]:focus').count() === 1 && await fits(),
        lang + ' · as compras acompanham a troca de prato');
      await click('.pantrySource');
      ok(await demo.locator('.shopOrigin:visible').count() === after.length, lang + ' · origem das linhas da lista de exemplo');
      await click('.demoWeekReset');
      assert.deepEqual(await ids(), initial);
      await toShop();
      assert.deepEqual(await lines(), first);
      ok(!await demo.locator('.shopline input:checked,.shopOrigin:visible,.demoWeekDelta').count(),
        lang + ' · repor limpa a simulação');
      await boxes.nth(apple).check();
      await click('.demoWeekExit');
      assert.equal(await sheet.locator('.demoWeekOpen:focus').count(), 1);
      if (!blank) await click('.sampleTabs [data-segment=shop]');
      await enter();
      assert(await demo.locator('.demoWeekBoard').isVisible());
      ok(!await demo.locator('.shopline input:checked').count() && !p.errs.length && !p.fb.length,
        lang + ' · reabrir começa limpo e sem erros');
      await p.keyboard.press('Escape');
      await sheet.waitFor({ state: 'hidden' });
      assert.deepEqual(await saved(p), before);
      assert.equal(await snapshots(), store);
    } finally { await p.context().close(); }
  }
};
