// Conversa livre em localhost. Só frases fictícias, sem microfone, síntese ou modelo real.
const { ok, saved } = require('./lib');
const { input, session, ready, say, send, log, clips } = require('./voz-lib');
const { isDeepStrictEqual } = require('node:util');

function simulate() {
  const gen = window.__gen = { requests: [], outside: 0, synth: 0, reply: '', mode: 'ok', aborted: 0 };
  if (window.speechSynthesis) window.speechSynthesis.speak = () => gen.synth++;
  const native = window.fetch.bind(window);
  window.fetch = async (target, options = {}) => {
    const url = new URL(target instanceof Request ? target.url : target, location.href);
    if (url.origin !== location.origin) {
      gen.outside++;
      throw new Error('Rede externa bloqueada no teste');
    }
    if (url.pathname !== '/__nuvem/conversa') return native(target, options);
    const req = new Request(target, options);
    const body = await req.json();
    gen.requests.push({ method: req.method, query: url.search, body });
    const text = gen.reply;
    if (gen.mode === 'offline') throw new TypeError('Sem ligação');
    if (gen.mode === 'slow') {
      // Mesmo depois de cancelado, o transporte pode tentar entregar uma resposta antiga.
      req.signal.addEventListener('abort', () => gen.aborted++, { once: true });
      await new Promise(resolve => { gen.release = resolve; });
      gen.release = null;
    }
    return new Response(JSON.stringify({ text }), { headers: { 'Content-Type': 'application/json' } });
  };
}

module.exports = async ({ browser, base }) => {
  const p = await session(browser, base, {
    path: '?companhia=local', init: input + '(' + simulate.toString() + ')();', ctx: { reducedMotion: 'reduce' }
  });
  const control = p.locator('.cvgen'), card = p.locator('.cvcard.up');
  const enabled = async () => await control.getAttribute('aria-pressed') === 'true';
  const enable = async () => { if (!await enabled()) await say(p, 'Ativa a conversa livre'); };
  const words = () => p.locator('.cvsay > p').textContent();
  const requests = () => p.evaluate(() => window.__gen.requests);
  const preset = (reply, mode = 'ok') => p.evaluate(([reply, mode]) => {
    Object.assign(window.__gen, { reply, mode });
  }, [reply, mode]);
  const turns = [
    ['Porque pisca a luz de um farol?', 'O ritmo da luz identifica o farol.'],
    ['E se estiver nevoeiro?', 'A luz pode ficar escondida pela névoa.'],
    ['E à noite?', 'A luz destaca-se no escuro.'],
    ['E num dia de tempestade?', 'A chuva pode esconder a luz.'],
    ['E quando o sol nasce?', 'O brilho esbate-se com a luz da manhã.']
  ];
  try {
    await say(p, turns[0][0]);
    ok(await control.isVisible() && !await enabled() && !(await requests()).length,
      'abrir a chamada pelo microfone não dá autorização para gerar respostas');
    await say(p, 'Olá, Nuvem, não quero ativar a conversa livre.');
    ok(!await enabled(), 'um pedido negado não aciona a conversa livre');
    await say(p, 'Olá, Nuvem. Podes activar a conversa livre, por favor?');
    ok(await enabled() && !(await requests()).length, 'consentimento explícito por voz sem enviar a frase de autorização');
    await say(p, 'Queres ser minha amiga?');
    ok((await clips(p)).startsWith('chat-real-') && !(await requests()).length,
      'a conversa livre mantém a gravação da Zara quando já há uma resposta pessoal revista');
    await preset('Era uma vez um farol cor de mel.');
    await say(p, 'Conta-me uma história curtinha sobre um farol');
    ok(await words() === 'Era uma vez um farol cor de mel.' && (await requests()).length === 1,
      'a Nuvem inventa a história pedida sem iniciar um exercício de respiração');
    await preset('Era uma vez uma maçã numa montanha.');
    await say(p, 'Conta-me uma história sobre uma maçã');
    ok(await words() === 'Era uma vez uma maçã numa montanha.' && !await card.count(), 'uma maçã numa história não é uma refeição');
    await preset('Experimenta pintar um lugar de que gostes.');
    await say(p, 'Queria retomar a pintura. O que me sugeres para começar?');
    ok(await words() === 'Experimenta pintar um lugar de que gostes.', 'começar a pintar não abre um guia sobre a introdução alimentar');
    await preset('O que costumas fazer quando chove?');
    await say(p, 'Não gosto da chuva');
    ok(await words() === 'O que costumas fazer quando chove?', 'uma frase que começa por não continua a conversa');
    await preset('Podemos inventar um jogo.');
    await say(p, 'Não');
    ok(await words() === 'Podemos inventar um jogo.' && (await requests()).length === 5, 'uma resposta curta segue a pergunta da Nuvem');
    await say(p, 'Esquece esta conversa');
    await p.evaluate(() => { window.__gen.requests.length = 0; });
    const history = [];
    let matching = true, silent = true, scoped = true;
    for (const [i, [user, assistant]] of turns.entries()) {
      if (i === 1) await say(p, 'Nuvem, chega aqui');
      if (i === 2) await say(p, 'Volta ao mundo');
      await preset(assistant);
      await say(p, user);
      const calls = await requests(), req = calls[i];
      matching &&= await words() === assistant;
      silent &&= !await clips(p);
      scoped &&= calls.length === i + 1 && req?.method === 'POST' && !req.query &&
        isDeepStrictEqual(req.body, { message: user, history: history.slice(-3) });
      history.push({ user, assistant });
    }
    ok(matching && await p.locator('[data-cv-view=mundo]').count(), 'a conversa continua em grande plano e no mundo');
    ok(scoped, 'cada pergunta só leva a frase e os últimos três pares da conversa, sem perfil nem diário');
    ok(silent && await p.evaluate(() => !window.__gen.synth && !window.__call.overlap && window.__call.taps === 1),
      'as respostas sem gravação não usam outra voz e a escuta continua sem novo toque');
    await say(p, 'Repete');
    ok(await words() === turns.at(-1)[1] && (await requests()).length === turns.length,
      'repetir uma resposta não gera outra nem altera o contexto');
    await say(p, 'Esquece esta conversa');
    await enable();
    await preset('O mar reflete a luz.');
    await say(p, 'O que se vê no mar?');
    const after = await requests();
    ok(after.length === turns.length + 1 && !after.at(-1).body.history.length,
      'esquecer limpa o contexto da conversa livre');
    await say(p, 'Desliga a conversa livre');
    await say(p, turns[0][0]);
    ok(!await enabled() && (await requests()).length === after.length, 'desligar por voz impede novas consultas');
    await enable();
    await say(p, 'Que faço se o bebé tiver febre?');
    ok((await requests()).length === after.length && await p.locator('.cvsay .nvcall').count() === 2,
      'uma dúvida de saúde segue o percurso de ajuda da app');
    await say(p, 'Ao jantar comeu cenoura');
    await card.waitFor();
    ok(!(await log(p)).length && (await requests()).length === after.length, 'a refeição aguarda confirmação local');
    await say(p, 'Não aguento mais');
    ok(!await card.count() && await clips(p) === 'help' && (await requests()).length === after.length && !(await log(p)).length,
      'o pedido urgente interrompe a proposta e tem prioridade sobre a geração');
    await enable();
    await say(p, 'Quero só desabafar');
    await say(p, 'Gostava de passear pelo bosque de pinheiros');
    await say(p, 'Escreve no diário o segredo fictício da estrela');
    ok(await p.locator('.cvpanel.confiding').count() && (await requests()).length === after.length &&
       !(await saved(p)).babies[0].journal.length, 'o desabafo não alimenta o modelo nem o diário');
    await say(p, 'Voltar ao diário');
    await enable();
    await preset('Visita https://example.invalid para saberes mais.');
    await say(p, turns[0][0]);
    ok((await requests()).length === after.length + 1 && !(await words()).includes('example.invalid') &&
       !await p.locator('.cvsay a[href*="example.invalid"]').count(), 'uma resposta com uma ligação não aprovada não é apresentada');
    await enable();
    await preset('', 'offline');
    await say(p, turns[1][0]);
    const unavailable = await requests();
    ok(unavailable.length === after.length + 2 && !unavailable.at(-1).body.history.length && !!(await words()).trim(),
      'sem ligação há uma resposta local e a resposta inválida não entrou no contexto');
    await say(p, 'Ao almoço comeu maçã e gostou');
    await say(p, 'Não teve reação');
    await say(p, 'Sim, guarda');
    const list = await log(p);
    ok(list.length === 1 && list[0].food === 'apple' && (await requests()).length === unavailable.length,
      'mesmo sem modelo continuam disponíveis o registo local e a confirmação por voz');
    ok(await p.evaluate(() => !/farol|névoa|pinheiros|segredo fictício|example\.invalid/i.test(
      JSON.stringify([localStorage, sessionStorage])) && !window.__gen.outside && !window.__gen.synth),
      'sem transcrições persistentes nem recurso a um fornecedor externo ou voz de sistema');
    await enable();
    await preset('Que bom teres encontrado uma amiga.');
    const meeting = 'Olá Nuvem, hoje fui à praia e encontrei uma amiga.';
    await say(p, meeting);
    ok((await requests()).at(-1).body.message === meeting && (await words()).includes('amiga'),
      'a conversa livre ouve a frase completa que vem depois de Olá Nuvem');
    await say(p, 'Nuvem, desliga a I.A. local.');
    ok(!await enabled(), 'aceita a sigla separada por pontos no ditado');
    const hold = async text => {
      await enable();
      await preset('Uma resposta atrasada.', 'slow');
      await send(p, text);
      await p.waitForFunction(() => !!window.__gen.release);
    };
    const release = async () => {
      await p.evaluate(() => window.__gen.release());
      await p.waitForFunction(() => !window.__gen.release);
      await p.waitForTimeout(100);
    };
    await hold(turns[0][0]);
    await p.locator('.cvpanel .montemic').click();
    await ready(p);
    await release();
    ok(await p.evaluate(() => window.__gen.aborted === 1 && !window.__call.overlap) &&
       !/atrasada/.test(await words()), 'um novo toque no microfone cancela a geração e rejeita a resposta tardia');
    await hold(turns[1][0]);
    await p.waitForFunction(() => window.__call.active?.interimResults === false);
    await send(p, 'Desliga a conversa livre', true);
    await ready(p);
    await release();
    ok(!await enabled() && !/atrasada/.test(await words()) && await p.evaluate(() => window.__gen.aborted === 2),
      'enquanto pensa a Nuvem pode ser interrompida só pela voz');
    await hold(turns[1][0]);
    ok(!(await requests()).at(-1).body.history.length, 'o turno interrompido não fica na conversa');
    await p.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await release();
    ok(await p.evaluate(() => window.__gen.aborted === 3 && !window.__call.active) &&
       await p.locator('.cvsay').isHidden() && !p.errs.length, 'ocultar a chamada cancela a resposta sem reabrir o microfone');
  } finally { await p.context().close(); }

  const late = await session(browser, base, {
    path: '?companhia=local', init: input + '(' + simulate.toString() + ')();', ctx: { reducedMotion: 'reduce' }
  });
  try {
    await late.evaluate(() => {
      const play = HTMLMediaElement.prototype.play;
      window.__call.slow = true;
      HTMLMediaElement.prototype.play = function () { window.__call.playing = this; return play.call(this); };
    });
    await send(late, 'Como estás tu?');
    await late.waitForFunction(() => window.__call.active?.interimResults === false);
    await late.evaluate(() => {
      const call = window.__call;
      call.held = call.active;
      call.held.onspeechstart();
      call.playing.dispatchEvent(new Event('ended'));
    });
    await late.waitForTimeout(140);
    const retained = await late.evaluate(() => window.__call.held === window.__call.active);
    if (retained) await send(late, 'Nuvem, espera', true);
    await ready(late);
    ok(retained && await late.evaluate(() => !window.__call.overlap) && !(await log(late)).length,
      'o fim da gravação não corta uma interrupção já iniciada enquanto chega o ditado local');
  } finally { await late.context().close(); }
};
