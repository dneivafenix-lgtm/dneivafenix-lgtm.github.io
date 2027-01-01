// Duas sessões isoladas da mesma conta. A simulação mantém uma única revisão
// partilhada e só aceita a substituição quando compareDigest coincide.
const { open, state, saved, ok } = require('./lib');
const zlib = require('zlib');
const api = 'https://conta-ficticia.invalid/graphql';
const marker = field => /^\{"revoked":"[A-Za-z0-9_-]{22}"\}$/.test(field?.value);
const store = () => ({ field: null, rev: 0, rejected: 0, reads: 0, errors: [], writes: [], holds: {} });
const remote = account => {
  const box = JSON.parse(account.field.value);
  return box.z ? JSON.parse(zlib.gunzipSync(Buffer.from(box.z, 'base64')).toString()) : box.d;
};
const routeAccount = async (route, account, device) => {
  const { query, variables } = JSON.parse(route.request().postData());
  const reply = data => route.fulfill({ status: 200, json: { data } });
  const fail = () => route.fulfill({ status: 503, body: '' });
  if (query.includes('metafieldsDelete')) {
    account.errors.push('eliminação sem versão');
    return fail();
  }
  if (!query.includes('metafieldsSet')) {
    account.reads++;
    return reply({ customer: { id: account.id || 'ficticia', metafield: account.field } });
  }
  const m = variables.m[0], removing = marker(m);
  if (m.ownerId !== 'ficticia' || m.namespace !== 'petit_app' || m.key !== 'diario' || m.type !== 'json' ||
      (!removing && !JSON.parse(m.value).v)) {
    account.errors.push('destino ou formato inválido');
    return fail();
  }
  if (account.delay === device) await new Promise(resolve => { account.holds[device] = resolve; });
  if ((removing && account.failDelete) || (!removing && account.failSave)) {
    account.failed = true; return fail();
  }
  if (m.compareDigest !== (account.field?.compareDigest ?? null)) {
    account.rejected++;
    return reply({ metafieldsSet: { userErrors: [{ code: 'STALE_OBJECT' }] } });
  }
  const compareDigest = 'r' + (++account.rev);
  account.field = { value: m.value, compareDigest };
  account.writes.push({ removing, previous: m.compareDigest });
  if (removing && account.loseReply) return fail();
  return reply({ metafieldsSet: { metafields: [{ compareDigest }], userErrors: [] } });
};
const until = async check => {
  const end = Date.now() + 7000;
  while (!await check()) {
    if (Date.now() > end) throw new Error('demora na simulação de conta: ' + check);
    await new Promise(resolve => setTimeout(resolve, 60));
  }
};
const session = p => p.evaluate(() => JSON.parse(localStorage.getItem('pn-account')));
const settings = p => p.locator('#tabs button').last().click();
const click = (p, label) => p.locator('#sheet[open] button', { hasText: label }).first().click();
const off = async p => { await settings(p); await p.locator('#sync-box').uncheck(); };
const rename = async (p, name) => {
  await settings(p);
  const input = p.locator('main input[type=text]').first();
  await input.fill(name); await input.blur();
  await until(async () => (await saved(p)).babies[0].name === name);
  // A mudança de visibilidade esvazia a fila de envios sem esperar pelo temporizador.
  await p.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { get: () => 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange')); delete document.visibilityState;
  });
};
const review = async p => {
  await settings(p);
  await p.locator('#sync-panel button', { hasText: 'Rever eliminação' }).click();
  await p.locator('#sheet[open] button', { hasText: 'Apagar esta versão' }).waitFor();
};
module.exports = async ({ browser: engine, base }) => {
  const devices = [], accounts = [];
  const connect = async (account, device, n = 4) => {
    const simulated = { newContext: async opts => {
      const ctx = await engine.newContext(opts);
      await ctx.route('**/*', r => r.request().url().startsWith(base) ? r.continue() :
        r.request().url() === api ? routeAccount(r, account, device) : r.abort());
      await require('./conta-simulada')(ctx);
      return ctx;
    } };
    const st = state({}, n);
    st.babies[0].name = 'Perfil ' + device;
    st.babies[0].ilhaDeco = { map: 2, name: 'Ilha', items: [{ id: 'flor', kind: 'flores', x: .4, y: .3 }] };
    const p = await open(simulated, base, { st, wait: 150, ctx: { reducedMotion: 'reduce' },
      init: "if(!sessionStorage.getItem('inicio')){sessionStorage.setItem('inicio','1');" +
        "localStorage.setItem('pn-account',JSON.stringify({access:'ficticio-" + device + "',api:'" + api +
        "',expires:Date.now()+36e5,checked:Date.now()}));localStorage.setItem('pn-nuvem-me',JSON.stringify({off:true,name:'SO-LOCAL'}))}" });
    p.setDefaultTimeout(7500); devices.push(p); accounts.push(account); return p;
  };
  const create = async (account, name) => {
    const p = await connect(account, name); await click(p, 'Sim, guardar');
    await until(async () => (await session(p)).syncDigest === 'r1'); return p;
  };
  const recover = async (account, name) => {
    const p = await connect(account, name, 0);
    await p.locator('#bk-keep').waitFor();
    ok(await p.locator('#sheet[open] button', { hasText: 'e manter cópias na conta' }).isDisabled(),
      'sem decisão sobre o Caderno não se pode recuperar e voltar a enviar');
    await p.locator('#bk-keep').check();
    await click(p, 'e manter cópias na conta');
    await until(async () => !!(await session(p)).syncDigest);
    await p.locator('#sheet[open]').waitFor({ state: 'detached' }); return p;
  };
  try {
    const s = store(), a = await create(s, 'A'), b = await recover(s, 'B');
    const restored = (await saved(b)).babies[0];
    const notebook = await b.evaluate(() => JSON.parse(localStorage.getItem('pn-nuvem-me')));
    ok(notebook.name === 'SO-LOCAL' && notebook.off && !notebook.choice, 'a sessão mantém o Caderno em pausa só por escolha explícita');
    ok(s.rev === 1 && restored.log.length === 4 && restored.name === 'Perfil A' && restored.ilhaDeco.items[0].x === .4,
      'duas sessões: recuperar conserva a ilha e não repete o envio');
    ok(!/SO-LOCAL|ficticio-|pn-account|mediaSlot/.test(JSON.stringify(remote(s))), 'a cópia exclui o Caderno e a sessão');
    await rename(a, 'A2'); await until(async () => (await session(a)).syncDigest === 'r2');
    await rename(b, 'B2'); await until(async () => (await session(b)).copyStatus === 'copyRecheck');
    ok(s.rejected === 1 && remote(s).babies[0].name === 'A2' && (await saved(b)).babies[0].name === 'B2',
      'uma alteração concorrente mantém ambas as versões');
    await b.reload();
    await b.locator('#bk-keep').check();
    await click(b, 'Usar o da conta');
    await until(async () => (await session(b)).syncDigest === 'r2');
    ok(s.rev === 2 && (await saved(b)).babies[0].name === 'A2', 'escolher a versão da conta não cria uma revisão nova');
    s.delay = 'B'; await rename(b, 'B3'); await until(() => !!s.holds.B);
    await off(a); await until(async () => marker(s.field) && !(await session(a)).deletePending);
    s.holds.B(); await until(async () => (await session(b)).copyStatus === 'copyRecheck');
    ok(marker(s.field) && s.rejected === 2 && (await saved(b)).babies[0].name === 'B3',
      'um envio com revisão antiga não repõe a cópia removida e a alteração local permanece');
    await b.reload(); await until(async () => (await session(b)).copyStatus === 'copyGone');
    ok(!(await session(b)).sync && marker(s.field) && !await b.locator('#sheet[open]').count(),
      'reabrir com uma marca não recupera dados nem oferece novos envios automaticamente');

    const t = store(), c = await create(t, 'C'), d = await recover(t, 'D');
    t.failDelete = true; await off(c); await until(() => t.failed);
    await c.locator('#sync-panel button:enabled').waitFor();
    ok((await session(c)).deletePending && !(await session(c)).sync && !marker(t.field),
      'a falha na eliminação mantém o pedido e suspende envios apenas nesta sessão');
    await rename(d, 'D2'); await until(async () => (await session(d)).syncDigest === 'r2');
    t.failDelete = false; await c.reload(); await until(async () => (await session(c)).copyStatus === 'deleteChanged');
    ok(t.rev === 2 && remote(t).babies[0].name === 'D2' && (await session(c)).deletePending,
      'repetir uma eliminação pendente não remove uma revisão posterior de outra sessão');
    await review(c); await rename(d, 'D3'); await until(async () => (await session(d)).syncDigest === 'r3');
    await click(c, 'Apagar esta versão');
    await until(async () => (await session(c)).copyStatus === 'deleteChanged');
    ok(t.rev === 3 && remote(t).babies[0].name === 'D3', 'uma alteração durante a confirmação exige outra revisão');
    await review(c); await click(c, 'Manter a cópia'); await c.reload();
    ok(!marker(t.field) && !(await session(c)).sync && !(await session(c)).deletePending && t.rev === 3,
      'manter a cópia cancela a eliminação sem voltar a enviar');

    const u = store(), e = await connect(u, 'E'), f = await connect(u, 'F');
    u.delay = 'F'; await click(f, 'Sim, guardar'); await until(() => !!u.holds.F);
    await click(e, 'Sim, guardar'); await until(async () => (await session(e)).syncDigest === 'r1');
    await off(e); await until(async () => marker(u.field) && !(await session(e)).deletePending);
    const first = u.field.value;
    u.holds.F(); await until(async () => (await session(f)).copyStatus === 'copyRecheck');
    ok(u.rejected === 1 && u.rev === 2 && marker(u.field) && u.field.value === first,
      'o primeiro envio atrasado com revisão nula não recria a cópia já eliminada');
    await e.reload(); await settings(e); await e.locator('#sync-box').waitFor();
    await e.locator('#sync-box').click(); await e.locator('#sheet[open] button', { hasText: 'Sim, guardar' }).waitFor();
    ok(u.rev === 2 && marker(u.field), 'reativar exige confirmação mesmo após tocar na caixa');
    await click(e, 'Sim, guardar'); await until(async () => (await session(e)).syncDigest === 'r3');
    ok(u.writes[2].previous === 'r2' && remote(u).babies[0].name === 'Perfil E',
      'a reativação explícita utiliza a revisão da marca');
    await off(e); await until(async () => marker(u.field) && !(await session(e)).deletePending);
    ok(u.field.value !== first && u.writes[3].previous === 'r3', 'duas eliminações deixam marcas aleatórias distintas sem dados do diário');

    const v = store(), g = await create(v, 'G'), h = await recover(v, 'H');
    v.delay = 'G'; await off(g); await until(() => !!v.holds.G);
    await rename(h, 'H2'); await until(async () => (await session(h)).syncDigest === 'r2');
    v.holds.G(); await until(async () => (await session(g)).copyStatus === 'deleteChanged');
    ok(v.rev === 2 && v.rejected === 1 && remote(v).babies[0].name === 'H2',
      'alteração entre leitura e substituição: a operação condicional é recusada');
    v.delay = null; await review(g); await click(g, 'Apagar esta versão');
    await until(async () => marker(v.field) && !(await session(g)).deletePending);
    ok(v.writes[2].previous === 'r2' && (await saved(h)).babies[0].name === 'H2',
      'confirmar a revisão nova substitui só essa cópia e conserva o diário do outro dispositivo');

    const w = store(); w.failSave = true;
    const i = await connect(w, 'I'); await click(i, 'Sim, guardar'); await until(() => w.failed);
    await until(async () => (await session(i)).copyStatus === 'copyWaiting');
    w.loseReply = true; await off(i); await until(() => marker(w.field));
    await i.locator('#sync-panel button:enabled').waitFor();
    ok(w.writes[0].previous === null && (await session(i)).deletePending,
      'sem cópia prévia também se grava uma marca, sem sucesso prematuro se a resposta se perder');
    await i.reload(); await until(async () => !(await session(i)).deletePending);
    ok(w.rev === 1 && marker(w.field), 'a repetição só confirma a marca já existente');

    const x = store(), j = await create(x, 'J');
    await j.evaluate(() => localStorage.setItem('pn-delete-diary-ficticia','1'));
    await j.reload(); await until(async () => (await session(j)).copyStatus === 'deleteChanged');
    ok(x.rev === 1 && !marker(x.field), 'um pedido legado sem revisão exige nova confirmação');
    await j.evaluate(() => localStorage.setItem('pn-diary-owner', 'outra-conta'));
    await j.reload(); await until(async () => (await session(j)).copyStatus === 'copyOwner');
    await settings(j); await j.locator('#sync-panel button:enabled').click(); await j.waitForTimeout(200);
    ok(x.rev === 1 && !marker(x.field) && !await j.locator('#sheet[open]').count(),
      'uma associação a outra conta impede também rever uma eliminação pendente');
    const y = store();
    y.field = { value: JSON.stringify({ revoked: '1234567890123456789012', d: state() }), compareDigest: 'alterada' };
    const k = await connect(y, 'K');
    await until(async () => (await session(k)).copyStatus === 'copyRecheck');
    ok(y.rev === 0 && !marker(y.field) && !await k.locator('#sheet[open]').count(),
      'uma marca com conteúdo adicional nunca é confundida com a ausência do diário');
    ok(accounts.every(rec => !rec.errors.length) && devices.every(p => !p.errs.length),
      'nenhuma eliminação sem versão, erro de página ou ficheiro em falta');
  } finally { await Promise.all(devices.map(p => p.context().close())); }
};
