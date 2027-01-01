// O circuito é real. A entrada usa apenas um sinal de teste e nunca o microfone físico.
const { ok } = require('./lib');
const { validRequest } = require('../nuvem-livre.js');

function wave(loud) {
  const b = Buffer.alloc(16044);
  b.write('RIFF'); b.writeUInt32LE(b.length - 8, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(16000, 24); b.writeUInt32LE(32000, 28); b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(b.length - 44, 40);
  if (loud) for (let i = 44; i < b.length; i += 2) b.writeInt16LE(600 * Math.sin(i / 10), i);
  return b;
}

// Mede blocos de 20 ms antes de o servidor apagar o WAV. Só conserva amplitudes.
function envelope(audio) {
  const rms = [];
  for (let i = 44; i + 640 <= audio.length; i += 640) {
    let sum = 0;
    for (let j = i; j < i + 640; j += 2) sum += audio.readInt16LE(j) ** 2;
    rms.push(Math.sqrt(sum / 320));
  }
  return rms;
}

// O sinal nasce no mesmo relógio de áudio que a pista, sem temporizadores de JS
// entre as duas palavras. O microfone só é concedido quando o teste o autoriza.
function device(scenario) {
  const ctx = new AudioContext({ sampleRate: 16000 });
  const test = window.__mic = { tracks: [], native: false };
  window.SpeechRecognition = window.webkitSpeechRecognition = class { constructor() { test.native = true; } };
  window.AudioWorkletNode = class extends window.AudioWorkletNode {
    constructor(...args) {
      super(...args);
      this.port.addEventListener('message', () => {
        test.onBeforePCM = !!document.querySelector('.nvmic.on');
      }, { once: true });
    }
  };
  const getUserMedia = async () => {
    await ctx.resume();
    await new Promise(resolve => { test.grant = resolve; });
    const out = ctx.createMediaStreamDestination();
    test.tracks.push(...out.stream.getTracks());
    const tone = (hz, rms, start, end) => {
      const source = ctx.createOscillator(), gain = ctx.createGain();
      source.frequency.value = hz;
      gain.gain.value = Math.SQRT2 * rms;
      source.connect(gain).connect(out);
      source.start(start);
      if (end) source.stop(end);
    };
    if (scenario === 'noise') {
      const t = ctx.currentTime;
      tone(150, .012, t); // o fundo não cessa depois da fala
      tone(440, .06, t + .7, t + 1.2);
    } else {
      tone(150, 0, ctx.currentTime);
      test.speak = () => {
        const t = ctx.currentTime + .12;
        tone(300, .0045, t, t + .42);
        tone(500, .0045, t + 1.62, t + 2.04);
      };
    }
    return out.stream;
  };
  Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia } });
}

module.exports = async ({ browser }) => {
  const { localServer } = await import('./nuvem-local.mjs');
  const { wavOK, transcript } = await import('./ditado-servidor.mjs');
  ok(transcript('  O bebê dormiu.  ') === 'O bebé dormiu.' && transcript('Não guardei.') === 'Não guardei.' &&
    transcript('Bırakuluş.') === '' && transcript('legendas por exemplo') === '' && transcript('Massa.') === 'Massa.',
    'normaliza a grafia de bebé e pede repetição perante ruído sem adivinhar um alimento');
  const pair = { user: 'Dia cheio.', assistant: 'Foi um dia difícil.' };
  const chat = { mode: 'desabafo', message: 'Hoje fiz tudo a correr.', history: [pair] };
  ok(validRequest(chat) && !validRequest({ ...chat, history: [pair, pair] }) &&
    !validRequest({ ...chat, history: [{ ...pair, user: 'Regista o almoço' }] }) &&
    !validRequest({ ...chat, message: 'Escreve no diário' }) && !validRequest({ ...chat, mode: 'extra' }),
    'o servidor recusa contexto em excesso e comandos de diário no desabafo');
  let count = 0, last, levels;
  const srv = localServer(() => { throw Error('A voz não consulta a conversa'); }, async audio => {
    count++; last = audio;
    if (!wavOK(audio)) throw Error('Formato inesperado');
    levels = envelope(audio);
    return 'Uma frase de teste.';
  });
  await new Promise(resolve => srv.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + srv.address().port;
  const send = (body, extra = {}) => fetch(origin + '/__nuvem/ditado', {
    method: 'POST', headers: { Origin: origin, 'X-Petit-Nuvem':'ditado-local', 'Content-Type':'audio/wav', ...extra }, body
  });
  try {
    const bad = wave(true); bad.writeUInt32LE(8000, 24);
    ok((await send(bad)).status === 400 && (await send(Buffer.alloc(970000))).status === 413 &&
       (await send(wave(true), { Origin: 'https://example.invalid' })).status === 403 &&
       (await send(wave(true), { 'Content-Type': 'text/plain' })).status === 403 && !count,
       'apenas áudio curto e válido da própria prévia chega ao ditado');
    ok((await (await send(wave(false))).json()).text === '' && !count, 'o silêncio não é uma ordem');
    const result = await send(wave(true));
    ok(result.status === 200 && result.headers.get('cache-control') === 'no-store' &&
      (await result.json()).text === 'Uma frase de teste.' && count === 1 && last.every(b=>b===0),
      'o servidor devolve só a frase e limpa a memória intermédia');
    const p = await browser.newPage({ serviceWorkers: 'block' });
    try {
      await p.addInitScript(() => {
        window.__native = 0;
        window.SpeechRecognition = window.webkitSpeechRecognition = class { constructor() { window.__native++; } };
        window.__tracks = [];
        const synth = new AudioContext({ sampleRate: 16000 });
        window.__synth = synth;
        const fake = async () => {
          await synth.resume();
          const out = synth.createMediaStreamDestination();
          window.__tracks.push(...out.stream.getTracks());
          const source = synth.createOscillator();
          source.connect(out); source.start(synth.currentTime + 0.3); source.stop(synth.currentTime + 0.85);
          return out.stream;
        };
        Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: fake } });
      });
      const outside = [];
      p.on('request', req => {
        if (/^https?:/.test(req.url()) && new URL(req.url()).origin !== origin) outside.push(req.resourceType());
      });
      await p.goto(origin+'/?companhia=local');
      await p.locator('.wtop .cvcall').click({ timeout: 8000 });
      await p.waitForFunction(() => document.querySelector('.cvpanel .nvheard')?.textContent.includes('Uma frase de teste'), null, { timeout: 12000 });
      ok(!outside.length && await p.evaluate(() => !document.getElementById('brandLogo').getAttribute('src')),
        'a entrada na chamada local não pede o logótipo à loja nem tenta aceder à rede externa');
      ok(count === 2 && await p.evaluate(() => !window.__native && window.__tracks[0].readyState === 'ended'),
        'um sinal de teste atravessa o microfone local, o servidor e o balão sem usar a voz do navegador');
      await p.evaluate(() => window.dispatchEvent(new Event('pagehide')));
      await p.waitForTimeout(500);
      ok(count === 2 && await p.evaluate(() => window.__tracks.every(t => t.readyState === 'ended')),
        'ao sair não ficam faixas de áudio nem pedidos pendentes');
    } finally { await p.close(); }
    for (const scenario of ['quiet', 'noise', 'late']) {
      const q = await browser.newPage({ serviceWorkers: 'block' });
      q.setDefaultTimeout(6000);
      const before = count;
      let sent = 0;
      q.on('request', req => { if (req.url() === origin + '/__nuvem/ditado') sent++; });
      try {
        await q.addInitScript(device, scenario);
        await q.goto(origin + '/?companhia=local');
        await q.locator('.wtop .cvcall').click();
        await q.waitForFunction(() => !!window.__mic.grant);
        if (scenario === 'late') {
          await q.evaluate(() => { window.dispatchEvent(new Event('pagehide')); window.__mic.grant(); });
          const ended = await q.waitForFunction(() => window.__mic.tracks[0]?.readyState === 'ended', null,
            { timeout: 1800 }).catch(() => false);
          ok(ended && !sent && count === before && !await q.locator('.nvmic.on').count(),
            'uma permissão concedida depois de sair liberta a pista sem iniciar o ditado');
          continue;
        }
        if (scenario === 'quiet') {
          await q.waitForTimeout(150);
          const inactive = !await q.locator('.nvmic.on').count();
          await q.evaluate(() => window.__mic.grant());
          const ready = await q.locator('.nvmic.on').waitFor({ state: 'attached', timeout: 2400 })
            .then(() => true, () => false);
          ok(inactive && ready && await q.evaluate(() => window.__mic.onBeforePCM === false),
            'só indica que está a ouvir quando recebe o primeiro bloco de áudio, ainda em silêncio');
          await q.evaluate(() => window.__mic.speak());
        } else await q.evaluate(() => window.__mic.grant());
        const heard = await q.waitForFunction(() => document.querySelector('.cvpanel .nvheard')?.textContent.includes('Uma frase de teste'))
          .catch(() => false);
        const once = heard && sent === 1 && count === before + 1 && await q.evaluate(() => !window.__mic.native);
        const peak = Math.max(...levels);
        const high = levels.map((v, i) => v > peak * .5 ? i : -1).filter(i => i >= 0);
        if (scenario === 'quiet') {
          const gap = high.findIndex((i, k) => k && i - high[k - 1] >= 50);
          ok(once && gap >= 12 && high.length - gap >= 12,
            'duas palavras em voz baixa com uma pausa de 1,2 s chegam juntas no mesmo WAV');
        } else {
          ok(once && high.length >= 12 && levels.slice(-5).every(rms => rms < peak * .5),
            'a fala termina mesmo quando o ruído de fundo continua depois da última palavra');
        }
      } finally { await q.close(); }
    }
  } finally { srv.close(); }
  const offline = localServer(() => null);
  await new Promise(resolve => offline.listen(0,'127.0.0.1',resolve));
  try {
    const p = await browser.newPage({ serviceWorkers: 'block' });
    try {
      await p.addInitScript(() => {
        window.SpeechRecognition = window.webkitSpeechRecognition = class { constructor() { throw Error('Não deve ligar'); } };
      });
      await p.goto('http://127.0.0.1:'+offline.address().port+'/?companhia=local');
      await p.locator('.world .nvchar').first().click({timeout:8000});
      await p.locator('.cvpanel .nvtype').waitFor({state:'visible', timeout:8000});
      ok(!await p.locator('.wtop .cvcall').count() && (await p.locator('.cvfine').textContent()).includes('indisponível'),
         'sem o motor local há teclado e não se muda para um serviço online');
    } finally { await p.close(); }
  } finally { offline.close(); }
};
