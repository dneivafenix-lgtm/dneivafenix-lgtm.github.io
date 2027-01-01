// Filtrar não dá acesso pago nem altera os registos da família.
const { open, state, saved, ok } = require('./lib');
const {isDeepStrictEqual:same} = require('node:util');
module.exports = async ({browser,base}) => {
  for (const [lang, width] of [['pt',320],['es',375],['en',390],['fr',320]]) {
    const st = state({lang,nuvemVoice:false, favRecipes:[3,100,105]},0);
    st.babies[0].birth='2025-12-01';
    const p = await open(browser,base,{st,time:new Date('2026-12-30T12:15:00Z'),wait:200,
      ctx:{locale:lang,viewport:{width,height:720},reducedMotion:'reduce'}});
    try {
      p.setDefaultTimeout(9000);
      await p.context().setOffline(true);
      const before=await saved(p);
      const snacks=await p.evaluate(l=>DiaryRecipes.list.filter(r=>r.meals.includes('snack')&&parseInt(r.tempo)<=15)
        .map(r=>l==='pt'?r.t:DiaryRecipesI18n[l][r.id].t),lang);
      await p.locator('#tabs button').nth(2).click();
      const v=p.locator('#view'), field=v.locator('input.search'), rows=v.locator('.rlist .recipe');
      const toggle=v.locator('.recipeSnacks');
      await v.locator('input.search + .chips button').first().click();
      const total=await rows.count();
      await toggle.click();
      ok(await toggle.getAttribute('aria-pressed')==='true' && await rows.count()<total,lang+' · só lanches');
      await v.locator('.recipeTimes button[data-minutes="15"]').click();
      ok(same(await rows.locator('.rname').allTextContents(),snacks),lang+' · lanches até 15 minutos');
      await field.fill(snacks[0]);
      ok((await rows.locator('.rname').allTextContents()).includes(snacks[0]),lang+' · pesquisa e lanche');
      ok(await toggle.evaluate(n=>n.offsetHeight>=44&&n.scrollWidth<=n.clientWidth+1&&n.getBoundingClientRect().right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth+1),lang+' · botão legível');
      await v.locator('.recipeClear').click();
      ok(await rows.count()===total&&await toggle.getAttribute('aria-pressed')==='false'&&!(await field.inputValue()),lang+' · limpar repõe a seleção');
      ok(same((await saved(p)).babies,before.babies)&&same((await saved(p)).favRecipes,before.favRecipes)&&!p.errs.length,lang+' · sem alterações de perfil');
    } finally {await p.context().close();}
  }
};