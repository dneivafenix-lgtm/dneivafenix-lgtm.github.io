// Encomendas fictícias. Simular a resposta na fronteira da Customer Account API.
const { open, state, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  const ms = 864e5, now = new Date('2026-12-15T13:00:00Z');
  const account = { access: 'teste', api: 'https://conta.invalid/ficticia', expires: +now + ms,
    checked: +now, sync: false, email: 'ficticio@example.invalid' };
  const page = await open(browser, base, { st: state({ nuvemVoice: false }, 0), time: now, wait: 150,
    ctx: { reducedMotion: 'reduce' }, init: `
      localStorage.setItem('pn-descanso','1');
      if(!localStorage.getItem('pn-account')) localStorage.setItem('pn-account','${JSON.stringify(account)}');
      const original = window.fetch;
      window.calls = [];
      window.fetch = async (url, opts) => {
        if (url !== 'https://conta.invalid/ficticia') return original(url, opts);
        const { query, variables } = JSON.parse(opts.body);
        if (!query.includes('orders(') && !query.includes('PremiumLines')) return Response.json({data:{customer:{metafield:null}}});
        window.calls.push({full:query.includes('financialStatus') && query.includes('productId'), variables});
        const data = (window.fixtures || []).shift();
        if (!data) throw Error('sem rede');
        if (data.errors) return Response.json(data);
        return Response.json({data});
      };
    ` });
  page.setDefaultTimeout(5800);
  try {
    const { plans, refresh, see, recover, waiting, none } = await page.evaluate(() => {
      const t = DiaryI18n.pt;
      return { plans: DiaryConfig.account.premium, refresh: t.accRefresh, see: t.subSee,
        recover: t.paymentRecover, waiting: t.paymentWaiting, none: t.accNoPremium };
    });
    const connection = (nodes, endCursor = null) => ({ nodes, pageInfo: { hasNextPage: !!endCursor, endCursor } });
    const response = (nodes, more) => ({ customer: { id: 'teste', orders: connection(nodes, more) } });
    const line = days => ({ productId: plans.find(p => p.days === days).productId, quantity: 1, refundableQuantity: 1 });
    const order = (days, financialStatus = 'PAID', ago = 2, fields = {}) => ({ id: 'pedido-' + days,
      processedAt: new Date(+now - ago * ms).toISOString(), cancelledAt: null, financialStatus,
      lineItems: connection([line(days)]), ...fields });
    const button = name => page.getByRole('button', { name, exact: true });
    const settings = () => page.locator('#tabs button').last().click();
    const read = () => page.evaluate(() => {
      const a = JSON.parse(localStorage.getItem('pn-account'));
      return { days: a.paymentVerified && a.until ? (a.until - Date.now()) / 864e5 : 0,
        calls: window.calls, marker: !!localStorage.getItem('pn-buy') };
    });
    const set = data => page.evaluate(rows => { window.fixtures = rows; window.calls = []; }, data);
    const check = async (label, rows, expected) => {
      await set(rows);
      await button(refresh).click();
      await page.waitForFunction(() => window.calls.length > 0);
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      const { days, calls } = await read();
      ok(days === expected && calls.every(c => c.full), label + ' · ' + days + ' dias');
      return calls;
    };
    await settings();
    for (const status of ['PENDING', 'AUTHORIZED', 'EXPIRED', 'PARTIALLY_PAID', 'PARTIALLY_REFUNDED', 'REFUNDED', 'VOIDED', 'OUTRO', null]) {
      await check('Sem acesso novo em ' + status, [response([order(30, status)])], 0);
    }
    const item = plans.find(p => p.days === 30);
    for (const [label, fields] of [
      ['cancelamento', { cancelledAt: now.toISOString() }], ['campo de cancelamento em falta', { cancelledAt: undefined }],
      ['nome igual sem ID', { lineItems: connection([{ ...line(30), productId: null, title: item.title }]) }],
      ['outro produto', { lineItems: connection([{ ...line(30), productId: 'outro', title: item.title }]) }],
      ['linha reembolsada', { lineItems: connection([{ ...line(30), refundableQuantity: 0 }]) }],
      ['sem quantidade', { lineItems: connection([{ productId: item.productId }]) }],
      ['data ausente', { processedAt: null }], ['data inválida', { processedAt: 'inválida' }]
    ]) await check(label, [response([order(30, 'PAID', 2, fields)])], 0);
    await check('data futura', [response([order(30, 'PAID', -1)])], 0);
    await check('prazo terminado', [response([order(30, 'PAID', 30)])], 0);
    const rejected = await check('erro de campos', [{ errors: [{ message: 'sem campo' }] }, response([order(90)])], 0);
    ok(rejected.length === 1, 'nunca repete sem os campos necessários');
    for (const days of [30, 90, 365]) {
      const payment = order(days);
      await check('recuperar ' + days, [response([payment])], days - 2);
      await check('repetição não acumula', [response([payment, payment])], days - 2);
      await check('reembolso total', [response([order(days, 'REFUNDED')])], 0);
    }
    const bad = order(30, 'PAID', 1, { processedAt: 'inválida' });
    await check('uma data inválida não apaga uma compra válida', [response([order(90), bad])], 88);
    await check('duas linhas, prevalece o prazo maior', [response([order(30, 'PAID', 2, { lineItems: connection([line(30), line(90)]) })])], 88);
    await check('sem resposta da conta', [{ customer: null }], 88);
    await check('falha de rede', [], 88);
    await check('histórico truncado', [response([], 'seguinte')], 88);
    const first = order(30, 'PAID', 2, { lineItems: connection([{ productId: 'outro' }], 'artigos') });
    const calls = await check('segunda página de encomendas e artigos',
      [response([order(365, 'REFUNDED')], 'pedidos'), response([first]), { customer: { id: 'teste' }, order: order(30) }], 28);
    ok(calls.length === 3 && calls[1].variables.after === 'pedidos' && calls[2].variables.after === 'artigos' &&
      calls[2].variables.id === first.id, 'retoma os dois cursores na encomenda correta');
    await check('cursor repetido, sem prolongar nem apagar', [response([order(365)], 'x'), response([order(90)], 'x')], 28);
    await check('artigos de outra encomenda', [response([first]), { customer: { id: 'teste' }, order: order(365) }], 28);
    await check('artigos de outra conta', [response([first]), { customer: { id: 'outra' }, order: order(30, 'PAID', 2, { lineItems: connection([line(365)]) }) }], 28);
    await check('reembolso parcial ambíguo', [response([order(30, 'PARTIALLY_REFUNDED')])], 28);
    await check('reembolso da linha Premium', [response([order(30, 'PARTIALLY_REFUNDED', 2,
      { lineItems: connection([{ ...line(30), refundableQuantity: 0 }]) })])], 0);
    await check('conta vazia', [response([])], 0);
    ok(await page.getByText(none, { exact: true }).isVisible(), 'conta sem plano não confirma pagamento');
    await button(see).click();
    await set([response([order(90, 'PENDING')])]);
    await button(recover).click();
    await page.locator('#sheet .recoverPurchase [role=status]').filter({ hasText: waiting }).waitFor();

    ok((await read()).days === 0, 'recuperar uma compra pendente não inicia o plano');
    await set([response([order(90)])]);
    await button(recover).click();
    await page.locator('#sheet[open]').waitFor({ state: 'hidden' });
    ok((await read()).days === 88, 'recuperar com sessão ativa fecha a oferta quando o pagamento é confirmado');
    // Simular a cache antiga, sem prova, e o regresso após a loja. Mesmo sem rede não ativar pela cache antiga.
    await page.evaluate(until => {
      const a = JSON.parse(localStorage.getItem('pn-account'));
      delete a.paymentVerified; a.until = until;
      localStorage.setItem('pn-account', JSON.stringify(a));
    }, +now + ms * 90);
    await page.reload(); await page.waitForFunction(() => window.calls.length > 0);
    await settings();
    ok(await page.getByText(waiting, { exact: true }).isVisible(), 'prazo legado volta a ser verificado, mesmo se a consulta anterior for recente');
    await page.addInitScript(row => {
      window.fixtures = [row];
      localStorage.setItem('pn-buy', String(Date.now() - 15000));
      const a = JSON.parse(localStorage.getItem('pn-account'));
      a.until = 0; a.checked = Date.now() - 30000; a.paymentPending = false;
      localStorage.setItem('pn-account', JSON.stringify(a));
    }, response([order(90, 'PENDING', 0)]));
    await page.reload();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('pn-account')).paymentPending);
    const result = await read();
    ok(!result.days && result.marker, 'regresso da loja sem pagamento conserva o pedido, sem ativar');
    await settings();
    await button(see).click();
    await page.evaluate(() => {
      const shop = DiaryConfig.subscription.checkout;
      for (const id of Object.keys(shop)) if (shop[id]) shop[id] = '#plano-' + id;
    });
    await page.context().setOffline(true);
    await button(await page.evaluate(() => DiaryI18n.pt.subShop)).click();
    await page.waitForFunction(() => !document.querySelector('#sheet .btnrow .primary')?.disabled);
    ok(page.url() === base, 'sem resposta da loja não abre uma segunda compra');
    await page.evaluate(row => { window.fixtures = [row]; }, response([order(90, 'PENDING', 0)]));
    await button(await page.evaluate(() => DiaryI18n.pt.subShop)).click();
    await page.waitForFunction(() => !document.querySelector('#sheet .btnrow .primary')?.disabled);
    ok(page.url() === base, 'compra pendente não se repete');
    await page.evaluate(row => { window.fixtures = [row]; }, response([order(90, 'PAID', 0)]));
    await button(await page.evaluate(() => DiaryI18n.pt.subShop)).click();
    await page.waitForFunction(() => !document.querySelector('#sheet .btnrow .primary')?.disabled);
    ok(page.url() === base && (await read()).days > 0, 'um plano já pago bloqueia a nova compra');
    await page.evaluate(row => { window.fixtures = [row]; localStorage.removeItem('pn-buy'); }, response([]));
    await button(await page.evaluate(() => DiaryI18n.pt.subShop)).click();
    await page.waitForURL(u => u.hash.startsWith('#plano-'));
    const address = decodeURIComponent(page.url());
    ok(address.startsWith(base + '#plano-') && !/email|ficticio|@/i.test(address),
      'o endereço de compra mantém a seleção e não expõe o email da sessão');
    ok(!page.errs.length, 'verificações sem erros no navegador');
  } finally { await page.context().close(); }
};
