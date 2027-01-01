// O Mercadinho completa o cesto da receita. Os dois perfis são fictícios.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok } = require('./lib');
const cases = [['pt', 390, 844, 7], ['en', 375, 667, 7], ['es', 390, 664, 8], ['fr', 320, 568, 8]];
const example = lang => {
  const st = state({ lang }, 1), baby = st.babies[0];
  baby.ilhaDeco = { map: 2, said: 99, items: [] };
  st.babies.push({ ...baby, id: 'b2', name: 'Luz', log: [
    { ...baby.log[0], id: 'x2', date: '2026-12-10', food: 'oliveoil', reaction: true, note: 'Outro perfil' }
  ] });
  baby.log = [];
  return st;
};
const fits = n => n.scrollWidth <= n.clientWidth + 1 && !/undefined|null|Outro perfil|€|EUR\b/.test(n.innerText);
const foods = nodes => nodes.evaluateAll(items => items.map(n => n.dataset.food).sort());
module.exports = async ({ browser, base }) => {
  for (const [lang, width, height, recipe] of cases) {
    const p = await open(browser, base, {
      st: example(lang), time: new Date('2026-12-14T14:10:00Z'), wait: 220,
      ctx: { viewport: { width, height }, reducedMotion: 'reduce' },
      init: "localStorage.setItem('pn-frase-dia','2026-12-14');"
    });
    try {
      p.setDefaultTimeout(6500);
      const missing = recipe === 7 ? ['oliveoil'] : ['leek', 'oliveoil', 'potato', 'pumpkin'];
      const all = ['carrot', ...missing], tap = sel => p.locator(sel).tap();
      const book = p.locator('#sheet[open] .basketBook'), trip = book.locator('.marketTrip');
      const preview = book.locator('.basketPreview[data-recipe="' + recipe + '"]');
      const used = () => foods(book.locator('.basketUsed [data-food]'));
      const room = p.locator('.inside[data-place=mercado]');
      const picks = room.locator('.marketPick'), back = room.locator('.marketReturn');
      const pick = id => room.locator('.marketPick[data-food=' + id + ']').tap();
      const selected = () => foods(room.locator('.marketPick[aria-pressed=true]'));
      const current = p.locator('#tabs [aria-current=page]'), tab = await current.textContent();
      const before = (await saved(p)).babies, intact = async () => same((await saved(p)).babies, before);
      const kitchen = async () => {
        await p.locator('.inside[data-place=cozinha] .tasteSpot.near').waitFor();
        if (!await book.isVisible()) await tap('.insideAction');
        await book.waitFor();
      };
      await tap('.walkStart');
      await p.locator('#isleWorld button[data-z=horta] .isignb').first().tap();
      await tap('.inside .gardenList');
      await tap('#sheet[open] .gardenFind[data-food=carrot]');
      await p.locator('.insideCrop.near[data-food=carrot][data-grown=false]').waitFor();
      await tap('.insideAction');
      await tap('#sheet[open] .gardenGather');
      await tap('.harvestTravel');
      await kitchen();
      if (!await preview.count()) {
        await book.locator('.basketMore summary').tap();
        await book.locator('button.basketChoice[data-recipe="' + recipe + '"]').tap();
      }
      ok(await preview.isVisible() && same(await used(), ['carrot']) && await trip.isEnabled() && await book.evaluate(fits),
        lang + ' · a receita escolhida permite ir buscar o que falta');
      if (lang === 'pt') {
        await book.locator('.cookStart').tap();
        await tap('.cookPanel .cookFood[data-food=carrot]');
        await tap('.cookPanel .marketTrip');
        await room.locator('.marketRecipe').tap();
        ok((await p.locator('#sheet[open] .ing').innerText()).includes('Um fio de azeite'), 'o livro mostra as quantidades no Mercadinho');
        await tap('#sheet[open] .sheethead .x');
        await tap('.insideAction');
        await back.tap();
        await p.locator('.cookPanel .cookFood[data-food=oliveoil]').waitFor();
        ok(await p.locator('.cookFood[data-food=carrot]').getAttribute('aria-pressed') === 'true' &&
          await p.locator('.cookFood[data-food=oliveoil]').getAttribute('aria-pressed') === 'false' &&
          await p.locator('.cookNext').isDisabled() && await intact(), 'o azeite chega ao cesto e a cenoura continua na taça');
        await tap('.cookExit');
        await tap('.insideAction');
        await book.locator('.basketReturn').tap();
        await tap('.inside .harvestReview');
        await tap('.harvestRemove[data-food=oliveoil]');
        await p.locator('.insideNv .harvestBasket[data-count="1"]').waitFor();
        await tap('.harvestTravel');
        await kitchen();
        ok(same(await used(), ['carrot']) && await trip.isVisible() && await intact(), 'pode devolver o azeite na Horta e voltar a procurá-lo');
      }
      await trip.tap();
      await picks.first().waitFor();
      const names = await picks.evaluateAll((items, lang) => items.every(n => {
        const F = window.DiaryFoods, name = F.name(F.byId.get(n.dataset.food), lang);
        return [n.innerText, n.getAttribute('aria-label')].some(s => s && s.includes(name));
      }), lang);
      ok(names && same(await foods(picks), missing) && !(await selected()).length && await back.isDisabled(),
        lang + ' · só os alimentos em falta, na língua do perfil e sem seleção prévia');
      ok(await room.evaluate(fits) && !await p.locator('.mgood,.mrow,.inside[data-place=mercado] a[href]').count() &&
        await current.textContent() === tab && await intact(), lang + ' · a recolha mantém a família no mundo, sem loja nem preços');
      if (lang === 'es') {
        await pick('oliveoil');
        ok(same(await selected(), ['oliveoil']) && await back.isDisabled(), 'uma recolha parcial ainda não completa a sopa');
        await room.locator('.marketCancel').tap();
        await kitchen();
        ok(await preview.isVisible() && same(await used(), ['carrot']) && await trip.isEnabled() && await intact(),
          'desistir recupera a receita escolhida e o cesto original, sem azeite');
        await trip.tap();
        await picks.first().waitFor();
        ok(same(await foods(picks), missing) && !(await selected()).length, 'uma nova viagem começa sem a recolha anterior');
      }
      for (const id of missing) await pick(id);
      ok(same(await selected(), missing) && await back.isEnabled() && await intact(),
        lang + ' · o cesto completo pode regressar sem alterar o diário');
      await pick('oliveoil');
      ok(same(await selected(), missing.filter(k => k !== 'oliveoil')) && await back.isDisabled(),
        lang + ' · devolver o azeite suspende o regresso com o cesto completo');
      await pick('oliveoil');
      await back.tap();
      await kitchen();
      ok(await preview.isVisible() && same(await used(), all) && !await trip.isVisible() && await book.evaluate(fits) && await intact(),
        lang + ' · a mesma receita recebe cada peça uma vez e dispensa outra viagem');
      await book.locator('.cookStart').tap();
      const panel = p.locator('.cookPanel[data-recipe="' + recipe + '"]');
      await panel.waitFor();
      ok(same(await foods(panel.locator('.cookFood')), all) && await panel.locator('.cookNext').isDisabled() && await intact(),
        lang + ' · a taça espera pela cenoura e pelos ingredientes trazidos do Mercadinho');
      if (recipe === 7) {
        for (const id of all) await tap('.cookFood[data-food=' + id + ']');
        const steps = await p.evaluate(id => window.DiaryRecipes.list[id].passos.length, recipe);
        for (let i = 0; i < steps + 2; i++) await tap('.cookNext');
        await tap('.cookCarry');
        await tap('.serveStart');
        ok(same(await foods(p.locator('.serveFood')), all) && !await p.locator('.serveFood[aria-pressed=true]').count() &&
          await p.locator('.serveNext').isDisabled() && await intact(), lang + ' · servir não regista a recolha como prova');
        const tasted = lang === 'pt' ? 'carrot' : 'oliveoil';
        await tap('.serveFood[data-food=' + tasted + ']');
        await tap('.serveNext');
        await tap('.serveNext');
        await tap('.serveSave');
        await p.locator('.serveSaved').waitFor();
        const after = (await saved(p)).babies;
        ok(same(after[0].log.map(e => [e.food, e.recipe]), [[tasted, recipe]]) && same(after[1], before[1]) &&
          same(await foods(p.locator('.serveBloom .bloomFlower')), [tasted]), lang + ' · só a prova confirmada entra no diário e dá uma flor');
      }
      ok(await current.textContent() === tab && p.context().pages().length === 1 && p.url() === base && !p.errs.length,
        lang + ' · sem sair do mundo nem abrir páginas externas ' + p.errs.join(' '));
    } finally { await p.context().close(); }
  }
  // Uma viagem também pode começar no livro da Cozinha, sem passar pela Horta.
  const st = example('pt');
  st.babies[0].birth = '2026-06-05';
  const p = await open(browser, base, {
    st, time: new Date('2026-12-14T14:10:00Z'), wait: 220,
    ctx: { viewport: { width: 390, height: 664 }, reducedMotion: 'reduce' },
    init: "localStorage.setItem('pn-frase-dia','2026-12-14');"
  });
  try {
    p.setDefaultTimeout(5800);
    const tap = sel => p.locator(sel).first().tap(), before = (await saved(p)).babies;
    const title = await p.title();
    await tap('.walkStart');
    await tap('#isleWorld button[data-z=cozinha] .isignb');
    await p.locator('.insideStart:enabled').waitFor({ state: 'attached' });
    await p.locator('.insidePad').focus();
    await p.keyboard.press('Tab');
    const book = p.locator('.insideObject[data-object=receitas]');
    await book.focus();
    await book.tap();
    await p.locator('.roombody .recipe').filter({ hasText: 'Papas de aveia com maçã' }).first().tap();
    await tap('#sheet[open] .marketTrip');
    await p.locator('.marketPick').first().waitFor();
    ok(same(await foods(p.locator('.marketPick')), ['apple', 'cinnamon', 'oats']) &&
      await p.locator('.marketPick[data-food=cinnamon]').innerText().then(s => s.includes('Opcional')),
      'uma receita do livro com o cesto vazio mostra a canela como opcional');
    await p.keyboard.press('Escape');
    await p.locator('#sheet[open] .marketTrip').waitFor();
    ok((await p.locator('#sheet[open]').innerText()).includes('Papas de aveia com maçã') &&
      await p.title() === title, 'Esc recupera a ficha da Cozinha e o título do mundo');
    await tap('#sheet[open] .marketTrip');
    await tap('.marketPick[data-food=apple]');
    await tap('.marketPick[data-food=oats]');
    ok(await p.locator('.marketReturn').isEnabled(), 'as papas podem regressar sem a canela opcional');
    await tap('.marketReturn');
    await p.locator('.inside[data-place=cozinha] .tasteSpot.near').waitFor();
    await tap('.insideAction');
    await p.locator('#sheet[open] .basketPreview[data-recipe="0"]').waitFor();
    ok(same(await foods(p.locator('.basketUsed [data-food]')), ['apple', 'oats']) &&
      same((await saved(p)).babies, before) && !p.errs.length, 'os dois alimentos chegam à mesma receita do livro sem gravar provas');
  } finally { await p.context().close(); }
};
