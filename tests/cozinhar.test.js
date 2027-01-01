// Preparar a receita é uma brincadeira da Cozinha. Os dois perfis são fictícios.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok } = require('./lib');
const screens = [['pt', 390, 844], ['en', 375, 667], ['es', 390, 664], ['fr', 320, 568]];
const example = lang => {
  const st = state({ lang }, 1), baby = st.babies[0], e = baby.log[0];
  baby.ilhaDeco = { map: 2, said: 99, items: [] };
  baby.log = [
    { ...e, id: 'a', food: 'apple', date: '2026-12-05' },
    { ...e, id: 'b', food: 'pear', date: '2026-12-06' },
    { ...e, id: 'c', food: 'carrot', date: '2026-12-07', reaction: true },
    { ...e, id: 'd', food: 'apple', date: '2026-12-08' },
    { ...e, id: 'e', food: 'carrot', date: '2026-12-09' },
    { ...e, id: 'f', food: 'raspberry', date: '2026-12-10' }
  ];
  // A canela consta da receita, mas só o outro perfil a provou.
  st.babies.push({ ...baby, id: 'b2', name: 'Luz', log: [
    { ...e, id: 'g', food: 'cinnamon', date: '2026-12-11', note: 'Outro perfil' }
  ] });
  return st;
};
const fits = n => n.scrollWidth <= n.clientWidth + 1 && !/undefined|Outro perfil/.test(n.innerText);
const normalized = s => s.replace(/\s+/g, ' ').trim();
const openBasket = async p => {
  // Enquadrar o cesto mesmo que comece fora da câmara.
  await p.locator('.insidePad').focus();
  await p.keyboard.press('Tab');
  const spot = p.locator('.inside .tasteSpot');
  await spot.focus();
  await spot.tap();
};
const fromOrchard = async p => {
  await p.locator('.inside .gardenList').tap();
  await p.locator('#sheet[open] .gardenFind[data-food=apple]').tap();
  const orchard = p.locator('.inside[data-place=pomar][data-garden=pomar]');
  await orchard.locator('.insideStart:enabled').waitFor({ state: 'attached' });
  await orchard.locator('.insideCrop.near[data-food=apple][data-grown=true]').waitFor();
  ok(!await p.locator('#sheet[open]').count() && await orchard.locator('.tasteSpot').count() === 1,
    'procurar uma maçã na Horta leva ao Pomar sem abrir a ficha nem colher');
  await orchard.locator('.insideAction').tap();
  await p.locator('#sheet[open] .gardenPick').tap();
  await p.locator('.insideNv .harvestBasket[data-food=apple]').waitFor();
  await p.locator('.harvestTravel').tap();
  await p.locator('.inside[data-place=cozinha] .tasteSpot.near[data-food=apple]').waitFor();
  await p.locator('.insideAction').tap();
};
module.exports = async ({ browser, base }) => {
  for (const [lang, width, height] of screens) {
    const p = await open(browser, base, {
      st: example(lang), time: new Date('2026-12-14T14:10:00Z'), wait: 220,
      ctx: { viewport: { width, height }, reducedMotion: 'reduce' },
      init: "localStorage.setItem('pn-frase-dia','2026-12-14');"
    });
    try {
      p.setDefaultTimeout(5800);
      const room = p.locator('.inside[data-place=cozinha]'), pad = room.locator('.insidePad');
      const book = p.locator('#sheet[open] .tasteBook[data-place=cozinha]');
      const pick = id => book.locator('.tastePick[data-food=' + id + ']').tap();
      const panel = p.locator('.inside[data-place=cozinha].isCooking .cookPanel[data-recipe="11"]');
      const food = id => room.locator('.cookFood[data-food=' + id + ']');
      const bowl = room.locator('.cookBowl'), next = room.locator('.cookNext');
      const pieces = () => bowl.locator('[data-food]').evaluateAll(nodes => nodes.map(n => n.dataset.food).sort());
      const current = p.locator('#tabs [aria-current=page]'), tab = await current.textContent();
      const recipe = await p.evaluate(k => k === 'pt' ? window.DiaryRecipes.list[11] : window.DiaryRecipesI18n[k][11], lang);
      await p.locator('.walkStart').tap();
      const place = lang === 'pt' ? 'horta' : 'cozinha';
      await p.locator('#isleWorld button[data-z=' + place + '] .isignb').first().tap();
      await p.locator('.insidePad').waitFor();
      if (lang === 'pt') {
        await fromOrchard(p);
        ok(await book.locator('.tasteDetail[data-food=apple]').isVisible() && await book.locator('.cookStart').isVisible(),
          'a maçã colhida no Pomar chega à Cozinha pronta para preparar');
      } else await openBasket(p);
      const before = await saved(p);
      if (lang === 'pt') {
        for (const [id, label] of [['raspberry', 'alimento sem receita'], ['carrot', 'reação anterior à última prova']]) {
          await pick(id);
          ok(await book.locator('.tasteDetail[data-food=' + id + '] .tasteNone').isVisible() &&
            !await book.locator('.tasteRecipe,.cookStart').count(), label + ' · sem sugestão nem preparação');
        }
      }
      await pick('apple');
      ok((await book.locator('.tasteRecipe').innerText()).includes(recipe.t) && await book.locator('.cookStart').isEnabled(),
        lang + ' · a mesma receita pode ser consultada ou preparada');
      await book.locator('.cookStart').tap();
      await panel.waitFor();
      ok(!await p.locator('#sheet[open]').count() && await room.locator('.cookBasket').isVisible() &&
        await bowl.isVisible() && await room.locator('.insideNv').isVisible() && await panel.evaluate(fits) &&
        await current.textContent() === tab, lang + ' · a Nuvem, o cesto e a taça ficam na Cozinha, sem mudar de separador');
      ok(await room.locator('.cookFood').count() === 2 && !(await pieces()).length && await next.isDisabled(),
        lang + ' · uma peça por alimento provado, sem duplicar a maçã nem importar a canela de outro perfil');
      await food('pear').tap();
      ok(await food('pear').getAttribute('aria-pressed') === 'true' && same(await pieces(), ['pear']) && await next.isDisabled(),
        lang + ' · a pera pode sair primeiro e a receita espera pela maçã');
      await food('apple').tap();
      if (lang === 'pt') {
        await food('pear').tap();
        ok(await food('pear').getAttribute('aria-pressed') === 'false' && same(await pieces(), ['apple']) && await next.isDisabled(),
          'devolver a pera ao cesto volta a suspender o avanço');
        await food('pear').tap();
      }
      ok(await food('apple').getAttribute('aria-pressed') === 'true' && same(await pieces(), ['apple', 'pear']) &&
        await next.isEnabled(), lang + ' · a taça completa permite avançar');
      await next.tap();
      const list = room.locator('.cookList'), ingredients = normalized(await list.innerText());
      ok(recipe.ing.every(s => ingredients.includes(normalized(s))) && await panel.evaluate(fits),
        lang + ' · a lista do livro inclui as quantidades e a canela opcional');
      for (const [i, step] of recipe.passos.entries()) {
        await next.tap();
        const line = room.locator('.cookStep[data-step="' + (i + 1) + '"]');
        ok(normalized(await line.innerText()).includes(normalized(step)) && await panel.evaluate(fits),
          lang + ' · passo ' + (i + 1) + ' na língua do livro e sem corte lateral');
        if (lang === 'pt' && i === 0) {
          await room.locator('.cookStir').tap();
          ok(await room.locator('.cookMix.turned').isVisible() && await line.isVisible(),
            'mexer transforma a taça mesmo sem animações e mantém o passo');
          await room.locator('.cookPrev').tap();
          ok(await list.isVisible() && normalized(await list.innerText()) === ingredients, 'voltar ao início recupera os ingredientes');
          await next.tap();
          await line.waitFor();
        }
      }
      await next.tap();
      await room.locator('.cookDone').waitFor();
      ok(await panel.evaluate(fits) && same(await saved(p), before), lang + ' · terminar a receita mantém o diário intacto');
      const restored = async () => {
        await pad.waitFor();
        return !await p.locator('.isCooking,.cookPanel:visible,#sheet[open]').count() &&
          await room.evaluate(n => n.contains(document.activeElement) && document.activeElement.getClientRects().length > 0);
      };
      await room.locator('.cookExit').tap();
      ok(await restored(), lang + ' · sair devolve o foco ao passeio na Cozinha');
      if (lang === 'pt') {
        await openBasket(p);
        await pick('apple');
        await book.locator('.cookStart').tap();
        await panel.waitFor();
        ok(!(await pieces()).length && await next.isDisabled(), 'uma nova preparação começa com a taça vazia');
        await room.locator('.cookBasket').tap();
        ok(same(await pieces(), ['apple']), 'tocar no cesto retira primeiro a maçã escolhida');
        await room.locator('.cookBowl').tap();
        ok(!(await pieces()).length, 'tocar na taça devolve a peça ao cesto');
        await food('apple').tap();
        const swap = room.locator('.cookSwap select');
        await swap.selectOption({ index: 1 });
        ok(await room.locator('.cookPanel[data-recipe="0"]').isVisible() &&
          !(await pieces()).length && await next.isDisabled(), 'outra receita repõe a taça vazia e aceita a primeira receita do livro');
        await food('apple').tap();
        await p.setViewportSize({ width: 844, height: 390 });
        ok(await room.locator('.cookPanel').evaluate(fits) && same(await pieces(), ['apple']) && await next.isEnabled(),
          'rodar o ecrã conserva a taça, sem contar a aveia nem a canela como provas');
        await p.keyboard.press('Escape');
        ok(await restored(), 'Esc cancela a preparação a meio e recupera o foco na mesma sala');
      }
      ok(await current.textContent() === tab && p.context().pages().length === 1 && p.url() === base &&
        same(await saved(p), before) && !p.errs.length, lang + ' · mesmo separador e perfis, sem erros ' + p.errs.join(' '));
    } finally { await p.context().close(); }
  }
};
