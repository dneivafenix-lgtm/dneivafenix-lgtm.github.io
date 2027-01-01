// Uma visita à Casinha, pelo caminho, não deve consumir a entrega do Mercadinho.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok } = require('./lib');

module.exports = async ({ browser, base }) => {
  const st = state({ lang: 'pt' }, 0);
  st.babies[0].ilhaDeco = { map: 2, said: 99, items: [] };
  const p = await open(browser, base, {
    st, time: new Date('2026-12-14T14:10:00Z'), wait: 220,
    ctx: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, reducedMotion: 'no-preference' },
    init: "localStorage.setItem('pn-frase-dia','2026-12-14');"
  });
  try {
    p.setDefaultTimeout(10500);
    const tap = sel => p.locator(sel).tap();
    const ready = () => p.locator('.insideStart:enabled').waitFor({ state: 'attached' });
    const book = p.locator('#sheet[open] .basketBook');
    const foods = nodes => nodes.evaluateAll(nn => nn.map(n => n.dataset.food).sort());
    const original = (await saved(p)).babies;
    const intact = async () => same((await saved(p)).babies, original);
    const kitchen = async () => {
      await p.locator('.inside[data-place=cozinha] .tasteSpot.near').waitFor();
      await ready();
      if (!await book.isVisible()) await tap('.insideAction');
      await book.waitFor();
    };
    const swap = async id => {
      await book.locator('.basketMore summary').tap();
      await book.locator('button.basketChoice[data-recipe="' + id + '"]').tap();
    };
    const detour = async (label, count) => {
      const door = p.locator('#isleWorld .walkBar > .walkDoor');
      const basket = p.locator('#isleWorld .islenv .harvestBasket[data-count="' + count + '"]');
      await basket.waitFor();
      // Parar quando a Nuvem alcança a ilha central, independentemente da duração da travessia.
      await p.waitForFunction(() => {
        const map = document.querySelector('#isleWorld .islebox').getBoundingClientRect();
        const nv = document.querySelector('#isleWorld .islenv').getBoundingClientRect();
        const door = document.querySelector('#isleWorld .walkBar > .walkDoor');
        if (door.textContent !== 'Parar' || Math.abs(nv.left + nv.width / 2 - map.left - map.width / 2) > map.width * .07) return false;
        door.click();
        return true;
      });
      await door.filter({ hasText: label }).waitFor();
      await p.locator('#isleWorld button.isign[data-z=casa]').press('Enter');
      await p.locator('.inside[data-place=casa] .insidePad').waitFor();
      await ready();
      ok(!await p.locator('.servePanel,.marketPanel').count() && await intact(),
        label + ' · a Casinha abre para passear sem servir nem registar uma refeição');
      await tap('.inside[data-place=casa] .zback');
      await p.locator('body:not(.zoning) #isleWorld .walkBar > .walkDoor').waitFor();
      if (!ok(await basket.isVisible() && (await door.innerText()).includes(label) && await intact(),
        label + ' · sair da Casinha conserva o cesto e a ação de retomar a viagem')) return false;
      await door.tap();
      return true;
    };
    await tap('.walkStart');
    await p.locator('#isleWorld button[data-z=horta] .isignb').first().tap();
    await ready();
    await tap('.gardenList');
    await tap('#sheet[open] .gardenFind[data-food=carrot]');
    await p.locator('.insideCrop.near[data-food=carrot][data-grown=false]').waitFor();
    await p.locator('.insideAction').filter({ hasText: 'Cenoura' }).tap();
    await tap('#sheet[open] .gardenGather');
    await tap('.harvestTravel');
    await kitchen();
    await swap(8);
    await book.locator('.basketPreview[data-recipe="8"] .marketTrip').tap();
    if (!await detour('Ir ao Mercadinho', 1)) return;
    const missing = ['leek', 'oliveoil', 'potato', 'pumpkin'];
    const market = p.locator('.inside[data-place=mercado]');
    await market.locator('.marketPick').first().waitFor();
    await ready();
    ok(same(await foods(market.locator('.marketPick')), missing) && await intact(),
      'a sopa escolhida mantém a cenoura e pede apenas os quatro ingredientes em falta');
    for (const id of missing) {
      const pick = market.locator('.marketPick[data-food=' + id + ']');
      await pick.tap();
      await market.locator('.marketPick[data-food=' + id + '][aria-pressed=true]').waitFor();
    }
    await market.locator('.marketReturn').tap();
    if (!await detour('Levar à Cozinha', 5)) return;
    await kitchen();
    const used = () => foods(book.locator('.basketUsed [data-food]'));
    ok(await book.locator('.basketPreview[data-recipe="8"]').isVisible() &&
      same(await used(), ['carrot', ...missing]) && !await book.locator('.marketTrip').count(),
      'a sopa chega à Cozinha com os cinco ingredientes após um segundo desvio');
    await swap(7);
    ok(same(await used(), ['carrot', 'oliveoil']) && !await book.locator('.marketTrip').count() &&
      await intact() && !p.errs.length && p.context().pages().length === 1 && p.url() === base,
      'trocar para o puré aproveita a cenoura e o azeite sem alterar o perfil nem sair do mundo ' + p.errs.join(' '));
  } finally { await p.context().close(); }
};
