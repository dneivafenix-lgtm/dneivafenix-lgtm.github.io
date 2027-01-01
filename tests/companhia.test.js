// Só transcrições sintéticas. Nenhum microfone, síntese ou serviço externo real.
const { state, saved, ok } = require('./lib');
const { input, session, ready, say, send, log, clips } = require('./voz-lib');
const assert = require('node:assert/strict');

module.exports = async ({ browser, base }) => {
  const fake = input + 'window.__out = 0; window.__synth = 0;' +
    'localStorage.setItem("pn-nuvem-key","teste-inerte");' +
    'const nativeFetch = window.fetch; window.fetch = (url, ...args) => {' +
    ' if (String(url).includes("api.anthropic.com")) { window.__out++; return Promise.reject(Error("bloqueado")); }' +
    ' return nativeFetch(url,...args); };' +
    'if (window.speechSynthesis) window.speechSynthesis.speak = () => window.__synth++;';
  const p = await session(browser, base, { path: '?nuvem=1', init: fake, ctx: { reducedMotion: 'reduce' } });
  try {
    const profile = () => p.evaluate(() => ['pn-nuvem-me', 'pn-nuvem-chat', 'pn-nuvem-mem', 'pn-cozinha'].map(k => localStorage.getItem(k)));
    const initial = await profile(), card = p.locator('.cvcard.up');
    const words = () => p.locator('.cvsay > p').textContent();
    const speak = async (text, expected) => {
      await say(p, text);
      if (expected) assert.match(await clips(p), expected);
    };
    ok(!await p.locator('.cvpanel .nvai').count(), 'o microfone do mundo abre a conversa local mesmo em modo de ensaio');
    await speak('Bom dia', /^chat-morning-1$/);
    await speak('Nuvem, chega aqui');
    await speak('Foi péssima', /^noite-1$/);
    ok(await p.locator('[data-cv-view=perto]').count() && /noite/i.test(await words()), 'a pergunta da Zara mantém o sentido de «foi péssima» ao mudar de vista');
    await speak('Passei a noite em branco', /^(tired|checkin)/);
    await speak('Acho que falhei', /^guilt-3$/);
    ok(/falhar/.test(await words()), 'a Nuvem liga a culpa ao cansaço mencionado na mesma conversa');
    await speak('Não estou bem', /^sad-/);
    await speak('Já estou melhor', /^checkin-bem$/);
    ok(/bom/i.test(await words()), 'distingue uma negação de uma melhoria');
    await speak('Conta-me uma piada', /^chat-joke-1$/);
    await speak('Outra', /^chat-joke-2$/);
    await speak('Repete', /^chat-joke-2$/);
    ok(/cenoura/i.test(await words()) && !await card.count(), 'uma segunda piada e uma repetição não abrem uma refeição');
    await speak('Como te correu o dia?', /^chat-howareyou-/);
    await speak('Queres ser minha amiga?', /^chat-real-1$/);
    ok(/não sou uma pessoa/.test(await words()), 'mantém uma conversa pessoal sem se fazer passar por humana');
    await speak('Quero só desabafar', /^checkin-colo$/);
    await speak('Sinto-me sozinha', /^lonely-3$/);
    await speak('Não tenho com quem falar', /^sad-3$/);
    ok(await p.locator('.cvpanel.confiding').count() && /Sem registos/.test(await p.locator('.cvpanel .nvheard').innerText()), 'o desabafo é visível e evita sugerir alguém indisponível');
    await speak('Ao almoço comeu banana');
    await speak('Escreve no diário o segredo fictício da estrela');
    await speak('Chama-te Estrela');
    await speak('Sim, guarda');
    await speak('O que comeu hoje?');
    await speak('Volta ao mundo');
    const baby = (await saved(p)).babies[0];
    ok(!await card.count() && !baby.log.length && !baby.journal.length &&
       JSON.stringify(initial) === JSON.stringify(await profile()), 'o desabafo protege o diário, o caderno, o nome, o cesto e o humor');
    ok(await p.evaluate(() => !window.__out && !window.__synth && !window.__call.overlap && window.__call.taps === 1 &&
       !JSON.stringify(localStorage).includes('segredo fictício')), 'um toque para toda a conversa, sem fornecedor de IA, memória nova, voz sintética ou microfones simultâneos');
    await speak('Esquece esta conversa', /^not-saved$/);
    ok(await p.locator('.cvpanel.confiding').count(), 'limpar o contexto não sai do modo de desabafo');
    await speak('Voltar ao diário', /^listening$/);
    await speak('Hoje comi uma maçã e estou cansada');
    ok(!await card.count(), 'a refeição da mãe não se converte na do bebé');
    await speak('Ao jantar comeu cenoura');
    await card.waitFor();
    await speak('Não aguento mais', /^help$/);
    ok(!await card.count() && await p.locator('.cvsay a.nvcall').count() === 2 && !(await log(p)).length,
      'a ajuda local tem prioridade mesmo quando a frase começa por «não» e existe um cartão aberto');
    await speak('Ao almoço comeu maçã e gostou');
    await speak('Não teve reação');
    await speak('Sim, guarda');
    const list = await log(p);
    ok(list.length === 1 && list[0].food === 'apple' && list[0].like === 1 && list[0].checked && !list[0].reaction,
      'voltar ao diário mantém a confirmação explícita da refeição');
    await speak('Quero só desabafar');
    await speak('Já não quero viver', /^help$/);
    ok(await p.locator('.cvsay a.nvcall').count() === 2 && await p.evaluate(() => window.__out === 0), 'o desabafo não bloqueia a ajuda nem contacta o ensaio remoto');
    await send(p, 'Até logo');
    await p.locator('.cvpanel').waitFor({ state: 'detached' });
    ok(await p.evaluate(() => !window.__call.active) && !p.errs.length, 'despedida por voz encerra a chamada sem voltar a ouvir');
  } finally { await p.context().close(); }
  const q = await session(browser, base, { st: state({ nuvemVoice: false }, 0) });
  try {
    ok(!await clips(q) && /Liga a tua voz/.test(await q.locator('.nvheard').innerText()), 'o som desligado é respeitado e existe um comando de voz para o ativar');
    await say(q, 'Quero ouvir-te');
    ok(await clips(q) === 'listening' && !(await saved(q)).nuvemVoice, 'a mãe pode pedir a Zara só para esta chamada');
    await say(q, 'És uma pessoa?');
    ok(await clips(q) === 'chat-real-1', 'a Nuvem explica que vive na app');
    await say(q, 'Desliga a tua voz');
    ok(!await clips(q) && !(await saved(q)).nuvemVoice, 'o pedido de silêncio da voz não modifica a preferência');
    await say(q, 'Liga a tua voz');
    await send(q, 'Fica calada');
    await q.waitForFunction(() => !window.__call.active);
    await q.waitForTimeout(500);
    ok(!await clips(q) && await q.evaluate(() => !window.__call.active), 'pedir silêncio interrompe também a escuta');
    await q.locator('.cvpanel .montemic').click(); await ready(q);
    await send(q, 'Quero só desabafar'); await ready(q);
    await q.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await q.waitForFunction(() => !window.__call.active);
    ok(await q.locator('.cvsay').isHidden() && !q.errs.length, 'ocultar a chamada limpa o contexto e interrompe a escuta');
    await q.locator('.cvpanel .montemic').click(); await ready(q);
    await q.evaluate(() => window.dispatchEvent(new StorageEvent('storage', { key: 'pn-food-diary' })));
    await q.waitForFunction(() => !window.__call.active);
    ok(await q.locator('.cvsay').isHidden() && !await q.locator('.cvcard.up').count(), 'uma alteração de perfil noutro separador interrompe a escuta e limpa o balão');
  } finally { await q.context().close(); }
};
