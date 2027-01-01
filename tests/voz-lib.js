const { open, state, saved } = require('./lib');

const input = `
  // Simular também o carregamento. O descodificador nativo pode disparar um
  // erro de formato enquanto o leitor simulado ainda está a emitir um trecho.
  window.Audio = function () {
    const a = document.createElement('audio');
    Object.defineProperty(a, 'src', { value: '', writable: true });
    return a;
  };
  const test = window.__call = { active: null, overlap: false, taps: 0, clips: [], slow: false };
  document.addEventListener('click', e => { if (e.target.closest('.cvcall,.nvmic')) test.taps++; }, true);
  HTMLMediaElement.prototype.play = function () {
    test.clips.push(this.src);
    if (!test.slow) setTimeout(() => this.dispatchEvent(new Event('ended')), 35);
    else Object.defineProperty(this, 'paused', { configurable: true, value: false });
    return Promise.resolve();
  };
  HTMLMediaElement.prototype.pause = function () { if (this.paused === false) { delete this.paused; test.stopped = true; } };
  window.NuvemLocalSR = window.SpeechRecognition = window.webkitSpeechRecognition = class { get processLocally(){ return this.local; } set processLocally(v){ this.local = v; }
    start() { if (test.active) test.overlap = true; test.active = this; }
    stop() {
      if (test.active !== this) return;
      test.active = null;
      setTimeout(() => this.onend?.(), 0);
    }
    abort() { this.stop(); }
  };
`;
const send = (p, msg, cut = false) => p.evaluate(([text, interrupt]) => {
  const call = window.__call, mic = call.active;
  if (!mic || mic.interimResults === interrupt || mic.lang !== 'pt-PT') throw Error('A escuta esperada não está ativa para «' + text + '».');
  call.clips.length = 0;
  mic.onresult({ results: [Object.assign([{ transcript: text }], { isFinal: true })] });
  if (!interrupt) mic.stop();
}, [msg, cut]);
const ready = p => p.waitForFunction(() => window.__call.active?.interimResults === true);
const say = async (p, msg) => { await send(p, msg); await ready(p); };
const log = async p => (await saved(p)).babies[0].log;
const clips = p => p.evaluate(() => window.__call.clips.map(f => f.split('/').pop().split('.')[0]).join(' '));
const session = async (browser, base, extra = {}) => {
  const p = await open(browser, base, { st: state({ nuvemVoice: true }, 0), init: input, wait: 450, ...extra });
  p.setDefaultTimeout(10500);
  await p.locator('.wtop .cvcall').click();
  await ready(p);
  return p;
};

module.exports = { input, session, ready, say, send, log, clips };
