// Documentos PT e ES. Nenhum envio, conta ou dado de sessão real.
const { open, state, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  for (const lang of ['pt','es','en','fr']) {
    const p = await open(browser, base, { st: state({ lang, nuvemVoice: false }, 2), wait: 180,
      ctx: { viewport: { width: 320, height: 640 }, locale: lang, reducedMotion: 'reduce' } });
    try {
      p.setDefaultTimeout(10000);
      await p.locator('#tabs button').last().click();
      const links = p.locator('#view .legallinks button');
      await links.first().waitFor();
      const support = p.locator('.supportOpen');
      const initial = await saved(p);
      const issues = [];
      p.on('request', r => { if (['document','fetch','xhr','script'].includes(r.resourceType())) issues.push(r.resourceType()); });
      await p.context().setOffline(true);
      const data = await p.evaluate(l => window.DiaryLegal[l], lang);
      ok(data.privacy.sections.some(x => JSON.stringify(x).includes('Shopify')), lang + ' · informação da conta na edição web');
      for (const [index,key] of ['privacy','terms','medical','support'].entries()) {
        const trigger = key === 'support' ? support : links.nth(index);
        await trigger.focus(); await trigger.press('Enter');
        const panel = p.getByRole('dialog',{ name: data[key].title, exact: true });
        await panel.waitFor();
        const text = await panel.innerText();
        ok(await panel.locator('.legalText .badge').textContent() === data.review && !/\{(?:date|controller|contact)\}|app\.petitnuvem\.com/.test(text) &&
          await panel.locator('.legalText h3').count() === data[key].sections.length, lang + ' · ' + key + ' revisto localmente, sem campos vazios');
        if (key === 'privacy' || key === 'terms') {
          const menu = panel.locator('.legalIndex');
          await menu.locator('summary').press('Enter');
          const target = panel.locator('.legalText h3').nth(2);
          await menu.locator('button').nth(2).press('Enter');
          ok(await target.evaluate(n => n === document.activeElement && n.getBoundingClientRect().top < innerHeight) &&
            !await menu.evaluate(n => n.open), lang + ' · índice de ' + key + ' coloca o foco na secção');
        }
        if (key === 'privacy') ok(['AEPD','CNPD','30'].every(s => text.includes(s)),lang + ' · autoridades e prazo de apoio');
        if (key === 'medical') ok(text.includes('112') && await panel.locator('.healthSources a[rel~="noreferrer"]').count() === 5,lang + ' · aviso médico e fontes');
        if (key === 'support') ok(text.includes('112') && text.includes('30') && await panel.locator('.legalContact').count() === 1 &&
          !await panel.locator('a,form').count(),lang + ' · ajuda sem envio de informação');
        await p.keyboard.press('Escape');
        await panel.waitFor({state:'hidden'});
        ok(await trigger.evaluate(n => n === document.activeElement),lang + ' · regresso a ' + key);
      }
      ok(!issues.length && !p.errs.length && JSON.stringify((await saved(p)).babies) === JSON.stringify(initial.babies),
        lang + ' · leitura offline sem alterar perfis ou iniciar pedidos');
    } finally { await p.context().close(); }
  }
};
