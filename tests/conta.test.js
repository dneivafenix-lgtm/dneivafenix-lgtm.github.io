// Diário guardado na conta (metafield petit_app.diario): só com o «sim» da mãe, recupera noutro telemóvel, desliga e apaga.
// A conta da loja é simulada em https://contas.teste/graphql.
const zlib = require('zlib');
const { open, state, ok, sheet, saved } = require('./lib');

const SIGNED = extra => `localStorage.setItem('pn-account', JSON.stringify(Object.assign({ access: 'x', refresh: 'y', expires: Date.now() + 36e5, api: 'https://contas.teste/graphql', checked: Date.now() }, ${JSON.stringify(extra || {})})));`;
// Cópia feita noutro telemóvel, como a app a grava.
const remoteCopy = (st, at = Date.now() - 864e5) => JSON.stringify({ v: 1, at, dev: 'outro', n: st.babies[0].log.length,
  z: zlib.gzipSync(Buffer.from(JSON.stringify(st))).toString('base64') });
const decode = value => { const p = JSON.parse(value); return Object.assign(p, { st: JSON.parse(zlib.gunzipSync(Buffer.from(p.z, 'base64')).toString()) }); };

const isMarker = value => /^\{"revoked":"[A-Za-z0-9_-]{22}"\}$/.test(value);
// Simula a conta: devolve a cópia `remote` (ou nada) e guarda o que a app grava ou apaga.
const fakeAccount = async (p, remote) => {
  const calls = { set: [], del: [], current: () => remote };
  let compareDigest = remote ? 'v0' : null;
  await p.context().route('https://contas.teste/graphql', async r => {
    const { query, variables } = JSON.parse(r.request().postData() || '{}');
    let data = { customer: { id: 'gid://shopify/Customer/1', emailAddress: { emailAddress: 'teste@exemplo.pt' }, orders: { nodes: [] } } };
    if (query.includes('key: "diario"')) data = { customer: { id: 'gid://shopify/Customer/1', metafield: remote ? { value: remote, compareDigest } : null } };
    if (query.includes('metafieldsSet')) {
      const field = variables.m[0];
      if (field.compareDigest !== compareDigest) data = { metafieldsSet: { userErrors: [{ code: 'STALE_OBJECT' }] } };
      else {
        (isMarker(field.value) ? calls.del : calls.set).push(field);
        remote = field.value; compareDigest = 'v' + (calls.set.length + calls.del.length);
        data = { metafieldsSet: { userErrors: [], metafields: [{ compareDigest }] } };
      }
    }
    await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data }) });
  });
  return calls;
};
const tap = async (p, sel, text) => { await p.locator(sel, { hasText: text }).first().click(); await p.waitForTimeout(500); };
const logFood = async p => {
  await p.locator('#tabs button', { hasText: 'Alimentos' }).click(); await p.waitForTimeout(300);
  await p.locator('main .cathead').nth(1).click(); await p.waitForTimeout(300);
  await p.locator('main .tile').first().click(); await p.waitForTimeout(300);
  await p.locator('#sheet .primary').first().click(); await p.waitForTimeout(300);
  await p.locator('#sheet .primary').last().click(); await p.waitForTimeout(300);
};

module.exports = async ({ browser: engine, base }) => {
  const browser = { newContext: async opts => {
    const ctx = await engine.newContext(opts);
    await require('./conta-simulada')(ctx);
    return ctx;
  } };
  // 1. Já tinha conta e registos: pergunta uma vez antes de guardar.
  let p = await open(browser, base, { init: SIGNED(), wait: 100 });
  let calls = await fakeAccount(p);
  await p.reload(); await p.waitForTimeout(1500);
  ok(/Guardar o diário na conta\?/.test(await sheet(p)) && /reações/.test(await sheet(p)), 'com conta: pergunta antes de guardar e diz o que vai (com as reações)');
  ok(!calls.set.length, 'nada é gravado antes do «sim»');
  await tap(p, '#sheet button', 'Sim, guardar');
  await p.waitForTimeout(800);
  let c = calls.set[0], d = c && decode(c.value);
  ok(c && c.key === 'diario' && c.namespace === 'petit_app' && c.type === 'json' && c.ownerId === 'gid://shopify/Customer/1', '«sim»: grava petit_app.diario (json) na ficha de cliente');
  ok(d && d.n === 9 && d.st.babies[0].log.length === 9 && d.st.babies[0].name === 'Tomás' && !('backupAt' in d.st) && !('dots' in d.st), 'a cópia leva o diário comprimido, sem os lembretes deste telemóvel');
  ok(Buffer.byteLength(c.value) < 128 * 1024, `cabe no limite de 128 KB (${Math.round(Buffer.byteLength(c.value) / 1024)} KB)`);
  await logFood(p);
  await p.waitForTimeout(5000);
  ok(calls.set.length === 2 && decode(calls.set[1].value).n === 10, 'um alimento novo: a cópia é atualizada sozinha passados uns segundos');
  await p.locator('#tabs button', { hasText: 'Hoje' }).click(); await p.waitForTimeout(5000);
  ok(calls.set.length === 2, 'sem mudanças no diário, não volta a gravar');
  await p.locator('#tabs button', { hasText: 'Definições' }).click(); await p.waitForTimeout(400);
  const box = p.locator('label.check', { hasText: 'Guardar uma cópia do diário' }).locator('input');
  ok(await box.isChecked() && /Última cópia na conta/.test(await p.locator('main').innerText()), 'Definições: cópia ligada, com a data da última');
  await box.uncheck(); await p.waitForTimeout(800);
  ok(calls.del.length === 1 && calls.del[0].key === 'diario' && calls.del[0].compareDigest === 'v2' &&
    isMarker(calls.current()), 'desligar remove todo o diário da conta e só deixa a marca aleatória na revisão autorizada');
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('pn-account')).sync === false), 'fica desligada');
  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();

  // 2. Telemóvel novo, sem registos: oferece recuperar o diário da conta.
  const other = state();
  p = await open(browser, base, { st: state({}, 0), init: SIGNED(), wait: 100 });
  calls = await fakeAccount(p, remoteCopy(other));
  await p.reload(); await p.waitForTimeout(1500);
  ok(/Recuperar o diário\?/.test(await sheet(p)) && /9 registos/.test(await sheet(p)), 'telemóvel novo: «Recuperar o diário?», com o número de registos');
  await tap(p, '#sheet button', 'Recuperar o diário');
  let st = await saved(p);
  ok(st.babies[0].log.length === 9 && st.babies[0].name === 'Tomás', 'recuperado: os 9 registos voltam');
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('pn-account')).sync === true), 'a cópia fica ligada neste telemóvel');
  ok(!(await sheet(p)), 'não pergunta outra vez');
  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();

  // 3. Os dois telemóveis têm registos: a mãe escolhe.
  p = await open(browser, base, { init: SIGNED({ sync: true }), wait: 100 });
  calls = await fakeAccount(p, remoteCopy(state({}, 3)));
  await p.reload(); await p.waitForTimeout(1500);
  ok(/Que diário queres usar\?/.test(await sheet(p)) && /3 registos.*tem 9/.test(await sheet(p)), 'dois diários: pergunta qual usar (3 na conta, 9 aqui)');
  ok(!calls.set.length, 'não grava por cima antes da resposta');
  await tap(p, '#sheet button', 'Manter o deste');
  await p.waitForTimeout(600);
  d = calls.set[0] && decode(calls.set[0].value);
  ok(d && d.n === 9 && d.dev !== 'outro', '«Manter o deste telemóvel»: grava o deste por cima');
  ok((await saved(p)).babies[0].log.length === 9, 'os registos deste telemóvel ficam');
  await p.context().close();

  // 4. Sem conta: cartão no Hoje (a partir do dia seguinte ao 1.º registo) e botão no lembrete da cópia de segurança.
  p = await open(browser, base);
  ok(/Guarda o diário na tua conta/.test(await p.locator('.foryou').innerText()), 'sem conta: a linha «Para ti hoje» mostra o pedido de conta');
  await p.locator('.whandle').click(); await p.waitForTimeout(600);
  await p.locator('.foryou').click(); await p.waitForTimeout(500);
  ok(await p.locator('.synccard').isVisible() && /mudares de telemóvel/.test(await p.locator('.synccard').innerText()), 'e abre o cartão «Guarda o diário na tua conta» numa folha');
  await tap(p, '.synccard button', 'Agora não');
  ok(!(await p.locator('.synccard').count()) && (await saved(p)).syncAsk > 0, '«Agora não» esconde o cartão');
  await p.reload(); await p.waitForTimeout(800);
  ok(!(await p.locator('.synccard').count()), 'e não volta logo a seguir');
  await p.context().close();
  p = await open(browser, base, { st: state({ syncAsk: Date.now() }, 0) });
  ok(!(await p.locator('.synccard').count()), 'sem registos: sem cartão');
  await p.context().close();
  p = await open(browser, base, { st: state({ backupAt: Date.now() - 40 * 864e5, backupAsk: 0 }) });
  ok(/Guardar na minha conta/.test(await sheet(p)), 'lembrete da cópia de segurança: oferece guardar na conta');
  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();
};
