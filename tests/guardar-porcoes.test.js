// Só as porções confirmadas entram no congelador local. Perfis e refeições fictícios.
const {open,state,saved,ok}=require('./lib');
const assert=require('node:assert/strict');

module.exports=async({browser,base})=>{
  const mon='2026-12-14',tue='2026-12-15',time=new Date(tue+'T12:15:00Z');
  for(const [lang,width,label] of [['pt',390,'Quantas porções congelaste?'],['es',375,'¿Cuántas raciones has congelado?'],
    ['fr',320,'Combien de portions as-tu congelées ?'],['en',390,'How many portions did you freeze?']]){
    const st=state({lang,nuvemVoice:false},0), plan={[mon]:[0],[tue]:[1]};
    Object.assign(st.babies[0],{birth:'2026-06-05',plan});
    st.babies.push({...st.babies[0],id:'b2',frozen:{stock:{0:7},used:{}}});
    const p=await open(browser,base,{st,time,wait:200,ctx:{locale:lang,viewport:{width,height:770},
      reducedMotion:'reduce',colorScheme:lang==='fr'?'dark':'light'}});
    p.setDefaultTimeout(7800);
    const q=s=>p.locator('#view '+s), sh=s=>p.locator('#sheet[open] '+s);
    const child=async()=>(await saved(p)).babies[0];
    const stock=async()=>(await child()).frozen;
    const plus=sh('.cookStockPlus'), record=sh('.cookStockSave'), undo=sh('.cookStockUndo');
    const fit=()=>p.evaluate(()=>[...document.querySelectorAll('.cookStock,.cookStockItem,.cookStockBar,#sheetBody')]
      .every(e=>e.scrollWidth<=e.clientWidth+1));
    try{
      await p.locator('#tabs button').nth(2).click();
      await q('.rlist .recipe').first().click();
      const steps=await sh('.steps li').count();
      const next=sh('.cookGuideNext');
      await sh('.cookGuideOpen').click();
      for(let i=1;i<steps;i++){
        assert.equal(await sh('.cookStock').count(),0);
        await next.click();
      }
      const ask=sh('.cookStock>summary');
      assert.equal(await ask.innerText(),label);
      const before=await saved(p);
      await ask.click();
      assert(await record.isDisabled());
      await plus.click();await plus.click();await sh('.cookStockMinus').click();
      await sh('.cookStockHelp>summary').click();
      await sh('.cookStockHelp .healthSources').waitFor();
      assert(await fit());
      await sh('.cookStockHelp>summary').click();
      assert.deepEqual(await saved(p),before);
      ok(true,lang+' · pergunta opcional no último passo, guia e rascunho sem escrita');
      await plus.click();
      await record.evaluate(b=>{b.click();b.click();});
      assert.deepEqual(await stock(),{stock:{0:2},used:{}});
      await sh('.cookGuidePrev').click();await next.click();
      assert(await undo.isVisible() && !await record.isVisible());
      await undo.click();assert.deepEqual(await saved(p),before);
      await plus.click();await next.click();
      assert.deepEqual(await saved(p),before);
      ok(true,lang+' · confirmar uma vez, rever, desfazer e sair sem gravar o rascunho');
      await p.keyboard.press('Escape');
      await q('.seg button').nth(1).click();await q('.batchOpen').click();
      const choices=sh('.batchSelect input');
      await choices.nth(0).check();await choices.nth(1).check();await sh('.batchStart').click();
      for(let k=0;k<20&&await sh('.batchNext').count();k++){
        assert.equal(await sh('.cookStock').count(),0);await sh('.batchNext').click();
      }
      await ask.click();
      await plus.nth(0).click();await plus.nth(1).click();await plus.nth(1).click();
      await record.nth(1).click();
      assert.deepEqual(await stock(),{stock:{1:2},used:{}});
      await sh('.batchPrev').click();await sh('.batchNext').click();
      await record.nth(0).click();
      assert.deepEqual(await stock(),{stock:{0:1,1:2},used:{}});
      assert(await fit());
      await undo.nth(0).click();await sh('.batchFinish').click();
      await q('.frozenUse').waitFor();
      assert.equal(await q('.frozenUse').count(),1);
      assert.deepEqual(await stock(),{stock:{1:2},used:{}});
      assert.deepEqual((await child()).plan,plan);
      assert.deepEqual((await child()).log,[]);
      assert.deepEqual((await saved(p)).babies[1].frozen,{stock:{0:7},used:{}});
      ok(true,lang+' · pratos independentes, plano atualizado sem descontos, diário e outro perfil intactos');
      await q('.prow .recipe').first().click();
      await sh('.cookGuideOpen').click();
      for(let i=1;i<steps;i++)await next.click();
      await ask.click();await plus.click();
      await p.evaluate(()=>{const key='pn-food-diary', data=JSON.parse(localStorage.getItem(key));
        data.current='b2';localStorage.setItem(key,JSON.stringify(data));});
      await record.click();
      assert.equal((await saved(p)).current,'b2');
      assert.deepEqual(await stock(),{stock:{1:2},used:{}});
      assert.deepEqual((await saved(p)).babies[1].frozen,{stock:{0:7},used:{}});
      assert.deepEqual(p.errs,[]);
      ok(true,lang+' · mudança de perfil durante o último passo bloqueia a confirmação antiga');
    }finally{await p.context().close();}
  }
  // Limite, falha de gravação e preservação de uma porção já usada no plano.
  {
    const st=state({lang:'pt',nuvemVoice:false},0);
    Object.assign(st.babies[0],{birth:'2026-06-05',plan:{[mon]:[0],[tue]:[1]},frozen:{stock:{0:98},used:{[tue]:[1]}}});
    const p=await open(browser,base,{st,time,wait:200,ctx:{locale:'pt',viewport:{width:375,height:720},reducedMotion:'reduce'}});
    p.setDefaultTimeout(7500);
    const sh=s=>p.locator('#sheet[open] '+s);
    try{
      await p.locator('#tabs button').nth(2).click();
      await p.locator('#view .rlist .recipe').first().click();
      const n=await sh('.steps li').count();
      await sh('.cookGuideOpen').click();
      for(let i=1;i<n;i++)await sh('.cookGuideNext').click();
      await sh('.cookStock>summary').click();
      const plus=sh('.cookStockPlus'),record=sh('.cookStockSave'),before=await saved(p);
      await plus.click();assert(await plus.isDisabled());
      await p.evaluate(()=>{
        const original=Storage.prototype.setItem;
        Storage.prototype.setItem=function(k,v){
          if(k==='pn-food-diary'){Storage.prototype.setItem=original;throw Error('quota');}
          return original.call(this,k,v);
        };
      });
      await record.click();
      assert(await record.isEnabled());
      assert.deepEqual(await saved(p),before);
      await record.click();
      assert.deepEqual((await saved(p)).babies[0].frozen,{stock:{0:99},used:{[tue]:[1]}});
      await sh('.cookStockUndo').click();
      assert.deepEqual(await saved(p),before);
      assert.deepEqual(p.errs,[]);
      ok(true,'Limite de 99, falha de escrita, nova tentativa e preservação das porções já usadas');
    }finally{await p.context().close();}
  }
};
