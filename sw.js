// Offline: serve da rede quando há ligação, da cache quando não há.
const CACHE = 'pn-diary-v136';
const FILES = ['./', 'index.html', 'style.css', 'gate.js', 'config.js', 'i18n.js', 'foods.js', 'food-photos.js', 'serve.pt.js', 'serve.en.js', 'serve.es.js', 'serve.fr.js', 'serve-photos.js', 'food-info.pt.js', 'food-info.en.js', 'food-info.es.js', 'food-info.fr.js', 'guides.pt.js', 'guides.en.js', 'guides.es.js', 'guides.fr.js', 'legal.pt.js', 'legal.en.js', 'legal.es.js', 'legal.fr.js', 'recipes.js', 'recipe-photos.js', 'recipes.en.js', 'recipes.es.js', 'recipes.fr.js', 'nuvem.js', 'nuvem-env.js', 'ilha.js', 'app.js', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'img/diario-fundo.jpg', 'manifest.webmanifest', 'fonts/dm-sans-latin-wght-normal.woff2', 'fonts/dm-sans-latin-ext-wght-normal.woff2', 'fonts/manrope-latin-wght-normal.woff2', 'fonts/manrope-latin-ext-wght-normal.woff2', 'fonts/caveat-latin-wght-normal.woff2', 'fonts/caveat-latin-ext-wght-normal.woff2', 'fonts/gilda-display-latin-400-normal.woff2', 'fonts/gilda-display-latin-ext-400-normal.woff2', 'img/nuvens-700.webp', 'img/nuvens-1400.webp'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Música de fundo (2 MB): não se guarda na instalação nem passa por aqui. O browser pede-a aos bocados (Range) e guarda-a na sua
  // própria cache; uma resposta inteira vinda da cache pode impedir o iPhone de a tocar. Sem rede, fica só sem música.
  if (url.pathname.includes('/audio/musica/')) return;
  // Fotos e gravações da nuvem: primeiro a cache, e só vai à rede na primeira vez que cada uma é vista.
  if (url.pathname.includes('/img/') || url.pathname.includes('/audio/')) {
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok) c.put(e.request, res.clone());
      return res;
    }))));
    return;
  }
  // Restantes ficheiros: a rede primeiro, confirmando sempre se há versão nova; a cache serve quando não há ligação.
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
