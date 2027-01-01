// A rega é uma reação local. Dois perfis fictícios têm provas diferentes nas duas ilhas.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok } = require('./lib');

const example = (lang, grown) => {
  const catalog = {};
  require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../foods.js'), 'utf8'), { window: catalog });
  const st = state({ lang }, 1), baby = st.babies[0], e = baby.log[0];
  baby.ilhaDeco = { map: 2, said: 99, items: [] };
  baby.log = Array.from(catalog.DiaryFoods.foods).filter(f =>
    ['veg', 'fruit'].includes(f.cat) || ['lentils', 'chickpeas', 'beans', 'blackbeans'].includes(f.id))
    .map((f, i) => ({ ...e, id: 'p' + i, food: f.id, date: '2026-12-10' }));
  baby.marcos = [1, 5, 10, 25, 50];
  st.babies.push({ ...baby, id: 'b2', name: 'Luz', log: [], marcos: [] });
  if (!grown) st.current = 'b2';
  return st;
};

const ready = (p, area) => p.locator('.inside[data-garden=' + area + '] .insideStart:enabled')
  .waitFor({ state: 'attached', timeout: 18000 });
const jump = async (p, area) => {
  await p.locator('.inside .gardenJump').tap();
  await ready(p, area);
};
const enter = async p => {
  await p.locator('.walkStart').tap();
  await p.locator('#isleWorld button[data-z=horta] .isignb').first().tap();
  await ready(p, 'horta');
};

// Com movimento reduzido, escolher o canteiro e fechar a ficha são síncronos.
const allBeds = (beds, grown) => {
  const sheet = document.querySelector('#sheet'), note = document.querySelector('.insideNote');
  const failures = [];
  for (const bed of beds) {
    const id = bed.dataset.food, sign = bed.querySelector('.insideSign').textContent;
    bed.click();
    const water = sheet.querySelector('.gardenWater'), pick = sheet.querySelector('.gardenPick');
    if (!sheet.open || !water || water.disabled || !!pick !== grown || pick?.disabled) {
      failures.push(id + ' (ações)');
      break;
    }
    water.click();
    const rain = bed.querySelector('.harvestRain');
    if (sheet.open || !rain || !rain.getClientRects().length || document.querySelectorAll('.harvestRain').length !== 1 ||
        note.hidden || !note.textContent.trim() || !bed.classList.contains('near') ||
        bed.dataset.grown !== String(grown) || bed.querySelector('.insideSign').textContent !== sign) {
      failures.push(id + ' (alvo ou estado)');
    }
    if (bed.getAnimations({ subtree: true }).some(a => a.effect.getComputedTiming().endTime > 50)) {
      failures.push(id + ' (movimento)');
    }
  }
  return { ids: beds.map(b => b.dataset.food).sort(), failures };
};

module.exports = async ({ browser, base }) => {
  for (const [lang, width, height, grown, reducedMotion] of [
    ['pt', 390, 844, false, 'reduce'], ['es', 390, 664, false, 'reduce'],
    ['fr', 320, 568, true, 'reduce'], ['en', 375, 667, true, 'reduce'], ['en', 375, 667, true, 'no-preference']
  ]) {
    const st = example(lang, grown);
    const p = await open(browser, base, {
      st, time: new Date('2026-12-14T14:10:00Z'), wait: 220, ctx: { viewport: { width, height }, reducedMotion },
      init: "localStorage.setItem('pn-frase-dia','2026-12-14');"
    });
    try {
      p.setDefaultTimeout(6500);
      await enter(p);
      const before = await saved(p), sheet = p.locator('#sheet[open]'), water = sheet.locator('.gardenWater');
      const visit = async (area, id) => {
        await p.locator('.gardenList').tap();
        await sheet.locator('.gardenFind[data-food=' + id + ']').tap();
        await sheet.waitFor({ state: 'detached' });
        await ready(p, area);
        const plant = p.locator('.insideCrop.near[data-food=' + id + ']');
        const action = p.locator('.insideAction').filter({ hasText: await plant.locator('.insideSign').textContent() });
        await action.waitFor();
        ok(!await sheet.count(), lang + ' · a Nuvem chega a ' + id + ' sem abrir a ficha');
        if (reducedMotion === 'reduce') await action.tap();
        else await plant.tap();
      };
      if (reducedMotion === 'reduce') {
        const beds = p.locator('.inside .insideCrop[data-food]');
        const horta = await beds.evaluateAll(allBeds, grown);
        await jump(p, 'pomar');
        ok(!await p.locator('.harvestRain').count(), lang + ' · a rega da Horta termina antes de regar o Pomar');
        const pomar = await beds.evaluateAll(allBeds, grown);
        const ids = [...horta.ids, ...pomar.ids].sort(), failures = [...horta.failures, ...pomar.failures];
        const expected = st.babies[0].log.map(e => e.food).sort();
        ok(horta.ids.length === 28 && pomar.ids.length === 24 && same(ids, expected) && !failures.length,
          lang + ' · a rega passa pelos 52 ' + (grown ? 'alimentos provados' : 'rebentos') +
          ' sem acumular efeitos ou animar com movimento reduzido ' + failures.join(', '));
        ok(!await p.locator('.harvestBasket').count() && same((await saved(p)).babies, before.babies),
          lang + ' · a rega por si só não cria colheitas, conquistas ou refeições');
        if (grown) {
          await visit('pomar', 'raspberry');
          await sheet.locator('.gardenPick').tap();
          await visit('horta', 'carrot');
          const row = sheet.locator('.pickrow'), pick = sheet.locator('.gardenPick');
          await row.tap();
          ok(await water.isDisabled() && await pick.isDisabled() && await sheet.locator('.zsave').isEnabled(),
            lang + ' · uma refeição pendente impede a rega e a colheita');
          await row.tap();
          await water.tap();
          const basket = p.locator('.insideNv .harvestBasket');
          ok(await p.locator('.insideCrop[data-food=carrot] .harvestRain').isVisible() &&
            await basket.count() === 1 && await basket.getAttribute('data-food') === 'raspberry' &&
            await p.locator('.harvestTravel').isEnabled(), lang + ' · viajar pelo índice e regar a cenoura conserva as framboesas no cesto');
        } else {
          await jump(p, 'horta');
          await visit('horta', 'carrot');
          await water.tap();
          await p.locator('.insideCrop[data-food=carrot] .harvestRain').waitFor();
        }
        await p.locator('.insideDone').tap();
        await p.locator('.insideStart:visible').tap();
        ok(!await p.locator('.harvestRain, .insideNote:visible').count(), lang + ' · sair e voltar à quinta limpa a rega');
      } else {
        for (const [area, id] of [['horta', 'carrot'], ['pomar', 'apple']]) {
          if (area === 'pomar') await jump(p, area);
          await visit(area, id);
          const plant = p.locator('.insideCrop[data-food=' + id + ']');
          await water.tap();
          await plant.locator('.harvestRain').waitFor();
          const animated = await p.locator('.insideCrop[data-food]').evaluateAll(beds =>
            beds.filter(b => b.querySelector('.gardenArt').getAnimations().some(a => {
              const end = a.effect.getComputedTiming().endTime;
              return end > 0 && Number.isFinite(end);
            })).map(b => b.dataset.food));
          ok(same(animated, [id]), area + ' · só a planta regada reage com uma animação finita, sem mexer nos vizinhos');
          await plant.locator('.harvestRain').waitFor({ state: 'detached' });
          ok(await plant.locator('.gardenArt').evaluate(n => !n.getAnimations().length), area + ' · depois da rega a planta fica em repouso');
        }
      }
      const after = await saved(p);
      ok(after.current === before.current && same(after.babies, before.babies) && !p.errs.length,
        lang + ' · rega sem erros nem alterações nos perfis ou nos diários');
    } finally { await p.context().close(); }
  }
};
