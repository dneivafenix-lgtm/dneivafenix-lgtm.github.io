// Offline: serve da rede quando há ligação, da cache quando não há.
const CACHE = 'pn-diary-v233';
const FILES = ['./', 'index.html', 'style.css', 'gate.js', 'config.js', 'i18n.js', 'foods.js', 'food-photos.js', 'serve.pt.js', 'serve.en.js', 'serve.es.js', 'serve.fr.js', 'serve-photos.js', 'food-info.pt.js', 'food-info.en.js', 'food-info.es.js', 'food-info.fr.js', 'guides.pt.js', 'guides.en.js', 'guides.es.js', 'guides.fr.js', 'legal.pt.js', 'legal.en.js', 'legal.es.js', 'legal.fr.js', 'credits.js', 'recipes.js', 'recipe-photos.js', 'recipes.en.js', 'recipes.es.js', 'recipes.fr.js', 'nuvem.js', 'nuvem-companhia.js', 'nuvem-livre.js', 'nuvem-env.js', 'ilha.js', 'nuvem-olhar.js', 'nuvem-rotinas.js', 'fauna.js', 'app.js', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'img/diario-fundo.jpg', 'manifest.webmanifest', 'fonts/dm-sans-latin-wght-normal.woff2', 'fonts/dm-sans-latin-ext-wght-normal.woff2', 'fonts/manrope-latin-wght-normal.woff2', 'fonts/manrope-latin-ext-wght-normal.woff2', 'fonts/caveat-latin-wght-normal.woff2', 'fonts/caveat-latin-ext-wght-normal.woff2', 'fonts/gilda-display-latin-400-normal.woff2', 'fonts/gilda-display-latin-ext-400-normal.woff2', 'img/nuvens-700.webp', 'img/nuvens-1400.webp'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
const publicFiles = new Set(FILES.map(f => new URL(f, self.registration.scope).href));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const versions = (await caches.keys()).filter(k => /^pn-diary-v\d+$/.test(k) && k !== CACHE);
  await Promise.all(versions.map(k => caches.delete(k)));
  const cache = await caches.open(CACHE);
  await Promise.all((await cache.keys()).filter(r => new URL(r.url).search).map(r => cache.delete(r)));
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const clean = new URL(url); clean.search = ''; clean.hash = '';
  const isPublic = publicFiles.has(clean.href);
  // A conta regressa ao endereço da app com parâmetros. Nunca guardar a navegação
  // ou a resposta. Sem rede, só usar o ficheiro público já instalado, sem parâmetros.
  if (url.search) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }).catch(async () =>
      (isPublic && await (await caches.open(CACHE)).match(clean.href)) || Response.error()));
    return;
  }
  // O navegador gere os pedidos parciais da música.
  if (url.pathname.includes('/audio/musica/')) return;
  const media = url.pathname.includes('/img/') || url.pathname.includes('/audio/');
  if (!isPublic && !media) return;
  e.respondWith((async () => {
    // Uma falha da cache não deve impedir o acesso pela rede.
    const cache = await caches.open(CACHE).catch(() => null);
    const cached = async () => cache && cache.match(clean.href).catch(() => null);
    if (media) {
      const hit = await cached();
      if (hit) return hit;
    }
    let response;
    try { response = await fetch(e.request, media ? {} : { cache: 'no-cache' }); }
    catch { return (await cached()) || Response.error(); }
    if (cache && response.ok && !response.redirected && response.status !== 206) {
      await cache.put(clean.href, response.clone()).catch(() => {});
    }
    return response;
  })());
});

// O worker consegue enumerar as janelas da app, até as abertas antes da atualização.
// Só circulam mensagens de versão. Não se lê nem transmite conteúdo do diário.
self.addEventListener('message', event => {
  if (event.data !== 'pn:diary-windows' || !event.ports[0] || !event.source) return;
  const isCurrent = client => new Promise(resolve => {
    const channel = new MessageChannel();
    const done = value => { clearTimeout(timer); channel.port1.close(); resolve(value); };
    const timer = setTimeout(() => done(false), 1200);
    channel.port1.onmessage = e => done(e.data === 'pn:diary-safe');
    try { client.postMessage('pn:diary-check', [channel.port2]); } catch { done(false); }
  });
  const scope = new URL(self.registration.scope).pathname;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const other = list.filter(client => client.id !== event.source.id &&
      [scope, scope + 'index.html'].includes(new URL(client.url).pathname));
    return Promise.all(other.map(isCurrent));
  }).then(replies => event.ports[0].postMessage(replies.every(Boolean) ? 'ready' : 'busy')));
});
