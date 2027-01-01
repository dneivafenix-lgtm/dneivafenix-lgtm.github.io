// Somente dados fictícios e leitores simulados. A primeira interação também tem de ser silenciosa.
const { open, state, saved, ok } = require('./lib');
const init = `
  const attempted = name => { sessionStorage.failed = name; };
  if (!sessionStorage.boot) { localStorage.setItem('pn-musica','1'); sessionStorage.boot = '1'; }
  HTMLMediaElement.prototype.play = function () { attempted('play'); return Promise.reject(Error()); };
  if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = () => { attempted('record'); return Promise.reject(Error()); };
  window.SpeechRecognition = window.webkitSpeechRecognition = class { get processLocally(){ return this.local; } set processLocally(v){ this.local = v; } start(){ attempted('mic'); } stop(){} };
  navigator.vibrate = () => attempted('vibrate');
  if (window.speechSynthesis) speechSynthesis.speak = () => attempted('speak');
`;
module.exports = async ({ browser, base }) => {
  const p = await open(browser, base, { st: state({ nuvemVoice: true }), init, path: '?nuvem=1', wait: 450,
    ctx: { viewport: { width: 320, height: 568 } } });
  p.setDefaultTimeout(6000);
  try {
    const rest = p.locator('.restbtn');
    ok(await p.locator('.cvcall').isVisible(), 'controlo inicial com microfone simulado');
    ok(await p.evaluate(() => { const b = document.querySelector('.wbtns').getBoundingClientRect();
      return b.left >= document.querySelector('.wpill').getBoundingClientRect().right && b.right <= innerWidth; }), 'quatro controlos no topo cabem a 320 px');
    await rest.tap();
    ok(await rest.getAttribute('aria-pressed') === 'true' && await p.locator('.musbtn').isDisabled(), 'a lua suspende a música ao primeiro toque');
    await p.reload(); await rest.waitFor();
    ok(!await p.locator('.cvcall').count() && await p.evaluate(() => localStorage.getItem('pn-descanso') === '1'), 'continua sem ditado depois de reabrir');
    await p.locator('#isleWorld .islenv').dispatchEvent('click');
    const field = p.locator('.cvpanel .nvtype input');
    await field.waitFor();
    ok(!await p.locator('.cvpanel .nvmic,.cvpanel .nvsound').count(), 'só escrita, mesmo com voz autorizada');
    await field.fill('Liga a tua voz'); await field.press('Enter'); await p.waitForTimeout(600);
    await field.fill('Ao almoço comeu morango'); await field.press('Enter'); await p.waitForTimeout(500);
    ok(await field.isVisible() && (await saved(p)).babies[0].log.length === 9, 'continua a aceitar texto sem guardar a refeição incompleta');
    await p.reload(); await p.locator('#tabs button').last().dispatchEvent('click');
    const sw = p.locator('.restswitch input');
    ok(await sw.isChecked() && await p.locator('.musswitch input').isDisabled(), 'Definições refletem o estado do Hoje');
    await sw.evaluate(i => i.click());
    ok(!await sw.isChecked() && (await saved(p)).nuvemVoice && await p.evaluate(() => localStorage.getItem('pn-musica') === '1'), 'ao sair preserva a preferência de voz e de música');
    await p.evaluate(() => {
      localStorage.setItem('pn-descanso', '1');
      window.dispatchEvent(new StorageEvent('storage', { key: 'pn-descanso', newValue: '1' }));
    });
    ok(await sw.isChecked() && await p.locator('.musswitch input').isDisabled(), 'uma alteração vinda de outra janela suspende também esta');
    await p.evaluate(() => {
      const set = Storage.prototype.removeItem;
      Storage.prototype.removeItem = function(key) { if (key === 'pn-descanso') throw Error('armazenamento indisponível'); return set.call(this, key); };
    });
    await sw.evaluate(i => i.click());
    ok(!await sw.isChecked() && /esta página/.test(await p.locator('#toast').innerText()), 'indica quando o aparelho não conserva a preferência');
    ok(await p.evaluate(() => !sessionStorage.failed), 'sem tentativa de som, vibração ou microfone');
    ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  } finally { await p.context().close(); }
};
