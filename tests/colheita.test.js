// Brincar na quinta não é registar uma refeição. Todos os perfis e notas são fictícios.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok } = require('./lib');
const screens = [['pt', 390, 844, 'Cenoura'], ['en', 375, 667, 'Carrot'], ['es', 390, 664, 'Zanahoria'], ['fr', 320, 568, 'Carotte']];
const example = lang => {
  const st = state({ lang }, 1), baby = st.babies[0], e = baby.log[0];
  baby.ilhaDeco = { map: 2, said: 99, items: [] };
  baby.log = [
    { ...e, id: 'a', food: 'carrot', date: '2026-12-05' },
    { ...e, id: 'b', food: 'carrot', date: '2026-12-09' },
    { ...e, id: 'c', food: 'apple', date: '2026-12-11' }
  ];
  st.babies.push({ ...baby, id: 'b2', name: 'Luz', log: [
    { ...e, id: 'd', food: 'broccoli', date: '2026-12-10', note: 'Outro perfil' }
  ] });
  return st;
};
const sheet = p => p.locator('#sheet[open]');
const ready = (p, area) => p.locator('.inside[data-garden=' + area + '] .insideStart:enabled').waitFor({ state: 'attached' });
const jump = async (p, area) => {
  await p.locator('.inside .gardenJump').tap();
  await ready(p, area);
};
const enter = async p => {
  await p.locator('.walkStart').tap();
  await p.locator('#isleWorld button[data-z=horta] .isignb').first().tap();
  await p.locator('.inside[data-garden=horta] .insidePad').waitFor();
  await ready(p, 'horta');
};
const leave = async p => {
  await p.locator('.zback:visible').tap();
  await p.locator('body:not(.zoning) .walkExit').tap();
};
const plant = async (p, id) => {
  await p.locator('.inside .gardenList').tap();
  await sheet(p).locator('.gardenFind[data-food=' + id + ']').tap();
  await p.locator('.insideCrop.near[data-food=' + id + ']').waitFor();
  await p.locator('.inside[data-garden] .insideStart:enabled').waitFor({ state: 'attached' });
  ok(!await sheet(p).count(), 'o índice enquadra a planta sem abrir a ficha (' + id + ')');
  await p.locator('.insideAction').tap();
  await sheet(p).locator('.pickrow').waitFor();
};
const basket = p => p.locator('.inside[data-garden] .insideNv .harvestBasket');
const pick = async (p, id) => {
  await sheet(p).locator('.gardenPick').tap();
  await sheet(p).waitFor({ state: 'detached' });
  await p.locator('.insideNv .harvestBasket[data-food=' + id + ']').waitFor();
};
const label = (button, text) => button.evaluate((n, value) =>
  !!value && [n.textContent, n.getAttribute('aria-label')].some(s => s && s.includes(value)), text);
const fits = n => n.scrollWidth <= n.clientWidth + 1 && !n.innerText.includes('undefined') && !n.innerText.includes('Outro perfil');
module.exports = async ({ browser, base }) => {
  for (const [lang, width, height, carrot] of screens) {
    const p = await open(browser, base, {
      st: example(lang), time: new Date('2026-12-14T14:10:00Z'), wait: 220,
      ctx: { viewport: { width, height }, reducedMotion: 'reduce' },
      init: "localStorage.setItem('pn-frase-dia','2026-12-14');"
    });
    try {
      p.setDefaultTimeout(5800);
      await enter(p);
      const before = (await saved(p)).babies;
      const words = await p.evaluate(k => window.DiaryI18n[k].harvest, lang);
      const row = sheet(p).locator('.pickrow'), water = sheet(p).locator('.gardenWater'), gather = sheet(p).locator('.gardenPick');
      const travel = p.locator('.inside .harvestTravel'), cancel = p.locator('.inside .harvestCancel');
      await plant(p, 'broccoli');
      ok(await label(water, words.water) && !await gather.isVisible() && await row.count() === 1 &&
        await sheet(p).locator('.zsave').isDisabled() && await sheet(p).evaluate(fits),
        lang + ' · o rebento permite regar ou escolher para a refeição, sem colher a prova do outro bebé');
      await water.tap();
      await sheet(p).waitFor({ state: 'detached' });
      await p.locator('.insideNote:visible').waitFor();
      ok(!!(await p.locator('.insideNote').innerText()).trim() && await p.locator('.insideCrop[data-food=broccoli][data-grown=false]').isVisible() &&
        !await basket(p).count() && same((await saved(p)).babies, before),
        lang + ' · regar dá uma confirmação, mantém o rebento e conserva os dois perfis');
      await plant(p, 'carrot');
      ok(await label(gather, words.pick) && await row.getAttribute('aria-label') === carrot &&
        await row.getAttribute('aria-checked') === 'false' && await sheet(p).evaluate(fits),
        lang + ' · a cenoura já provada permite colher sem selecionar a refeição');
      if (lang === 'pt') {
        await row.tap();
        ok(await gather.isDisabled() && await sheet(p).locator('.zsave').isEnabled(),
          'a escolha de uma refeição por confirmar suspende a colheita');
        await row.tap();
      }
      await pick(p, 'carrot');
      ok(await basket(p).count() === 1 && await label(travel, words.travel) && await label(cancel, words.cancel) &&
        await p.locator('.inside[data-garden]').evaluate(fits) && same((await saved(p)).babies, before),
        lang + ' · a Nuvem transporta um só alimento com ações no idioma do perfil');
      await cancel.tap();
      ok(!await basket(p).count() && !await travel.isVisible() && !await cancel.isVisible() &&
        await p.locator('.insideCrop[data-food=carrot][data-grown=true]').isVisible() && same((await saved(p)).babies, before),
        lang + ' · largar a cenoura mantém a planta e os registos');
      await plant(p, 'apple');
      await pick(p, 'apple');
      await jump(p, 'horta');
      ok(await p.locator('.inside[data-garden=horta] .insideNv .harvestBasket[data-food=apple]').isVisible() &&
        !await sheet(p).count() && same((await saved(p)).babies, before),
        lang + ' · a maçã acompanha a Nuvem do Pomar para a Horta');
      await plant(p, 'carrot');
      await pick(p, 'carrot');
      ok(await basket(p).count() === 1 && await basket(p).getAttribute('data-food') === 'carrot',
        lang + ' · o cesto contém apenas a cenoura escolhida, mesmo sendo a maçã a descoberta mais recente');
      await travel.tap();
      await p.locator('.inside[data-place=cozinha] .tasteSpot.near[data-food=carrot]').waitFor();
      await p.locator('.insideAction').tap();
      ok(await sheet(p).locator('.tasteBook[data-place=cozinha] .tasteDetail[data-food=carrot][data-count="2"]').isVisible() &&
        await sheet(p).evaluate(fits) && same((await saved(p)).babies, before),
        lang + ' · na Cozinha aparecem as duas provas reais da cenoura sem gravar uma terceira');
      if (lang === 'pt') {
        await sheet(p).locator('.sheethead .x').tap();
        await leave(p);
        await enter(p);
        await plant(p, 'carrot');
        await pick(p, 'carrot');
        await leave(p);
        await p.locator('.wpill .babypick').tap();
        await sheet(p).locator('.chips .chip').nth(1).tap();
        await enter(p);
        await plant(p, 'carrot');
        const second = await saved(p);
        ok(second.current === 'b2' && !await basket(p).count() && !await travel.isVisible() &&
          await water.isVisible() && !await gather.isVisible() && same(second.babies[1].log, before[1].log) &&
          same(second.babies[0].log, before[0].log), 'ao sair com o cesto, o segundo bebé não herda a colheita nem a cenoura');
      }
      ok(!p.errs.length, lang + ' · sem erros na rega, colheita e entrega');
    } finally { await p.context().close(); }
  }
  // Todos os canteiros com uma prova, mesmo os que partilham a espécie na ilha.
  const catalog = {};
  new Function('window', require('node:fs').readFileSync(require.resolve('../foods.js'), 'utf8'))(catalog);
  const st = example('pt'), first = st.babies[0];
  const plants = catalog.DiaryFoods.foods.filter(f =>
    ['veg', 'fruit'].includes(f.cat) || ['lentils', 'chickpeas', 'beans', 'blackbeans'].includes(f.id));
  first.log = plants.map((f, i) => ({ ...first.log[0], food: f.id, id: 'p' + i }));
  first.marcos = [1, 5, 10, 25, 50];
  const p = await open(browser, base, {
    st, ctx: { reducedMotion: 'reduce' }, time: new Date('2026-12-14T14:10:00Z'), wait: 220,
    init: "localStorage.setItem('pn-frase-dia','2026-12-14');"
  });
  try {
    p.setDefaultTimeout(5800);
    await enter(p);
    const before = (await saved(p)).babies;
    const crops = p.locator('.insideCrop[data-food][data-grown=true]');
    const inspect = () => crops.evaluateAll(async rows => Promise.all(rows.map(async node => {
      const img = node.querySelector('.gardenArt img');
      if (!img || !img.closest('.cropWindow')) return null;
      await img.decode();
      return { key: img.src + img.style.cssText, ok: img.naturalWidth === 1024 && img.naturalHeight === 1024 };
    })));
    const horta = await inspect(), portraits = p.locator('.insideCrop .gardenPortrait');
    const hortaPortraits = await portraits.count();
    await jump(p, 'pomar');
    const pomar = await inspect(), tiles = [...horta, ...pomar].filter(Boolean);
    ok(horta.length === 28 && pomar.length === 24 && tiles.length === 35 && new Set(tiles.map(x => x.key)).size === 35 &&
      tiles.every(x => x.ok) && !hortaPortraits && !await portraits.count(),
      '52 plantas de feltro, incluindo as 35 novas peças distintas e sem fotografias de reserva');
    await plant(p, 'raspberry');
    await pick(p, 'raspberry');
    await plant(p, 'kiwi');
    await sheet(p).locator('.pickrow').tap();
    await sheet(p).locator('.sheethead .x').tap();
    ok(await p.locator('.harvestTravel').isDisabled() && await basket(p).getAttribute('data-food') === 'raspberry',
      'uma refeição pendente impede a viagem e mantém as framboesas que a Nuvem transporta');
    await p.locator('.insideAction').tap();
    await sheet(p).locator('.pickrow').tap();
    await sheet(p).locator('.sheethead .x').tap();
    await p.locator('.harvestTravel').tap();
    await p.locator('.inside[data-place=cozinha] .tasteSpot.near .harvestBasket[data-food=raspberry]').waitFor();
    ok(await p.locator('.harvestBasket').count() === 1 && same((await saved(p)).babies, before) && !p.errs.length,
      'a peça de feltro chega ao cesto da Cozinha, sem duplicação, erros ou mudanças nos perfis');
  } finally { await p.context().close(); }
};
