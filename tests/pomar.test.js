// O mesmo fruto na Árvore, no Pomar e no cesto. O diário só muda após confirmação.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  const st = state({ lang: 'pt' }, 1), baby = st.babies[0];
  const apple = { ...baby.log[0], food: 'apple', date: '2026-12-10', id: 'm1' };
  baby.log = [apple, { ...apple, date: '2026-12-11', id: 'm2' }];
  baby.ilhaDeco = { map: 2, said: 99, items: [] };
  const p = await open(browser, base, {
    st, wait: 220, time: new Date('2026-12-15T12:15:00Z'),
    ctx: { viewport: { width: 540, height: 554 }, reducedMotion: 'reduce' }
  });
  const point = async key => {
    await p.locator('.insidePad').focus();
    await p.keyboard.press('Tab');
    const object = p.locator('.inside ' + key);
    await object.focus();
    await object.click();
  };
  try {
    p.setDefaultTimeout(7500);
    const before = (await saved(p)).babies;
    ok(await p.locator('.orchardIsland').evaluate(island => {
      const shade = [...island.querySelectorAll('.orchardShade')];
      return shade.length === island.querySelectorAll('[data-piece^=arvore-], [data-piece=planta-banana]').length &&
        shade.length >= 6 && shade.every(n => n.offsetWidth > 0 && getComputedStyle(n).pointerEvents === 'none');
    }), 'cada árvore da ilha tem sombra e deixa passar o toque');
    const pear = p.locator('.orchardIsland [data-piece="arvore-pera"]');
    await pear.evaluate(async img => {
      img.loading = 'eager';
      img.src = img.dataset.src || img.src;
      await img.decode();
    });
    const missingShades = p.locator('.orchardIsland .orchardShade[hidden]');
    await pear.dispatchEvent('error');
    ok(await pear.isHidden() && await missingShades.count() === 1,
      'se a imagem falhar, só a pereira e a sua sombra desaparecem');
    await pear.dispatchEvent('load');
    ok(await pear.isVisible() && await missingShades.count() === 0, 'a pereira e a sombra regressam quando a imagem carrega');
    const sheet = p.locator('#sheet[open]');
    await p.locator('.walkStart').tap();
    await p.locator('.isignx[data-z=arvore] .isignb').tap();
    await p.locator('.inside[data-place=arvore] .insideStart:enabled').waitFor({ state: 'attached' });
    await point('.tasteSpot');
    const go = sheet.locator('.tasteGo');
    ok((await go.textContent()).includes('Pomar dos Sabores'), 'a flor da maçã indica o caminho para o Pomar');
    await go.tap();
    await p.locator('.inside[data-place=pomar] .tasteSpot.near[data-food=apple]').waitFor();
    ok(await p.locator('.inside[data-garden=pomar]').evaluate(room => {
      const trees = room.querySelectorAll('.orchardTree .gardenArt');
      const shade = getComputedStyle(room.querySelector('[data-food=apple].insideCrop .gardenArt'), '::before');
      return trees.length === 15 && shade.backgroundImage.includes('radial-gradient') &&
        shade.pointerEvents === 'none' && getComputedStyle(room.querySelector('.orchardEdge')).pointerEvents === 'none' &&
        room.querySelector('[data-food=apple].insideCrop .gardenArt').offsetHeight >
        room.querySelector('[data-food=pear].insideCrop .gardenArt').offsetHeight;
    }), 'no Pomar a macieira cresce acima da pereira e a folhagem não impede o passeio');
    ok(await p.locator('.insideCrop[data-food=apple][data-ripe=true] .orchardBloom').count() === 1 &&
      await p.locator('.insideCrop[data-food=pear] .orchardBloom').count() === 0,
    'duas provas da maçã fazem crescer a macieira e deixam a pereira por provar');
    await point('.orchardBasket');
    ok((await p.locator('.insideNote:visible').textContent()).includes('cesto') && !await sheet.count(),
      'o cesto vazio explica como apanhar fruta');
    await point('.insideCrop[data-food=apple]');
    await sheet.locator('.gardenPick').tap();
    await p.locator('.harvestBar').waitFor();
    await point('.orchardBasket');
    ok(await sheet.locator('.harvestList').isVisible() && (await sheet.textContent()).includes('Maçã'),
      'o cesto no caminho permite consultar a maçã colhida');
    ok(same(before, (await saved(p)).babies), 'a visita à árvore e a colheita não gravam uma terceira prova');
  } finally { await p.context().close(); }
};
