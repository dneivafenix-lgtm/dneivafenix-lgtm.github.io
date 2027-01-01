// A primeira refeição começa antes da primeira prova. Os dois perfis são fictícios.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok } = require('./lib');
const fruit = ['banana', 'avocado'];
const cases = [
  ['pt', 390, 844, [...fruit, 'carrot'], fruit],
  ['fr', 320, 568, fruit, ['avocado']],
  ['en', 375, 667, ['raspberry', 'blueberry'], []],
  ['es', 390, 664, ['avocado'], [], ['banana']],
  ['es', 390, 664, ['avocado'], [], ['banana','broccoli']]
];
const example = (lang, reactions) => {
  const st = state({ lang }, 1), baby = st.babies[0];
  const entry = { ...baby.log[0], date: '2026-12-10', reaction: true };
  baby.birth = '2026-06-05';
  baby.ilhaDeco = { map: 2, said: 99, items: [] };
  baby.log = reactions.map((food,i) => ({ ...entry, id: 'rx' + i, food }));
  st.babies.push({ ...baby, id: 'b2', name: 'Luz', log: [
    { ...entry, id: 'x2', food: 'avocado', note: 'Outro perfil' }
  ] });
  return st;
};
const place = (p, key) => p.locator('.inside[data-garden=' + key + '][data-place=' + key + ']');
const ready = (p, key) => place(p, key).locator('.insideStart:enabled').waitFor({ state: 'attached' });
const enter = async (p, key = 'horta') => {
  await p.locator('.walkStart').tap();
  await p.locator('#isleWorld button[data-z=' + key + '] .isignb').first().tap();
  await ready(p, key);
};
const find = async (p, id) => {
  await p.locator('.inside .gardenList').tap();
  await p.locator('#sheet[open] .gardenFind[data-food=' + id + ']').tap();
  const key = id === 'carrot' ? 'horta' : 'pomar';
  await ready(p, key);
  await place(p, key).locator('.insideCrop.near[data-food=' + id + '][data-grown=false]').waitFor();
  await place(p, key).locator('.insideAction').tap();
};
const fits = n => n.scrollWidth <= n.clientWidth + 1 && !/undefined|null|false|Outro perfil/.test(n.innerText);
const foods = nodes => nodes.evaluateAll(items => items.map(n => n.dataset.food).sort());
module.exports = async ({ browser, base }) => {
  for (const [lang, width, height, picked, tasted, reactions = []] of cases) {
    const p = await open(browser, base, {
      st: example(lang,reactions), time: new Date('2026-12-14T14:10:00Z'), wait: 220,
      ctx: { viewport: { width, height }, reducedMotion: 'reduce' },
      init: "localStorage.setItem('pn-frase-dia','2026-12-14');"
    });
    try {
      p.setDefaultTimeout(6500);
      const sheet = p.locator('#sheet[open]'), tap = selector => p.locator(selector).tap();
      const bag = p.locator('.insideNv .harvestBasket'), book = sheet.locator('.basketBook');
      const before = (await saved(p)).babies;
      const intact = async () => same((await saved(p)).babies, before);
      const gather = async id => {
        await find(p, id);
        await sheet.locator('.gardenGather').tap();
        await sheet.waitFor({ state: 'detached' });
      };
      await enter(p);
      for (const id of picked) if (id !== 'carrot') await gather(id);
      if (lang === 'pt') {
        await find(p, 'avocado');
        ok(await sheet.locator('.gardenDrop').isVisible() && !await sheet.locator('.gardenGather').count(),
          'uma peça já no cesto pode sair sem se duplicar');
        await sheet.locator('.sheethead .x').tap();
        await tap('.harvestReview');
        await tap('.harvestRemove[data-food=avocado]');
        await sheet.waitFor({ state: 'detached' });
        ok(await bag.getAttribute('data-count') === '1' && await bag.getAttribute('data-food') === 'banana' && await intact(),
          'retirar o abacate conserva a banana e os dois perfis');
        await gather('avocado');
        await gather('carrot');
        ok(await place(p, 'horta').locator('.harvestBasket[data-count="3"]').isVisible() && await intact(),
          'a procura da cenoura traz as duas frutas do Pomar para a Horta');
      }
      ok(await bag.getAttribute('data-count') === String(picked.length) && await p.locator('.inside').evaluate(fits) &&
        await intact(), lang + ' · juntar rebentos distintos não regista provas');
      await tap('.harvestTravel');
      await p.locator('.inside[data-place=cozinha] .tasteSpot.near[data-food=' + picked.at(-1) + ']').waitFor();
      await tap('.insideAction');
      await book.waitFor();
      ok(await sheet.evaluate(fits) && !await sheet.locator('.tasteDetail').count() && await intact(),
        lang + ' · o cesto chega à Cozinha sem criar memórias ou importar as do outro perfil');
      if (!tasted.length) {
        if (lang === 'es') {
          ok(same(before[0].log.filter(e => e.reaction).map(e => e.food).sort(), reactions) &&
            !await book.locator('.basketChoice[data-recipe="3"]').count(),
            'es · a reação à banana impede sugerir o abacate com banana, inclusive nas alternativas');
        }
        if (lang === 'es' && reactions.length === 1) {
          const options = await book.locator('.basketChoice').evaluateAll(nodes => nodes.map(n => n.dataset.recipe));
          const title = await p.evaluate(() => window.DiaryRecipesI18n.es[101].t);
          ok(same(options,['101']) && (await book.locator('.basketPreview .basketTitle h3').innerText()) === title &&
            same(await foods(book.locator('.basketUsed [data-food]')), ['avocado']) &&
            await book.locator('.cookStart:enabled').count() === 1 && await intact(),
            'es · só o puré de brócolos e abacate é compatível e aproveita o abacate do cesto');
        } else {
          ok(!await book.locator('.cookStart:enabled,.basketChoice').count() && await book.locator('.basketEmpty').isVisible(),
            lang === 'en' ? 'aos seis meses, sem receita disponível para framboesas ou mirtilos'
              : 'es · reações à banana e aos brócolos impedem ambas as receitas de abacate');
        }
        const back = book.locator('.basketReturn');
        const label = await p.evaluate(k => window.DiaryI18n[k].garden.returnFruit, lang);
        ok((await back.innerText()).includes(label), lang + ' · o regresso indica o Pomar no idioma do perfil');
        await back.tap();
        await ready(p, 'pomar');
        await bag.waitFor();
        ok(await bag.getAttribute('data-count') === String(picked.length) && await intact(),
          lang + ' · regressar ao Pomar mantém as escolhas sem gravar');
        await tap('.harvestCancel');
        ok(!await bag.count() && !p.errs.length && await intact(), lang + ' · cancelar limpa o cesto sem erros');
        continue;
      }
      ok(await book.locator('.basketPreview.basketChoice[data-recipe="3"]').count() === 1 &&
        same(await foods(book.locator('.basketUsed [data-food]')), [...fruit].sort()),
        lang + ' · a proposta inicial aproveita os dois alimentos escolhidos');
      if (lang === 'pt') {
        await book.locator('.basketMore summary').tap();
        await book.locator('button.basketChoice[data-recipe="7"]').tap();
        ok(same(await foods(book.locator('.basketUsed [data-food]')), ['carrot']) && await intact(),
          'mudar para o puré de cenoura deixa as duas frutas de lado sem alterar o diário');
      }
      await book.locator('.cookStart').tap();
      if (lang === 'pt') {
        const panel = p.locator('.cookPanel[data-recipe="7"]');
        await panel.waitFor();
        ok(same(await foods(panel.locator('.cookFood')), ['carrot']),
          'a mesa abre na receita escolhida');
        const title = await p.evaluate(() => window.DiaryRecipes.list[3].t);
        await panel.locator('.cookSwap select').selectOption({ label: title });
      }
      const table = p.locator('.cookPanel[data-recipe="3"]');
      await table.waitFor();
      ok(same(await foods(table.locator('.cookFood')), [...fruit].sort()) && await table.locator('.cookNext').isDisabled() && await table.evaluate(fits),
        lang + ' · a receita usa ambas as peças com o diário vazio');
      for (const id of fruit) await tap('.cookFood[data-food=' + id + ']');
      const steps = await p.evaluate(() => window.DiaryRecipes.list[3].passos.length);
      for (let i = 0; i < steps + 2; i++) await tap('.cookNext');
      await tap('.cookCarry');
      await tap('.serveStart');
      ok(await p.locator('.serveNext').isDisabled() && same(await foods(p.locator('.serveFood')), [...fruit].sort()) && !await p.locator('.serveFood[aria-pressed=true]').count() &&
        await intact(), lang + ' · servir deixa a decisão à família');
      for (const id of tasted) await tap('.serveFood[data-food=' + id + ']');
      for (let i = 0; i <= tasted.length; i++) await tap('.serveNext');
      await tap('.serveSave');
      if (lang === 'pt') {
        await tap('.serveUndo');
        ok(await intact() && !await p.locator('.serveBloom').count(), 'desfazer repõe o diário vazio e retira as flores');
        await tap('.serveSave');
      }
      await tap('.bloomGo');
      await p.locator('.bloomWelcome').waitFor();
      const expected = [...tasted].sort(), after = (await saved(p)).babies;
      ok(same(after[0].log.map(e => e.food).sort(), expected) && after[0].log.every(e => e.recipe === 3) &&
        same(after[1], before[1]) && same(await foods(p.locator('.tasteFlowers i')), expected),
        lang + ' · só as provas confirmadas têm entrada e flor');
      await p.reload();
      await enter(p, 'pomar');
      ok(same(await foods(p.locator('.insideCrop[data-grown=true]')), expected) && !await bag.count() && !p.errs.length,
        lang + ' · só as frutas provadas crescem e o cesto começa vazio ao reabrir ' + p.errs.join(' '));
      await tap('.gardenJump');
      await ready(p, 'horta');
      ok(!await p.locator('.insideCrop[data-grown=true]').count() && !await bag.count() &&
        same((await saved(p)).babies, after) && !p.errs.length, lang + ' · as frutas não fazem crescer legumes na Horta');
    } finally { await p.context().close(); }
  }
};
