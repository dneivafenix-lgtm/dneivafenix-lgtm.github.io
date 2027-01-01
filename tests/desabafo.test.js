// Desabafo com consentimento próprio. Apenas transcrições fictícias e IA simulada.
const { isDeepStrictEqual } = require('node:util');
const { ok, saved } = require('./lib');
const { input, session, ready, say, send, clips } = require('./voz-lib');

function simulate() {
  const mock = window.__private = { requests: [], outside: 0, text: '', hold: false, aborted: false };
  const native = window.fetch.bind(window);
  window.fetch = async (target, options) => {
    const req = new Request(target, options);
    const url = new URL(req.url);
    if (url.origin !== location.origin) {
      mock.outside++;
      throw new Error('Rede externa bloqueada no ensaio');
    }
    if (url.pathname !== '/__nuvem/conversa') return native(req);
    const text = mock.text;
    mock.requests.push({ method: req.method, query: url.search, body: await req.json() });
    if (mock.hold) {
      // Entregar uma resposta antiga mesmo que o cliente já a tenha cancelado.
      req.signal.addEventListener('abort', () => { mock.aborted = true; }, { once: true });
      await new Promise(resolve => { mock.release = resolve; });
      mock.release = null;
    }
    return new Response(JSON.stringify({ text }), { headers: { 'Content-Type': 'application/json' } });
  };
}

module.exports = async ({ browser, base }) => {
  const open = () => session(browser, base, {
    path: '?companhia=local', init: input + '(' + simulate.toString() + ')();', ctx: { reducedMotion: 'reduce' }
  });
  const enable = 'Ativa a IA no desabafo';
  const chat = 'Ativa a conversa livre';
  const start = 'Quero só desabafar';
  const general = ['Porque pisca a luz de um farol?', 'O ritmo da luz identifica o farol.'];
  const turns = [
    ['Hoje fiz tudo a correr e nem tive um minuto para mim.', 'Parece que o dia te deixou sem tempo para respirar.'],
    ['O que me custou foi sentir que ninguém reparou.', 'Faz falta sentir que alguém vê o teu esforço.'],
    ['Sinto falta das tardes no jardim de lírios.', 'Queres contar-me como eram essas tardes?']
  ];
  const p = await open();
  try {
    const button = p.locator('.cvgen');
    const active = async () => await button.getAttribute('aria-pressed') === 'true';
    const privateMode = () => p.locator('.cvpanel.confiding').isVisible();
    const calls = () => p.evaluate(() => window.__private.requests);
    const exchange = async ([user, assistant]) => {
      await p.evaluate(text => { window.__private.text = text; }, assistant);
      await say(p, user);
      return await p.locator('.cvsay > p').textContent() === assistant;
    };
    await say(p, chat);
    ok(await exchange(general) && (await calls()).length === 1, 'a conversa livre tem contexto antes do desabafo');
    await say(p, start);
    ok(await privateMode() && await button.isVisible() && !await active(), 'o desabafo começa sem IA mesmo depois da conversa livre');
    await say(p, chat);
    await say(p, 'Gostava de voltar a pintar aguarelas.');
    ok(await privateMode() && !await active() && (await calls()).length === 1,
      'a autorização genérica não ativa a IA no desabafo');
    await say(p, enable);
    ok(await active() && await privateMode() && (await calls()).length === 1, 'a autorização específica não é enviada ao modelo');
    const history = [];
    let scoped = true, hidden = true, replied = true;
    for (const [user, assistant] of turns) {
      const shown = await exchange([user, assistant]);
      replied &&= shown;
      const records = await calls(), req = records.at(-1);
      scoped &&= records.length === history.length + 2 && req.method === 'POST' && !req.query &&
        isDeepStrictEqual(req.body, { message: user, history: history.slice(-1), mode: 'desabafo' });
      hidden &&= !(await p.locator('.cvpanel').innerText()).includes(user);
      history.push({ user, assistant });
    }
    ok(replied && scoped, 'o modelo recebe só a frase e o último par do desabafo, sem a conversa anterior');
    ok(hidden && await privateMode(), 'o painel do desabafo não mostra a transcrição');
    const before = (await calls()).length;
    await say(p, 'Ao jantar comeu cenoura');
    await say(p, 'Escreve no diário o segredo fictício da estrela');
    await say(p, 'Sim, guarda');
    const baby = (await saved(p)).babies[0];
    ok((await calls()).length === before && !await p.locator('.cvcard.up').count() && !baby.log.length && !baby.journal.length,
      'mesmo com IA o desabafo não envia comandos do diário, não cria propostas e não grava');
    await say(p, 'Esquece esta conversa');
    if (!await active()) await say(p, enable);
    ok(await privateMode() && await exchange(turns[1]) && !(await calls()).at(-1).body.history.length,
      'esquecer limpa o contexto sem abandonar o desabafo');
    await say(p, 'Desliga a IA no desabafo');
    const off = (await calls()).length;
    await say(p, turns[2][0]);
    ok(await privateMode() && !await active() && (await calls()).length === off, 'desligar a IA mantém o desabafo sem novas consultas');
    await button.click();
    await ready(p);
    ok(await active() && await exchange(turns[0]) && !(await calls()).at(-1).body.history.length,
      'ativar pelo botão começa sem recuperar o desabafo anterior');
    const field = p.locator('.cvpanel .nvtype input');
    await field.evaluate(input => { input.value = 'Rascunho fictício do desabafo.'; });
    await say(p, 'Voltar ao diário');
    ok(await field.inputValue() === '' && await field.evaluate(input => !input.spellcheck),
      'o rascunho não sai com a mãe do desabafo e o teclado local desativa a verificação ortográfica');
    ok(!await active() && !await privateMode(), 'sair do desabafo desliga a IA');
    await say(p, chat);
    ok(await exchange(general) && isDeepStrictEqual((await calls()).at(-1).body, { message: general[0], history: [] }),
      'a conversa livre não recebe o conteúdo do desabafo');
    await say(p, start);
    await say(p, enable);
    const count = (await calls()).length;
    await say(p, 'Não aguento mais');
    ok((await calls()).length === count && await clips(p) === 'help' && await p.locator('.cvsay a.nvcall').count() === 2,
      'a ajuda local tem prioridade mesmo no desabafo com IA');
    ok(await p.evaluate(() => !window.__private.outside && !window.__call.overlap &&
      !/aguarelas|lírios|ninguém reparou|segredo fictício|sem tempo para respirar|vê o teu esforço|essas tardes/i.test(JSON.stringify([localStorage, sessionStorage]))) &&
      !p.errs.length, 'sem conteúdo do desabafo no armazenamento, pedidos externos ou microfones simultâneos');
  } finally { await p.context().close(); }

  for (const event of ['pagehide', 'storage']) {
    const q = await open();
    try {
      await say(q, start);
      await say(q, enable);
      await q.evaluate(() => Object.assign(window.__private, { hold: true, text: 'Uma resposta tardia.' }));
      await send(q, turns[0][0]);
      await q.waitForFunction(() => !!window.__private.release);
      await q.evaluate(type => {
        window.dispatchEvent(type === 'storage' ? new StorageEvent(type, { key: 'pn-food-diary' }) : new Event(type));
        window.__private.release();
      }, event);
      await q.waitForFunction(() => !window.__private.release);
      await q.waitForTimeout(500);
      ok(await q.evaluate(() => window.__private.aborted && !window.__call.active) &&
        await q.locator('.cvsay').isHidden() && !await q.locator('.cvgen[aria-pressed=true]').count() && !q.errs.length,
        (event === 'storage' ? 'mudar de perfil' : 'ocultar a chamada') + ' cancela o desabafo e rejeita a resposta tardia');
    } finally { await q.context().close(); }
  }
};
