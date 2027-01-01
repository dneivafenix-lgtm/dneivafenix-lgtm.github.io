// O dia e o perfil decidem onde se come. Só as refeições preparadas pela família
// e sem porção descontada entram no pedido, nas compras e na preparação conjunta.
const assert = require('node:assert/strict');
const {open,state,saved,ok}=require('./lib');

module.exports=async({browser,base})=>{
  const mon='2026-12-14',tue='2026-12-15',time=new Date(tue+'T12:15:00Z');
  const profile=lang=>{
    const st=state({lang,nuvemVoice:false},0);
    Object.assign(st.babies[0],{birth:'2025-11-18',name:'PRIVADO',plan:{[mon]:[0],[tue]:[1]},frozen:{stock:{0:1,1:1},used:{}}});
    return st;
  };
  const page=async(st,width=390,health=true)=>{
    const p=await open(browser,base,{st,time,health,wait:200,ctx:{locale:st.lang,viewport:{width,height:760},reducedMotion:'reduce'}});
    p.setDefaultTimeout(7500);
    const q=s=>p.locator('#view '+s), sh=s=>p.locator('#sheet[open] '+s);
    const baby=async()=>(await saved(p)).babies[0];
    const plan=async()=>{await p.locator('#tabs button').nth(2).click();await q('.seg button').nth(1).click();};
    const shop=()=>q('.seg button').nth(2).click();
    const back=()=>q('.seg button').nth(1).click();
    const esc=()=>p.keyboard.press('Escape');
    const meals=q('.mealPlace select'), first=meals.first(), second=meals.nth(1);
    return {p,q,sh,baby,plan,shop,back,esc,meals,first,second};
  };
  for (const [lang,width,label] of [['pt',390,'Come na creche'],['es',375,'En la guardería'],['en',390,'Daycare meal'],['fr',320,'À la crèche']]){
    const st=profile(lang);
    const {p,q,sh,plan,shop,back,esc,baby,first,second}=await page(st,width);
    try {
      const fits=()=>p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.prow,.pday,.mealPlace,.mealPlace label,.mealHint,.nurseryOmitted')].every(e=>e.scrollWidth<=e.clientWidth+1));
      await plan();
      const names=await p.evaluate(k=>(k==='pt'?DiaryRecipes.list:DiaryRecipesI18n[k]).map(r=>r.t),lang);
      ok(await first.inputValue()==='home' && (await first.locator('option[value=nursery]').textContent())===label &&
        (await first.getAttribute('aria-label')).includes(names[0]) && await fits(),lang+' · plano anterior começa em casa e a escolha identifica o prato');
      await shop();
      const lines=q('.shopline input'), n=await lines.count();
      await lines.evaluateAll(inputs=>inputs.forEach(input=>input.click()));
      await back();await second.selectOption('box');await first.selectOption('nursery');
      const b=await baby();
      assert.deepEqual(b.mealPlaces,{[mon]:{0:'nursery'},[tue]:{1:'box'}});
      assert.deepEqual(b.frozen,st.babies[0].frozen);
      ok(!await q('.batchOpen').count() && await q('.frozenUse').count()===1 && await fits() &&
        await first.evaluate(e=>document.activeElement===e),lang+' · a creche não consome porções, o foco regressa à refeição');
      await q('.weekShareOpen').click();
      ok(await sh('.weekShareDay input').count()===1,lang+' · só a lancheira fica disponível para pedir ajuda');
      await sh('.weekShareReview').click();
      const msg=await sh('.weekSharePreview').inputValue();
      ok(msg.includes(names[1]) && !msg.includes(names[0]) && !/PRIVADO|cr[eè]che|lancheira|guarder|táper|daycare|lunchbox|emporter|nursery|segunda|lunes|monday|lundi/i.test(msg),lang+' · prévia sem o nome, o local ou o dia excluído');
      await esc();await shop();
      const remaining=await lines.count();
      ok(remaining<n && remaining>0 && remaining===await q('.shopline input:checked').count() &&
        await q('.nurseryOmitted').isVisible() && !await q('.frozenOmitted').count() && await fits(),lang+' · compras preservam apenas as marcas da lancheira');
      await back();await q('.frozenUse').click();
      ok(await second.locator('option[value=nursery]').isDisabled() && !await q('.weekShareOpen').count(),lang+' · desfazer a porção antes de escolher a creche');
      await shop();
      ok(await q('.nurseryOmitted').isVisible() && await q('.frozenOmitted').isVisible() &&
        !await lines.count() && !await q('.weekShareOpen').count(),lang+' · sem compras, com motivos distintos');
      await p.reload();await plan();
      assert.equal(await first.inputValue(),'nursery');
      assert.equal(await second.inputValue(),'box');
      await q('.frozenUndo').click();
      await first.selectOption('home');await second.selectOption('home');
      ok(!(await baby()).mealPlaces && await q('.batchOpen').count()===1,lang+' · reabrir, desfazer e voltar a preparar as duas receitas');
      await shop();
      const after=await baby();
      assert.deepEqual(after.frozen,st.babies[0].frozen);
      ok(!after.log.length && !p.errs.length && await lines.count()===n && !await q('.shopline input:checked').count(),lang+' · ingredientes de volta por confirmar sem alterar diário nem porções');
    } finally {await p.context().close();}
  }
  {
    const st=profile('pt'), b=st.babies[0];
    b.plan[mon]=[0,1];
    b.mealPlaces={[mon]:{0:'nursery',1:'box',2:'nursery'},[tue]:{1:'INVÁLIDO'},'2026-12-16':{1:'box'}};
    st.babies.push({...b,id:'b2',mealPlaces:{[mon]:{0:'box'}}});
    const {p,q,sh,plan,baby,first,second,meals}=await page(st);
    try{
      await plan();
      assert.equal(await meals.nth(2).inputValue(),'home');
      await second.selectOption('home');
      assert.deepEqual((await baby()).mealPlaces,{[mon]:{0:'nursery'}});
      assert.deepEqual((await saved(p)).babies[1].mealPlaces,{[mon]:{0:'box'}});
      ok(true,'Locais independentes no mesmo dia e entre perfis. Ignorar valores inválidos e refeições ausentes');
      await q('.planSwap').first().click();await sh('.planPicker .recipe').first().click();
      ok(!(await baby()).mealPlaces && await first.inputValue()==='home','A troca não esconde o novo prato nas compras');
      await second.selectOption('nursery');await q('.pday .del').nth(1).click();
      ok(!(await baby()).mealPlaces,'Retirar o prato elimina apenas essa escolha');
      await first.selectOption('box');await q('.planClear').click();await sh('.confirmClear').click();
      assert.deepEqual((await saved(p)).babies[1].mealPlaces,{[mon]:{0:'box'}});
      ok(!(await baby()).mealPlaces && !p.errs.length,'Limpar a semana não afeta outro perfil');
    }finally{await p.context().close();}
  }
  {
    const st=profile('pt');
    st.babies[0].plan[mon].push(30);
    st.babies[0].mealPlaces={[mon]:{0:'nursery',30:'nursery'}};
    st.babies[0].frozen={stock:{1:1},used:{[mon]:[0]}};
    const {p,q,plan,baby,meals,first,second,shop,back}=await page(st);
    try{
      await plan();
      ok(await meals.count()===2 && await first.inputValue()==='home' && await q('.frozenUndo').count()===1,'O uso da porção prevalece na recuperação e o Premium não fica visível');
      await shop();await q('.shopline input').first().check();await back();
      const initial=await baby();
      await p.evaluate(()=>{window.original=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('test');};});
      await second.selectOption('nursery');
      assert.deepEqual(await baby(),initial);
      await p.evaluate(()=>{Storage.prototype.setItem=window.original;});
      await second.selectOption('box');
      assert.deepEqual((await baby()).bought,initial.bought);
      ok((await baby()).mealPlaces[mon][30]==='nursery','Falha de escrita mantém compras, porções e local. Escolhas Premium ocultas mantêm-se');
      await p.evaluate(()=>{const k='pn-food-diary',s=JSON.parse(localStorage.getItem(k));s.lang='fr';localStorage.setItem(k,JSON.stringify(s));});
      await second.selectOption('nursery');
      ok((await saved(p)).lang==='fr' && (await baby()).mealPlaces[tue][1]==='box' && !p.errs.length,'Uma sessão antiga não sobrescreve as alterações locais');
    }finally{await p.context().close();}
  }
  {
    const st=profile('es');
    st.babies[0].avoid=['egg','milk'];
    st.babies[0].mealPlaces={[mon]:{0:'nursery'}};
    const {p,plan,meals}=await page(st,375,false);
    try{await plan();ok(!await meals.count(),'Sem autorização com exclusões não revela a escolha de creche');}
    finally{await p.context().close();}
  }
};
