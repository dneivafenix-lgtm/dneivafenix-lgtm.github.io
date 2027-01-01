const { open, state, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  for (const [lang, width, pick] of [['pt', 320, 0], ['en', 375, 1], ['es', 390, 2], ['fr', 320, 1]]) {
    const p = await open(browser, base, { st: state({ lang, nuvemVoice: false }, 0), wait: 300,
      ctx: { reducedMotion: 'reduce', viewport: { width, height: 568 } }, init: `localStorage.setItem('pn-descanso', '1');
        localStorage.setItem('pn-account',JSON.stringify({ access:'test', expires:Date.now()+36e5,
          checked:Date.now(),api:'https://test.invalid/graphql'}));
        const original=window.fetch;
        window.fetch=(url,options)=>url==='https://test.invalid/graphql' ?
          Promise.resolve(Response.json({data:{customer:{id:'local',orders:{nodes:[],pageInfo:{hasNextPage:false}}}}})) : original(url,options);` });
    try {
      p.setDefaultTimeout(7500);
      // Só navegação dentro da página. Nunca contactar uma loja nem iniciar um pagamento.
      await p.context().setOffline(true);
      const labels = await p.evaluate(lang => {
        const { subscription: s } = window.DiaryConfig, t = window.DiaryI18n[lang];
        for (const id of Object.keys(s.checkout)) if (s.checkout[id]) s.checkout[id] = '#teste-' + id;
        s.launch.yearly = 1;
        return { see: t.subSee, shop: t.subShop, hint: t.subShopHint, terms: t.onePay,
          periods: [30, 90, 365].map(t.privacyV2.days), locked: s.enforce && s.enabled && !s.premium.report && !s.autoRenew };
      }, lang);
      await p.locator('#tabs button').last().click();
      await p.getByRole('button', { name: labels.see, exact: true }).click();
      const body = p.locator('#sheet[open] #sheetBody'), opts = body.locator('.plans .planopt');
      await opts.first().waitFor();
      const desc = await body.innerText();
      ok(labels.locked && desc.includes(labels.hint) && desc.includes(labels.terms) &&
        !/€|EUR\b|\d[.,]\d\d|undefined|null/.test(desc), lang + ' · sem valores, com condições, mesmo em campanha');
      ok(JSON.stringify(await opts.locator('b').allTextContents()) === JSON.stringify(labels.periods) &&
        await opts.nth(1).getAttribute('aria-pressed') === 'true', lang + ' · três durações, 90 dias por omissão');
      await opts.nth(pick).click();
      ok(await body.locator('.planopt[aria-pressed=true]').count() === 1 &&
        await opts.nth(pick).getAttribute('aria-pressed') === 'true' &&
        await body.evaluate(n => n.scrollWidth <= n.clientWidth + 1), lang + ' · seleção única e sem corte lateral');
      await body.getByRole('button', { name: labels.shop, exact: true }).click();
      const id = ['m1', 'm3', 'yearly'][pick];
      await p.waitForURL(u => u.hash.startsWith('#teste-'));
      ok(p.url() === base + '#teste-' + id &&
        !p.errs.length, lang + ' · destino simulado corresponde à duração escolhida');
    } finally { await p.context().close(); }
  }
};
