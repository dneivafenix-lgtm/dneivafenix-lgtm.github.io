// A nuvem: abre (a partir da ilha do «Hoje», dentro do mundo; e no palco de sempre, onde o mundo não está), responde com frases gravadas,
// regista só depois de confirmar, mostra ajuda num pedido a sério. O resto da conversa no mundo: conversa.test.js.
const { open, state, saved, ok } = require('./lib');

// Sem microfone nem som: regista as gravações tocadas e termina-as logo.
const FAKE_AUDIO = `
  delete window.SpeechRecognition; delete window.webkitSpeechRecognition;
  window.__aud = [];
  HTMLMediaElement.prototype.play = function () { const s = this.getAttribute('src') || this.src; window.__aud.push(s.split('/').pop());
    setTimeout(() => this.dispatchEvent(new Event('ended')), 200); return Promise.resolve(); };
  HTMLMediaElement.prototype.pause = function () {};`;

module.exports = async ({ browser, base }) => {
  const audioOk = async (p, files) => (await Promise.all(files.map(f => p.request.head(base + 'audio/nuvem/' + f).then(r => r.ok())))).every(Boolean);
  // Escreve à nuvem (na conversa que estiver aberta: `box` = onde estão os botões, `bal` = o balão) e devolve a resposta.
  const talk = (p, box, bal) => async text => {
    await p.evaluate(() => { window.__aud = []; });
    if (await p.locator(box + ' .nvtype').isHidden()) await p.locator(box + ' .nvwrite, ' + box + ' .montewrite').first().click();
    await p.fill(box + ' .nvtype input', text);
    await p.press(box + ' .nvtype input', 'Enter');
    await p.waitForTimeout(2500);
    return p.evaluate(b => ({ text: document.querySelector(b + ' p').textContent, aud: window.__aud.slice(),
      acts: [...document.querySelectorAll(b + ' .nvsayacts button, ' + b + ' .nvsayacts a')].map(x => x.textContent) }), bal);
  };
  // As mesmas provas no mundo e no palco: responde com gravações, «sim» guarda, «não» não guarda, ajuda a sério com o SNS 24 e o 112.
  const flow = async (p, say, where, card) => {
    for (const [text, what] of [['Olá', 'olá'], ['estou cansada', 'cansaço'], ['quem és tu', 'quem és'], ['obrigada', 'obrigada']]) {
      const r = await say(text);
      ok(r.text.length > 10 && r.aud.length && await audioOk(p, r.aud), `${where}: «${text}»: responde (${what}) com gravação ${r.aud.join(',')}`);
    }
    const before = (await saved(p)).babies[0].log.length;
    let r = await say('ao almoço comeu cenoura e gostou');
    ok(/Percebi/.test(r.text) && await p.locator(card + '.up').count() === 1, `${where}: «ao almoço comeu cenoura»: diz o que percebeu, pergunta e sobe o cartão`);
    ok((await saved(p)).babies[0].log.length === before, `${where}: ainda não guardou`);
    r = await say('sim');
    const log = (await saved(p)).babies[0].log;
    ok(log.length === before + 1 && log[log.length - 1].food === 'carrot' && log[log.length - 1].meal === 'lunch', `${where}: depois do «sim» guarda cenoura ao almoço`);
    r = await say('ao jantar comeu brócolos');
    r = await say('não');
    ok((await saved(p)).babies[0].log.length === before + 1, `${where}: depois do «não» não guarda`);
    r = await say('já não aguento');
    ok(r.text.includes('SNS 24') && r.acts.some(a => /SNS/.test(a)) && r.acts.some(a => /112/.test(a)), `${where}: pedido de ajuda a sério: mostra SNS 24 e 112`);
  };

  // 1. No «Hoje»: tocar na nuvem da ilha abre a conversa ali mesmo, no mundo (sem a janela à parte).
  const p = await open(browser, base, { st: state({ nuvemVoice: true }, 3), init: FAKE_AUDIO });
  ok(await p.locator('.nvdock').count() === 1 && await p.locator('#isleWorld button.islenv').count() === 1, 'a nuvem mora na ilha do Hoje (e a do canto espera)');
  await p.locator('#isleWorld button.islenv').dispatchEvent('click'); // a ilha flutua (nunca está «parada» para o Playwright)
  await p.waitForTimeout(1200);
  ok(await p.evaluate(() => document.body.dataset.zone) === 'conversa' && !(await p.locator('dialog.nvstage').count()), 'ao tocar, a conversa abre no mundo (sem a janela só com a nuvem)');
  await flow(p, talk(p, '.cvpanel', '.cvsay'), 'mundo', '.cvcard');
  ok(!p.errs.length, 'mundo: sem erros ' + p.errs.join(' | '));
  await p.context().close();

  // 2. Onde o mundo não está (aqui: a decorar a ilha), a nuvem do canto abre o palco de sempre, com a mesma conversa.
  const s = await open(browser, base, { st: state({ nuvemVoice: true }, 3), init: FAKE_AUDIO });
  await s.locator('.decopill').click(); await s.waitForTimeout(800);
  await s.evaluate(() => document.querySelector('.nvdock').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })));
  await s.waitForTimeout(800);
  ok(await s.locator('dialog.nvstage[open]').count() === 1 && !(await s.evaluate(() => document.body.dataset.zone)), 'a decorar: abre-se o palco de sempre (o mundo fica como está)');
  ok(await s.evaluate(() => !document.querySelector('.nvstage .nvchar.felt') && !!document.querySelector('.nvstage .nvclip')), 'no palco, a nuvem de peluche (com os clipes animados)');
  await flow(s, talk(s, '.nvstage', '.nvstage .nvsay'), 'palco', '.nvstage .nvpanel');
  await s.keyboard.press('Escape'); await s.waitForTimeout(600);
  ok(!(await s.locator('dialog.nvstage').count()), 'palco: Esc fecha');
  ok(!s.errs.length, 'palco: sem erros ' + s.errs.join(' | '));
  await s.context().close();

  // Reduzir movimento: a nuvem fica parada.
  const q = await open(browser, base, { st: state({}, 3), init: FAKE_AUDIO, ctx: { reducedMotion: 'reduce' } });
  const moving = await q.evaluate(() => [...document.querySelectorAll('.nvdock, .nvdock *')].some(e => {
    const s = getComputedStyle(e); return s.animationName !== 'none' && parseFloat(s.animationDuration) > 0.02 && s.animationIterationCount === 'infinite'; }));
  ok(!moving, 'com «reduzir movimento» a nuvem não tem animações em ciclo');
  await q.context().close();
};
