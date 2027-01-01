// Saída manual da semana. Perfil, partilha e área de transferência são fictícios.
const { open, state, saved, ok } = require('./lib');
const assert = require('node:assert/strict');

module.exports = async ({browser,base}) => {
  const mon='2026-12-14', tue='2026-12-15', time=new Date(tue+'T12:15:00Z');
  const shots=process.env.PN_WEEK_SHARE_SHOTS;
  for (const [lang,width,premium] of [['pt',390,false],['es',375,false],['fr',320,true],['en',390,true]]) {
    const st=state({lang,nuvemVoice:false},0), child=st.babies[0];
    Object.assign(child,{birth:'2026-03-05',name:'PRIVADO-1',plan:{[mon]:[0,30,3],[tue]:[0,2],'2026-12-21':[1]},
      log:[{id:'p1',food:'banana',reaction:true,meal:'lunch',note:'PRIVADO-2',date:mon,like:-1,checked:true,recipe:null}],
      notes:{[tue]:'PRIVADO-3'}});
    // Panquecas e banana com abacate não podem entrar. Há ainda um prato para a semana seguinte.
    if (premium) child.plan[mon].push(4);
    st.babies.push({...child, id:'b2',name:'PRIVADO-4',plan:{[mon]:[1]}});
    const p=await open(browser,base,{st,time,wait:200,
      ctx:{locale:lang,viewport:{width,height:710},reducedMotion:'reduce'},
      init:`
        localStorage.setItem('pn-descanso','1');
        ${premium ? "localStorage.setItem('pn-account',JSON.stringify({paymentVerified:true,until:Date.now()+864e5*400}));" : ''}
        HTMLMediaElement.prototype.play=async()=>{};
        window.sent=[];window.copied=[];
        Object.defineProperty(navigator,'share',{value:${lang==='fr'?'undefined':"async data=>{sent.push(data);throw new DOMException('Cancel','AbortError');}"}});
        Object.defineProperty(navigator,'clipboard',{value:${lang==='fr'?'undefined':'{writeText:async text=>{copied.push(text);}}'}});
      `});
    try {
      p.setDefaultTimeout(7500);
      const q = s=>p.locator('#view '+s), sh = s=>p.locator('#sheet[open] '+s);
      const cancel = async()=>{await p.keyboard.press('Escape');await p.locator('#sheet[open]').waitFor({state:'hidden'});};
      const review = ()=>sh('.weekShareReview').click(), text=()=>sh('.weekSharePreview').inputValue();
      const shot = async n=>{if(shots)await p.screenshot({path:shots+'/'+lang+'-'+n+'.png',scale:'css'});};
      const fit=()=>p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.weekShare,.weekShareDay,.weekShareOpen,#sheetBody')].every(e=>e.clientWidth>=e.scrollWidth-1));
      const names=await p.evaluate(k=>(k==='pt'?DiaryRecipes.list:DiaryRecipesI18n[k]).map(r=>r.t),lang);
      await p.locator('#tabs button').nth(2).click();
      await q('.seg button').nth(1).click();
      await q('.weekShareOpen').waitFor();
      await p.context().setOffline(true);
      const before=await saved(p);
      await q('.weekShareOpen').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
      await shot('plano');
      await q('.weekShareOpen').click();
      const inputs=sh('.weekShareDay input'), choices=sh('.weekShareOptions input');
      ok(await inputs.count()===(premium?4:3) && await fit(),lang+' · só pratos disponíveis no plano, sem opções incompatíveis');
      await shot('escolher');
      const count=await inputs.count();
      await choices.first().uncheck();
      ok(await sh('.weekShareReview').isDisabled(),lang+' · impossível avançar sem escolher conteúdo');
      await choices.first().check();
      await choices.last().check();
      await inputs.nth(count-1).uncheck();
      await review();
      const plan=await text();
      ok(plan.includes(names[0]) && !plan.includes(names[1]) && !plan.includes(names[2]) && !plan.includes(names[3]) &&
        !plan.includes(names[30]) && plan.includes(names[4])===premium && /×2/.test(plan) &&
        !/PRIVADO|undefined|NaN|https?:|@/.test(plan) && await fit(),lang+' · pratos escolhidos e linhas repetidas agrupadas, sem nomes de perfis, notas ou links');
      await shot('rever');
      assert.deepEqual(await p.evaluate(()=>[sent,copied]),[[],[]]);
      await sh('.weekShareEdit').click();
      ok(!await inputs.last().isChecked() && await choices.last().isChecked(),lang+' · editar conserva a escolha e não envia o texto');
      await choices.last().uncheck();
      await review();
      const meal=await text();
      assert.equal(meal.includes('×2'),false);
      if(lang!=='fr') await sh('.weekShareSend').click();
      await sh('.weekShareCopy').click();
      if(lang!=='fr')assert.deepEqual(await p.evaluate(()=>[sent,copied]),[[{text:meal}],[meal]]);
      else assert.ok(!await sh('.weekShareSend').count() && await sh('.weekSharePreview').evaluate(n=>n.selectionEnd-n.selectionStart===n.value.length));
      await cancel();
      assert.deepEqual(await saved(p),before);
      ok(true,lang+' · só o texto confirmado pode sair, o perfil fica intacto');
      await q('.seg button').nth(2).click();
      const rows=q('.shoppingCard .shopline');
      await rows.first().locator('input').check();
      const after=await saved(p),items=await rows.locator('.shopItem').allInnerTexts();
      await q('.weekShareOpen').click();
      await review();
      const list=await text();
      ok(!list.includes(names[0]) && !list.includes(items[0]) && items.slice(1).every(i=>list.includes(i)) &&
        !list.includes('PRIVADO') && await fit(),lang+' · da lista saem só ingredientes em falta, sem pratos');
      await shot('compras');
      const original=await p.evaluate(()=>[sent,copied]);
      await sh('.weekSharePreview').evaluate(e=>e.value+=' alterado');
      await sh('.weekShareCopy').click();
      await p.locator('#sheet[open]').waitFor({state:'hidden'});
      await q('.weekShareOpen').click();
      await review();
      if(lang==='pt') await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
      else if(lang==='es')await p.evaluate(()=>{
        const raw=localStorage.getItem('pn-food-diary'), diary=JSON.parse(raw);
        diary.current='b2';
        localStorage.setItem('pn-food-diary',JSON.stringify(diary));
        document.querySelector('.weekShareCopy').click();
        localStorage.setItem('pn-food-diary',raw);
      });
      else if(lang==='fr')await p.evaluate(()=>window.dispatchEvent(new StorageEvent('storage',{key:'pn-food-diary'})));
      else{
        await p.clock.setFixedTime(new Date('2026-12-22T13:00:00Z'));
        await sh('.weekShareCopy').click();
      }
      await p.locator('#sheet[open]').waitFor({state:'hidden'});
      assert.deepEqual(await p.evaluate(()=>[sent,copied]),original);
      assert.deepEqual(await saved(p),after);
      ok(!p.errs.length && !await p.locator('.weekSharePreview').count(),lang+' · alteração do texto e saída ou mudança de contexto cancelam a partilha');
    }finally{await p.context().close();}
  }
};
