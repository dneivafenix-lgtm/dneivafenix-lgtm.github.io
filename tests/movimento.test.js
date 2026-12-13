// A nuvem viva: molas, gestos com sítio (festa, cócegas, dois toques, deslizar), boca ao ritmo da gravação,
// o requestAnimationFrame que pára sozinho, e nada disto com «reduzir movimento». O grosso no palco (a nuvem de peluche em grande,
// aberto pela nuvem do canto enquanto se decora: aí o ciclo do mundo está em pausa e conta-se o requestAnimationFrame só da nuvem);
// no fim, a nuvem de feltro do mundo, que sente o toque enquanto a conversa está aberta (e deixa de sentir quando fecha).
const { open, state, ok } = require('./lib');

const FAKE_AUDIO = `
  delete window.SpeechRecognition; delete window.webkitSpeechRecognition;
  window.__aud = [];
  HTMLMediaElement.prototype.play = function () { const s = this.getAttribute('src') || this.src; window.__aud.push(s.split('/').pop());
    Object.defineProperty(this, 'paused', { configurable: true, get: () => false });
    const t0 = performance.now(); Object.defineProperty(this, 'currentTime', { configurable: true, get: () => (performance.now() - t0) / 1000 });
    setTimeout(() => { Object.defineProperty(this, 'paused', { configurable: true, get: () => true }); this.dispatchEvent(new Event('ended')); }, 1500); return Promise.resolve(); };
  HTMLMediaElement.prototype.pause = function () {};`;
const NOON = `{ const D = Date, off = new D().setHours(12, 0, 0, 0) - D.now();
  window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } }; }`;
// Conta os pedidos de requestAnimationFrame (para ver se o ciclo da nuvem pára).
const RAF = `{ const r = window.requestAnimationFrame.bind(window); window.__raf = 0; window.requestAnimationFrame = f => { window.__raf++; return r(f); }; }`;

// O palco: a decorar, a nuvem do canto abre a janela só com a nuvem.
const palco = async (p, ms) => {
  await p.locator('.decopill').click(); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelector('.nvdock').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })));
  await p.waitForTimeout(ms);
};

module.exports = async ({ browser, base }) => {
  const p = await open(browser, base, { st: state({ nuvemVoice: true }, 3), init: FAKE_AUDIO + NOON + RAF });
  await palco(p, 3200);
  const spot = async (kx, ky) => { const b = await p.locator('.nvbig .nvchar').boundingBox(); return [b.x + b.width * kx, b.y + b.height * ky]; };
  const touch = () => p.evaluate(() => document.querySelector('.nvbig .nvchar').dataset.touch || '');
  const mood = () => p.evaluate(() => document.querySelector('.nvbig .nvchar').dataset.mood || '');
  const clear = () => p.evaluate(() => { delete document.querySelector('.nvbig .nvchar').dataset.touch; });
  const tf = () => p.evaluate(() => document.querySelector('.nvbig .nvchar').style.transform);

  // Festa na cabeça: um deslizar curto e lento na parte de cima.
  let [x, y] = await spot(.4, .25);
  await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 20, y + 2, { steps: 6 }); await p.waitForTimeout(450); await p.mouse.move(x + 45, y + 4, { steps: 6 });
  ok(/translate\([1-9]/.test(await tf()), 'com o dedo nela, a nuvem segue-o (com atraso)');
  await p.mouse.up(); await p.waitForTimeout(250);
  ok(await touch() === 'pat' && await mood() === 'happy', 'festa na cabeça: reconhece e fica contente');
  ok(await p.evaluate(() => document.activeElement !== document.querySelector('.nvtype input')), 'uma festa não é um toque: não começa a «falar»');
  await p.waitForTimeout(2600); await clear();

  // Festas contínuas (vai-e-vem): derrete-se, com a cara de carinho.
  [x, y] = await spot(.3, .3);
  await p.mouse.move(x, y); await p.mouse.down();
  for (let i = 0; i < 4; i++) { await p.mouse.move(x + 60, y, { steps: 8 }); await p.mouse.move(x, y, { steps: 8 }); }
  ok(await touch() === 'pet' && await mood() === 'care', 'festas de um lado para o outro: reconhece e fica com a cara de carinho ' + await touch() + ' ' + await mood());
  await p.mouse.up(); await p.waitForTimeout(2800); await clear();

  // Dedo parado na barriga: cócegas e riso.
  [x, y] = await spot(.5, .72);
  await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(600);
  ok(await touch() === 'tickle' && await mood() === 'happy', 'dedo parado na barriga: cócegas, fica a rir');
  await p.mouse.up(); await p.waitForTimeout(2600); await clear();

  // Dois toques: saltinho.
  [x, y] = await spot(.5, .45);
  await p.mouse.click(x, y); await p.waitForTimeout(120); await p.mouse.click(x, y);
  let up = 0; for (let i = 0; i < 8; i++) { await p.waitForTimeout(60); up = Math.min(up, +((await tf()).match(/translate\([^,]+, (-?[\d.]+)px/) || [0, 0])[1]); }
  ok(await touch() === 'double', 'dois toques: reconhece');
  ok(up < -8, `e dá um saltinho (sobe ${Math.round(-up)} px)`);
  await p.waitForTimeout(1500); await clear();

  // Deslizar rápido: cambalhota.
  [x, y] = await spot(.2, .5);
  await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 150, y, { steps: 3 }); await p.mouse.up(); await p.waitForTimeout(200);
  ok(await touch() === 'flick', 'deslizar rápido: reconhece (cambalhota)');
  await p.waitForTimeout(1600);

  // Depois de largada, as molas assentam e o ciclo pára (um único requestAnimationFrame, que não fica a correr).
  await p.waitForTimeout(2500);
  // Um olhar ou um gesto sozinho pode acordar o ciclo por instantes; conta a janela mais calma de três.
  let idle = 99;
  for (let i = 0; i < 3 && idle > 2; i++) { const a = await p.evaluate(() => window.__raf); await p.waitForTimeout(900); idle = Math.min(idle, await p.evaluate(() => window.__raf) - a); }
  ok(idle <= 2, `parada, a nuvem não gasta: o ciclo de animação pára (${idle} pedidos em 0,9 s)`);
  ok(/translate\(0px, 0px\) rotate\(0deg\) scale\(1, 1\)/.test(await tf()), 'e volta exatamente ao sítio');

  // A falar com gravação: a boca segue o volume (nuvem-env.js) e o ciclo corre só enquanto fala.
  if (await p.locator('.nvtype').isHidden()) await p.locator('.nvwrite').first().click();
  await p.fill('.nvtype input', 'quem és tu'); await p.press('.nvtype input', 'Enter'); await p.waitForTimeout(1100);
  const talk = await p.evaluate(() => { const c = document.querySelector('.nvbig .nvchar'); return { env: c.classList.contains('env'), mood: c.dataset.mood, mouth: c.style.getPropertyValue('--mouth'), amp: c.style.getPropertyValue('--amp'), aud: window.__aud.slice(-1)[0] }; });
  ok(talk.env && talk.mood === 'talk' && /^[01]$/.test(talk.mouth) && talk.amp !== '' && /chat-who/.test(talk.aud), 'a falar: a boca e o corpo seguem o volume da gravação');
  const envs = await p.evaluate(() => { const e = window.DiaryNuvemEnv; return { n: Object.keys(e.clips).length, who: (e.clips['chat-who-1'] || '').length }; });
  ok(envs.n >= 148 && envs.who > 20, `nuvem-env.js tem o volume das ${envs.n} gravações`);
  await p.waitForTimeout(3500);
  const c1 = await p.evaluate(() => window.__raf); await p.waitForTimeout(900); const c2 = await p.evaluate(() => window.__raf);
  ok(c2 - c1 <= 2 && !(await p.evaluate(() => document.querySelector('.nvbig .nvchar').classList.contains('env'))), 'quando acaba de falar, o ciclo volta a parar');

  // Separador escondido: nada corre.
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  [x, y] = await spot(.5, .45);
  const h1 = await p.evaluate(() => window.__raf);
  await p.evaluate(([px, py]) => document.querySelector('.nvbig').dispatchEvent(new PointerEvent('pointerdown', { clientX: px, clientY: py, bubbles: true, pointerId: 7 })), [x, y]);
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => window.__raf) - h1 <= 1, 'com o separador escondido, o ciclo não corre');
  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();

  // Um toque simples continua a ser «falar» (sem microfone, abre a escrita).
  const t1 = await open(browser, base, { st: state({}, 3), init: FAKE_AUDIO + NOON });
  await palco(t1, 3000);
  await t1.locator('.nvbig').click(); await t1.waitForTimeout(400);
  ok(await t1.evaluate(() => document.activeElement === document.querySelector('.nvtype input')), 'um toque simples continua a ser «falar» (sem microfone, vai para a escrita)');
  await t1.context().close();

  // «Reduzir movimento»: fica parada. Nenhum gesto, nenhuma mola, nenhum ciclo.
  const q = await open(browser, base, { st: state({ nuvemVoice: true }, 3), init: FAKE_AUDIO + NOON + RAF, ctx: { reducedMotion: 'reduce' } });
  await palco(q, 1500);
  const r0 = await q.evaluate(() => window.__raf);
  const bb = await q.locator('.nvbig .nvchar').boundingBox();
  await q.mouse.move(bb.x + bb.width * .3, bb.y + bb.height * .3); await q.mouse.down();
  for (let i = 0; i < 4; i++) { await q.mouse.move(bb.x + bb.width * .6, bb.y + bb.height * .3, { steps: 6 }); await q.mouse.move(bb.x + bb.width * .3, bb.y + bb.height * .3, { steps: 6 }); }
  await q.mouse.up(); await q.waitForTimeout(400);
  const calm = await q.evaluate(() => { const c = document.querySelector('.nvbig .nvchar'); return { touch: c.dataset.touch || '', live: c.classList.contains('live'), tf: c.style.transform, blink: !!document.querySelector('.nvchar.blink') }; });
  ok(!calm.touch && !calm.live && !calm.tf && !calm.blink && await q.evaluate(() => window.__raf) - r0 <= 1, 'com «reduzir movimento»: sem gestos, sem molas e sem ciclo de animação');
  ok(!q.errs.length, 'sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // No mundo: a nuvem de feltro da clareira sente o toque enquanto a conversa está aberta; ao voltar à ilha, deixa de sentir.
  const w = await open(browser, base, { st: state({}, 3), init: FAKE_AUDIO + NOON });
  await w.locator('#isleWorld button.islenv').dispatchEvent('click'); await w.waitForTimeout(2600);
  const wc = '#isleWorld .islenv .nvchar';
  const wspot = async (kx, ky) => { const b = await w.locator(wc).boundingBox(); return [b.x + b.width * kx, b.y + b.height * ky]; };
  const wtouch = () => w.evaluate(c => document.querySelector(c).dataset.touch || '', wc);
  ok(await w.evaluate(() => document.body.dataset.zone) === 'conversa' && await w.locator('#isleWorld .islenv.nvtouch').count() === 1, 'mundo: na conversa, a nuvem do mapa sente o toque');
  [x, y] = await wspot(.5, .62);
  await w.mouse.click(x, y); await w.waitForTimeout(120); await w.mouse.click(x, y);
  up = 0; for (let i = 0; i < 8; i++) { await w.waitForTimeout(60); up = Math.min(up, +((await w.evaluate(c => document.querySelector(c).style.transform, wc)).match(/translate\([^,]+, (-?[\d.]+)px/) || [0, 0])[1]); }
  ok(await wtouch() === 'double' && up < -4, `mundo: dois toques dão um saltinho de mola (sobe ${Math.round(-up)} px)`);
  await w.waitForTimeout(1500);
  await w.evaluate(c => { delete document.querySelector(c).dataset.touch; }, wc);
  [x, y] = await wspot(.5, .72);
  await w.mouse.move(x, y); await w.mouse.down(); await w.waitForTimeout(600); await w.mouse.up();
  ok(await wtouch() === 'tickle', 'mundo: dedo parado na barriga, cócegas');
  await w.waitForTimeout(2200);
  await w.keyboard.press('Escape'); await w.waitForTimeout(1200);
  await w.evaluate(c => { delete document.querySelector(c).dataset.touch; }, wc);
  ok(!(await w.evaluate(() => document.body.dataset.zone)) && !(await w.locator('#isleWorld .islenv.nvtouch').count()), 'mundo: fora da conversa, a nuvem já não tem os gestos (volta a ser só tocar para conversar)');
  [x, y] = await wspot(.5, .72);
  await w.mouse.move(x, y); await w.mouse.down(); await w.waitForTimeout(600); await w.mouse.up(); await w.waitForTimeout(300);
  ok(await wtouch() === '', 'mundo: depois de fechar, os ouvintes dos gestos saíram');
  ok(!w.errs.length, 'mundo: sem erros ' + w.errs.join(' | '));
  await w.context().close();
};
