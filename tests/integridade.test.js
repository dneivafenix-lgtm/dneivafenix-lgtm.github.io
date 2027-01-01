// Só dados fictícios. Todos os recursos e pedidos externos são intercetados.
const fs = require('node:fs');
const { isDeepStrictEqual: same } = require('node:util');
const { devices } = require('playwright');
const { state, saved, ok, tapMap } = require('./lib');

const example = n => {
  const d = state({ lang: 'pt' }, 2);
  d.babies[0].journal = Array.from({ length: n }, (_, i) => ({
    book: i % 2 ? 'baby' : 'parents', id: 'm' + i, date: '2026-03-26', text: 'Teste ' + i
  }));
  return d;
};
const withMap = version => {
  const d = example(2);
  const b = { ...state({}, 1).babies[0], id: 'b2', name: 'Outro', ilhaDeco: {
    map: version, name: 'A segunda ilha', items: [{ id: 'd1', kind: 'flores', x: .23, y: .49 }]
  }};
  d.babies.push(b);
  return d;
};
const journal = async p => (await saved(p)).babies[0].journal;
const enter = async p => {
  await tapMap(p, 'casa');
  await p.locator('.casaarea').waitFor();
};
const settings = p => p.locator('#tabs button').last().click();
const click = (p, label) => p.locator('#sheet button').filter({ hasText: label }).first().click();
const upload = async (p, data, ext = 'json') => p.locator('main input[type=file][accept*=".zip"]').setInputFiles({
  name: 'teste.' + ext, mimeType: 'application/octet-stream',
  buffer: Buffer.isBuffer(data) ? data : Buffer.from(JSON.stringify(data))
});
const restore = async p => {
  await p.getByText('Cópia verificada', { exact: true }).waitFor();
  await click(p, 'Substituir o diário');
  await p.getByText('Diário recuperado', { exact: true }).waitFor();
  await p.keyboard.press('Escape');
};
module.exports = async ({ browser, base }) => {
  const visit = async (st, { remote, initial = '', consent = 'no' } = {}, run) => {
    const ctx = await browser.newContext({ ...devices['iPhone 13'], locale: 'pt-PT', reducedMotion: 'reduce', serviceWorkers: 'block' });
    ctx.setDefaultTimeout(6000);
    const errors = [], sent = [], counters = [];
    try {
      await ctx.route('**/*', r => {
        const req = r.request(), url = req.url();
        if (url.startsWith(base)) return r.continue();
        if (remote && url === 'https://conta.invalid/graphql') {
          const { query } = JSON.parse(req.postData());
          sent.push(query);
          const customer = { id: 'a', metafield: { compareDigest: 'rev', value: JSON.stringify({ v: 1, at: 1, d: remote }) } };
          return r.fulfill({ json: { data: { customer } } });
        }
        if (/gc\.zgo\.at|connect\.facebook\.net/.test(url)) {
          counters.push({ ref: req.headers().referer, url });
          return r.fulfill({ contentType: 'application/javascript', body: 'window.__addresses.push(location.search)' });
        }
        return r.abort();
      });
      if (remote) await require('./conta-simulada')(ctx);
      await ctx.addInitScript(({ st, consent, account }) => {
        delete window.SpeechRecognition; delete window.webkitSpeechRecognition;
        window.__addresses = [];
        if (localStorage.getItem('pn-food-diary')) return;
        localStorage.setItem('pn-food-diary', JSON.stringify(st));
        localStorage.setItem('pn-nuvem-intro', '1');
        localStorage.setItem('pn-nuvem-peek', new Date().toLocaleDateString('sv-SE'));
        localStorage.setItem('pn-frase-dia', new Date().toLocaleDateString('sv-SE'));
        localStorage.setItem('pn-consent', consent);
        if (consent === 'yes') localStorage.setItem('pn-campaign-consent', 'yes');
        if (account) localStorage.setItem('pn-account', JSON.stringify({
          access: 'teste', expires: Date.now() + 36e5, checked: Date.now(), api: 'https://conta.invalid/graphql', sync: true
        }));
      }, { st, consent, account: !!remote });
      const p = await ctx.newPage();
      p.on('pageerror', e => errors.push(e.message));
      await p.goto(base + initial);
      await run(p, sent, counters);
      ok(!errors.length, 'sem erros de página no ensaio local');
    } finally { await ctx.close(); }
  };

  // Casinha, diário e Nuvem devem manter a mesma regra, mesmo que o navegador não confirme a escrita.
  for (const [via, field, button] of [
    ['Casinha', '.casaarea', '.casabook .primary'],
    ['Diário', '.jwriter textarea', '.jwriter .primary'],
    ['Nuvem', '.cvcard textarea', '.cvcard.up .btnrow .primary']
  ]) await visit(example(500), {}, async p => {
    if (via === 'Nuvem') {
      await p.locator('#isleWorld button.islenv').dispatchEvent('click');
      await p.locator('.nvtype input').fill('escreve no diário: hoje foi um dia de sol');
      await p.locator('.nvtype input').press('Enter');
    } else {
      await enter(p);
      if (via === 'Diário') await p.locator('.casashelf').dispatchEvent('click');
    }
    const text = 'Registo novo ' + via;
    await p.locator(field).fill(text);
    await p.evaluate(() => {
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        if (k !== 'pn-food-diary') return set.call(this, k, v);
      };
      window.__restoreWrites = () => { Storage.prototype.setItem = set; };
    });
    await p.locator(button).click();
    ok((await journal(p)).length === 500 && await p.locator('#local-warning').isVisible() &&
      await p.locator(field).inputValue() === text && !(await p.locator('#toast.show').count()),
      via + ' mantém a entrada para nova tentativa quando a escrita não se confirma');
    await p.evaluate(() => window.__restoreWrites());
    await p.locator(button).click();
    const written = await journal(p);
    ok(written.length === 501 && written[500].text === text, via + ' grava uma única vez a entrada 501');
    await p.reload();
    await enter(p);
    ok(await p.locator('.casabook').getByText(text, { exact: true }).isVisible(), via + ' mantém a entrada visível depois de recarregar');
    await p.locator('.zback').click();
    await settings(p);
    const input = p.locator('main input[type=text]').first();
    await input.fill('Segundo nome'); await input.blur();
    ok((await saved(p)).babies[0].name === 'Segundo nome' && same(await journal(p), written),
      via + ' conserva as 501 entradas dos dois diários ao alterar o perfil');
  });

  // Uma cópia gerada pelo produto tem de funcionar mesmo num diário acima do antigo limite.
  let archive;
  await visit(example(502), {}, async p => {
    await settings(p);
    await p.locator('main button', { hasText: 'Exportar cópia' }).first().click();
    await click(p, 'Criar ZIP sem proteção');
    const next = p.waitForEvent('download');
    await click(p, 'Descarregar ficheiro');
    archive = fs.readFileSync(await (await next).path());
  });
  await visit(example(1), {}, async p => {
    await settings(p); await upload(p, archive, 'zip'); await restore(p);
    await p.reload(); await settings(p);
    const list = await journal(p);
    ok(list.length === 502 && list.every((e, i) => e.text === 'Teste ' + i && e.book === (i % 2 ? 'baby' : 'parents')),
      'exportar e recuperar 502 entradas preserva o texto, a ordem e o diário de cada uma');

    for (const version of [3, '2', null]) {
      const before = await saved(p);
      await upload(p, withMap(version));
      await p.locator('#sheet[open]').getByText(/mapa da ilha/).waitFor();
      ok(!await p.getByText('Substituir o diário neste dispositivo').count() && same(before, await saved(p)),
        'importação recusa mapa incompatível no segundo bebé antes de converter ou substituir (' + JSON.stringify(version) + ')');
      await p.keyboard.press('Escape');
    }
    for (const version of [undefined, 1, 2]) {
      await upload(p, withMap(version)); await restore(p);
      const data = await saved(p);
      ok(data.babies[1].ilhaDeco.map === 2 && data.babies[1].ilhaDeco.name === 'A segunda ilha',
        'ficheiros de mapas conhecidos continuam a abrir (' + String(version) + ')');
    }
  });

  const unsupported = withMap(3);
  await visit(unsupported, { remote: example(2) }, async (p, sent) => {
    await p.locator('#unknown-map').waitFor();
    await p.reload(); await p.locator('#unknown-map').waitFor();
    ok(!sent.length && !await p.locator('#tabs button').count() && same(await saved(p), unsupported),
      'abrir duas vezes um mapa futuro local não reescreve o diário, não carrega a conta e não inicia outro diário');
  });
  await visit(example(1), { remote: unsupported }, async (p, sent) => {
    await settings(p);
    await p.locator('#sync-panel').getByText(/verificada/).waitFor();
    ok(sent.length && !sent.some(q => q.includes('mutation')) && (await journal(p)).length === 1 && !await p.locator('#sheet[open]').count(),
      'mapa futuro na conta suspende as escritas sem substituir o diário local');
  });

  await visit(example(2), { initial: '?pn_ensaio=valor_sintetico', consent: 'yes' }, async (p, sent, counters) => {
    await settings(p);
    ok(!counters.length && !await p.locator('#visit-count').count() && !await p.evaluate(() => !!window.fbq),
      'parâmetros desconhecidos impedem a execução de contadores de terceiros');
  });
  await visit(example(2), { initial: '?utm_source=ficticia', consent: 'yes' }, async (p, sent, counters) => {
    ok(!counters.length && await p.evaluate(() => !window.__addresses.length && !location.search),
      'campanha antiga desaparece do endereço sem iniciar contadores');
  });
};
