// Exclusivo do ensaio no próprio computador. A mesma origem serve a página,
// este módulo e o transcritor. Nunca delegar a escuta no serviço do navegador.
(() => {
  'use strict';
  const RATE = 16000, FRAME_MS = 20, SAMPLES = RATE * FRAME_MS / 1000;

  // AudioWorklet. O navegador entrega um canal na frequência do contexto.
  // O único sinal de saída é silêncio. A porta transporta blocos PCM de 20 ms.
  if (typeof registerProcessor === 'function') {
    registerProcessor('pn-ditado', class extends AudioWorkletProcessor {
      constructor() {
        super();
        this.pcm = new Int16Array(SAMPLES);
        this.index = 0;
      }
      process(inputs) {
        const channel = inputs[0]?.[0];
        if (!channel) return true;
        for (let i = 0; i < channel.length; i++) {
          const value = Math.max(-1, Math.min(1, channel[i]));
          this.pcm[this.index++] = Math.round(value * (value < 0 ? 32768 : 32767));
          if (this.index === SAMPLES) {
            this.port.postMessage(this.pcm, [this.pcm.buffer]);
            this.pcm = new Int16Array(SAMPLES);
            this.index = 0;
          }
        }
        return true;
      }
    });
    return;
  }

  if (location.protocol !== 'http:' || location.hostname !== '127.0.0.1' ||
      new URLSearchParams(location.search).get('companhia') !== 'local') return;
  const moduleUrl = document.currentScript?.src;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!moduleUrl || new URL(moduleUrl).origin !== location.origin ||
      !Context || !window.AudioWorkletNode || !navigator.mediaDevices?.getUserMedia) return;

  // WAV PCM mono de 16 bits, sempre em memória, sem nomes de dispositivos ou perfis.
  function wav(frames) {
    const size = frames.length * SAMPLES * 2;
    const bytes = new ArrayBuffer(44 + size), data = new DataView(bytes);
    const word = (offset, text) => {
      for (let i = 0; i < text.length; i++) data.setUint8(offset + i, text.charCodeAt(i));
    };
    const u16 = (offset, n) => data.setUint16(offset, n, true);
    const u32 = (offset, n) => data.setUint32(offset, n, true);
    word(0, 'RIFF'); u32(4, size + 36); word(8, 'WAVE'); word(12, 'fmt ');
    u32(16, 16); u16(20, 1); u16(22, 1); u32(24, RATE); u32(28, RATE * 2);
    u16(32, 2); u16(34, 16); word(36, 'data'); u32(40, size);
    // Dar margem às vozes baixas, sem saturar nem normalizar o ruído sozinho.
    let peak = 0;
    for (const frame of frames) for (const v of frame) peak = Math.max(peak, Math.abs(v));
    const gain = Math.min(12, Math.max(1, 9000 / Math.max(1, peak)));
    let at = 44;
    for (const frame of frames) {
      for (const value of frame) { data.setInt16(at, Math.round(value * gain), true); at += 2; }
    }
    return bytes;
  }

  const errors = {
    'not-allowed': 'Permite o acesso ao microfone ou escreve a tua mensagem.',
    'audio-capture': 'Não consegui usar o microfone. Podes tentar de novo ou escrever.',
    'network': 'Não consegui transcrever a tua voz neste computador. Podes tentar de novo ou escrever.',
    'no-speech': 'Não consegui ouvir a frase. Podes repetir?',
    'speech-too-long': 'A frase ficou demasiado longa. Podes dizê-la em duas partes?'
  };
  const stopTracks = stream => stream?.getTracks().forEach(track => track.stop());
  let active = null;

  class Capture {
    constructor(reader) {
      this.reader = reader;
      this.cancel = new AbortController();
      this.frames = [];
      this.levels = [];
      this.voiced = this.pause = this.onset = 0;
      this.interrupt = !reader.interimResults;
      this.overAudio = this.interrupt && !reader.waiting;
      const silence = Math.min(2200, Math.max(650, Number(reader.silenceMs) || 1400));
      this.gap = Math.ceil((this.overAudio ? 380 : Math.max(1800, silence)) / FRAME_MS);
      this.hide = () => { if (document.hidden) this.end('aborted'); };
      this.leave = () => this.end('aborted');
    }

    async begin() {
      if (document.hidden) { this.end('aborted'); return; }
      document.addEventListener('visibilitychange', this.hide);
      window.addEventListener('pagehide', this.leave);
      this.limit = setTimeout(() => this.end(this.started ? 'speech-too-long' : 'no-speech'), 29000);
      try {
        const context = this.context = new Context({ sampleRate: RATE });
        // A conversão de frequência é feita pelo motor de áudio do navegador.
        if (context.sampleRate !== RATE || !context.audioWorklet) throw new Error();
        // Iniciar ambas as operações no gesto da chamada. Uma autorização tardia
        // nunca mantém uma pista aberta se a pessoa sair entretanto.
        const media = navigator.mediaDevices.getUserMedia({
          audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
          video: false
        }).then(stream => {
          if (active !== this) stopTracks(stream);
          else this.stream = stream;
          return stream;
        });
        const [stream] = await Promise.all([media, context.resume(), context.audioWorklet.addModule(moduleUrl)]);
        if (active !== this) return;
        if (document.hidden) { this.end('aborted'); return; }
        const track = stream.getAudioTracks()[0];
        if (this.overAudio && track.getSettings?.().echoCancellation === false) {
          this.end('aborted'); return;
        }
        track.onended = () => this.end('audio-capture');
        this.source = context.createMediaStreamSource(stream);
        const input = this.input = new AudioWorkletNode(context, 'pn-ditado', {
          numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1], channelCount: 1, channelCountMode: 'explicit'
        });
        input.port.onmessage = event => this.push(event.data);
        input.onprocessorerror = () => this.end('audio-capture');
        this.source.connect(input).connect(context.destination);
        if (!this.interrupt) this.idle = setTimeout(() => { if (!this.started) this.end('no-speech'); }, 9000);
      } catch (e) {
        this.end(['NotAllowedError', 'SecurityError'].includes(e.name) ? 'not-allowed' : 'audio-capture');
      }
    }

    push(frame) {
      if (!this.input || active !== this) return;
      if (document.hidden) { this.end('aborted'); return; }
      let energy = 0;
      for (const v of frame) energy += v * v;
      const rms = Math.sqrt(energy / frame.length) / 32768;
      if (!this.receiving) {
        this.receiving = true;
        this.reader.onaudiostart?.();
      }
      // Estimar o fundo pelo quinto mais baixo dos últimos 1,2 s. O limiar
      // adapta-se ao microfone e deixa de depender de uma amplitude fixa.
      const levels = this.levels;
      levels.push(rms);
      if (levels.length > 60) levels.shift();
      const floor = levels.length < 10 ? 0 : [...levels].sort((a,b) => a-b)[Math.floor(levels.length / 5)];
      // Nos primeiros blocos um fundo constante pode parecer o início de uma
      // palavra. Esperar por variação, sem descartar o início guardado.
      if (levels.length === 10 && Math.min(...levels) > .75 * Math.max(...levels)) {
        this.early = false;
        this.started = false;
        this.voiced = this.onset = this.pause = 0;
      }
      const min = this.overAudio ? .025 : .0018;
      const voice = rms >= Math.max(min, Math.min(.09, floor * (this.started ? 1.65 : 2.4)));
      this.frames.push(frame);
      // Guardar só o início da frase antes de confirmar que é voz. Ignorar picos isolados.
      if (!this.started) {
        if (this.frames.length > 30) this.frames.shift();
        this.onset = voice ? this.onset + 1 : Math.max(0, this.onset - 1);
        if (this.onset < (this.interrupt ? 5 : 3)) return;
        this.started = true;
        this.voiced = this.onset;
        if (levels.length >= 10) this.reader.onspeechstart?.();
        else this.early = true;
      } else if (voice) {
        if (this.early && levels.length >= 10) {
          this.early = false;
          this.reader.onspeechstart?.();
        }
        this.pause = 0;
        this.voiced++;
      } else if (++this.pause >= this.gap) {
        if (this.voiced < 6) { this.end('no-speech'); return; }
        // Não enviar a cauda inteira de silêncio.
        this.frames.length -= Math.max(0, this.pause - 20);
        this.transcribe();
      }
    }

    release() {
      clearTimeout(this.idle);
      clearTimeout(this.limit);
      if (this.input) {
        this.input.port.onmessage = this.input.onprocessorerror = null;
        this.input.port.close();
        this.input.disconnect();
        this.input = null;
      }
      this.source?.disconnect();
      this.source = null;
      if (this.stream) {
        for (const track of this.stream.getAudioTracks()) track.onended = null;
        stopTracks(this.stream);
        this.stream = null;
      }
      this.context?.close().catch(() => {});
      this.context = null;
    }

    async transcribe() {
      this.release();
      if (document.hidden) { this.end('aborted'); return; }
      this.limit = setTimeout(() => this.end('network'), 16500);
      try {
        const body = wav(this.frames);
        this.frames.length = 0;
        this.reader.onaudioend?.();
        if (active !== this) return;
        const result = await fetch(location.origin + '/__nuvem/ditado', {
          method: 'POST', credentials: 'omit', cache: 'no-store', redirect: 'error', mode: 'cors',
          headers: { 'Content-Type': 'audio/wav', 'X-Petit-Nuvem': 'ditado-local' },
          body, signal: this.cancel.signal
        });
        if (!result.ok || !result.headers.get('content-type')?.startsWith('application/json')) throw new Error();
        const data = await result.json();
        if (active !== this) return;
        if (typeof data?.text !== 'string') throw new Error();
        const text = data.text.trim();
        if (text.length > 400) { this.end('speech-too-long'); return; }
        this.end(text ? null : 'no-speech', text);
      } catch { this.end('network'); }
    }

    end(error, text) {
      if (active !== this) return;
      active = null;
      this.cancel.abort();
      this.release();
      this.frames.length = 0;
      document.removeEventListener('visibilitychange', this.hide);
      window.removeEventListener('pagehide', this.leave);
      const reader = this.reader;
      queueMicrotask(() => {
        try {
          if (document.hidden || error === 'aborted') return;
          if (error) reader.onerror?.({ error, message: errors[error] });
          else {
            const result = Object.assign([{ transcript: text }], { isFinal: true });
            reader.onresult?.({ results: [result], resultIndex: 0 });
          }
        } finally { reader.onend?.(); }
      });
    }
  }

  // Subconjunto utilizado pela conversa. Parar durante a escuta ou durante o
  // pedido descarta a frase inteira. Nunca executar um comando incompleto.
  window.NuvemLocalSR = class {
    // O painel aguarda o primeiro bloco de áudio antes de anunciar a escuta.
    static waitsForAudio = true;
    start() {
      if (active) throw new DOMException('Já estou a ouvir.', 'InvalidStateError');
      active = new Capture(this);
      active.begin();
    }
    abort() { if (active?.reader === this) active.end('aborted'); }
    stop() { this.abort(); }
  };
})();
