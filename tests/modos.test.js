// Uma só conversa ao mudar de plano. O microfone de teste só entrega uma frase
// se a app estiver a ouvir. Nunca se pede à máquina que capte ou reproduza som.
const { open, state, saved, ok } = require('./lib');

const fake = `
  // Simular também o carregamento. O descodificador nativo pode disparar um
  // erro de formato enquanto o leitor simulado ainda está a emitir um trecho.
  window.Audio = function () {
    const a = document.createElement('audio');
    Object.defineProperty(a, 'src', { value: '', writable: true });
    return a;
  };
  HTMLMediaElement.prototype.play = function () {
    setTimeout(() => this.dispatchEvent(new Event('ended')), 150);
    return Promise.resolve();
  };
  HTMLMediaElement.prototype.pause = function () {};
  const mic = window.__mic = { current: null, starts: 0, taps: 0, overlap: false };
  document.addEventListener('click', e => { if (e.target.closest('.montemic')) mic.taps++; }, true);
  window.SpeechRecognition = window.webkitSpeechRecognition = class { get processLocally(){ return this.local; } set processLocally(v){ this.local = v; }
    start() { if (mic.current) mic.overlap = true; mic.current = this; mic.starts++; }
    stop() {
      if (mic.current !== this) return;
      mic.current = null;
      setTimeout(() => this.onend?.(), 0);
    }
    abort() { this.stop(); }
  };`;

const view = (p, mode) => p.locator('#isleWorld[data-cv-view="' + mode + '"]').waitFor();
const size = p => p.evaluate(() => {
  const width = cls => document.querySelector('#isleWorld ' + cls).getBoundingClientRect().width;
  return { map: width('.islebox'), cloud: width('.islenv') };
});
const log = async p => (await saved(p)).babies[0].log;
const deliver = (p, phrase, final = true) => p.evaluate(([text, isFinal]) => {
  const { current, starts } = window.__mic;
  if (!current || current.lang !== 'pt-PT') throw Error('A Nuvem não está a ouvir em português de Portugal.');
  const result = Object.assign([{ transcript: text, confidence: 1 }], { isFinal });
  current.onresult({ resultIndex: 0, results: [result] });
  current.stop();
  return starts;
}, [phrase, final]);
const speak = async (p, phrase) => {
  const round = await deliver(p, phrase);
  // Só a própria Nuvem pode voltar a iniciar o reconhecimento para a frase seguinte.
  await p.waitForFunction(n => window.__mic.starts > n && !!window.__mic.current, round);
};

const voice = async (browser, base) => {
  const p = await open(browser, base, { st: state({ nuvemVoice: true }, 0), init: fake });
  try {
    p.setDefaultTimeout(9500);
    await p.locator('#isleWorld .islenv').dispatchEvent('click');
    await view(p, 'perto');
    await p.locator('.cvsay').waitFor();
    await p.evaluate(() => {
      window.__session = ['.cvpanel', '.cvsay', '#isleWorld .islenv .nvchar'].map(s => document.querySelector(s));
    });
    ok(await p.evaluate(() => !window.__mic.starts), 'abrir em grande plano não liga o microfone');
    await p.locator('.cvpanel .montemic').click();
    await p.waitForFunction(() => !!window.__mic.current);
    await speak(p, 'estou cansada');
    const close = await size(p);
    await speak(p, 'Nuvem, volta ao mundo');
    await view(p, 'mundo');
    await p.waitForFunction(s => document.querySelector('.islebox').getBoundingClientRect().width < s.map * .95 &&
      document.querySelector('.islenv').getBoundingClientRect().width < s.cloud * .95, close);
    const wide = await size(p);
    ok(wide.cloud < close.cloud && wide.map < close.map, 'a voz afasta a câmara e a Nuvem fica mais pequena no mundo');
    await speak(p, 'Nuvem, chega aqui um bocadinho');
    await view(p, 'perto');
    await p.waitForFunction(s => document.querySelector('.islenv').getBoundingClientRect().width >= s.cloud * .985, close);
    ok(await p.evaluate(() => document.body.dataset.zone === 'conversa' && window.__session.every(n => n.isConnected)),
      'chamá-la de volta conserva o balão, o painel e a mesma Nuvem');

    const card = p.locator('.cvcard.up');
    await speak(p, 'ao jantar comeu abóbora e gostou');
    await card.waitFor();
    const draft = await card.innerText();
    await speak(p, 'Afasta a câmara');
    await view(p, 'mundo');
    ok(await card.innerText() === draft && /abóbora/i.test(draft) && !(await log(p)).length,
      'afastar a câmara mantém a proposta de jantar sem escrever no diário');
    await speak(p, 'Vem para perto de mim');
    await view(p, 'perto');
    ok(await card.innerText() === draft && !(await log(p)).length, 'o regresso ao grande plano não perde nem confirma o cartão');
    await speak(p, 'Não teve reação');
    await speak(p, 'sim, guarda');
    const dinner = await log(p);
    ok(dinner.length === 1 && dinner[0].food === 'pumpkin' && dinner[0].meal === 'dinner' &&
      dinner[0].like === 1 && dinner[0].checked && !dinner[0].reaction && !await card.count(), 'uma confirmação explícita guarda o jantar uma só vez');

    for (const phrase of ['podes repetir?', 'sim, mas não guardes', 'cancela']) {
      await speak(p, 'ao almoço comeu cenoura');
      await card.waitFor();
      await speak(p, 'Gostou de tudo e não teve reação');
      ok(await card.locator('.nvsave').isEnabled(), 'proposta completa antes de «' + phrase + '»');
      await speak(p, phrase);
      ok(JSON.stringify(await log(p)) === JSON.stringify(dinner) && (phrase !== 'cancela' || !await card.count()),
        '«' + phrase + '» não autoriza a escrita no diário');
    }
    await speak(p, 'Voltar ao mundo');
    await view(p, 'mundo');
    await speak(p, 'Vamos à Cozinha');
    // A Cozinha fica numa ilha à esquerda da clareira. Medir a posição relativa
    // da personagem evita confundir uma mudança de zoom com a travessia da ponte.
    await p.waitForFunction(() => {
      const map = document.querySelector('#isleWorld .islebox').getBoundingClientRect();
      const cloud = document.querySelector('#isleWorld .islenv').getBoundingClientRect();
      return (cloud.left + cloud.width / 2 - map.left) / map.width < -.38;
    });
    ok(await p.evaluate(() => document.body.dataset.zone === 'conversa' && window.__session.every(n => n.isConnected)),
      'ir à Cozinha por voz atravessa a ponte sem abandonar a conversa');
    const starts = await p.evaluate(() => window.__mic.starts);
    ok(await p.evaluate(() => window.__mic.taps === 1 && !window.__mic.overlap && !!window.__mic.current),
      'um único toque em Falar basta para toda a conversa, sem duas escutas ao mesmo tempo');
    await p.locator('.zback').click();
    await p.locator('.cvpanel').waitFor({ state: 'detached' });
    ok(await p.evaluate(n => !window.__mic.current && window.__mic.starts === n &&
      !document.querySelector('#isleWorld[data-cv-view]'), starts), 'sair da conversa no plano aberto liberta o microfone e a câmara');
    ok(!p.errs.length, 'mudanças por voz sem erros ' + p.errs.join(' | '));
  } finally { await p.context().close(); }
};

const call = async (browser, base) => {
  const p = await open(browser, base, {
    st: state({ nuvemVoice: true }, 0), init: fake, ctx: { viewport: { width: 540, height: 554 } }
  });
  try {
    p.setDefaultTimeout(9500);
    ok(await p.evaluate(() => !window.__mic.starts), 'o microfone do mundo espera pela iniciativa da mãe');
    await p.locator('.wtop .cvcall').tap();
    await view(p, 'mundo');
    await p.waitForFunction(() => !!window.__mic.current);
    ok(await p.evaluate(() => window.__mic.starts === 1 && !window.__mic.taps),
      'um toque no microfone do mundo inicia a escuta no plano aberto');
    await speak(p, 'Nuvem, chega aqui');
    await view(p, 'perto');
    await speak(p, 'ao almoço comeu cenoura');
    await p.locator('.cvcard.up').waitFor();
    await speak(p, 'Gostou de tudo e não teve reação');
    ok(await p.locator('.cvcard.up .nvsave').isEnabled(), 'a proposta está completa antes de interromper a confirmação');
    await speak(p, 'volta ao mundo');
    await view(p, 'mundo');
    const round = await deliver(p, 'sim', false);
    await p.waitForFunction(() => !document.querySelector('.montemic.on'));
    ok(!(await log(p)).length && await p.evaluate(n => !window.__mic.current && window.__mic.starts === n, round),
      'um «sim» provisório seguido do fim da escuta não confirma a proposta nem religa o microfone');
    await p.locator('.islenv').dispatchEvent('click');
    await p.waitForFunction(() => !!window.__mic.current);
    await p.locator('.cvlive').tap();
    await p.waitForFunction(() => !window.__mic.current && !document.querySelector('.montemic.on'));
    ok(!!await p.locator('.cvcard.up').count() && !(await log(p)).length,
      'é possível parar a escuta por cima de um cartão sem confirmar o registo');
    await p.locator('.islenv').dispatchEvent('click');
    await p.waitForFunction(() => !!window.__mic.current);
    await p.evaluate(() => {
      const current = window.__mic.current;
      current.onresult({ results: [Object.assign([{ transcript: 'sim' }], { isFinal: true })] });
      window.dispatchEvent(new Event('pagehide'));
    });
    await p.waitForFunction(() => !window.__mic.current && !document.querySelector('.montemic.on'));
    ok(!(await log(p)).length, 'ao ocultar a página, uma resposta ainda em curso não guarda nada');
    await p.locator('.islenv').dispatchEvent('click');
    await p.waitForFunction(() => !!window.__mic.current);
    await deliver(p, 'Termina a conversa');
    await p.locator('.cvpanel').waitFor({ state: 'detached' });
    ok(!await p.evaluate(() => !!window.__mic.current) && !(await log(p)).length,
      'terminar a conversa por voz desliga o microfone e descarta a proposta');
    ok(!p.errs.length, 'chamada no tablet sem erros ' + p.errs.join(' | '));
  } finally { await p.context().close(); }
};

const fallback = async (browser, base) => {
  const p = await open(browser, base, {
    st: state({ nuvemVoice: false }, 0), ctx: { viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' },
    init: 'window.SpeechRecognition = window.webkitSpeechRecognition = undefined;'
  });
  try {
    p.setDefaultTimeout(7500);
    await p.locator('#isleWorld .islenv').dispatchEvent('click');
    await view(p, 'perto');
    const input = p.locator('.cvpanel .nvtype input');
    const write = async text => { await input.fill(text); await input.press('Enter'); };
    await write('Voltar ao mundo');
    await view(p, 'mundo');
    const button = p.locator('.cvview');
    ok(await button.isVisible() && !await p.locator('.cvpanel .montemic, .wtop .cvcall').count(), 'sem reconhecimento de voz, escrever também muda o plano');
    await button.click();
    await view(p, 'perto');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 &&
      document.scrollingElement.scrollHeight <= innerHeight + 1), 'botão alternativo em 320 × 568 com movimento reduzido, sem deslocamento da página');
    await write('escreve no diário: Nuvem, volta ao mundo');
    const note = p.locator('.cvcard.up textarea');
    await note.waitFor();
    ok(/volta ao mundo/.test(await note.inputValue()) && await p.locator('#isleWorld[data-cv-view="perto"]').count() === 1 &&
      !(await saved(p)).babies[0].journal.length, 'um comando citado no diário continua a ser texto, sem mudar a câmara nem guardar');
    ok(!p.errs.length, 'alternativas à voz sem erros ' + p.errs.join(' | '));
  } finally { await p.context().close(); }
};

module.exports = async ({ browser, base }) => {
  await voice(browser, base);
  await call(browser, base);
  await fallback(browser, base);
};
