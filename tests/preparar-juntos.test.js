// Preparação de 2 ou 3 pratos a partir de planos e restrições fictícios.
const { open, state, saved, ok } = require('./lib');
const assert = require('node:assert/strict');

module.exports = async ({browser,base}) => {
  const mon='2026-12-14', tue='2026-12-15', time=new Date(tue+'T12:15:00Z');
  const shots=process.env.PN_BATCH_SHOTS;
  for (const [lang,width,premium] of [['pt',390,false],['es',375,false],['fr',320,true],['en',390,true]]) {
    const st=state({lang,nuvemVoice:false},0), child=st.babies[0];
    Object.assign(child,{birth:'2026-03-05',name:'PRIVADO-A',avoid:['milk'],plan:{[mon]:[100,101],[tue]:[102,103,100,3,21,44],'2026-12-21':[1]},
      log:[{id:'p1',food:'banana',reaction:true,meal:'lunch',note:'PRIVADO-B',date:mon,like:-1,checked:true,recipe:null}],
      notes:{[tue]:'PRIVADO-C'}});
    st.babies.push({...child, id:'b2',name:'PRIVADO-D',plan:{[mon]:[2]}});
    const p=await open(browser,base,{st,time,wait:200,
      ctx:{locale:lang,viewport:{width,height:760},reducedMotion:'reduce',colorScheme:lang==='fr'?'dark':'light'},
      init:`
        localStorage.setItem('pn-descanso','1');
        ${premium ? "localStorage.setItem('pn-account',JSON.stringify({paymentVerified:true,until:Date.now()+864e5*400}));" : ''}
        HTMLMediaElement.prototype.play=async()=>{};
      `});
    try {
      p.setDefaultTimeout(7500);
      const q = s=>p.locator('#view '+s), sh = s=>p.locator('#sheet[open] '+s);
      const shot = async n=>{if(shots)await p.screenshot({path:shots+'/'+lang+'-'+n+'.png',scale:'css'});};
      const fit=()=>p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.batch,.batchOpen,.batchActions,#sheetBody')].every(e=>e.clientWidth>=e.scrollWidth-1));
      const info=await p.evaluate(k=>(k==='pt'?DiaryRecipes.list:DiaryRecipesI18n[k]).map(({t,ing,passos})=>({t,ing,passos})),lang);
      await p.locator('#tabs button').nth(2).click();
      await q('.seg button').nth(1).click();
      const entry=q('.batchOpen'), choices=sh('.batchSelect input'), start=sh('.batchStart');
      await entry.waitFor();
      await p.context().setOffline(true);
      const before=await saved(p);
      await entry.click();
      const labels=await sh('.batchSelect label').allInnerTexts();
      const expected=[100,101,102,103,...(premium?[21]:[])];
      ok(labels.length===expected.length && labels.every((s,i)=>s.includes(info[expected[i]].t)) &&
        !/PRIVADO/.test(await sh('.batch').innerText()) && await fit(),lang+' · só pratos elegíveis da semana e do perfil, cada um uma vez');
      await choices.nth(0).check();
      assert(await start.isDisabled());
      await choices.nth(1).check();
      assert(await start.isEnabled());
      await choices.nth(2).check();
      ok(await choices.nth(3).isDisabled() && await fit(),lang+' · escolha de dois ou três pratos');
      await shot('escolha');
      await start.click();
      const shared=sh('.batchCommon .batchIngredient'), entries=sh('.batchIngredient');
      const list=await entries.allInnerTexts();
      assert.equal(await shared.count(),2);
      assert.equal(list.length,9);
      assert(list.some(s=>s.includes(info[102].ing[2])&&!s.includes(info[100].t)));
      for(const [index,id] of [[2,101],[3,102]]){
        assert((await shared.allInnerTexts()).some(s=>s.includes(info[100].ing[index])&&s.includes(info[id].t)&&s.includes(info[100].t)));
      }
      ok(await fit(),lang+' · duas linhas iguais reunidas com a origem e a quantidade por receita, 120 ml à parte');
      await entries.first().locator('input').check();
      await shot('ingredientes');
      await sh('.batchNext').click();
      await shot('passo');
      await sh('.batchPrev').click();
      assert(await entries.first().locator('input').isChecked());
      await sh('.batchEdit').click();
      assert.equal(await sh('.batchSelect input:checked').count(),3);
      await choices.nth(2).uncheck();
      await start.click();
      ok(!await sh('.batchIngredient input:checked').count() && await shared.count()===1,lang+' · voltar conserva as marcas, alterar a seleção recalcula a lista');
      await sh('.batchNext').click();
      await sh('.batchNext').click();
      await sh('.batchPrev').click();
      const steps=[100,101].flatMap(id=>info[id].passos.map(text=>({id,text})));
      for(let i=0;i<steps.length;i++){
        const {id,text}=steps[i];
        assert.equal(await sh('.batchStep p').textContent(),text);
        assert.equal(await sh('.batch progress').getAttribute('value'),String(i+1));
        assert((await sh('.batchHeading').textContent()).includes(info[id].t));
        assert.deepEqual(await sh('.batch .ing li').allTextContents(),info[id].ing);
        assert(await fit());
        await sh(i===steps.length-1 ? '.batchFinish' : '.batchNext').click();
      }
      await p.locator('#sheet[open]').waitFor({state:'hidden'});
      assert.deepEqual(await saved(p),before);
      ok(true,lang+' · ordem, ingredientes e passos das fichas, sem alterações no diário ou nas compras');
      if(premium) {
        await entry.click();
        await choices.first().check();
        await choices.last().check();
        await start.click();
        const water=await p.evaluate(k=>DiaryI18n[k].market.water(150),lang);
        const adapted=await sh('.batchDish').last().innerText();
        ok(adapted.includes(water) && !adapted.includes(info[21].ing[1]),lang+' · quantidades adaptadas à exclusão do leite');
        await p.keyboard.press('Escape');
        await p.locator('.batch').waitFor({state:'detached'});
      }
      await entry.click();
      assert(!await sh('.batchSelect input:checked').count());
      await choices.nth(0).check();
      await choices.nth(1).check();
      await start.click();
      if(lang==='pt') await p.keyboard.press('Escape');
      if(lang==='es') {
        await p.clock.setFixedTime(new Date('2026-12-22T13:00:00Z'));
        await sh('.batchNext').click();
      }
      if(lang==='fr') await p.evaluate(()=>window.dispatchEvent(new StorageEvent('storage',{key:'pn-food-diary'})));
      if(lang==='en') await p.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide')));
      await p.locator('#sheet[open]').waitFor({state:'hidden'});
      await p.locator('.batch').waitFor({state:'detached'});
      ok(!p.errs.length && !await p.locator('.batch').count(),lang+' · fechar ou mudar de contexto limpa o progresso temporário');
    } finally { await p.context().close(); }
  }
  // Não há uma segunda preparação se o único prato autorizado se repetir.
  for(const [what,config,health] of [
    ['prato repetido, outro fora da fase',{birth:'2026-03-05',plan:{[mon]:[100],[tue]:[100,44]}},true],
    ['sem idade',{birth:''},true],
    ['dados de saúde pendentes de autorização',{eczema:true},false],
    ['restrição ao glúten',{avoid:['gluten'],plan:{[mon]:[100,102]}},true]
  ]){
    const st=state({lang:'pt',nuvemVoice:false},0);
    Object.assign(st.babies[0],{birth:'2026-03-05',plan:{[mon]:[100,101]}},config);
    const p=await open(browser,base,{st,time,health,wait:200,
      ctx:{viewport:{width:320,height:680},reducedMotion:'reduce'},
      init:"localStorage.setItem('pn-descanso','1');HTMLMediaElement.prototype.play=async()=>{};"});
    try {
      await p.locator('#tabs button').nth(2).click();
      await p.locator('#view .seg button').nth(1).click();
      ok(!await p.locator('.batchOpen').count() && !p.errs.length,'pt · sem preparação conjunta · '+what);
    } finally { await p.context().close(); }
  }
};
