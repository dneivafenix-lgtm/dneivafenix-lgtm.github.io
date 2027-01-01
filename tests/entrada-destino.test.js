// Os atalhos de boas-vindas escolhem um destino. Nunca dão permissões nem criam registos.
const { open, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  for (const [lang, width, target, started] of [
    ['pt',390,'sleep',true], ['en',375,'recipes',true], ['es',360,'meal',true],
    ['fr',320,'foods',false], ['pt',768,'today',false]
  ]) {
    const p = await open(browser,base,{ st:null,health:false,wait:280,
      init:"localStorage.setItem('pn-descanso', '1');",
      ctx:{ locale:lang,viewport:{ width,height:width===320 ? 568 : 844 },reducedMotion:'reduce' } });
    p.setDefaultTimeout(10000);
    try {
      const q = sel => p.locator(sel), next = () => q('.obnav button.primary').click();
      await q('#langQuick').selectOption(lang);
      await q('.obQuick').click();
      await q('.obopt.big').nth(started?0:1).click();
      await q('.obopt:not(.big)').first().click();
      await q('.obplan').waitFor();
      await next();
      const skip = p.getByRole('button',{name:await p.evaluate(l=>DiaryI18n[l].accSkip,lang), exact:true});
      if (await skip.isVisible()) await skip.click();
      const radio = v => q('.obDestination input[value="'+v+'"]');
      const accept = q('.welcome label.check input');
      await accept.waitFor();
      if (width===320) await p.addStyleTag({content:'html {font-size:125% !important}'});
      const fit = () => q('.obDestination').evaluate(n=>n.scrollWidth<=n.clientWidth+1 &&
        document.documentElement.scrollWidth<=innerWidth+1 && [...n.querySelectorAll('label')].every(el=>el.clientHeight>=44));
      ok(await radio('today').isChecked() && await radio('meal').count()===Number(started) && await fit(),
        lang+' · primeiro destino acessível, refeição só depois de começar');
      await radio('today').focus();
      await p.keyboard.press('ArrowRight');
      ok(await radio(started?'meal':'foods').isChecked(),lang+' · navegação por setas');
      await radio(target).check();
      const before = await saved(p);
      ok(!before.onboarded && !await accept.isChecked() && await q('.obnav button.primary').isDisabled()
        && !await q('#sheet[open]').count(),lang+' · escolher não confirma nem abre o destino');
      await accept.check();await next();
      await q(({sleep:'#sheet[open] .sleepBox',meal:'#sheet[open] .addopts .addopt',
        foods:'#view input.search',recipes:'#view .rlist .recipe',today:'#isleWorld'})[target]).first().waitFor();
      const after = await saved(p);
      ok(after.onboarded && !after.babies[0].log.length && !after.babies[0].sleep?.length &&
        !after.sleepGrants?.length && !after.babies[0].birth && !after.babies[0].name &&
        !await p.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('pn-health-v1-'))) &&
        !('firstDestination' in after) && !p.errs.length,lang+' · '+target+' sem registos nem autorizações implícitas');
      await p.reload({waitUntil:'domcontentloaded'});
      await q('#isleWorld').waitFor();
      ok(!await q('#sheet[open]').count() && !p.errs.length,lang+' · ao voltar abre em Hoje');
    } finally { await p.context().close(); }
  }
};
