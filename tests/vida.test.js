// A Nuvem repara no mundo sem pedir atenção. Só perfis fictícios, sem microfone nem áudio real.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok, tapMap } = require('./lib');

const start = async (browser, base, lang, hour = 12, reducedMotion = 'no-preference') => {
  const st = state({ lang, nuvemVoice: true }, 0);
  st.babies[0].ilhaDeco = { map: 2, said: 99, items: [] };
  if (lang === 'fr') st.babies.push({ ...st.babies[0], id: 'b2', name: 'Luz' });
  const init = `
    localStorage.setItem('pn-frase-dia', '2026-12-15');
    window.__sound = 0;
    HTMLMediaElement.prototype.play = () => { window.__sound++; return Promise.resolve(); };
    window.SpeechRecognition = window.webkitSpeechRecognition = class { get processLocally(){ return this.local; } set processLocally(v){ this.local = v; } start() { window.__sound++; } };
    if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = () => { window.__sound++; return Promise.reject(); };`;
  // A hora civil é fixa. Os ciclos de animação, o toque e os temporizadores conservam o ritmo do navegador.
  return open(browser, base, { st, init, time: new Date('2026-12-15T' + hour + ':15:00Z'), wait: 220,
    ctx: { viewport: { width: 540, height: 554 }, reducedMotion } });
};

const world = '#isleWorld .islenv .nvchar.felt';
const interrupted = async p => {
  await p.waitForFunction(() => !document.querySelector('.nvchar[data-moment], .nvVisitor'), null, { timeout: 1800 });
};
const quiet = async (p, before) => {
  const after = await saved(p);
  return same(before.babies, after.babies) && before.current === after.current && before.nuvemVoice === after.nuvemVoice &&
    await p.evaluate(() => !window.__sound && document.querySelector('.wtop .musbtn')?.getAttribute('aria-pressed') !== 'true');
};

const day = async (browser, base, lang) => {
  const p = await start(browser, base, lang);
  try {
    p.setDefaultTimeout(7500);
    await p.locator('.wdock[data-state=min]').waitFor();
    const before = await saved(p), zoom = await p.locator('#isleWorld').getAttribute('data-zoom');
    await p.locator(world + '[data-moment=bird]').waitFor({ timeout: 14000 });
    const visitor = p.locator('img.nvVisitor, .nvVisitor img').first();
    await visitor.waitFor();
    ok(await visitor.evaluate(n => /passarinho/.test(n.src) && getComputedStyle(n).pointerEvents === 'none') &&
      await p.locator('#isleWorld').getAttribute('data-zoom') === zoom && await p.locator('.wdock[data-state=min]').isVisible(),
    lang + ' · sem toques, a Nuvem recebe o passarinho sem bloquear o mapa, mudar o zoom ou abrir a gaveta');
    ok(await quiet(p, before), lang + ' · o encontro deixa os perfis e o diário intactos, sem som nem escuta');
    if (lang === 'pt') {
      await p.locator('.walkStart').tap();
      await interrupted(p);
      ok(await p.locator('body.exploring .walkExit').isVisible(), 'Explorar interrompe o encontro e entrega logo o controlo à mãe');
    } else {
      await p.locator('.wpill .babypick').tap();
      await interrupted(p);
      const sheet = p.locator('#sheet[open]');
      ok(await sheet.isVisible(), 'a escolha de perfil interrompe o encontro e mantém a folha aberta');
      await sheet.locator('.sheethead .x').tap();
      await sheet.waitFor({ state: 'detached' });
      await tapMap(p, 'pomar');
      const room = p.locator('.inside[data-garden=pomar]');
      await room.locator('.insideStart:enabled').waitFor({ state: 'attached' });
      await room.locator('.nvchar.felt[data-moment]').waitFor({ timeout: 16000 });
      ok(await quiet(p, before) && !await sheet.count(), 'no Pomar a Nuvem anima-se sozinha sem escolher uma refeição');
      await room.locator('.insideCrop[data-food=apple]').tap();
      await interrupted(p);
      await sheet.locator('.gardenWater').waitFor();
      ok(await quiet(p, before) && await sheet.locator('.pickrow').count() === 1,
        'tocar na macieira interrompe o gesto e abre a ficha sem alterar o diário');
    }
    ok(!p.errs.length, lang + ' · encontros sem erros nem imagens em falta ' + p.errs.join(' | '));
  } finally { await p.context().close(); }
};

const rest = async (browser, base, night) => {
  const p = await start(browser, base, 'pt', night ? 23 : 12, night ? 'no-preference' : 'reduce');
  try {
    await p.locator(world).waitFor();
    const before = await saved(p);
    // Observar a janela inteira para detetar também um encontro que já tenha acabado.
    const appeared = await p.evaluate(() => new Promise(resolve => {
      const sel = '.nvchar[data-moment], .nvVisitor';
      let seen = !!document.querySelector(sel);
      const observer = new MutationObserver(records => {
        if (records.some(r => r.type === 'attributes' || [...r.addedNodes].some(n => n.matches?.(sel) || n.querySelector?.(sel)))) seen = true;
      });
      observer.observe(document.querySelector('#isleWorld'), { subtree: true, childList: true, attributeFilter: ['data-moment'] });
      setTimeout(() => { observer.disconnect(); resolve(seen); }, 11000);
    }));
    ok(!appeared && await quiet(p, before) && !p.errs.length &&
      (!night || await p.locator(world).getAttribute('data-mood') === 'sleep'),
    (night ? 'à noite' : 'com movimento reduzido') + ' · sem encontros espontâneos, sem som e sem alterações no diário');
  } finally { await p.context().close(); }
};

const conversation = async (browser, base) => {
  const p = await open(browser, base, {
    st: state({ nuvemVoice: true }, 3), ctx: { reducedMotion: 'no-preference' },
    init: `
      HTMLMediaElement.prototype.play = function () {
        setTimeout(() => this.dispatchEvent(new Event('ended')), 150);
        return Promise.resolve();
      };`
  });
  try {
    p.setDefaultTimeout(7500);
    await p.locator('#isleWorld .islenv').dispatchEvent('click');
    await p.locator('.cvsay').waitFor();
    const input = p.locator('.cvpanel .nvtype input');
    if (await input.isHidden()) await p.locator('.cvpanel .montewrite').click();
    await input.fill('estou cansada');
    await input.press('Enter');
    const embrace = p.locator(world + '[data-pose=hug]');
    await embrace.waitFor();
    ok(await embrace.evaluate(n => n.querySelectorAll('.nvPaw').length === 2 &&
      [...n.querySelectorAll('.nvPaw')].every(el => el.getAnimations().length > 0) && !n.dataset.moment),
    'quando a mãe diz que está cansada, a Nuvem abre os dois braços sem iniciar um encontro');
    await p.locator('.zback').click();
    await embrace.waitFor({ state: 'detached' });
    ok(!p.errs.length && !await p.locator('.nvVisitor').count(), 'o abraço termina ao sair da conversa');
  } finally { await p.context().close(); }
};

module.exports = async ({ browser, base }) => {
  await conversation(browser, base);
  await day(browser, base, 'pt');
  await day(browser, base, 'fr');
  await Promise.all([rest(browser, base, true), rest(browser, base, false)]);
};
