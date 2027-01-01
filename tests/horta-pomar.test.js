// Duas ilhas no mesmo mundo, com um índice de plantas em comum. Só dados de ensaio.
const fs = require('fs'), path = require('path');
const { ROOT, open, state, saved, ok } = require('./lib');
const screens = [['pt', 390, 844, 'Maçã'], ['en', 375, 667, 'Apple'], ['es', 390, 664, 'Manzana'], ['fr', 320, 568, 'Pomme']];
const example = lang => {
  const st = state({ lang }, 1), b = st.babies[0];
  b.log[0].food = 'broccoli';
  b.log[0].date = '2026-12-11';
  b.ilhaDeco = { map: 2, said: 99, items: [] };
  st.babies.push({ ...b, id: 'b2', name: 'Luz', log: [{ ...b.log[0], id: 'y', food: 'cauliflower' }] });
  return st;
};
const sheet = p => p.locator('#sheet[open]');
const ready = (p, area) => p.locator('.inside[data-place=' + area + '][data-garden=' + area + '] .insideStart:enabled')
  .waitFor({ state: 'attached' });
const jump = async (p, area) => {
  await p.locator('.inside .gardenJump').tap();
  await ready(p, area);
};
const enter = async p => {
  await p.locator('.walkStart').click();
  await p.locator('#isleWorld button[data-z=horta] .isignb').first().click();
  await p.locator('.inside[data-place=horta] .insidePad').waitFor();
  await ready(p, 'horta');
};
const harvest = p => p.locator('.inside .insideCrop[data-grown=true]').evaluateAll(nodes =>
  nodes.map(n => n.dataset.food).sort().join(','));
const hit = n => {
  const r = n.getBoundingClientRect();
  return r.width >= 44 && r.height >= 44 && n.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
};
const focus = async (p, button) => {
  await p.locator('.insidePad').focus();
  await p.keyboard.press('Tab');
  await button.focus();
};
const record = async (p, meal) => {
  await sheet(p).locator('.pickrow').tap();
  await sheet(p).locator('.zmeals .chip[data-m=' + meal + ']').tap();
  await sheet(p).locator('.zsave').tap();
  await sheet(p).waitFor({ state: 'detached' });
};
module.exports = async ({ browser, base }) => {
  const w = {};
  new Function('window', fs.readFileSync(path.join(ROOT, 'ilha.js'), 'utf8'))(w);
  const g = w.DiaryIsle.GARDEN_WALK, pt = (x, y) => [x / g.size[0], y / g.size[1]];
  const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-8;
  ok(g.size.join() === '880,1156' && g.paths.filter(([a, b]) => a[1] === b[1]).length === 7,
    'cada ilha tem seis filas de plantas entre sete caminhos horizontais');
  const a = pt(152, 160), b = pt(728, 160), route = [a, ...g.route(a, b)];
  ok(same(route.at(-1), b) && route.slice(1).every((q, i) => {
    const p = route[i];
    for (let k = 1; k < 30; k++) {
      const m = p.map((v, j) => v + (q[j] - v) * k / 30);
      if (!same(m, g.point(m))) return false;
    }
    return true;
  }), 'a viagem entre as extremidades de cada ilha contorna os canteiros');
  const turn = g.move(pt(152, 224), pt(24, 0));
  ok(same(turn, pt(152, 243)) && same(g.move(turn, pt(12, 0)), pt(164, 243)),
    'virar um pouco antes do cruzamento encontra o caminho sem pisar a planta');
  for (const [lang, width, height, apple] of screens) {
    const p = await open(browser, base, {
      st: example(lang), time: new Date('2026-12-14T14:10:00Z'), wait: 220,
      ctx: { viewport: { width, height }, reducedMotion: 'reduce' },
      init: "localStorage.setItem('pn-frase-dia','2026-12-14');"
    });
    try {
      p.setDefaultTimeout(5800);
      await enter(p);
      const before = (await saved(p)).babies;
      const original = await p.evaluateHandle(() => [document.getElementById('isleWorld'), document.querySelector('.inside')]);
      const crops = p.locator('.inside .insideCrop[data-food]'), tree = p.locator('.insideCrop[data-food=apple]');
      const beds = () => crops.evaluateAll(a => a.map(b => b.dataset.food).sort());
      const expected = await p.evaluate(() => {
        const foods = window.DiaryFoods.foods;
        return {
          horta: foods.filter(f => f.cat === 'veg' || ['lentils', 'chickpeas', 'beans', 'blackbeans'].includes(f.id)).map(f => f.id).sort(),
          pomar: foods.filter(f => f.cat === 'fruit').map(f => f.id).sort()
        };
      });
      const horta = await beds();
      ok(horta.length === 28 && horta.join() === expected.horta.join() && await harvest(p) === 'broccoli',
        lang + ' · 28 canteiros na Horta, só crescem os brócolos deste perfil');
      const at = () => p.locator('.insideNv').evaluate(n => n.style.transform);
      const start = await at();
      await jump(p, 'pomar');
      const pomar = await beds(), ids = [...horta, ...pomar].sort();
      ok(pomar.length === 24 && pomar.join() === expected.pomar.join() && new Set(ids).size === 52 && await harvest(p) === '',
        lang + ' · o Pomar só tem os 24 frutos, todos ainda por provar');
      ok(!await sheet(p).count() && await p.evaluate(([map, room]) =>
        map === document.getElementById('isleWorld') && !room.isConnected && document.querySelector('.inside').dataset.garden === 'pomar', original),
        lang + ' · com movimento reduzido, viaja para outra ilha no mesmo mapa sem abrir uma ficha');
      await original.dispose();
      await jump(p, 'horta');
      ok(await p.locator('.inside[data-garden=horta]').isVisible() && await at() === start,
        lang + ' · o caminho de regresso volta ao ponto de partida na Horta');
      await p.locator('.inside .gardenList').tap();
      const links = sheet(p).locator('.gardenFind[data-food]');
      ok(await links.evaluateAll((a, ids) => a.map(b => b.dataset.food).sort().join() === ids.join(), ids) &&
        await sheet(p).evaluate(n => n.scrollWidth <= n.clientWidth + 1 && !n.innerText.includes('undefined')),
        lang + ' · o índice dá acesso aos 52 lugares sem excesso lateral');
      await sheet(p).locator('.gardenFind[data-food=apple]').tap();
      await ready(p, 'pomar');
      await p.locator('.insideCrop.near[data-food=apple]').waitFor();
      ok(!await sheet(p).count() && await tree.evaluate(hit) && JSON.stringify((await saved(p)).babies) === JSON.stringify(before),
        lang + ' · procurar a maçã enquadra a árvore sem gravar uma viagem ou uma prova');
      await p.locator('.insideAction').tap();
      const row = sheet(p).locator('.pickrow');
      ok(await row.count() === 1 && await row.getAttribute('aria-label') === apple && await sheet(p).locator('.zsave').isDisabled(),
        lang + ' · a árvore abre só a maçã no idioma do perfil e exige a seleção do alimento');
      await record(p, 'lunch');
      const after = (await saved(p)).babies;
      ok(await harvest(p) === 'apple' && after[0].log.length === 2 && after[0].log[0].food === 'broccoli' && after[0].log[1].food === 'apple' &&
        after[0].log[1].meal === 'lunch' && JSON.stringify(after[1]) === JSON.stringify(before[1]),
        lang + ' · guardar o almoço faz crescer a maçã sem alterar o segundo bebé');
      const veg = p.locator('.insideCrop[data-food=cauliflower]');
      await jump(p, 'horta');
      await focus(p, veg);
      ok(await harvest(p) === 'broccoli' && await veg.evaluate(hit) && await veg.getAttribute('data-grown') === 'false',
        lang + ' · o foco enquadra a couve-flor ainda por provar apesar dos brócolos do mesmo grupo');
      if (lang === 'pt') {
        await jump(p, 'pomar');
        await focus(p, tree);
        await tree.tap();
        await record(p, 'dinner');
        const entries = (await saved(p)).babies[0].log.filter(e => e.food === 'apple');
        ok(entries.length === 2 && entries[1].meal === 'dinner' && await harvest(p) === 'apple',
          'duas refeições com maçã deixam uma só macieira');
        const spot = p.locator('.inside[data-place=pomar] .tasteSpot');
        await focus(p, spot);
        await spot.tap();
        ok(await sheet(p).locator('.tasteDetail[data-food=apple][data-count="2"]').isVisible(),
          'a colheita do Pomar mostra as duas provas de maçã');
        await sheet(p).locator('.tasteGo').tap();
        await p.locator('.inside[data-place=cozinha] .tasteSpot.near[data-food=apple]').waitFor();
        await p.locator('.insideAction').tap();
        ok(await sheet(p).locator('.tasteDetail[data-food=apple][data-count="2"]').isVisible() &&
          (await saved(p)).babies[0].log.length === 3, 'a mesma maçã chega ao cesto sem criar outra refeição');
        await sheet(p).locator('.sheethead .x').click();
        await p.locator('.zback:visible').click();
        await p.locator('body:not(.zoning) .walkExit').click();
        await p.locator('.wpill .babypick').click();
        await sheet(p).locator('.chips .chip').nth(1).click();
        await enter(p);
        ok((await saved(p)).current === 'b2' && await harvest(p) === 'cauliflower',
          'o segundo bebé só vê a sua couve-flor desenvolvida');
        await jump(p, 'pomar');
        ok(await harvest(p) === '', 'o segundo bebé não herda a macieira do primeiro perfil');
      }
      ok(!p.errs.length, lang + ' · sem erros de página ou ficheiros em falta no passeio');
    } finally { await p.context().close(); }
  }
};
