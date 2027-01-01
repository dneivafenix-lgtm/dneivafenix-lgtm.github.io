// O crédito é local, separado dos documentos legais e das condições do Premium.
const { open, state, saved, ok, ROOT } = require('./lib');
const fs = require('node:fs');
const path = require('node:path');
module.exports = async ({ browser, base }) => {
  const titles = { pt: 'Créditos técnicos', es: 'Créditos técnicos', en: 'Technical credits', fr: 'Crédits techniques' };
  const clean = s => s.replace(/\r\n/g, '\n').trim();
  const worker = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  ok(worker.includes("'credits.js'"), 'o inventário para leitura sem rede inclui as licenças');
  for (const [lang, title] of Object.entries(titles)) {
    const p = await open(browser, base, { st: state({ lang }, 2), wait: 180,
      ctx: { viewport: { width: 320, height: 640 }, locale: lang, reducedMotion: 'reduce' } });
    try {
      p.setDefaultTimeout(9000);
      await p.locator('#tabs button').last().click();
      const trigger = p.getByRole('button', { name: title, exact: true });
      await trigger.waitFor();
      ok(await p.locator('#view .legallinks button').count() === 3, lang + ' · os três documentos continuam separados');
      const before = await saved(p);
      const requests = [];
      p.on('request', r => { if (['document','fetch','xhr','script'].includes(r.resourceType())) requests.push(r.resourceType()); });
      await p.context().setOffline(true);
      await trigger.focus();
      await trigger.press('Enter');
      const panel = p.getByRole('dialog', { name: title, exact: true });
      await panel.waitFor();
      const note = panel.locator('.artCredit');
      const text = await note.innerText();
      ok(text.includes('Cloud Drift') && text.includes('Artlist') && !text.includes('Luz na Janela') &&
        await note.locator('strong[lang="en"]').textContent() === 'Created with Grok' &&
        text === await p.locator('#view .artCredit').innerText(), lang + ' · autoria da edição web em ambos os locais');
      ok(await note.evaluate(n => n.scrollWidth <= n.clientWidth + 1 &&
        parseFloat(getComputedStyle(n.querySelector('strong')).fontSize) >= 15),
        lang + ' · crédito legível em ecrã estreito');
      const items = panel.locator('.creditItem');
      ok(await items.count() === 7 && !await panel.locator('a, iframe, form').count(), lang + ' · sete secções locais');
      const data = await p.evaluate(() => window.DiaryCredits);
      const names = Object.keys(data.fonts);
      ok(data.capacitor.includes('Drifty Co.') && data.capacitor.includes('Permission is hereby granted') &&
        data.apache.includes('END OF TERMS AND CONDITIONS') && new Set(data.android).size === 72, lang + ' · MIT, Apache e referências Android');
      ok(names.length === 4 && names.every(name => clean(data.fonts[name]) === clean(fs.readFileSync(
        path.join(ROOT, 'fonts', 'LICENSE-' + name.replace(/ /g, '-') + '.txt'), 'utf8'))), lang + ' · textos originais das fontes');
      const original = [data.capacitor, data.apache, data.android.join('\n'), ...Object.values(data.fonts)];
      const valid = [];
      for (let i = 0; i < original.length; i++) {
        const part = items.nth(i), button = part.locator('summary');
        await button.focus();
        await button.press('Enter');
        const text = part.locator('pre');
        await text.waitFor();
        valid.push((await text.textContent()) === original[i] && await panel.evaluate(n =>
          n.scrollWidth <= n.clientWidth + 1 && n.querySelector('#sheetBody').scrollWidth <= n.querySelector('#sheetBody').clientWidth + 1));
        await part.locator('button').click();
        valid.push(await button.evaluate(n => document.activeElement === n && !n.parentElement.open));
      }
      ok(valid.every(Boolean), lang + ' · leitura integral, largura e regresso do foco em cada secção');
      await p.keyboard.press('Escape');
      await panel.waitFor({ state: 'hidden' });
      ok(await trigger.evaluate(n => document.activeElement === n), lang + ' · fechar devolve o foco');
      const after = await saved(p);
      ok(JSON.stringify(before.babies) === JSON.stringify(after.babies) && !requests.length && !p.errs.length,
        lang + ' · sem alterar perfis, carregar dados ou abrir serviços externos');
    } finally { await p.context().close(); }
  }
};
