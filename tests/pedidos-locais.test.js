// Controlar a concorrência sem microfone, pesos de IA, serviços externos ou texto de famílias.
const { ok } = require('./lib');
module.exports = async () => {
  const { localServer } = await import('./nuvem-local.mjs');
  let release, notify;
  const gate = new Promise(resolve => { release = resolve; }), start = new Promise(resolve => { notify = resolve; });
  const calls = [];
  const first = 'Conta uma história sobre uma estrela.', other = 'Conta uma história sobre um farol.';
  const server = localServer(async data => {
    calls.push(data);
    if (data.message === first) { notify(); await gate; return 'Uma estrela brilhou sobre o mar.'; }
    return 'O farol sonhava com as nuvens.';
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const origin = 'http://127.0.0.1:' + server.address().port;
    const ask = message => fetch(origin + '/__nuvem/conversa', { method: 'POST', signal: AbortSignal.timeout(6000),
      headers: { 'Content-Type': 'application/json', 'X-Petit-Nuvem': 'conversa-local', Origin: origin },
      body: JSON.stringify({ message, history: [] }) });
    const running = ask(first);
    await Promise.race([start, running.then(() => { throw Error('O ensaio não entrou no gerador'); })]);
    const busy = await Promise.all(Array.from({ length: 12 }, () => ask(other)));
    ok(busy.every(r => r.status === 429 && r.headers.get('cache-control') === 'no-store') && calls.length === 1,
      '12 pedidos durante uma geração ocupada não entram no modelo nem na cache');
    const bodies = await Promise.all(busy.map(r => r.text()));
    ok(bodies.every(t => !t), 'os pedidos simultâneos não recebem fragmentos de outra conversa');
    release();
    const a = await running, b = await ask(other);
    ok(a.status === 200 && (await a.json()).text.includes('estrela') && b.status === 200 && (await b.json()).text.includes('farol') &&
      calls.length === 2 && !calls[1].history.length, 'terminada a primeira sessão, o pedido seguinte recebe apenas a sua resposta');
  } finally { release(); server.close(); }
};
