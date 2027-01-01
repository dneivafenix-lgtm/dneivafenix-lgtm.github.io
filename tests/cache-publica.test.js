// O worker real serve a página local. O único parâmetro é sintético.
const { state, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  const ctx = await browser.newContext({ locale: 'pt-PT', reducedMotion: 'reduce', serviceWorkers: 'allow' });
  ctx.setDefaultTimeout(7500);
  const external = [], errors = [];
  try {
    await ctx.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin === new URL(base).origin) return route.continue();
      external.push(url.hostname);
      return route.abort();
    });
    await ctx.addInitScript(st => {
      if (localStorage.getItem('pn-food-diary')) return;
      localStorage.setItem('pn-food-diary', JSON.stringify(st));
      localStorage.setItem('pn-consent', 'no');
      localStorage.setItem('pn-nuvem-intro', '1');
    }, state({ lang: 'pt' }, 2));
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.message));
    const query = '?pn_ensaio=valor_sintetico';
    await page.goto(base + query);
    await page.evaluate(async query => {
      // Uma entrada deixada por uma versão antiga deve desaparecer durante a atualização.
      const old = await caches.open('pn-diary-v0');
      await old.put('./' + query, new Response('anterior'));
      await navigator.serviceWorker.register('./sw.js');
      await navigator.serviceWorker.ready;
    }, query);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    const check = () => page.evaluate(async () => {
      const names = await caches.keys(), keys = [];
      for (const name of names) {
        const cache = await caches.open(name);
        keys.push(...await cache.keys());
      }
      return { antiga: names.includes('pn-diary-v0'), parametros: keys.filter(r => new URL(r.url).search).length,
        publica: keys.some(r => r.url === new URL('./', location.href).href) };
    });
    let r = await check();
    ok(!r.antiga && r.publica && !r.parametros, 'a atualização remove a cache anterior com parâmetros e instala a página pública');
    const online = await page.goto(base + query);
    await page.locator('#tabs button').last().waitFor();
    await page.evaluate(async query => {
      await fetch('style.css' + query);
      history.replaceState(null, '', location.pathname);
    }, query);
    r = await check();
    ok(online.fromServiceWorker() && !r.parametros, 'nem a navegação nem o pedido de recurso guardam endereços com parâmetros');
    await ctx.setOffline(true);
    const offline = await page.goto(base + 'index.html' + query, { waitUntil: 'domcontentloaded' });
    await page.locator('#tabs button').last().waitFor();
    r = await check();
    ok(offline.fromServiceWorker() && !r.parametros && r.publica, 'sem rede, uma ligação com parâmetros reabre a página pública sem guardar a ligação');
    ok(!external.some(h => /zgo\.at|goatcounter|facebook/.test(h)) && !errors.length,
      'sem pedidos de medição nem erros de página nas navegações de teste');
  } finally { await ctx.close(); }
};
