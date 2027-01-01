// Ferramentas comuns aos testes: servidor local, estado de exemplo, abrir a app num telemóvel e contar resultados.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };

// Serve a pasta do repositório como o GitHub Pages (só ficheiros, sem listar pastas).
const serve = () => new Promise(res => {
  const srv = http.createServer((req, out) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { out.writeHead(404); out.end(); return; }
    out.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
    if (req.method === 'HEAD') out.end(); else fs.createReadStream(f).pipe(out);
  });
  srv.listen(0, '127.0.0.1', () => res({ srv, base: `http://127.0.0.1:${srv.address().port}/` }));
});

const iso = d => d.toISOString().slice(0, 10);
const FOODS = ['carrot', 'pumpkin', 'sweetpotato', 'broccoli', 'banana', 'apple', 'pear', 'avocado', 'oats'];

// Estado de uma mãe que já fez o arranque, com `n` refeições nos últimos dias. `extra` substitui campos.
const state = (extra = {}, n = 9) => {
  const log = FOODS.slice(0, n).map((f, i) => ({ id: 'x' + i, food: f, date: iso(new Date(Date.now() - (9 - i) * 864e5)), like: 1,
    reaction: false, checked: true, note: '', meal: 'lunch', recipe: null }));
  return Object.assign({ lang: 'pt', onboarded: true, goals: [], started: true, hideStart: true, since: iso(new Date(Date.now() - 20 * 864e5)),
    inviteAt: Date.now() + 9e9, backupAt: Date.now(), backupAsk: Date.now(), installAsk: Date.now(), shopHide: Date.now() + 9e9, dots: {},
    favFoods: [], favRecipes: [],
    babies: [{ id: 'b1', name: 'Tomás', birth: '2026-03-25', log, plan: {}, notes: {}, journal: [], jmoods: {}, method: 'both', premature: false,
      eczema: false, diet: '', avoid: [], marcos: [], prizes: [], bought: { week: '', lines: [] } }], current: 'b1' }, extra);
};

// Abre a app num telemóvel. `st` = estado (null = primeira vez), `init` = código a correr antes da página.
// A página guarda os erros em `page.errs` (erros de JavaScript e ficheiros que faltam).
// Escolhas antigas para testar a migração de instalações anteriores.
// `time`: hora fixa do relógio da página (ex.: a meio da tarde, para a nuvem não estar a dormir).
const open = async (browser, base, { device = 'iPhone 13', st = state(), init = '', nuvemIntro = false, entrance = false, wait = 1500, ctx: ctxOpts = {}, health = true, consent = 'no', path = '', time = null } = {}) => {
  const { devices } = require('playwright');
  const ctx = await browser.newContext({ ...devices[device], locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block', ...ctxOpts });
  await ctx.route(/goatcounter|gc\.zgo\.at/, r => r.abort());
  await ctx.route(/connect\.facebook\.net/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: 'window.__fbLoaded = (window.__fbLoaded || 0) + 1;' }));
  await ctx.addInitScript(([s, intro, consent, entrance, health]) => {
    if (sessionStorage.getItem('pn-test')) return;
    sessionStorage.setItem('pn-test', '1');
    // Os restantes cenários começam numa sessão já aberta. A entrada tem ensaios de arranque próprios.
    if (!entrance) sessionStorage.setItem('pn-entrada', '1');
    localStorage.clear();
    localStorage.setItem('pn-gate-ok', '1');
    if (s) localStorage.setItem('pn-food-diary', JSON.stringify(s));
    // Perfis já configurados. Os testes de primeira utilização usam health:false.
    if (health && s?.onboarded) for (const b of s.babies || []) {
      localStorage.setItem('pn-health-v1-' + b.id, JSON.stringify({ version: 1, at: Date.now(), lang: s.lang }));
    }
    if (consent) localStorage.setItem('pn-consent', consent);
    if (!intro) { localStorage.setItem('pn-nuvem-intro', '1'); localStorage.setItem('pn-nuvem-peek', '2099-01-01'); }
  }, [st, nuvemIntro, consent, entrance, health]);
  // Os testes contam com o dia (de noite a nuvem dorme, não diz a frase do dia nem passeia). Fora das 8h–20h, a página passa a ver
  // as 14h10 de hoje — a não ser que o próprio teste escolha a hora (`at(h)`, com setHours).
  if (!/setHours\(/.test(init)) await ctx.addInitScript(() => {
    const h = new Date().getHours(); if (h >= 8 && h < 20) return;
    const T = new Date(); T.setHours(14, 10, 0, 0); const T0 = T.getTime(), D0 = Date.now(), RD = Date;
    window.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [T0 + (RD.now() - D0)])); } static now() { return T0 + (RD.now() - D0); } };
  });
  if (init) await ctx.addInitScript(init);
  if (time) await ctx.clock.setFixedTime(time);
  const page = await ctx.newPage();
  page.errs = [];
  page.on('pageerror', e => page.errs.push(e.message));
  page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(base)) page.errs.push(r.status() + ' ' + r.url().slice(base.length)); });
  page.fb = [];
  page.on('request', r => { if (/facebook/.test(r.url())) page.fb.push(r.url()); });
  await page.goto(base + path);
  await page.waitForTimeout(wait);
  return page;
};

// Texto do painel de baixo («sheet»), ou '' se estiver fechado.
const sheet = page => page.evaluate(() => { const s = document.getElementById('sheet'); return s && s.open ? s.innerText : ''; });
const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem('pn-food-diary') || 'null'));

// Contagem dos resultados.
const result = { ok: 0, fail: 0, failed: [] };
const ok = (cond, msg) => {
  if (cond) result.ok++; else { result.fail++; result.failed.push(msg); }
  console.log((cond ? '  ✓ ' : '  ✗ ') + msg);
  return !!cond;
};

// Na segunda-feira, o primeiro dia da semana já é hoje. Procurar um dia
// anterior no calendário real, incluindo a viragem de mês.
const pickPastDay = async page => {
  const past = page.locator('#sheet .cday:enabled:not(.today)');
  if (!await past.count()) {
    await page.locator('#sheet .calweek .caltoday').click();
    await page.locator('#sheet .calgrid').waitFor();
    if (!await past.count()) await page.locator('#sheet .calhead button').first().click();
  }
  await past.first().click();
};

// Fora de «Explorar», tocar na própria ilustração. Trazer as ilhas afastadas
// para o ecrã antes do toque e evitar objetos que respondem por cima do sítio.
const tapMap = async (page, key) => {
  const target = page.locator(`#isleWorld :is(.isleplace[data-z="${key}"], .isleisle[data-i="${key}"])`);
  await target.waitFor({ state: 'visible' });
  const point = await target.evaluate(async button => {
    const world = button.closest('#isleWorld');
    for (let i = 0; i < 6; i++) {
      const r = button.getBoundingClientRect();
      const samples = [.5, .28, .72, .12, .88];
      for (const fx of samples) for (const fy of samples) {
        const x = Math.round(r.left + fx * r.width), y = Math.round(r.top + fy * r.height);
        if (x > 12 && x < innerWidth - 12 && y > 12 && y < innerHeight - 12 &&
            button.contains(document.elementFromPoint(x, y))) return { x, y };
      }
      const dx = Math.max(-.8 * innerWidth, Math.min(.8 * innerWidth, innerWidth / 2 - r.left - r.width / 2));
      const dy = Math.max(-.5 * innerHeight, Math.min(.5 * innerHeight, innerHeight * .42 - r.top - r.height / 2));
      const move = (type, f) => (type === 'pointerdown' ? world : window).dispatchEvent(new PointerEvent(type, {
        pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true,
        clientX: innerWidth / 2 + dx * (f - .5), clientY: innerHeight * .42 + dy * (f - .5)
      }));
      move('pointerdown', 0);
      move('pointermove', .5);
      move('pointermove', 1);
      await new Promise(resolve => setTimeout(resolve, 120)); // largar sem balanço
      move('pointerup', 1);
      await new Promise(resolve => requestAnimationFrame(resolve));
    }
  });
  if (!point) throw Error('Não há uma área livre para tocar em ' + key);
  await page.touchscreen.tap(point.x, point.y);
};

module.exports = { ROOT, pickPastDay, serve, state, open, sheet, saved, ok, result, iso, tapMap };
