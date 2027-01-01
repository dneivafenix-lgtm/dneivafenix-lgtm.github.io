// Receitas de 9 e 12 meses. Em perfis fictícios, registar apenas o que a família confirmar.
const { open, state, saved, ok } = require('./lib');
const {isDeepStrictEqual:same} = require('node:util');
module.exports = async ({browser,base}) => {
  for (const [lang, width] of [['pt',320],['es',375],['en',390],['fr',320]]) {
    const st = state({lang,nuvemVoice:false, favRecipes:[3,106,111,112,113]},0);
    st.babies[0].birth='2025-12-01';
    const p = await open(browser,base,{st,time:new Date('2026-12-30T12:15:00Z'),wait:200,
      init:"localStorage.setItem('pn-account',JSON.stringify({paymentVerified:true,until:Date.now()+864e5*400}));",
      ctx:{locale:lang,viewport:{width,height:720},reducedMotion:'reduce'}});
    try {
      p.setDefaultTimeout(9000);
      await p.context().setOffline(true);
      const before=await saved(p);
      const data=await p.evaluate(l=>{
        const list=DiaryRecipes.list, t=l==='pt'?list:DiaryRecipesI18n[l], F=DiaryFoods.byId;
        const subset=list.slice(106,114);
        return {
          counts:subset.map(r=>[r.min,r.tempo,r.meals.join(),r.foods.map(k=>F.get(k).allergen).filter(Boolean).join()]),
          alignment:subset.every(r=>r.foods.every(k=>F.has(k)&&DiaryFoodPhotos[k])&&t[r.id].tempo===r.tempo&&r.passos.length===3&&
            [r.ing.join(' '),r.passos.join(' ')].every((v,i)=>String(v.match(/\d+/g))===String(t[r.id][i?'passos':'ing'].join(' ').match(/\d+/g)))),
          twenty:list.filter(r=>parseInt(r.tempo)<=20).map(r=>t[r.id].t),
          add:subset.map(r=>t[r.id]),unreviewed:DiaryI18n[l].aboutNotReviewed
        };
      },lang);
      ok(data.counts.length===8 && data.counts.every(([m,t,s,a],i)=>m===(i<3?9:12)&&t===([1,2,3].includes(i)?'10 min':'15 min')&&s==='lunch,dinner'&&a===['','gluten','','egg','gluten,milk','egg','',''][i]), lang+' · idades, durações e grupos de alergénios');
      ok(data.alignment,lang+' · quantidades, tempos, alimentos, imagens e passos');
      await p.locator('#tabs button').nth(2).click();
      const v=p.locator('#view'), field=v.locator('input.search'),rows=v.locator('.rlist .recipe');
      await v.locator('input.search + .chips button').first().click();
      const filter=v.locator('.recipeTimes button[data-minutes="20"]');
      await filter.click();
      ok(await filter.getAttribute('aria-pressed')==='true' && same(await rows.locator('.rname').allTextContents(),data.twenty), lang+' · até 20 min inclui o limite');
      ok(await v.locator('.recipeTimes button').evaluateAll(ns=>ns.length===4&&ns.every(n=>n.offsetHeight>=44&&n.scrollWidth<=n.clientWidth+1&&n.getBoundingClientRect().right<=innerWidth)),lang+' · quatro alvos sem corte');
      await v.locator('.recipeTimes button[data-minutes="15"]').click();
      for(const [i,r] of data.add.entries()){
        await field.fill(r.t);
        const row=rows.filter({hasText:r.t}).first();
        await row.click();
        const s=p.locator('#sheet[open]');
        await s.locator('.steps').waitFor();
        ok(same(await s.locator('.steps li').allTextContents(),r.passos)&&same(await s.locator('.ing li').allTextContents(),r.ing)&&
          await s.locator('.art.hero.kitchenBowl .bowlItem').count()===(i===4?3:2) && await s.locator('.quickTimeNote').isVisible() && await s.locator('.cookGuideOpen').isVisible(),lang+' · ficha '+(106+i)+' com taça, ingredientes e preparação');
        ok(await s.locator('a[href^="https://static.aeped.es/"]').count()===1 &&
          await s.locator('a[href*="alimentacaosaudavel.dgs.pt"]').count()>=1 &&
          await s.locator('.reviewStatus').textContent()===data.unreviewed && await s.evaluate(e=>e.scrollWidth<=e.clientWidth+1),lang+' · referências, estado e largura '+(106+i));
        if(!i){
          await s.locator('.healthSources summary').click();
          ok(await s.locator('.reviewStatus').innerText()===data.unreviewed && await s.locator('a[href^="https://static.aeped.es/"]').count()===1,lang+' · referências e estado da revisão');
        }
        await s.locator('.sheethead .x').first().click();
        await s.waitFor({state:'hidden'});
      }
      await field.fill('');
      await v.locator('.stockOpen').click();
      const choices = v.locator('.stockPanel');
      for (const [i,key] of ['lentils','couscous','blackbeans','egg','ricotta','chickpeas','carrot','sweetpotato'].entries()) {
        const input = choices.locator('.stockPick[data-food="'+key+'"]');
        if(!await input.count()) await choices.locator('.stockMore').click();
        await input.click();
        const card = choices.locator('.stockResult[data-recipe="'+(106+i)+'"]');
        ok(await card.count()===1 && (await card.textContent()).includes(data.add[i].t),lang+' · Tenho em casa encontra '+(106+i)+' com '+key);
        await choices.locator('.stockReset').click();
      }
      ok(same((await saved(p)).babies,before.babies)&&same((await saved(p)).favRecipes,before.favRecipes)&&!p.errs.length,lang+' · pesquisa sem escrita no perfil ou nos favoritos');
    } finally {await p.context().close();}
  }
};
