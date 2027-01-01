// O catálogo mantém posições, traduções, restrições e favoritos.
const { open, state, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  for (const lang of ['pt','es','en','fr']) {
    const st = state({lang, favRecipes:[3,55,99], nuvemVoice:false},0);
    st.babies[0].birth='2025-11-05';
    const p = await open(browser,base,{st,time:new Date('2026-12-14T12:15:00Z'),wait:200,
      init:"localStorage.setItem('pn-descanso','1');localStorage.setItem('pn-account',JSON.stringify({paymentVerified:true,until:Date.now()+864e5*400}));",
      ctx:{locale:lang,viewport:{width:320,height:680},reducedMotion:'reduce'}});
    try {
      p.setDefaultTimeout(7500);
      const info=await p.evaluate(lang=>{
        const R=DiaryRecipes.list,F=DiaryFoods.byId,L=lang==='pt'?R:DiaryRecipesI18n[lang];
        return [R.length===114&&L.length===114&&new Set(L.map(r=>r.t)).size===114,
          R.every((r,i)=>r.id===i&&r.ing.length===L[i].ing.length&&r.passos.length===L[i].passos.length),
          R.slice(56,100).every(r=>r.foods.every(k=>F.has(k))&&r.foods.length>=2&&r.meals.length===2&&r.min>=7),
          L.slice(56,100).every(r=>r.por&&r.t&&/^\d+ min$/.test(r.tempo)&&[...r.ing,...r.passos].every(s=>s.trim()&&!s.includes('undefined'))),
          R.slice(56,100).every(r=>r.foods.map(k=>F.get(k).allergen).filter(Boolean).join('')===
            (r.id>=60&&r.id<=63||r.id>=88&&r.id<=91?'gluten':r.id>=72&&r.id<=75?'milk':r.id>=84&&r.id<=87?'egg':'')),
          L[99].t,L[99].ing];
      },lang);
      ['114 títulos distintos','ordem, ingredientes e passos alinhados','alimentos e refeições conhecidos','44 fichas completas','aveia, trigo, leite e ovo'].forEach((label,i)=>ok(info[i],lang+' · '+label));
      await p.locator('#tabs button').nth(2).click();
      await p.locator('#view input.search + .chips button').first().click();
      const list=p.locator('#view .rlist .recipe');
      const photos = await list.locator('img[src$=".webp"]').evaluateAll(els => els.map(el => el.getAttribute('src')));
      ok(await list.locator('.art.kitchenBowl').count()===14 &&
        Array.from({length:44},(_,k)=>'img/receitas/'+(k+56)+'.webp').every(file => photos.filter(f=>f===file).length===1),
        lang+' · as 44 receitas novas têm imagens distintas no catálogo');
      ok(await p.locator('#view .rlist .recipe').count()===114,lang+' · todas as etapas');
      await p.locator('#view input.search').fill(info[5]);
      const row=p.locator('#view .rlist .recipe').filter({hasText:info[5]});
      await row.click();
      const sheet=p.locator('#sheet[open]');
      const hero=sheet.locator('.art.hero img');
      ok(await hero.getAttribute('src')==='img/receitas/99.webp' &&
        await hero.evaluate(async img=>{await img.decode();return img.naturalWidth===1024 && img.naturalHeight===1024;}),
        lang+' · a imagem do catálogo abre na receita 100');
      ok(JSON.stringify(await sheet.locator('.ing li').allTextContents())===JSON.stringify(info[6]),lang+' · abre a receita 100 com as quantidades certas');
      ok((await saved(p)).favRecipes.join(',')==='3,55,99'&&!p.errs.length,lang+' · favoritos antigos e novos preservados');
    } finally {await p.context().close();}
  }
};
