// Contas, rede e dados inteiramente fictícios. Simula a leitura da mesma versão após cada operação.
const { open, state, saved, ok, sheet } = require('./lib');
const zlib = require('zlib');
const isMarker = value => /^\{"revoked":"[A-Za-z0-9_-]{22}"\}$/.test(value);
const who = p => p.evaluate(() => JSON.parse(localStorage.getItem('pn-account')));
const settings = p => p.locator('#tabs button').last().click();
const click = (p, label) => p.locator('#sheet button', { hasText: label }).first().click();
const fake = (st = state(), remote = null) => ({
  st, remote, id: 'a', sets: [], deletes: [], failed: false, hold: false, lost: false, response: true
});
const packed = (s = state(), at = 1001) => ({ value: JSON.stringify({ v: 1, at, dev: 'b', n: s.babies[0].log.length, d: s }), compareDigest: 'rev' });
const page = async (browser, base, rec, extra = {}, init = '') => {
  const account = { access: 'a', refresh: 'b', expires: Date.now() + 3600000, api: 'https://contas.teste/graphql', checked: Date.now(), ...extra };
  // A conta fictícia deve responder já ao primeiro pedido da app.
  const local = { newContext: async opts => {
    const ctx = await browser.newContext(opts);
    await ctx.route('https://contas.teste/graphql', async r => {
      const { query, variables } = JSON.parse(r.request().postData());
      let data = { customer: { id: rec.id, metafield: rec.remote } };
      if (query.includes('metafieldsSet')) {
        const o = variables.m[0];
        const marker = isMarker(o.value);
        if (marker) {
          rec.deletes.push(o.ownerId);
          if (rec.failed) return r.fulfill({ status: 503, body: '' });
        } else {
          rec.sets.push(o);
          if (rec.hold) await new Promise(resolve => { rec.release = resolve; });
        }
        if (o.compareDigest !== (rec.remote?.compareDigest ?? null)) data = { metafieldsSet: { userErrors: [{ code: 'STALE_OBJECT' }] } };
        else {
          const compareDigest = 'version' + (rec.sets.length + rec.deletes.length);
          if (!marker || !rec.lost) rec.remote = { value: o.value, compareDigest };
          data = rec.response ? { metafieldsSet: { userErrors: [], metafields: [{ compareDigest }] } } : {};
        }
      }
      return r.fulfill({ status: 200, json: { data } });
    });
    return ctx;
  } };
  const p = await open(local, base, { st: rec.st, wait: 330, ctx: { reducedMotion: 'reduce' },
    init: "if(!sessionStorage.getItem('once')){sessionStorage.setItem('once','1'); localStorage.setItem('pn-account', JSON.stringify(Object.assign(" + JSON.stringify(account) + ",{expires: Date.now()+3600000,checked: Date.now()})));" + init + "}" });
  p.setDefaultTimeout(4500);
  return p;
};
const close = async p => { ok(!p.errs.length, 'sem erros no navegador ' + p.errs.join(' ')); await p.context().close(); };
const allow = async p => { await click(p, 'Sim, guardar'); await p.waitForTimeout(350); };
const last = p => p.locator('#sync-panel').innerText();
module.exports = async ({ browser: engine, base }) => {
  const browser = { newContext: async opts => {
    const ctx = await engine.newContext(opts);
    await require('./conta-simulada')(ctx);
    return ctx;
  } };
  let r = fake(), p = await page(browser, base, r);
  await allow(p);
  const remote = JSON.parse(zlib.gunzipSync(Buffer.from(JSON.parse(r.remote.value).z, 'base64')).toString());
  ok(r.sets[0].compareDigest === null && remote.babies.length === 1 && !('mediaSlot' in remote) && !('nuvemVoice' in remote), 'primeiro envio condicionado à ausência da cópia, sem opções nem chaves do dispositivo');
  r.failed = true; await settings(p); await p.locator('#sync-box').uncheck(); await p.waitForTimeout(300);
  ok((await who(p)).deletePending && !(await who(p)).sync && r.deletes.length === 1 && !!r.remote, 'erro de rede ao apagar mantém o pedido e interrompe envios');
  await p.reload(); await p.waitForTimeout(350); await settings(p);
  ok((await last(p)).includes('Falta confirmar') && await p.locator('#sync-box').isDisabled() && r.sets.length === 1, 'reabre com aviso, sem reativar envios');
  r.id = 'b'; r.failed = false; const n = r.deletes.length;
  await p.reload(); await p.waitForTimeout(300);
  ok(r.deletes.length === n && r.sets.length === 1 && !!r.remote, 'a identidade diferente impede apagar ou enviar');
  r.id = 'a'; r.lost = true; await p.reload(); await p.waitForTimeout(350);
  ok((await who(p)).deletePending && !isMarker(r.remote?.value) && r.deletes.every(k => k === 'a'), 'o serviço aceitou o pedido mas a cópia permanece, sem falso sucesso');
  r.lost = false; await settings(p); await p.locator('#sync-panel button').first().click(); await p.waitForTimeout(300);
  ok(isMarker(r.remote?.value) && !(await who(p)).deletePending && !r.deletes.includes('b') && (await saved(p)).babies[0].log.length === 9, 'a remoção confirmada preserva o diário local');
  await close(p);

  r = fake(); r.hold = true; p = await page(browser, base, r); await allow(p); await settings(p);
  await p.locator('#sync-box').uncheck(); await p.waitForTimeout(150);
  ok(!r.deletes.length && (await who(p)).deletePending, 'a eliminação aguarda o envio que já partiu');
  r.release(); await p.waitForTimeout(450);
  ok(isMarker(r.remote?.value) && r.deletes.length === 1 && !(await who(p)).sync && !(await who(p)).syncAt, 'o envio tardio não ressuscita a cópia');
  await close(p);

  r = fake();
  r.st.babies[0].journal = Array.from({ length: 60 }, (_, i) => ({ id: 'j' + i, date: '2026-01-03',
    text: require('crypto').randomBytes(2100).toString('base64') }));
  p = await page(browser, base, r); await allow(p); await settings(p);
  ok(!r.sets.length && !(await who(p)).syncAt && (await last(p)).includes('grande demais') &&
    !(await p.locator('#toast').innerText()).includes('Diário guardado'), 'mais de 120 000 bytes nunca confirma uma cópia inexistente');
  await close(p);

  r = fake(state({}, 0), packed());
  p = await page(browser, base, r);
  await click(p, 'Recuperar só neste'); await p.waitForTimeout(280);
  ok(!(await who(p)).sync && !r.sets.length && (await saved(p)).babies[0].log.length === 9, 'recuperar apenas neste dispositivo não autoriza novos envios');
  await close(p);

  r = fake(state(), { value: '{', compareDigest: 'bad' }); p = await page(browser, base, r, { sync: true });
  await settings(p);
  ok((await last(p)).includes('verificada') && !r.sets.length && !!r.remote, 'cópia ilegível não é substituída');
  await close(p);

  r = fake(state(), packed(state({}, 2))); p = await page(browser, base, r, { sync: true });
  r.remote = { ...packed(state({}, 4), 1002), compareDigest: 'nova' };
  await click(p, 'Manter o deste'); await p.waitForTimeout(300); await settings(p);
  ok(r.sets[0]?.compareDigest === 'rev' && r.remote.compareDigest === 'nova' && (await last(p)).includes('verificada'), 'uma revisão concorrente bloqueia a substituição');
  await close(p);

  r = fake(); r.response = false; p = await page(browser, base, r);
  await allow(p); await settings(p);
  ok(!(await who(p)).syncAt && (await last(p)).includes('verificada'), 'a falta de confirmação da API não conta como sucesso');
  await close(p);

  r = fake(); p = await page(browser, base, r, { sync: true, syncAt: Date.now() - 60000, cid: 'a' });
  await settings(p);
  ok(!r.sets.length && !(await who(p)).sync && (await last(p)).includes('não foi encontrada'), 'uma eliminação noutro dispositivo não desencadeia recriação');
  await close(p);

  r = fake(); p = await page(browser, base, r, { sync: false });
  await settings(p);
  await p.evaluate(() => {
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k, v) { if (k === 'pn-food-diary') throw new DOMException('Full','QuotaExceededError'); return orig.call(this,k,v); };
  });
  const name = p.locator('main input[type=text]').first();
  await name.fill('Exemplo'); await name.blur(); await p.waitForTimeout(180);
  ok((await saved(p)).babies[0].name !== 'Exemplo' && await p.locator('#local-warning').isVisible() && !r.sets.length, 'falta de espaço local deixa um alerta persistente e impede envio');
  await close(p);

  r = fake(); p = await page(browser, base, r, { sync: false },
    "localStorage.setItem('pn-nuvem-me',JSON.stringify({name:'Exemplo'}));");
  await settings(p); await p.locator('main button').filter({ hasText: /^Sair$/ }).click();
  ok((await sheet(p)).includes('quem usar este navegador'), 'a saída explica a visibilidade dos dados neste dispositivo');
  await click(p, 'Sair e remover daqui'); await click(p, 'Apagar deste dispositivo'); await p.waitForTimeout(500);
  ok(!(await who(p)).access && !(await saved(p)).babies[0].log.length &&
    await p.evaluate(() => !localStorage.getItem('pn-nuvem-me')) &&
    !r.sets.length && !r.deletes.length, 'remover ao sair limpa diário e Caderno sem substituir nem eliminar a cópia da conta');
  await close(p);

  r = fake(); p = await page(browser, base, r, {}, "localStorage.setItem('pn-diary-owner','b');");
  await settings(p);
  ok((await last(p)).includes('outra conta') && !r.sets.length, 'o diário de outra conta não pode ser carregado na conta ativa');
  await close(p);

  r = fake(); p = await page(browser, base, r, { sync: false });
  await settings(p);
  await p.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('pn-food-diary'));
    data.babies[0].name = 'Novo diário'; localStorage.setItem('pn-food-diary', JSON.stringify(data));
  });
  const input = p.locator('main input[type=text]').first();
  await input.fill('Antigo'); await input.blur();
  ok((await saved(p)).babies[0].name === 'Novo diário' && (await p.locator('#local-warning').innerText()).includes('separador'),
    'uma página antiga não pode substituir o diário mais recente');
  await close(p);
};
