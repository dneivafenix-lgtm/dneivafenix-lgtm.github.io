// O mesmo mundo, a mexer e em repouso. As imagens locais são opcionais para navegar.
const { open, state, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  const see = async p => {
    await p.waitForFunction(() => {
      const tiles = document.querySelectorAll('#isleWorld canvas.islefauna');
      return tiles.length === 3 && Array.from(tiles).every(c => c.width > 300);
    }, null, { timeout: 10000 });
  };
  const still = p => p.evaluate(() => Array.from(document.querySelectorAll('#isleWorld canvas.islefauna'), c => {
    const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let hash = 0;
    for (let i = 3; i < data.length; i += 28) hash = ((hash * 31) + data[i]) | 0;
    return hash;
  }));
  for (const [lang, word] of Object.entries({pt: 'milho', en: 'corn', es: 'maíz', fr: 'maïs'})) {
    const calm = lang !== 'pt';
    const p = await open(browser, base, { st: state({ lang }, 0), ctx: { reducedMotion: calm ? 'reduce' : 'no-preference' }, wait: 450 });
    try {
      await see(p);
      const button = p.locator('#isleWorld .islefeed');
      ok((await button.getAttribute('aria-label')).includes(word), lang + ' · dar milho tem um nome acessível');
      const rect = await button.boundingBox();
      ok(rect && Math.min(rect.width, rect.height) >= 40, lang + ' · alvo da galinha com pelo menos 40 px na vista inicial');
      const a = await still(p);
      ok(a.length === 3 && a.every(Boolean), lang + ' · a Quinta, o pasto e o lago têm animais visíveis');
      await p.waitForTimeout(calm ? 300 : 1450);
      const b = await still(p);
      ok(b.every((v, i) => calm ? v === a[i] : v !== a[i]), lang + (calm ? ' · com redução de movimento ficam imóveis' : ' · há movimento nos três locais'));
      const before = (await saved(p)).babies[0];
      await button.dispatchEvent('click');
      await p.waitForTimeout(calm ? 80 : 690);
      const meal = await still(p);
      ok(meal[0] !== b[0] && (calm ? meal[1] === b[1] && meal[2] === b[2] : true), lang + ' · a galinha e os pintainhos reagem ao milho');
      ok(JSON.stringify((await saved(p)).babies[0]) === JSON.stringify(before), lang + ' · brincar não altera o diário ou os desbloqueios');
      if (lang === 'fr') {
        await p.setViewportSize({ width: 540, height: 554 });
        await p.waitForSelector('#isleWorld.compactMap');
        await p.waitForTimeout(300);
        const layout = await p.evaluate(() => {
          const root = document.querySelector('#isleWorld');
          const map = root.querySelector('.islebox').getBoundingClientRect();
          const help = root.querySelector('.wempty'), r = help.getBoundingClientRect();
          const signs = [...root.querySelectorAll('.isign,.isignx')];
          const clear = signs.length === 7 && signs.every(s => {
            const rect = s.firstChild.getBoundingClientRect();
            const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
            return getComputedStyle(s).visibility === 'hidden' && !s.contains(top);
          });
          return { width: map.width, clear, area: r.width * r.height,
            hit: help.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) };
        });
        ok(layout.width >= 539 && layout.width <= 575, '540 × 554 · a ilha ocupa quase toda a largura sem cortar as margens');
        ok(layout.clear && layout.hit && layout.area < 2100, '540 × 554 · a ajuda aceita toques e as sete placas ocultas deixam o mapa livre');
        await p.locator('.walkStart').tap();
        await p.waitForTimeout(900);
        const reachable = await p.locator('#isleWorld .isignb').evaluateAll(nodes => nodes.filter(n => {
          const r = n.getBoundingClientRect();
          return n.closest('button').contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
        }).length);
        ok(reachable === 7, '540 × 554 · em Explorar, as sete placas aceitam toques (' + reachable + '/7)');
        const zoomed = await p.evaluate(async () => {
          const map = document.getElementById('isleWorld');
          const pointer = (type,id,x) => (type === 'pointerdown' ? map : window).dispatchEvent(new PointerEvent(type,
            { pointerId:id, clientX:x, clientY:270, bubbles:true, isPrimary:id===11, pointerType:'touch' }));
          pointer('pointerdown',11,226); pointer('pointerdown',12,314);
          for (let i=1;i<=10;i++) {
            pointer('pointermove',11,226-i*6); pointer('pointermove',12,314+i*6);
            await new Promise(resolve => requestAnimationFrame(resolve));
          }
          pointer('pointerup',11,166); pointer('pointerup',12,374);
          await new Promise(resolve => setTimeout(resolve, 750));
          const controls = [...map.querySelectorAll('.walkBar > *')].map(e => e.getBoundingClientRect());
          const clear = [...map.querySelectorAll('.isign:not(.under) .isignb,.isignx:not(.under) .isignb')].every(e => {
            const r = e.getBoundingClientRect();
            return controls.every(c => r.bottom <= c.top || r.top >= c.bottom || r.left >= c.right || r.right <= c.left);
          });
          return { zoom: Number(map.dataset.zoom), clear };
        });
        ok(zoomed.zoom > 1.3 && zoomed.clear, '540 × 554 · com zoom as placas deixam os comandos livres');
      }
      ok(!p.errs.length, lang + ' · sem erros na ilha com os animais');
    } finally { await p.context().close(); }
  }
};
