// A nuvem: abre (a partir da ilha do «Hoje»), responde com frases gravadas, regista só depois de confirmar, mostra ajuda num pedido a sério.
const { open, state, saved, ok } = require('./lib');

// Sem microfone nem som: regista as gravações tocadas e termina-as logo.
const FAKE_AUDIO = `
  delete window.SpeechRecognition; delete window.webkitSpeechRecognition;
  window.__aud = [];
  HTMLMediaElement.prototype.play = function () { const s = this.getAttribute('src') || this.src; window.__aud.push(s.split('/').pop());
    setTimeout(() => this.dispatchEvent(new Event('ended')), 200); return Promise.resolve(); };
  HTMLMediaElement.prototype.pause = function () {};`;

module.exports = async ({ browser, base }) => {
  const p = await open(browser, base, { st: state({ nuvemVoice: true }, 3), init: FAKE_AUDIO });
  ok(await p.locator('.nvdock').count() === 1 && await p.locator('#isleWorld button.islenv').count() === 1, 'a nuvem mora na ilha do Hoje (e a do canto espera)');
  await p.locator('#isleWorld button.islenv').dispatchEvent('click'); // a ilha flutua (nunca está «parada» para o Playwright)
  await p.waitForTimeout(800);
  ok(await p.locator('dialog.nvstage[open]').count() === 1, 'ao tocar abre-se em grande');

  const say = async text => {
    await p.evaluate(() => { window.__aud = []; });
    if (await p.locator('.nvtype').isHidden()) await p.locator('.nvwrite').first().click();
    await p.fill('.nvtype input', text);
    await p.press('.nvtype input', 'Enter');
    await p.waitForTimeout(2500);
    return p.evaluate(() => ({ text: document.querySelector('.nvsay p').textContent, aud: window.__aud.slice(),
      acts: [...document.querySelectorAll('.nvsayacts button, .nvsayacts a')].map(x => x.textContent) }));
  };
  const audioOk = async files => (await Promise.all(files.map(f => p.request.head(base + 'audio/nuvem/' + f).then(r => r.ok())))).every(Boolean);

  for (const [text, what] of [['Olá', 'olá'], ['estou cansada', 'cansaço'], ['quem és tu', 'quem és'], ['obrigada', 'obrigada']]) {
    const r = await say(text);
    ok(r.text.length > 10 && r.aud.length && await audioOk(r.aud), `«${text}»: responde (${what}) com gravação ${r.aud.join(',')}`);
  }

  const before = (await saved(p)).babies[0].log.length;
  let r = await say('ao almoço comeu cenoura e gostou');
  ok(/Percebi/.test(r.text), '«ao almoço comeu cenoura»: diz o que percebeu e pergunta');
  ok((await saved(p)).babies[0].log.length === before, 'ainda não guardou');
  r = await say('sim');
  const log = (await saved(p)).babies[0].log;
  ok(log.length === before + 1 && log[log.length - 1].food === 'carrot' && log[log.length - 1].meal === 'lunch', 'depois do «sim» guarda cenoura ao almoço');

  r = await say('ao jantar comeu brócolos');
  r = await say('não');
  ok((await saved(p)).babies[0].log.length === before + 1, 'depois do «não» não guarda');

  r = await say('já não aguento');
  ok(r.text.includes('SNS 24') && r.acts.some(a => /SNS/.test(a)) && r.acts.some(a => /112/.test(a)), 'pedido de ajuda a sério: mostra SNS 24 e 112');

  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();

  // Reduzir movimento: a nuvem fica parada.
  const q = await open(browser, base, { st: state({}, 3), init: FAKE_AUDIO, ctx: { reducedMotion: 'reduce' } });
  const moving = await q.evaluate(() => [...document.querySelectorAll('.nvdock, .nvdock *')].some(e => {
    const s = getComputedStyle(e); return s.animationName !== 'none' && parseFloat(s.animationDuration) > 0.02 && s.animationIterationCount === 'infinite'; }));
  ok(!moving, 'com «reduzir movimento» a nuvem não tem animações em ciclo');
  await q.context().close();
};
