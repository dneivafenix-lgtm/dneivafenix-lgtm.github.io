// Só perfis fictícios. As ligações a fontes não devem originar pedidos durante o ensaio.
const { open, state, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  const fixtures = async (lang, props, health = true) => {
    const st = state({ lang, nuvemVoice: false }, 0);
    Object.assign(st.babies[0], props);
    const p = await open(browser, base, {
      st, health, time: new Date('2026-12-18T12:15:00Z'), wait: 220,
      init: "localStorage.setItem('pn-account', JSON.stringify({paymentVerified:true, until:Date.now()+864e5*400}));",
      ctx: { reducedMotion:'reduce', viewport:{width:360,height:740} }
    });
    p.setDefaultTimeout(7500);
    const requests = [];
    await p.context().route('https://**/*', r => { requests.push(r.request().url()); return r.abort(); });
    const tab = n => p.locator('#tabs button').nth(n).click();
    const sheet = p.locator('#sheet[open]');
    const close = async () => { await sheet.locator('.sheethead .x').first().click(); await sheet.waitFor({state:'hidden'}); };
    const t = await p.evaluate(lang => {
      const t = DiaryI18n[lang];
      return { soy:t.allergenName.soy, gluten:t.allergenName.gluten, milk:t.allergenName.milk, alert:t.safety.tuna,
        profile:t.profOpen, all:t.recipesAll, cheese:t.market.cheeseQty, soyQty:t.market.soyQty,
        names:Object.fromEntries(['tuna','carrot','honey','egg','spinach','beetroot'].map(k => [k,DiaryFoods.name(DiaryFoods.byId.get(k),lang)])) };
    },lang);
    const food = async id => {
      await tab(1);
      await p.locator('input.search').first().fill(t.names[id]);
      await p.locator('.tile').filter({has:p.getByText(t.names[id],{exact:true})}).first().click();
      await sheet.locator('.facts').waitFor();
    };
    const recipe = async id => {
      await tab(2);
      await p.getByRole('button',{name:t.all,exact:true}).first().click();
      await p.locator('main .rlist .recipe').nth(id).click();
      await sheet.locator('.healthSources').waitFor({state:'attached'});
    };
    const finish = async () => {
      ok(!p.errs.length && !requests.length, lang+' · sem erros nem pedidos a fontes externas');
      await p.context().close();
    };
    return {p,t,tab,sheet,close,food,recipe,finish};
  };
  for (const lang of ['pt','es','en','fr']) {
    const {p,t,tab,sheet,close,recipe,finish} = await fixtures(lang,{birth:'2025-08-01',avoid:['soy']});
    ok(await p.evaluate(l=>!window.DiaryI18n[l].subPoints[1].includes('100'),lang),
      lang+' · a oferta distingue a dimensão do catálogo da composição do plano');
    const consent = async yes => {
      await tab(-1);
      await p.getByRole('button',{name:t.profile,exact:true}).first().click();
      await sheet.locator('#health-choice').setChecked(yes);
      await close();
    };
    try {
      for (const phase of ['ativa','pausa','retoma']) {
        if (phase!=='ativa') await consent(phase==='retoma');
        await recipe(44);
        const lines=await sheet.locator('.ing li').allTextContents();
        ok((await sheet.locator('.warnbox').innerText()).includes(t.soy) && !lines.includes(t.soyQty),lang+' · '+phase+' preserva aviso de soja e não a escolhe');
        ok(phase==='pausa' ? !lines.length && !await sheet.locator('.steps').count() && await sheet.locator('.recipeHold').isVisible() :
          lines.includes(t.cheese) && !!await sheet.locator('.steps').count(),lang+' · sem escolha automática em pausa, queijo após retoma');
        await close();
      }
      ok((await saved(p)).babies[0].avoid.join()==='soy',lang+' · retirar a autorização não elimina a restrição');
    } finally { await finish(); }
  }
  for(const [birth,expected,premature] of [['2026-06-19',-1],['2026-06-18',0],['2026-03-18',1],['2025-12-18',2],['',-1],['2026-03-18',-1,true]]){
    const {p,t,food,recipe,sheet,close,tab,finish}=await fixtures('pt',{birth,premature:!!premature});
    try{
      await food('carrot');
      const now=await sheet.locator('.srow').evaluateAll(rows=>rows.findIndex(x=>x.classList.contains('now')));
      ok(now===expected && (await sheet.locator('.ageNotice').count()===1)===(expected<0),'etapa correta · '+(birth||'sem data')+(premature?' · prematuridade':''));
      await close();await food('honey');
      ok((await sheet.locator('.srow.now').count()===1)===(expected===2),'mel sem etapa atual antes dos 12 meses');
      await close();
      if(expected<0){
        await recipe(44);
        ok(!await sheet.locator('.ing,.steps').count(), 'sem alternativa automática antes de existir uma etapa');
        await close();
      }
      await food('tuna');
      ok(!await sheet.locator('.srow').count() && (await sheet.innerText()).includes(t.alert) &&
        await sheet.locator('.healthSources a[href^="https://www.dgav.pt/"]').count()===1,'atum sem idade nem preparação pré-definida e com fonte da DGAV');
      await close();await tab(2);
      if(expected<0)ok(await p.getByRole('button',{name:t.all,exact:true}).first().getAttribute('aria-pressed')==='true' &&
        await p.locator('.ageNotice').isVisible(),'exploração sem filtro etário automático');
    }finally{await finish();}
  }
  for(const [avoid,log,consent] of [[['egg'],[],true],[[],[{food:'egg',reaction:true,date:'2026-12-15',meal:'lunch'}],true],[['egg'],[],false]]){
    const {food,sheet,finish}=await fixtures('pt',{birth:'2025-06-01',avoid,log},consent);
    try{
      await food('egg');
      ok(!!await sheet.locator('.warnbox,.healthPause').count() && !await sheet.locator('.srow,.tipline,.recipe').count() &&
        !!await sheet.locator('.healthSources').count(), 'ovo · mantém referências e suspende sugestões na exclusão, suspeita ou pausa');
    }finally{await finish();}
  }
  for (const lang of ['pt','es','en','fr']) {
    const {p,sheet,close,food,recipe,finish} = await fixtures(lang,{birth:'2026-03-01',avoid:['egg']});
    const label = await p.evaluate(l=>DiaryI18n[l].addToPlan,lang);
    try {
      for (const id of ['spinach','beetroot']) {
        await food(id);
        const stages = await sheet.locator('.srow').evaluateAll(ns=>ns.map(n=>n.dataset.stage));
        ok(stages.join()==='12' && !await sheet.locator('.srow.now').count() &&
          !!await sheet.locator('.healthSources a[href*="aesan.gob.es"]').count(),lang+' · só a etapa futura em '+id);
        await close();
      }
      for (const id of [25,29]) {
        await recipe(id);
        ok(!!await sheet.locator('.ageNotice').count() && !await sheet.getByRole('button',{name:label,exact:true}).count(),
          lang+' · sem plano aos nove meses para '+id);
        await close();
      }
      for (const id of [26,33,44]) {
        await recipe(id);
        ok(!!await sheet.locator('.warnbox').count() && !!await sheet.locator('.recipeHold').count() &&
          !await sheet.locator('.steps,.ing').count() && !await sheet.getByRole('button',{name:label,exact:true}).count() &&
          !!await sheet.locator('.healthSources a[href*="egg-avoidance"]').count(),lang+' · ovo excluído, não sugerir massa de composição incerta em '+id);
        await close();
      }
      await recipe(88);
      ok(!!await sheet.locator('.ing').count() && !await sheet.locator('.recipeHold').count(),lang+' · massa explicitamente sem ovo mantém a ficha');
    } finally { await finish(); }
  }
  {
    const log = [{id:'azeite',food:'oliveoil',date:'2026-12-17',reaction:true,meal:'lunch',note:''}];
    const {sheet,close,recipe,finish} = await fixtures('pt',{birth:'2025-06-01',log});
    try {
      for (const id of [48,54]) {
        await recipe(id);
        ok(!!await sheet.locator('.recipeHold').count() && !await sheet.locator('.steps,.ing').count(),'suspeita de reação ao azeite suspende '+id);
        await close();
      }
    } finally { await finish(); }
  }
  const {p,t,recipe,sheet,close,tab,finish}=await fixtures('pt',{birth:'2025-06-01',avoid:['milk','gluten','soy'],plan:{'2026-12-18':[14,44,55]}},false);
  try{
    for(const id of [14,21,41,44,49,55]){
      await recipe(id);
      const warning=await sheet.locator('.warnbox').innerText();
      ok(warning.includes([49,55].includes(id)?t.gluten:t.milk) && (id!==44||warning.includes(t.soy)) &&
        !await sheet.locator('.steps,.ing').count(),'pausa · aviso das alternativas e sem instruções incompatíveis em '+id);
      await close();
    }
    await tab(2);await p.locator('.seg .chip').nth(2).click();
    ok(!await p.locator('main .shopline').count() && !!await p.locator('main .warnbox').count(),'a compra não recupera receitas incompatíveis de um plano guardado');
    ok((await saved(p)).babies[0].plan['2026-12-18'].length===3,'o plano original fica intacto');
  }finally{await finish();}
};
