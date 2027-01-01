// O diálogo de cada documento tem um nome próprio mesmo com texto ampliado.
const { open, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  for (const lang of ['pt', 'en', 'es', 'fr']) {
    const p = await open(browser, base, {
      st: null, wait: 200, health: false,
      ctx: { viewport: { width: 320, height: 568 }, locale: lang, reducedMotion: 'reduce' }
    });
    try {
      p.setDefaultTimeout(7500);
      await p.locator('#langQuick').selectOption(lang);
      const zoom = selector => p.locator(selector).evaluate(node => {
        const text = [...node.querySelectorAll('*')].filter(el => el instanceof HTMLElement &&
          [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
        const sizes = text.map(el => parseFloat(getComputedStyle(el).fontSize));
        text.forEach((el, i) => { el.style.fontSize = 2 * sizes[i] + 'px'; });
      });
      const fits = selector => p.locator(selector).evaluate(node =>
        node.scrollWidth <= node.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1);
      const links = p.locator('.legallinks button');
      await links.first().waitFor();
      await p.evaluate(() => document.fonts.ready.then(() => true));
      await zoom('#view');
      ok(await fits('#view'), lang + ' · título de entrada a 200%');
      for (const i of [0, 1, 2]) {
        const button = links.nth(i);
        await button.focus();
        await button.press('Enter');
        const dialog = p.locator('dialog[open]');
        await dialog.waitFor();
        const title = await dialog.locator('.sheethead h2').innerText();
        ok(title.length > 0 && await p.getByRole('dialog', { name: title, exact: true }).count() === 1,
          lang + ' · nome acessível do documento ' + i);
        await zoom('#sheetBody');
        ok(await fits('#sheetBody'), lang + ' · largura do documento ' + i);
        if (i === 0) await dialog.locator('.x').click();
        else await p.keyboard.press('Escape');
        await dialog.waitFor({ state: 'hidden' });
        ok(await button.evaluate(b => b === document.activeElement), lang + ' · regresso ao botão ' + i);
      }
      await p.locator('.obnav .primary').click();
      await p.locator('.obopts').waitFor();
      await zoom('#view');
      ok(await fits('#view'), lang + ' · navegação inicial a 200%');
      await p.locator('.obnav .primary').click();
      await p.locator('.obopt.big').first().waitFor();
      ok(p.errs.length === 0, lang + ' · navegação sem erros');
    } finally { await p.context().close(); }
  }
};
