// O atalho é opcional e conserva a pré-visualização e a confirmação do adulto.
const { open, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  for (const [lang, width, height] of [['pt',390,844],['es',360,740],['en',375,667],['fr',320,568]]) {
    const p = await open(browser, base, { st:null, health:false, wait:280,
      ctx:{ locale:lang, viewport:{ width,height }, reducedMotion:'reduce' } });
    p.setDefaultTimeout(7500);
    const next = () => p.locator('.obnav button.primary').click();
    const back = () => p.locator('.obnav button.ghost').click();
    const fit = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    try {
      await p.locator('#langQuick').selectOption(lang);
      const label = await p.evaluate(l=>DiaryI18n[l].entryWays.quick,lang);
      const quick = p.locator('.obQuick');
      const count = await p.locator('.obbar i').count();
      ok(await quick.isVisible() && (await quick.innerText()).includes(label) &&
        await p.locator('.welcome .legallinks button').count() >= 3 && await fit(), lang+' · escolha e documentos');
      await quick.press('Enter');
      await p.locator('.obopt.big').first().waitFor();
      ok(await p.locator('.obbar i').count() === count - 3 && await fit() &&
        await p.evaluate(()=>document.activeElement.matches('.welcome h1')) &&
        await p.locator('.obnav .primary').isDisabled(),lang+' · foco e pergunta de alimentação');
      await back();
      await next();
      ok(await p.locator('.obbar i').count() === count && await p.locator('.obopt:not(.big)').count() > 0,lang+' · voltar ao percurso completo');
      await back();
      await quick.click();
      await p.locator('.obopt.big').first().click();
      await p.locator('.obopt').last().click();
      await p.locator('.obplan').waitFor();
      ok(await p.locator('.obplan li, #baby-alias, #baby-birth').count() === 0 && await fit(),lang+' · sem identificação nem plano etário');
      await back();
      await p.locator('.obopt').last().click();
      await next();
      const skip = p.getByRole('button',{name:await p.evaluate(l=>DiaryI18n[l].accSkip,lang), exact:true});
      if (await skip.isVisible()) await skip.click();
      const accept = p.locator('.welcome label.check input');
      await accept.waitFor();
      ok(!await accept.isChecked() && await p.locator('.obnav .primary').isDisabled() &&
        !(await saved(p)).onboarded && await fit(),lang+' · confirmação explícita obrigatória');
      await accept.check();
      await next();
      await p.locator('#tabs button').first().waitFor();
      const st = await saved(p);
      ok(st.onboarded && !st.babies[0].name && !st.babies[0].birth && !p.errs.length &&
        !await p.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('pn-health-v1-'))),
        lang+' · diário disponível sem conceder autorização de saúde');
    } finally { await p.context().close(); }
  }
};
