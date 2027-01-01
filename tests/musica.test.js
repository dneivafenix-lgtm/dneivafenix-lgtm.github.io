// Música de fundo: desligada por omissão (sem descarregar nada), o «♪» redondo no topo do «Hoje» e o interruptor das Definições
// (sempre iguais), a escolha guardada, a subida suave, a voz da nuvem primeiro (a música baixa e volta), calada enquanto o microfone
// ouve, a 40 % a respirar, parada com a app escondida, mais baixa de noite, sem WebAudio (volume do elemento) e os 4 idiomas.
const { open, state, ok } = require('./lib');

// Guarda o nó de ganho da música (window.__g) para medir o nível de verdade.
const SPY = `(() => { const AC = window.AudioContext; if (!AC) return; const cg = AC.prototype.createGain;
  AC.prototype.createGain = function () { const g = cg.call(this); window.__g = g; return g; }; })();`;
// As gravações da nuvem «tocam» 1,5 s sem som (a música toca a sério); o microfone de mentira ouve durante 1,5 s.
const FAKE = `
  window.__aud = [];
  const play0 = HTMLMediaElement.prototype.play, pause0 = HTMLMediaElement.prototype.pause;
  HTMLMediaElement.prototype.play = function () {
    const s = this.getAttribute('src') || this.src || '';
    if (!/audio\\/nuvem\\//.test(s)) return play0.call(this);
    window.__aud.push(s.split('/').pop()); clearTimeout(this.__t);
    setTimeout(() => this.dispatchEvent(new Event('playing')), 20);
    this.__t = setTimeout(() => this.dispatchEvent(new Event('ended')), 1500); return Promise.resolve();
  };
  HTMLMediaElement.prototype.pause = function () {
    if (this.id === 'musica') return pause0.call(this);
    if (this.__t) { clearTimeout(this.__t); this.__t = 0; this.dispatchEvent(new Event('pause')); }
  };
  class FakeSR { start() { setTimeout(() => { if (this.onend) this.onend(); }, 1500); } stop() {} abort() {} }
  window.SpeechRecognition = window.webkitSpeechRecognition = FakeSR; FakeSR.prototype.processLocally = false;`;
const at = h => `(() => { const T = new Date(); T.setHours(${h}, 10, 0, 0); const T0 = T.getTime(), D0 = Date.now(), RD = Date; window.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [T0 + (RD.now() - D0)])); } static now() { return T0 + (RD.now() - D0); } }; })();`;
const ON = `localStorage.setItem('pn-musica', '1');`;

module.exports = async ({ browser, base }) => {
  // O estado da música: o que a app diz, se o elemento toca e o ganho medido.
  const mus = q => q.evaluate(() => {
    const a = document.getElementById('musica');
    return { st: document.body.dataset.musica, lvl: +document.body.dataset.musicaLevel, el: !!a, paused: a ? a.paused : true,
      gain: window.__g ? +window.__g.gain.value.toFixed(3) : null, vol: a ? +a.volume.toFixed(3) : null,
      btn: (document.querySelector('.wtop .musbtn') || {}).ariaPressed || null };
  });
  const mp3 = [];

  // 1. Desligada por omissão: nada toca nem descarrega; o «♪» redondo de 44 px no topo, entre a pílula e o «Decorar».
  // navigator.audioSession (iOS 17) não existe no Chromium: um falso, para ver que a música pede o modo «reprodução».
  const SESSION = `navigator.audioSession = { type: 'auto' };`;
  let q = await open(browser, base, { st: state({}, 5), init: SPY + SESSION + at(12), wait: 1800 });
  q.on('request', r => { if (/cloud-drift/.test(r.url())) mp3.push(r.url()); });
  let m = await mus(q);
  ok(m.st === 'off' && !m.el && m.btn === 'false' && !mp3.length, 'desligada por omissão: sem elemento de áudio, sem descarregar a música, «♪» com aria-pressed=false');
  const bar = await q.evaluate(() => {
    const r = s => document.querySelector(s).getBoundingClientRect(), b = r('.wtop .musbtn'), d = r('.wtop .decopill'), p = r('.wtop .wpill');
    const btn = document.querySelector('.wtop .musbtn');
    return { size: Math.round(b.width) === 44 && Math.round(b.height) === 44, order: p.right <= b.left + 1 && b.right <= d.left + 1 && Math.abs(b.top - d.top) < 2,
      label: btn.getAttribute('aria-label'), txt: btn.textContent.trim(), wide: document.documentElement.scrollWidth - innerWidth };
  });
  ok(bar.size && bar.order && bar.label === 'Música de fundo' && bar.txt === '♪' && bar.wide <= 0, '«♪» redondo de 44 px, à esquerda do «Decorar» e à direita da pílula, com o nome «Música de fundo» ' + JSON.stringify(bar));

  // 2. Ligar: começa a tocar e sobe devagar (a meio da subida ainda vai baixo; no fim fica em 0,55).
  await q.locator('.wtop .musbtn').click(); await q.waitForTimeout(400);
  const mid = await mus(q);
  await q.waitForTimeout(2400);
  m = await mus(q);
  ok(m.btn === 'true' && m.el && !m.paused && m.st === 'on' && mp3.length > 0, 'ligar no «♪»: o elemento toca e a música descarrega só agora ' + JSON.stringify(m));
  ok(await q.evaluate(() => navigator.audioSession.type) === 'playback', 'ligar pede ao iPhone o modo «reprodução» (toca mesmo com o botão do silêncio)');
  ok(mid.gain !== null && mid.gain < 0.4 && m.gain > 0.5 && m.gain <= 0.56 && m.lvl === 0.55, `sobe devagar (${mid.gain} → ${m.gain}) até ao nível base`);
  ok(await q.evaluate(() => localStorage.getItem('pn-musica') === '1'), 'a escolha fica guardada (pn-musica)');

  // 3. A escolha lembra-se ao abrir outra vez: espera por um toque (o iPhone pede-o) e começa no primeiro.
  await q.reload(); await q.waitForTimeout(1500);
  m = await mus(q);
  ok(m.btn === 'true' && m.st === 'wait' && !m.el, 'ao abrir outra vez: «♪» ligado, à espera do primeiro toque (sem tocar sozinha)');
  await q.locator('.wtop .wpill').click(); await q.waitForTimeout(2500);
  m = await mus(q);
  ok(m.st === 'on' && !m.paused && m.gain > 0.5, 'no primeiro toque (na pílula do bebé) começa a tocar ' + JSON.stringify(m));

  // 4. App escondida: desce e pára; ao voltar, recomeça.
  const vis = (hidden) => q.evaluate(h => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => h ? 'hidden' : 'visible' });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
  await vis(true); await q.waitForTimeout(700);
  m = await mus(q);
  ok(m.paused && m.st === 'wait' && m.gain < 0.05, 'com a app escondida, a música desce e pára ' + JSON.stringify(m));
  await vis(false); await q.waitForTimeout(2500);
  m = await mus(q);
  ok(!m.paused && m.st === 'on' && m.gain > 0.5, 'ao voltar, recomeça com a subida suave');

  // 5. As Definições mostram o mesmo e desligam: o «♪» também fica desligado.
  await q.locator('#tabs button', { hasText: 'Definições' }).click(); await q.waitForTimeout(500);
  const sw = q.locator('.musswitch input');
  ok(await sw.count() === 1 && await sw.isChecked() && await sw.getAttribute('role') === 'switch'
    && /Música de fundo/.test(await q.locator('.card', { has: sw }).innerText()), 'Definições: cartão «Música de fundo» com o interruptor ligado');
  await sw.click(); await q.waitForTimeout(1000);
  m = await mus(q);
  ok(!(await sw.isChecked()) && m.st === 'off' && m.paused && await q.evaluate(() => !localStorage.getItem('pn-musica')), 'desligar nas Definições: desce e pára, e a escolha fica guardada');
  ok(await q.evaluate(() => navigator.audioSession.type) === 'auto', 'desligar devolve o modo normal do som');
  await q.locator('#tabs button', { hasText: 'Hoje' }).click(); await q.waitForTimeout(800);
  ok((await mus(q)).btn === 'false', 'o «♪» do «Hoje» mostra o mesmo (desligado)');
  await q.locator('.wtop .musbtn').click(); await q.waitForTimeout(300);
  await q.locator('#tabs button', { hasText: 'Definições' }).click(); await q.waitForTimeout(400);
  ok(await q.locator('.musswitch input').isChecked(), 'ligar no «♪» liga também o interruptor das Definições');
  ok(!q.errs.length, 'sem erros de JavaScript nem ficheiros em falta ' + q.errs.join(' '));
  await q.context().close();

  // 6. A voz vem primeiro: a nuvem fala (gravação) e a música baixa para um quarto; volta quando ela acaba.
  q = await open(browser, base, { st: state({ nuvemVoice: true }, 3), init: SPY + FAKE + at(12) + ON, wait: 1500 });
  await q.locator('.wtop .wpill').click(); await q.waitForTimeout(2500);
  const before = await mus(q);
  await q.locator('#isleWorld .islenv').dispatchEvent('click');
  let duck = null;
  for (let i = 0; i < 20 && !duck; i++) { await q.waitForTimeout(150); const x = await mus(q); if (x.st === 'duck') duck = x; }
  await q.waitForTimeout(700);
  const low = await mus(q);
  ok(before.st === 'on' && duck && (await q.evaluate(() => window.__aud.length)) > 0, 'a nuvem fala com uma gravação e a música passa a «duck»');
  ok(low.gain !== null && low.gain < 0.16 && low.gain > 0.1, `enquanto ela fala, a música fica a cerca de 25 % (${before.gain} → ${low.gain})`);
  let back = null;
  for (let i = 0; i < 30 && !back; i++) { await q.waitForTimeout(200); const x = await mus(q); if (x.st === 'on' && x.gain > 0.45) back = x; }
  ok(!!back && !back.paused, 'quando ela acaba, a música volta devagar ao nível de antes');

  // 7. Microfone: enquanto ouve, a música cala-se; depois volta.
  await q.locator('.cvpanel .montemic').click(); await q.waitForTimeout(700);
  m = await mus(q);
  ok(m.st === 'quiet' && m.gain < 0.02 && !m.paused, 'enquanto o microfone ouve, a música fica calada (sem parar) ' + JSON.stringify(m));
  back = null;
  for (let i = 0; i < 30 && !back; i++) { await q.waitForTimeout(200); const x = await mus(q); if (x.st === 'on' && x.gain > 0.3) back = x; }
  ok(!!back, 'quando o microfone pára, a música volta');

  // 8. Respirar com a nuvem: a música fica, a 40 %, e volta ao sair da conversa.
  await q.locator('.cvpanel .montebreath').click(); await q.waitForTimeout(1500);
  m = await mus(q);
  ok(m.st === 'breath' && m.gain > 0.19 && m.gain < 0.25 && !m.paused, `a respirar, a música fica mais baixa (${m.gain}), mesmo com a nuvem a falar`);
  await q.keyboard.press('Escape'); await q.waitForTimeout(2500);
  m = await mus(q);
  ok(m.st === 'on' && m.gain > 0.45, 'ao sair da conversa, volta ao nível normal ' + JSON.stringify(m));
  ok(!q.errs.length, 'sem erros de JavaScript na conversa com música ' + q.errs.join(' '));
  await q.context().close();

  // 9. De noite (23h) um pouco mais baixa.
  q = await open(browser, base, { st: state({}, 3), init: SPY + at(23) + ON, wait: 1500 });
  await q.locator('.wtop .wpill').click(); await q.waitForTimeout(2600);
  m = await mus(q);
  ok(m.lvl === 0.39 && m.gain > 0.35 && m.gain < 0.4, `de noite fica a 70 % (${m.gain}) ` + JSON.stringify(m));
  await q.context().close();

  // 10. Sem WebAudio: o volume do próprio elemento.
  q = await open(browser, base, { st: state({}, 3), init: 'delete window.AudioContext; delete window.webkitAudioContext;' + at(12), wait: 1500 });
  await q.locator('.wtop .musbtn').click(); await q.waitForTimeout(2600);
  m = await mus(q);
  ok(!m.paused && m.vol > 0.5 && m.vol <= 0.56 && !q.errs.length, `sem WebAudio, sobe pelo volume do elemento (${m.vol})`);
  await q.context().close();

  // 11. Os 4 idiomas: o nome do «♪» e o cartão das Definições traduzidos; o topo cabe no iPhone SE.
  const NAMES = { pt: 'Música de fundo', en: 'Background music', es: 'Música de fondo', fr: 'Musique de fond' };
  for (const lang of Object.keys(NAMES)) {
    q = await open(browser, base, { st: state({ lang }, 3), device: 'iPhone SE', wait: 1200 });
    const r = await q.evaluate(() => {
      const g = s => document.querySelector(s).getBoundingClientRect(), b = g('.wtop .musbtn'), d = g('.wtop .decopill'), p = g('.wtop .wpill');
      return { label: document.querySelector('.wtop .musbtn').getAttribute('aria-label'), fits: p.right <= b.left + 1 && b.right <= d.left + 1 && d.right <= innerWidth,
        wide: document.documentElement.scrollWidth - innerWidth };
    });
    await q.locator('#tabs button').last().click(); await q.waitForTimeout(400); // Definições (o último separador)
    const card = await q.locator('.card', { has: q.locator('.musswitch') }).innerText().catch(() => '');
    ok(r.label === NAMES[lang] && r.fits && r.wide <= 0 && card.includes(NAMES[lang]) && !/undefined/.test(card) && !q.errs.length,
      `${lang}: «${r.label}» no «♪» e nas Definições, e o topo cabe no iPhone SE`);
    await q.context().close();
  }
};
