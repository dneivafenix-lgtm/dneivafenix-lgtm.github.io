// Medição dos anúncios: o pixel só carrega depois de aceitar; origem da visita (utm) guardada e gravada na conta.
const { open, state, ok, saved } = require('./lib');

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

  // Primeiros passos de uso (com consentimento): «Lead» ao criar o perfil do bebé, «PrimeiroRegisto» com o 1.º alimento.
  p = await open(browser, base, { consent: 'yes', st: null });
  const nx = () => p.locator('.obnav .primary').click();
  const pause = ms => p.waitForTimeout(ms);
  await nx(); await pause(300);                                   // 0: «Sim»
  await nx(); await pause(300);                                   // 1: objetivos (opcional)
  await p.locator('.obopt.big').first().click(); await pause(300); // 2: já começou?
  await p.locator('.obopt').first().click(); await pause(300);     // 3: método
  await p.locator('main input[type=text]').fill('Tomás');          // 4: nome e data
  await p.locator('main input[type=date]').fill('2026-03-25');
  await p.locator('main input[type=date]').dispatchEvent('change');
  await nx(); await pause(3200);                                  // 5: «a criar o plano» avança sozinho
  await nx(); await pause(300);                                   // 6: plano pronto
  if (await p.locator('main .linkish').count()) { await p.locator('main .linkish').last().click(); await pause(300); } // 7: conta (saltar)
  let ev = await fbq(p);
  ok(!ev.includes('track:Lead'), 'a meio do arranque ainda sem «Lead»');
  await p.locator('main input[type=checkbox]').check();            // 8: aviso
  await nx(); await pause(500);
  ev = await fbq(p);
  ok(await p.locator('#tabs').isVisible() && ev.filter(x => x === 'track:Lead').length === 1, 'fim do arranque (perfil do bebé criado): «Lead» uma vez');
  ok(!ev.includes('trackCustom:PrimeiroRegisto'), 'ainda sem alimento: sem «PrimeiroRegisto»');
  const logFood = async i => {
    await p.locator('#tabs button', { hasText: 'Alimentos' }).click(); await pause(300);
    if (!await p.locator('main .tile').count()) { await p.locator('main .cathead').first().click(); await pause(300); }
    await p.locator('main .tile').nth(i).click(); await pause(300);
    await p.locator('#sheet .primary').first().click(); await pause(300);
    await p.locator('#sheet .primary').last().click(); await pause(400);
  };
  await logFood(0);
  ev = await fbq(p);
  ok((await saved(p)).babies[0].log.length === 1 && ev.filter(x => x === 'trackCustom:PrimeiroRegisto').length === 1, '1.º alimento registado: «PrimeiroRegisto» uma vez');
  await logFood(1);
  ev = await fbq(p);
  ok((await saved(p)).babies[0].log.length === 2 && ev.filter(x => x === 'trackCustom:PrimeiroRegisto').length === 1 && ev.filter(x => x === 'track:Lead').length === 1, 'o 2.º alimento não repete nenhum evento');
  ok(!(await p.evaluate(() => JSON.stringify(window.fbq.queue))).match(/Tomás|carrot|cenoura|2026-03/), 'os eventos não levam nome, alimentos nem datas');
  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  // Ao voltar a abrir a app, nada se repete.
  await p.reload(); await pause(1200);
  ev = await fbq(p);
  ok(!ev.includes('track:Lead') && !ev.includes('trackCustom:PrimeiroRegisto'), 'ao reabrir a app não repete');
  await p.context().close();

  // Quem já usava a app (perfil e registos de antes) não envia nada ao aceitar.
  p = await open(browser, base, { consent: 'yes' });
  await p.locator('#tabs button', { hasText: 'Alimentos' }).click(); await p.waitForTimeout(300);
  await p.locator('main .cathead').first().click(); await p.waitForTimeout(300);
  await p.locator('main .tile').last().click(); await p.waitForTimeout(300);
  await p.locator('#sheet .primary').first().click(); await p.waitForTimeout(300);
  await p.locator('#sheet .primary').last().click(); await p.waitForTimeout(300);
  ev = await fbq(p);
  ok(!ev.includes('track:Lead') && !ev.includes('trackCustom:PrimeiroRegisto'), 'quem já tinha perfil e registos não conta como novo');
  await p.context().close();

  // Sem consentimento: nada.
  p = await open(browser, base, { consent: 'no', st: null });
  ok(!p.fb.length && !(await p.evaluate(() => !!window.fbq)), 'sem consentimento: nenhum evento');
  await p.context().close();
};
