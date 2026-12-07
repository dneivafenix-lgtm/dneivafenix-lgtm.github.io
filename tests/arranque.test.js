// A app abre, os separadores funcionam nos 4 idiomas e o arranque da primeira vez aparece.
const { open, state, ok } = require('./lib');

module.exports = async ({ browser, base }) => {
  // Primeira vez: arranque.
  let p = await open(browser, base, { st: null });
  ok(await p.locator('.obnav').count() > 0 && await p.locator('#tabs').isHidden(), 'primeira vez: aparece o arranque, sem menu');
  ok(!p.errs.length, 'arranque sem erros ' + p.errs.join(' | '));
  await p.context().close();

  // Mãe com registos, em cada idioma: todos os separadores abrem sem erros nem «undefined».
  for (const lang of ['pt', 'en', 'es', 'fr']) {
    p = await open(browser, base, { st: state({ lang }) });
    const tabs = p.locator('#tabs button');
    const n = await tabs.count();
    const bad = [];
    for (let i = 0; i < n; i++) {
      await tabs.nth(i).click();
      await p.waitForTimeout(300);
      const txt = await p.locator('main, #app, body').first().innerText();
      if (/undefined|NaN|\[object /.test(txt)) bad.push(`${i}: ${txt.match(/.{0,30}(undefined|NaN|\[object ).{0,10}/)[0]}`);
    }
    ok(n >= 4, `${lang}: ${n} separadores`);
    ok(!bad.length, `${lang}: nenhum texto partido ${bad.join(' | ')}`);
    ok(!p.errs.length, `${lang}: sem erros ${p.errs.join(' | ')}`);
    await p.context().close();
  }
};
