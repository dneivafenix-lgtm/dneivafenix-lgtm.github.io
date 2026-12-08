// Medição dos anúncios: o pixel só carrega depois de aceitar; origem da visita (utm) guardada e gravada na conta.
const { open, state, ok } = require('./lib');

const fbq = p => p.evaluate(() => (window.fbq && window.fbq.queue || []).map(a => [...a].slice(0, 2).join(':')));
// Conta com sessão iniciada e a API de contas de cliente simulada (encomendas vazias, ficha sem origem).
const SIGNED = `localStorage.setItem('pn-account', JSON.stringify({ access: 'x', refresh: 'y', expires: Date.now() + 36e5, api: 'https://contas.teste/graphql', checked: 0 }));`;

module.exports = async ({ browser, base }) => {
  // Primeira visita, sem resposta: aviso à vista, nada da Meta.
  let p = await open(browser, base, { consent: null });
  ok(await p.locator('#consent').isVisible(), 'aviso «Medir os anúncios» aparece na primeira visita');
  ok(await p.locator('#consent button', { hasText: 'Aceitar' }).count() === 1 && await p.locator('#consent button', { hasText: 'Recusar' }).count() === 1, 'com «Aceitar» e «Recusar» do mesmo tamanho');
  ok(await p.locator('.nvdock').isHidden(), 'a nuvem espera enquanto o aviso está aberto');
  ok(!p.fb.length && !(await p.evaluate(() => !!window.fbq)), 'sem resposta: o pixel não carrega');
  await p.locator('#consent button', { hasText: 'Recusar' }).click();
  await p.reload(); await p.waitForTimeout(1200);
  ok(!(await p.locator('#consent').count()) && !p.fb.length, 'recusou: o aviso não volta e o pixel nunca carrega');
  ok(await p.locator('.nvdock').isVisible(), 'a nuvem volta');
  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();

  // Aceitar: carrega o pixel, conta a visita e o Premium aberto.
  p = await open(browser, base, { consent: null });
  await p.locator('#consent button', { hasText: 'Aceitar' }).click();
  await p.waitForTimeout(500);
  let q = await fbq(p);
  ok(p.fb.some(u => u.includes('fbevents.js')) && q.includes('init:1644241814093984') && q.includes('track:PageView'), 'aceitou: pixel da loja (1644241814093984) carregado com a visita');
  await p.locator('#tabs button').last().click(); await p.waitForTimeout(400);
  await p.locator('button', { hasText: /Ver o Premium|Premium/ }).first().click(); await p.waitForTimeout(400);
  q = await fbq(p);
  ok(q.includes('track:ViewContent'), 'abrir o Premium conta «ViewContent»');
  ok(!(await p.evaluate(() => JSON.stringify(window.fbq.queue))).match(/€|price|value/), 'o pixel não leva preços');
  const card = p.locator('.card', { hasText: 'Autorizo a medição' });
  ok(await card.count() === 1 && await card.locator('input').isChecked(), 'Definições: cartão para mudar a resposta (ligado)');
  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();

  // Origem da visita: a primeira fica, outra nos 30 dias seguintes não a substitui.
  p = await open(browser, base, { path: '?utm_source=meta&utm_medium=paid&utm_campaign=lusofonia-pt' });
  let u = await p.evaluate(() => JSON.parse(localStorage.getItem('pn-utm')));
  ok(u && u.s === 'meta' && u.m === 'paid' && u.c === 'lusofonia-pt' && /^\d{4}-\d{2}-\d{2}$/.test(u.d), 'guarda utm_source, utm_medium e utm_campaign à chegada');
  await p.goto(base + '?utm_source=convite&utm_medium=partilha&utm_campaign=amiga'); await p.waitForTimeout(800);
  u = await p.evaluate(() => JSON.parse(localStorage.getItem('pn-utm')));
  ok(u.s === 'meta', 'uma segunda origem nos 30 dias não apaga a primeira');
  await p.context().close();

  // Com conta: grava a origem na ficha de cliente (metafields petit_app.*), uma vez.
  const ctxInit = SIGNED + `localStorage.setItem('pn-utm', JSON.stringify({ s: 'meta', m: 'paid', c: 'lusofonia-pt', d: '2026-12-08' }));`;
  const sent = [];
  p = await open(browser, base, { init: ctxInit, wait: 200, ctx: {} });
  await p.context().route('https://contas.teste/graphql', async r => {
    const body = r.request().postData() || '';
    let data = { customer: { emailAddress: { emailAddress: 'teste@exemplo.pt' }, orders: { nodes: [] } } };
    if (body.includes('metafield(')) data = { customer: { id: 'gid://shopify/Customer/1', metafield: null } };
    if (body.includes('metafieldsSet')) { sent.push(body); data = { metafieldsSet: { userErrors: [] } }; }
    await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data }) });
  });
  await p.reload(); await p.waitForTimeout(2500);
  const b = sent.join(' ');
  ok(sent.length === 1 && b.includes('utm_source') && b.includes('\\"meta\\"') && b.includes('lusofonia-pt') && b.includes('utm_date'), 'com conta: grava origem, meio, campanha e data na ficha de cliente');
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('pn-account')).utmSent === true), 'fica marcado como enviado (não repete)');
  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();
};
