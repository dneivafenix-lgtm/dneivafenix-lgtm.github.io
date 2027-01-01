// Autenticação e compras fictícias em dois contextos isolados. Nenhum pedido à loja.
const { createHash } = require('node:crypto');
const { open, state, saved, ok, ROOT } = require('./lib');
const config = require('fs').readFileSync(require('path').join(ROOT, 'config.js'), 'utf8');
const day = 864e5, start = Date.parse('2026-12-15T13:00:00Z');
const connection = (nodes, more = false) => ({ nodes, pageInfo: { hasNextPage: more, endCursor: more ? 'segunda' : null } });
const session = p => p.evaluate(() => JSON.parse(localStorage.getItem('pn-account') || '{}'));
const settings = p => p.locator('#tabs button').last().click();
const click = (p, name) => p.getByRole('button', { name, exact: true }).click();
const visible = (p, name) => p.getByRole('button', { name, exact: true }).isVisible();
const settle = p => p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const wait = async fn => {
  const end = Date.now() + 8500;
  while (!await fn()) {
    if (Date.now() > end) throw Error('Demora no ensaio de recuperação');
    await new Promise(resolve => setTimeout(resolve, 45));
  }
};
module.exports = async ({ browser, base }) => {
  const devices = [], plans = {}, orders = { A: [], B: [] };
  const make = async name => {
    const s = { name, who: 'A', calls: 0, tokens: 0, refreshes: 0, writes: 0, unexpected: 0, proofs: 0 };
    const local = { newContext: async opts => {
      const ctx = await browser.newContext(opts);
      await ctx.route('**/*', async r => {
        const req = r.request(), url = new URL(req.url());
        if (!req.url().startsWith(base)) { s.unexpected++; return r.abort(); }
        if (url.pathname === '/config.js') {
          return r.fulfill({ contentType: 'application/javascript', body: config + `
            DiaryConfig.brand.logo = '';
            Object.assign(DiaryConfig.account, { clientId:'local', authorize:location.origin+'/autorizar',
              token:location.origin+'/sessao', redirect:location.origin+'/', shop:location.origin, logout:'', graphql:'' });` });
        }
        if (url.pathname === '/autorizar') {
          const q = url.searchParams;
          s.challenge = q.get('code_challenge');
          s.state = q.get('state');
          const back = base + '?code=teste&state=' + (s.invalid ? 'outro' : s.state);
          return r.fulfill({ contentType: 'text/html', body: '<script>location.replace(' + JSON.stringify(back) + ')</script>' });
        }
        if (url.pathname === '/sessao') {
          const form = new URLSearchParams(req.postData());
          if (form.get('grant_type') === 'refresh_token') {
            s.refreshes++;
            if (s.revoked) return r.fulfill({ status: 400, json: { error: 'invalid_grant' } });
            if (s.unavailable) return r.fulfill({ status: 503, body: '' });
          } else if (createHash('sha256').update(form.get('code_verifier') || '').digest('base64url') === s.challenge) s.proofs++;
          s.tokens++;
          s.current = 'teste-' + s.who + '-' + s.tokens;
          return r.fulfill({ json: { access_token: s.current, refresh_token: 'renovar-' + s.who, expires_in: 3600 } });
        }
        if (url.pathname === '/.well-known/customer-account-api') return r.fulfill({ json: { graphql_api: base + 'dados' } });
        if (url.pathname !== '/dados') return r.continue();
        const { query, variables } = JSON.parse(req.postData());
        const answer = customer => r.fulfill({ json: { data: { customer } } });
        if (/mutation/.test(query)) { s.writes++; return r.abort(); }
        if (!query.includes('PremiumOrders')) return answer({ id: s.who, metafield: null });
        s.calls++;
        if (s.refuse || req.headers().authorization !== s.current) return r.fulfill({ status: 401, body: '' });
        if (s.offline) return r.abort();
        const second = variables.after === 'segunda';
        const content = { id: s.mix && second ? 'B' : s.who,
          orders: connection(s.mix ? (second ? [order(365)] : [order(30)]) : orders[s.who], s.mix && !second) };
        if (s.hold) {
          s.hold = false;
          await new Promise(resolve => { s.release = resolve; });
        }
        await answer(content); s.responses = (s.responses || 0) + 1;
      });
      return ctx;
    } };
    const st = state({ nuvemVoice: false }, 0); st.babies[0].name = 'Perfil ' + name;
    const p = await open(local, base, { st, time: new Date(start), wait: 150, ctx: { reducedMotion: 'reduce' },
      init: "localStorage.setItem('pn-descanso','1')" });
    p.setDefaultTimeout(8500); devices.push(s); s.p = p;
    const a = await p.evaluate(() => ({ labels: Object.fromEntries(['accLater','accRefresh','accSignOut','exitKeep','accSignIn','accHave','subSee'].map(k => [k, DiaryI18n.pt[k]])),
      products: DiaryConfig.account.premium.map(x => [x.days,x.productId]) }));
    Object.assign(plans, Object.fromEntries(a.products)); s.t = a.labels;
    return s;
  };
  const order = (days, status = 'PAID', age = 1, items = []) => ({ id: 'pedido-' + days, processedAt: new Date(start - age * day).toISOString(),
    cancelledAt: null, financialStatus: status, lineItems: connection([{ productId: plans[days], quantity: 1, refundableQuantity: 1 }, ...items]) });
  const signIn = async ({ p, t }, recover = false) => {
    await settings(p);
    if (recover) await click(p, t.subSee);
    await click(p, recover ? t.accHave : t.accSignIn);
    await wait(async () => !!(await session(p).catch(() => ({}))).access);
    await p.waitForLoadState('networkidle'); await settle(p);
    ok(!(await session(p)).sync && !(await p.locator('#sync-box').count()), 'recuperar o acesso não ativa a cópia do diário');
    await settings(p);
  };
  const signOut = async ({ p, t }) => {
    await click(p, t.accSignOut); await click(p, t.exitKeep);
    await wait(async () => !((await session(p)).access));
  };
  const verify = async (s, page = s.p) => {
    const n = s.calls;
    await click(page, s.t.accRefresh); await wait(() => s.calls > n); await page.waitForLoadState('networkidle'); await settle(page);
  };
  const left = async p => {
    const a = await session(p);
    return a.paymentVerified && a.until ? Math.max(0, (a.until - start) / day) : 0;
  };
  try {
    const a = await make('um'), b = await make('dois');
    const p = a.p, q = b.p;
    orders.A = [order(30,'PENDING')];
    await signIn(a, true);
    ok(!await left(p) && (await session(p)).paymentPending, 'Entrar pela recuperação mantém a compra pendente');
    for (const days of [30,90,365]) {
      orders.A = [order(days)];
      await verify(a);
      ok(await left(p) === days - 1, 'Pagamento confirmado no primeiro dispositivo · ' + days);
      await signIn(b, true);
      ok(await left(q) === days - 1 && (await saved(q)).babies[0].name === 'Perfil dois',
        'Segundo dispositivo recupera o mesmo fim sem transferir o diário · ' + days);
      await signOut(b);
      ok(!await left(q) && await left(p) === days - 1, 'Sair de um dispositivo mantém o outro · ' + days);
    }
    b.who = 'B'; await signIn(b);
    ok(!await left(q) && !((await session(q)).paymentPending), 'Outra conta não recebe a compra anterior');
    ok(a.proofs === 1 && b.proofs === 4 && p.url() === base && q.url() === base, 'O regresso valida o desafio e limpa o endereço');
    orders.B = [order(30)];
    await q.evaluate(() => {
      const save = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === 'pn-account' && window.noRoom) throw new DOMException('Cheio', 'QuotaExceededError');
        return save.call(this, key, value);
      };
      window.noRoom = true;
    });
    await verify(b);
    await settings(q);
    ok(!await left(q) && await q.getByText('Esta conta ainda não tem o Premium.', { exact: true }).isVisible(),
      'Sem espaço para a confirmação, não anuncia uma ativação');
    await q.evaluate(() => { window.noRoom = false; });
    await verify(b);
    ok(await left(q) === 29, 'Recuperar a compra assim que há espaço');
    b.current = 'expirou'; b.unavailable = true;
    await verify(b);
    ok(b.refreshes === 1 && await left(q) === 29 && !!(await session(q)).refresh, 'Falha temporária na renovação conserva acesso e sessão');
    b.unavailable = false;
    await q.evaluate(() => window.dispatchEvent(new Event('online')));
    await q.waitForLoadState('networkidle'); await settle(q);
    ok(b.refreshes === 2 && await left(q) === 29 && (await session(q)).access === b.current,
      'A ligação recuperada permite renovar a sessão sem duplicar o prazo');
    await q.context().setOffline(true);
    await q.clock.setFixedTime(new Date(start + 29 * day)); await settings(q);
    ok(await q.getByText('Esta conta ainda não tem o Premium.', { exact: true }).isVisible(),
      'O acesso termina à hora certa mesmo sem ligação');
    ok(await left(p) === 364, 'O prazo da primeira conta não foi alterado');
    orders.A = [order(90,'PAID',10),order(30,'PAID',1)];
    await verify(a);
    ok(await left(p) === 80, 'Compras sobrepostas mantêm o fim mais distante');
    orders.A = [order(90,'REFUNDED',10), order(30)];
    await verify(a);
    ok(await left(p) === 29, 'Reembolso deixa o outro plano válido');
    a.mix = true; await verify(a); a.mix = false;
    ok(await left(p) === 29, 'Páginas de contas diferentes não se misturam');
    orders.A = [order(90,'PARTIALLY_REFUNDED',1,[{ productId: 'outro', quantity: 1, refundableQuantity: 0 }])];
    await verify(a);
    ok(!await left(p) && (await session(p)).paymentPending, 'Uma dúvida noutra compra não prolonga a que desapareceu');
    orders.A = [order(30)]; await verify(a);
    a.offline = true; await verify(a); a.offline = false;
    ok(await left(p) === 29, 'Uma quebra de rede conserva o prazo já confirmado');
    orders.A = [order(30,'REFUNDED')];
    await p.evaluate(() => window.dispatchEvent(new Event('online')));
    await p.waitForLoadState('networkidle'); await settle(p);
    ok(!await left(p), 'Quando a rede volta, repete a consulta que falhou e reconhece o reembolso');
    orders.A = [order(90)];
    await p.evaluate(() => {
      localStorage.setItem('pn-buy', String(Date.now() - 1000));
      localStorage.setItem('pn-buy-until','0');
      window.dispatchEvent(new Event('online'));
    });
    await p.waitForLoadState('networkidle'); await settle(p);
    ok(await left(p) === 89 && await p.evaluate(() => !localStorage.getItem('pn-buy')), 'Regresso da loja sem ligação conclui a compra ao recuperar a rede');
    await p.evaluate(() => document.getElementById('sheet')?.close());
    await settings(p);
    // Duas janelas da mesma conta. A resposta iniciada antes do reembolso chega em último lugar.
    const [other] = await Promise.all([p.waitForEvent('popup'), p.evaluate(() => { window.open(location.origin + '/'); })]);
    await other.waitForLoadState('load'); await settings(other);
    a.hold = true;
    const before = a.responses;
    await click(p, a.t.accRefresh); await wait(() => !!a.release);
    orders.A = [order(90,'REFUNDED')]; await verify(a,other);
    a.release(); delete a.release;
    await wait(() => a.responses >= before + 2); await p.waitForLoadState('networkidle'); await settle(p);
    ok(!await left(p) && !await left(other), 'O reembolso noutro separador prevalece sobre uma resposta antiga');
    await other.close();
    orders.A = [order(90)];
    a.current = 'expirou';
    await verify(a);
    ok(a.refreshes === 1 && await left(p) === 89, 'Sessão recusada é renovada uma vez e a leitura é repetida');
    const beforeFail = a.calls; a.refuse = true; a.revoked = true;
    await verify(a);
    ok(a.calls === beforeFail + 1 && !await left(p) && !(await session(p)).access &&
      await visible(p,a.t.accSignIn), 'Revogação confirmada fecha a sessão sem repetir a compra');
    ok((await saved(p)).babies[0].name === 'Perfil um', 'Revogar a sessão mantém o diário local');
    a.refuse = a.revoked = false;
    if ((await session(p)).access) await signOut(a);
    await signIn(a);
    a.hold = true; await click(p, a.t.accRefresh); await wait(() => !!a.release);
    await signOut(a); a.release(); delete a.release;
    await p.waitForLoadState('networkidle'); await settle(p);
    ok(!await left(p) && !(await session(p)).refresh, 'A resposta recebida depois da saída não reabre a sessão');
    const exchanged = a.tokens, previousState = a.state;
    a.invalid = true;
    await click(p,a.t.accSignIn);
    await wait(() => a.state !== previousState);
    await p.waitForURL(base); await p.locator('#tabs button').last().waitFor();
    await p.waitForLoadState('networkidle');
    ok(a.tokens === exchanged && !await left(p) && await p.evaluate(() => !localStorage.getItem('pn-oauth') && !location.search),
      'Regresso com estado diferente não inicia sessão');
    await p.evaluate(() => {
      localStorage.setItem('pn-oauth', JSON.stringify({ at:Date.now()-86400000,state:'antigo',verifier:'ficticio' }));
    });
    await p.goto(base+'?code=teste&state=antigo'); await p.waitForLoadState('networkidle');
    ok(a.tokens === exchanged && !await left(p) && await p.evaluate(() => !localStorage.getItem('pn-oauth') && !location.search),
      'Regresso expirado não inicia sessão');
    ok(devices.every(s => !s.writes && !s.unexpected), 'Sem escritas na loja nem pedidos externos');
    ok(p.errs.join(',') === '401 dados,401 dados,400 sessao' && q.errs.join(',') === '401 dados,503 sessao,401 dados',
      'O navegador só recebeu as recusas simuladas da sessão');
  } finally { for (const s of devices) { s.release?.(); await s.p.context().close(); } }
};
