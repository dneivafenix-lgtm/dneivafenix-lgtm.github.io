// O inventário é local a cada perfil. Só a porção descontada por escolha explícita
// sai da preparação e das compras desse dia. A demonstração nunca mexe no stock.
const assert = require('node:assert/strict');
const {open,state,saved,ok}=require('./lib');

module.exports=async({browser,base})=>{
  const mon='2026-12-14',tue='2026-12-15',time=new Date(tue+'T12:15:00Z');
  const profile=lang=>{
    const st=state({lang,nuvemVoice:false},0);
    Object.assign(st.babies[0],{birth:'2025-11-18',plan:{[mon]:[0],[tue]:[1]}});
    return st;
  };
  const page=async(st,width=390,health=true)=>{
    const p=await open(browser,base,{st,time,health,wait:200,ctx:{locale:st.lang,viewport:{width,height:760},reducedMotion:'reduce'}});
    p.setDefaultTimeout(5800);
    const q=s=>p.locator('#view '+s), sh=s=>p.locator('#sheet[open] '+s);
    const baby=async()=>(await saved(p)).babies[0];
    const plan=async()=>{await p.locator('#tabs button').nth(2).click();await q('.seg button').nth(1).click();};
    const shop=()=>q('.seg button').nth(2).click();
    const back=()=>q('.seg button').nth(1).click();
    const esc=()=>p.keyboard.press('Escape');
    return {p,q,sh,baby,plan,shop,back,esc};
  };
  for (const [lang,width,title] of [['pt',390,'Congelador'],['es',375,'Congelador'],['en',390,'Freezer'],['fr',320,'Congélateur']]){
    const st=profile(lang);
    const {p,q,sh,plan,shop,back,esc,baby}=await page(st,width);
    try {
      const fits=()=>p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.prow,.pday,.frozenBoard,.frozenItem,.frozenRow,.frozenOpen,.frozenList')].every(e=>e.scrollWidth<=e.clientWidth+1));
      await plan();
      await q('.frozenOpen').click();
      const names=await p.evaluate(k=>(k==='pt'?DiaryRecipes.list:DiaryRecipesI18n[k]).map(r=>r.t),lang);
      ok((await sh('#sheetBody').textContent()).includes(title) && await sh('.frozenItem').count()===2 && await sh('.frozenMinus').first().isDisabled() && await fits(),lang+' · acesso, plano atual e limite zero');
      await sh('.frozenToggle').click();
      ok(await sh('.frozenItem').count()>2 && await fits(),lang+' · adicionar porções mesmo sem as planear');
      await sh('.frozenToggle').click();
      await sh('.frozenPlus').first().click();
      await sh('.frozenPlus').first().click();
      await sh('.frozenMinus').first().click();
      assert.deepEqual((await baby()).frozen,{stock:{0:1},used:{}});
      await esc();
      ok(await q('.frozenUse').count()===1 && await q('.batchOpen').count()===1 && await fits(),lang+' · registar não exclui da cozinha');
      await shop();
      const lines=q('.shopline input'),n=await lines.count();
      await lines.first().check();
      await back();await q('.frozenUse').click();
      assert.deepEqual((await baby()).frozen,{stock:{},used:{[mon]:[0]}});
      ok(await q('.frozenUndo').count()===1 && await q('.batchOpen').count()===0 && await fits(),lang+' · um prato já contado não entra na preparação conjunta');
      await q('.weekShareOpen').click();
      const text=await sh('.weekShare').textContent();
      ok(!text.includes(names[0]) && text.includes(names[1]),lang+' · pedidos só para o prato em falta');
      await esc();await shop();
      ok(await lines.count()<n && await q('.frozenOmitted').isVisible(),lang+' · lista reduzida sem falso alerta');
      await p.reload();await plan();
      await q('.frozenUndo').click();
      assert.deepEqual((await baby()).frozen,{stock:{0:1},used:{}});
      await shop();
      ok(await lines.count()===n && !await q('.frozenOmitted').count(),lang+' · reabrir, desfazer e voltar a incluir ingredientes');
      await back();await q('.frozenUse').click();await q('.pday .del').first().click();
      const b=await baby();
      ok(!b.frozen&&!b.plan[mon]&&b.plan[tue][0]===1&&!b.log.length&&!p.errs.length,lang+' · retirar prato não recria comida nem altera diário');
    } finally {await p.context().close();}
  }
  {
    const st=profile('pt');
    st.babies[0].frozen={stock:{0:2,1:-5,2:100,3:0.5,4:'8',10000:1,'01':5},used:{[mon]:[7,1],wrong:[0]}};
    const {p,q,sh,plan,baby,esc}=await page(st);
    try{
      await plan();await q('.frozenOpen').click();await sh('.frozenPlus').first().click();await esc();
      assert.deepEqual((await baby()).frozen,{stock:{0:3},used:{}});
      ok(true,'Recuperar números válidos e ignorar contagens ou dias indevidos');
      const before=await baby();
      await p.evaluate(()=>{window.original=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('test');};});
      await q('.frozenUse').click();
      assert.deepEqual(await baby(),before);
      await p.evaluate(()=>{Storage.prototype.setItem=window.original;});
      await q('.frozenUse').click();
      ok((await baby()).frozen.stock[0]===2,'Falha de escrita não desconta duas vezes');
      await q('.planClear').click();await sh('.confirmClear').click();
      assert.deepEqual((await baby()).frozen,{stock:{0:2},used:{}});
      ok(!p.errs.length,'Limpar a semana preserva porções não usadas');
    }finally{await p.context().close();}
  }
  {
    const st=profile('pt');
    st.babies[0].frozen={stock:{0:2,1:99,30:7},used:{}};
    st.babies.push({...st.babies[0],id:'b2',frozen:{stock:{1:6},used:{}}});
    const {p,q,sh,plan,baby}=await page(st);
    try{
      await plan();await q('.frozenOpen').click();
      ok((await sh('.frozenBoard [role=status]').textContent()).endsWith('101') && await sh('.frozenPlus').nth(1).isDisabled(),'Limite por prato e exclusão do stock Premium e de outro perfil');
      await sh('.frozenMinus').nth(1).click();
      ok((await baby()).frozen.stock[1]===98 && (await saved(p)).babies[1].frozen.stock[1]===6,'Perfis independentes');
      await p.evaluate(()=>{const k='pn-food-diary',s=JSON.parse(localStorage.getItem(k));s.current='b2';localStorage.setItem(k,JSON.stringify(s));});
      await sh('.frozenMinus').first().click();
      ok((await saved(p)).current==='b2' && (await baby()).frozen.stock[0]===2 && !p.errs.length,'Uma sessão desatualizada não escreve noutro perfil');
    }finally{await p.context().close();}
  }
  for(const health of [true,false]){
    const st=profile('es');
    const b=st.babies[0];b.avoid=['egg','milk'];b.frozen={stock:{109:7,0:1},used:{}};b.plan[mon]=[0,109];
    const {p,q,sh,plan}=await page(st,375,health);
    try {
      await plan();
      if(health){
        await q('.frozenOpen').click();
        const hidden=await p.evaluate(()=>DiaryRecipesI18n.es[109].t);
        ok(!(await sh('.frozenBoard').textContent()).includes(hidden) && (await sh('.frozenBoard [role=status]').textContent()).endsWith('1'),'Exclusões do perfil também protegem as porções antigas');
      }else ok(!await p.locator('.frozenOpen,.frozenUse,.frozenUndo,.frozenBoard').count(),'Sem autorização ativa com exclusões não revela inventário');
    } finally {await p.context().close();}
  }
};
