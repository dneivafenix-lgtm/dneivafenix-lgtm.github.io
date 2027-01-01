// Arranques a frio com os dois vídeos reais. Os testes nunca enviam som para os altifalantes.
const { open, state, saved, ok } = require('./lib');

const silent = `
  window.clips = []; window.stops = 0; window.silenced = 0;
  window.music = [];
  const nativeMute = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'muted');
  Object.defineProperty(HTMLVideoElement.prototype, 'muted', {
    get: nativeMute.get,
    set(value) {
      if (value && music.at(-1) === 'on') silenced++;
      music.push(value ? 'off' : 'on');
      nativeMute.set.call(this, true);
    }
  });
  HTMLAudioElement.prototype.play = function () { clips.push(this.src.split('/').pop()); return Promise.resolve(); };
  HTMLAudioElement.prototype.pause = function () {
    if (this.src.endsWith('/voice-sample.mp3')) stops++;
    if (this.src.endsWith('/porta.mp3')) silenced++;
  };
`;

module.exports = async ({ browser, base }) => {
  const start = ({ init = '', ...opts } = {}) => open(browser, base, {
    entrance: true, ctx: { reducedMotion: 'no-preference' }, time: new Date('2026-12-16T11:00:00Z'),
    wait: 150, init: silent + init, ...opts
  });
  const errors = [];
  const close = async p => { errors.push(...p.errs); await p.context().close(); };
  const playing = p => p.waitForFunction(() => document.querySelector('.entryFilm[open] video')?.currentTime > .05, null, { timeout: 5000 });
  const done = p => p.locator('.entryFilm').waitFor({ state: 'detached', timeout: 9700 });

  let p = await start({ st: null });
  await playing(p);
  ok(await p.locator('.entryFilm video').evaluate(v => v.muted && v.playsInline && v.src.endsWith('/porta.mp4') &&
    v.duration > 6.7 && v.duration < 7.1 && v.defaultMuted && !music.includes('on') && !clips.length),
    'primeiro arranque com o filme completo, sem som automático');
  ok(await p.locator('.entrySkip').evaluate(b => b === document.activeElement) &&
    await p.locator('.entrySound').innerText() === 'Ouvir a Nuvem', 'Saltar tem foco e a saudação é opcional');
  await p.locator('.entrySound').click();
  ok(await p.evaluate(() => music.at(-1) === 'on' && clips.join() === 'voice-sample.mp3') &&
    /Estou aqui contigo/.test(await p.locator('.entryCaption').innerText()), 'um toque ativa a música do vídeo e a saudação da Zara com legenda');
  await p.locator('.entrySound').click();
  ok(await p.evaluate(() => stops === 1 && silenced === 1) && await p.locator('.entryCaption').isHidden(), 'silenciar interrompe a voz, as notas e a legenda');
  await p.locator('.entrySkip').click();
  await done(p);
  ok(await p.locator('.obnav').isVisible() && await p.locator('#tabs').isHidden(), 'sem perfil a entrada termina nas boas-vindas');
  await p.reload();
  ok(!await p.locator('.entryFilm').count() && await p.locator('.obnav').isVisible(), 'recarregar o separador não repete o filme');
  await p.evaluate(() => sessionStorage.removeItem('pn-entrada'));
  await p.reload();
  await playing(p);
  ok(await p.locator('.entryFilm video').evaluate(v => v.src.endsWith('/porta-curta.mp4') && v.duration > 2 && v.duration < 2.6),
    'outra sessão abre a porta na versão curta');
  await p.locator('.entrySound').click();
  ok(await p.evaluate(() => !music.includes('on') && clips.join() === 'porta.mp3'), 'no regresso só há notas, a pedido');
  await done(p);
  ok(await p.locator('.obnav').isVisible() && await p.evaluate(() => silenced === 1), 'a versão curta acaba sozinha e liberta o som');
  await close(p);

  const family = state({ hideStart: false }, 0);
  family.babies.push({ ...family.babies[0], id: 'b2', name: 'Luz' }); family.current = 'b2';
  p = await start({ st: family });
  await playing(p);
  ok(!/Luz|Tomás/.test(await p.locator('.entryFilm').innerText()), 'filme comum sem dados de nenhum dos bebés');
  ok(!await p.locator('.nvchar[data-olhar]').count(), 'o filme tem prioridade sobre o desenho da personagem');
  await p.locator('.entryFilm video').evaluate(v => v.addEventListener('ended', () => {
    window.landed = v.parentElement.classList.contains('landing');
  }, { once: true }));
  await p.waitForFunction(() => document.querySelector('.entryFilm video')?.currentTime > 3.32, null, { timeout: 5700 });
  await p.locator('.entrySound').click();
  ok(await p.evaluate(() => music.at(-1) === 'on' && !clips.length && document.querySelector('.entryFilm video').currentTime > 3.32),
    'um toque tardio liga a música no ponto atual sem lançar uma saudação interrompida');
  await done(p);
  ok(await p.evaluate(() => window.landed), 'o último fotograma inicia a transição suave para a ilha');
  await p.locator('#isleWorld .islenv .nvchar[data-olhar]').waitFor({state:'attached',timeout:5000});
  ok(true, 'a Nuvem recupera os olhos novos ao chegar à ilha');
  const diary = await saved(p);
  ok((await p.locator('.wtop .wpill').innerText()).includes('Luz') && diary.current === 'b2' &&
    diary.babies.every(b => !b.log.length), 'a viagem completa chega ao perfil ativo e deixa os dois diários intactos');
  await p.locator('.wempty').click();
  ok(await p.locator('#sheet[open]').isVisible(), 'a ilha responde logo após o filme');
  await close(p);

  for (const [lang, skip, sound] of [['es','Saltar','Activar sonido'],['en','Skip','Sound on'],['fr','Passer','Activer le son']]) {
    p = await start({ st: state({ lang }) });
    await playing(p);
    ok(await p.locator('.entrySkip').innerText() === skip && await p.locator('.entrySound').innerText() === sound, lang + ' · controlos traduzidos');
    await p.locator('.entrySound').click();
    await p.keyboard.press('Escape');
    await done(p);
    ok(await p.evaluate(() => !clips.length && music.includes('on') && silenced === 1), lang + ' · só música, sem voz portuguesa e saída pelo teclado');
    await close(p);
  }
  p = await start({ time: new Date('2026-12-16T23:00:00Z') });
  await playing(p);
  ok(!await p.locator('.entrySound').count(), 'de noite não há som');
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await done(p);
  ok(await p.locator('#tabs').isVisible(), 'o movimento reduzido interrompe a entrada em curso');
  await close(p);

  p = await start({ st: state({ nuvemVoice: true }), nuvemIntro: true });
  await playing(p);
  await p.waitForTimeout(1050);
  ok(await p.evaluate(() => !clips.length && !localStorage.getItem('pn-nuvem-intro')),
    'a apresentação na ilha espera pelo filme, mesmo com a voz ligada nas definições');
  await p.locator('.entrySound').click();
  await p.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await done(p);
  ok(await p.evaluate(() => stops === 1 && silenced === 1 && !localStorage.getItem('pn-nuvem-intro')),
    'passar para segundo plano interrompe a voz, as notas e o vídeo');
  await p.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
  ok(await p.evaluate(() => localStorage.getItem('pn-nuvem-intro') === '1' && !document.querySelector('.entryFilm')),
    'o regresso retoma a apresentação da Nuvem sem repetir a viagem');
  await close(p);

  for (const [name, opts] of [
    ['movimento reduzido', { ctx: { reducedMotion: 'reduce' } }],
    ['descanso', { init: "localStorage.setItem('pn-descanso', '1')" }],
    ['sem rede', { init: "Object.defineProperty(navigator, 'onLine', {value:false})" }],
    ['poupança de dados', { init: "Object.defineProperty(navigator, 'connection', {value:{saveData:true}})" }],
    ['regresso da compra', { init: "localStorage.setItem('pn-buy', String(Date.now()))" }],
    ['regresso da conta', { path: '?error=access_denied&state=teste' }],
    ['ligação com destino', { path: '#hoje' }],
    ['formato indisponível', { init: "HTMLVideoElement.prototype.canPlayType = () => ''" }],
    ['reprodução bloqueada', { init: "HTMLVideoElement.prototype.play = () => Promise.reject(new Error('bloqueado'))" }],
    ['leitor sem resposta', { init: 'HTMLVideoElement.prototype.play = () => new Promise(() => {})', wait: 1850 }]
  ]) {
    p = await start(opts);
    ok(!await p.locator('.entryFilm').count() && !await p.evaluate(() => localStorage.getItem('pn-entrada')) &&
      await p.locator('#tabs').isVisible(), name + ' · acesso direto sem dar o filme por visto');
    await close(p);
  }
  ok(!errors.length, 'entradas sem erros ' + errors.join(' | '));
};
