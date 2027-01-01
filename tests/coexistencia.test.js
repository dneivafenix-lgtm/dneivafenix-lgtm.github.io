// Simula uma janela anterior que ainda não conhece o protocolo da nova versão.
// O worker e as janelas são reais, no servidor local, com um diário fictício.
const { state, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  const ctx = await browser.newContext({ locale: 'pt-PT', reducedMotion: 'reduce', viewport: { width: 375, height: 667 } });
  ctx.setDefaultTimeout(7500);
  const errors = [];
  ctx.on('page', p => p.on('pageerror', e => errors.push(e.message)));
  await ctx.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
  try {
    const old = await ctx.newPage();
    await old.route('**/app.js', route => route.fulfill({ contentType: 'application/javascript', body: '/* sem resposta */' }));
    await old.goto(base);
    const original = state({}, 3);
    await old.evaluate(async data => {
      localStorage.setItem('pn-food-diary', JSON.stringify(data));
      localStorage.setItem('pn-consent', 'no');
      localStorage.setItem('pn-nuvem-intro', '1');
      await navigator.serviceWorker.register('./sw.js');
      await navigator.serviceWorker.ready;
    }, original);
    const p = await ctx.newPage();
    await p.goto(base + 'index.html');
    await p.locator('#other-window').waitFor();
    ok(!await p.locator('#tabs button').count() && !old.isClosed() && JSON.stringify(await saved(p)) === JSON.stringify(original),
      'janela sem resposta impede abrir e alterar o diário, sem fechar o trabalho antigo');
    ok(!await p.locator('#other-window .ghost').count(), 'não se pode ignorar uma janela antiga detetada');
    await old.evaluate(() => {
      const current = JSON.parse(localStorage.getItem('pn-food-diary'));
      current.babies[0].name = 'Exemplo';
      localStorage.setItem('pn-food-diary', JSON.stringify(current));
    });
    await old.close();
    await p.locator('#other-window .primary').click();
    await p.locator('#tabs button').last().click();
    ok(await p.locator('main input[type=text]').first().inputValue() === 'Exemplo', 'voltar a tentar abre a última alteração guardada na janela anterior');
    const q = await ctx.newPage();
    await q.goto(base); await q.locator('#tabs button').last().click();
    const rename = async (page, value) => {
      const name = page.locator('main input[type=text]').first(); await name.fill(value); await name.blur();
    };
    await rename(q, 'Novo');
    await p.locator('#local-warning').waitFor();
    await rename(p, 'Antigo');
    ok((await saved(q)).babies[0].name === 'Novo', 'dois separadores atualizados abrem e não repõem uma versão desatualizada');
    ok(!errors.length, 'sem erros de página na coexistência das versões');
  } finally { await ctx.close(); }
};
