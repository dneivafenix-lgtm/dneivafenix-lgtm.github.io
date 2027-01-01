const { state, open, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  for (const [lang, hour, light] of [['pt',8,'dawn'],['en',12,'day'],['es',19,'dusk'],['fr',23,'night']]) {
    const st = state({ lang, hideStart: false, nuvemVoice: false }, 0);
    const p = await open(browser, base, { st, time: new Date().setHours(hour,0,0,0), wait: 450,
      init: "localStorage.setItem('pn-descanso', '1');", ctx: { viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' } });
    p.setDefaultTimeout(4500);
    try {
      ok(await p.locator('#isleWorld').getAttribute('data-light') === light, lang + ' · hora local ' + light);
      const guide = p.locator('.wempty');
      ok(await guide.evaluate(g => { const r = g.getBoundingClientRect(); return r.top >= document.querySelector('.wtop').getBoundingClientRect().bottom && r.left >= 0 && r.right <= innerWidth; }), lang + ' · guia abaixo do nome e dos botões');
      await guide.focus(); await guide.press('Enter');
      const modal = p.locator('#sheet[open] .firstVisit');
      await modal.waitFor();
      ok(await modal.locator('.firstLink').count() === 4 && !/undefined|null/.test(await modal.innerText()) && await modal.evaluate(n => n.scrollWidth <= n.clientWidth + 1), lang + ' · teclado abre o guia sem cortes');
      await modal.locator('.firstLink').last().click(); await p.locator('.journey').waitFor();
      ok(!await p.locator('#sheet[open]').count(), lang + ' · chega ao progresso sem folhas por cima');
      await p.locator('#tabs button').last().dispatchEvent('click');
      await p.locator('.islandGuide').click(); await modal.locator('.firstLink').first().click();
      ok(await p.locator('body.exploring').count() === 1 && !(await saved(p)).babies[0].log.length, lang + ' · guia reutilizável e passeio sem registos');
      ok(!p.errs.length, lang + ' · sem erros ' + p.errs.join(' | '));
    } finally { await p.context().close(); }
  }
};
