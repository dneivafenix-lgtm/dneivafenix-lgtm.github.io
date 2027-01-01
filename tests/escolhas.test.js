// A escolha da receita e as peças do cesto ficam no passeio do perfil fictício.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok } = require('./lib');

const foods = nodes => nodes.evaluateAll(items => items.map(n => n.dataset.food).sort());
const title = (p, lang, id) => p.evaluate(([l, i]) =>
  (l === 'pt' ? window.DiaryRecipes.list : window.DiaryRecipesI18n[l])[i].t, [lang, id]);

module.exports = async ({ browser, base }) => {
  for (const [lang, width, height, recipe] of [
    ['es', 390, 664, 8], ['en', 375, 667, 8], ['pt', 390, 844, 0], ['fr', 320, 568, 0]
  ]) {
    const st = state({ lang }, 0);
    st.babies[0].ilhaDeco = { map: 2, said: 99, items: [] };
    if (recipe === 0) st.babies[0].birth = '2026-06-05';
    const p = await open(browser, base, {
      st, time: new Date('2026-12-14T14:10:00Z'), wait: 220,
      ctx: { viewport: { width, height }, reducedMotion: 'reduce' },
      init: "localStorage.setItem('pn-frase-dia','2026-12-14');"
    });
    try {
      p.setDefaultTimeout(6500);
      const tap = selector => p.locator(selector).tap();
      const before = (await saved(p)).babies;
      const book = p.locator('#sheet[open] .basketBook');
      const recipeId = () => book.locator('.basketPreview').getAttribute('data-recipe');
      const kitchen = async () => {
        await p.locator('.inside[data-place=cozinha] .tasteSpot.near').waitFor();
        if (!await book.isVisible()) await tap('.insideAction');
        await book.waitFor();
      };
      await tap('.walkStart');
      const place = recipe === 8 ? 'horta' : 'cozinha';
      await p.locator('#isleWorld button[data-z=' + place + '] .isignb').first().tap();
      await p.locator('.insideStart:enabled').waitFor({ state: 'attached' });
      if (recipe === 8) {
        // As receitas 8 e 16 usam cenoura, mas a sugestão inicial é sempre a 7.
        await tap('.inside .gardenList');
        await tap('#sheet[open] .gardenFind[data-food=carrot]');
        await p.locator('.insideCrop.near[data-food=carrot]').waitFor();
        await tap('.insideAction');
        await tap('#sheet[open] .gardenGather');
        await tap('.harvestTravel');
        await kitchen();
        await book.locator('.basketMore summary').tap();
        await book.locator('button.basketChoice[data-recipe="8"]').tap();
        await tap('#sheet[open] .sheethead .x');
        await book.waitFor({ state: 'hidden' });
        await kitchen();
        ok(await recipeId() === '8', lang + ' · fechar e reabrir o cesto conserva a sopa escolhida');
        await book.locator('.basketReturn').tap();
        await p.locator('.insideNv .harvestBasket[data-count="1"][data-food=carrot]').waitFor();
        await tap('.harvestTravel');
        await kitchen();
        ok(await recipeId() === '8' && same(await foods(book.locator('.basketUsed [data-food]')), ['carrot']),
          lang + ' · a ida à Horta com apenas uma cenoura conserva a mesma receita');
        await book.locator('.cookStart').tap();
        await p.locator('.cookSwap select').selectOption({ label: await title(p, lang, 16) });
        await p.locator('.cookPanel[data-recipe="16"]').waitFor();
        await tap('.cookExit');
        await kitchen();
        ok(await recipeId() === '16', lang + ' · ao sair da mesa, o cesto lembra a última troca de receita');
      } else {
        // A canela conta no cesto e pode ser dispensada. Usar ambos os percursos até à Casinha.
        await p.locator('.insidePad').focus();
        await p.keyboard.press('Tab');
        const recipes = p.locator('.insideObject[data-object=receitas]');
        await recipes.focus();
        await recipes.tap();
        await p.locator('.roombody .recipe').filter({ hasText: await title(p, lang, 0) }).first().tap();
        await tap('#sheet[open] .marketTrip');
        const count = p.locator('.marketCount'), back = p.locator('.marketReturn');
        const packed = lang === 'pt' ? 'No cesto' : 'Dans le panier';
        const pick = id => tap('.marketPick[data-food=' + id + ']');
        await pick('cinnamon');
        ok(await count.textContent() === packed + ' · 1/3' && await back.isDisabled(),
          lang + ' · a canela conta como uma peça e sozinha não chega para as papas');
        await pick('cinnamon');
        await pick('apple');
        await pick('oats');
        ok(await count.textContent() === packed + ' · 2/3' && await back.isEnabled(),
          lang + ' · com maçã e aveia já se pode voltar à Cozinha');
        await pick('cinnamon');
        ok(await count.textContent() === packed + ' · 3/3' && await back.isEnabled(),
          lang + ' · a contagem inclui as três peças quando se junta a canela');
        const include = lang === 'fr';
        if (!include) await pick('cinnamon');
        const chosen = include ? ['apple', 'cinnamon', 'oats'] : ['apple', 'oats'];
        await back.tap();
        await kitchen();
        ok(await recipeId() === '0' && same(await foods(book.locator('.basketUsed [data-food]')), chosen),
          lang + ' · chegam à Cozinha apenas os ingredientes recolhidos');
        await book.locator('.cookStart').tap();
        const panel = p.locator('.cookPanel[data-recipe="0"]');
        await panel.waitFor();
        ok(same(await foods(panel.locator('.cookFood')), chosen), lang + ' · a taça respeita a escolha da canela');
        for (const id of chosen) await tap('.cookFood[data-food=' + id + ']');
        const steps = await p.evaluate(() => window.DiaryRecipes.list[0].passos.length);
        for (let i = 0; i < steps + 2; i++) await tap('.cookNext');
        await tap('.cookCarry');
        await tap('.serveStart');
        await p.locator('.serveFood').first().waitFor();
        ok(same(await foods(p.locator('.serveFood')), chosen) &&
          !await p.locator('.serveFood[aria-pressed=true]').count() && await p.locator('.serveNext').isDisabled(),
          lang + (include ? ' · a Casinha permite confirmar a canela usada' : ' · a Casinha deixa de fora a canela dispensada'));
      }
      ok(same((await saved(p)).babies, before) && !p.errs.length && p.context().pages().length === 1 && p.url() === base,
        lang + ' · percurso sem gravar provas, abrir páginas ou causar erros ' + p.errs.join(' '));
    } finally { await p.context().close(); }
  }
};
