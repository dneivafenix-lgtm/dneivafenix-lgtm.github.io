// Dois perfis em contextos independentes. O segundo recebe apenas o texto do simulador local.
const { open, state, saved, ok } = require('./lib');
const assert = require('node:assert/strict');

module.exports = async ({browser,base}) => {
  const fixtures = {
    pt:['Podes preparar estes pratos?', 'Podes comprar o que falta?', 'Podes fazer as compras e preparar estes pratos?', 'não se atualiza'],
    es:['¿Puedes preparar estos platos?', '¿Puedes comprar lo que falta?', '¿Puedes hacer la compra y preparar estos platos?', 'no se actualiza'],
    en:['Can you prepare these dishes?', 'Can you buy the items below?', 'Can you do the shopping and prepare these dishes?', 'won’t update'],
    fr:['Peux-tu préparer ces plats ?', 'Peux-tu acheter ce qui manque ?', 'Peux-tu faire les courses et préparer ces plats ?', 'ne se met pas à jour']
  };
  const time=new Date('2026-12-15T12:15:00Z'), mon='2026-12-14', tue='2026-12-15';
  const init=[
    "localStorage.setItem('pn-descanso','1');",
    "HTMLMediaElement.prototype.play=async()=>{};",
    "window.outbox=[];",
    "Object.defineProperty(navigator,'share',{value:async data=>outbox.push({share:data})});",
    "Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>outbox.push({copy:text})}});"
  ].join('\n');
  for(const [lang,width] of [['pt',390],['es',375],['en',390],['fr',320]]) {
    const [cook,shop,both,note]=fixtures[lang], photos=process.env.PN_WEEK_TASK_SHOTS;
    const source=state({lang,nuvemVoice:false},0), receiver=state({lang,nuvemVoice:false},0);
    Object.assign(source.babies[0],{name:'RESERVADO A',birth:'2026-03-05',plan:{[mon]:[0,2],[tue]:[0]},
      notes:{[tue]:'RESERVADO B'},journal:[{id:'p1',date:mon,text:'RESERVADO C'}]});
    Object.assign(receiver.babies[0],{name:'RESERVADO D',birth:'2026-03-12',plan:{[mon]:[1]}});
    const options=(st,w)=>({st,time,init,wait:60,ctx:{locale:lang,viewport:{width:w,height:710},reducedMotion:'reduce'}});
    const p=await open(browser,base,options(source,width));
    let dest;
    try {
      dest=await open(browser,base,options(receiver,width===320?390:320));
      assert.notEqual(p.context(),dest.context());
      await Promise.all([p.context().setOffline(true),dest.context().setOffline(true)]);
      const q=s=>p.locator('#view '+s), sh=s=>p.locator('#sheet[open] '+s);
      const review=()=>sh('.weekShareReview').click(), edit=()=>sh('.weekShareEdit').click();
      const task=sh('.weekShareTask'), picks=sh('.weekShareDay input'), choices=sh('.weekShareOptions input');
      const offered=()=>task.locator('option').evaluateAll(opts=>opts.map(o=>o.value));
      const preview=sh('.weekSharePreview'), out=()=>p.evaluate(()=>window.outbox);
      const shot=async n=>{if(photos)await p.screenshot({path:photos+'/'+lang+'-'+n+'.png',scale:'css'})};
      const fit=()=>p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.weekShare,.weekShareAsk,.weekShareTask,#sheetBody')].every(e=>e.clientWidth>=e.scrollWidth-1));
      const names=await p.evaluate(k=>(k==='pt'?DiaryRecipes.list:DiaryRecipesI18n[k]).map(r=>r.t),lang);
      const original=await saved(dest);
      await p.locator('#tabs button').nth(2).click();
      await q('.seg button').nth(1).click();
      await q('.weekShareOpen').click();
      const before=await saved(p);
      assert.equal(await task.inputValue(),'');
      assert.ok(await sh('.weekShareHint').isHidden());
      assert.deepEqual(await offered(),['','cook']);
      await review();
      const plain=await preview.inputValue();
      const days=plain.split('\n').filter(line=>line.includes('14') || line.includes('15'));
      ok(!plain.includes('12:15') && !plain.includes(note) && plain.includes(names[0]), lang+' · a partilha habitual continua sem pedido nem hora');
      await edit();
      await task.selectOption('cook');
      await review();
      assert.ok((await preview.inputValue()).startsWith(cook+'\n'));
      await edit();
      await choices.last().check();
      assert.ok(await sh('.weekShareHint').isVisible());
      assert.equal(await task.inputValue(),'cook');
      assert.deepEqual(await offered(),['','cook','shop','both']);
      await task.selectOption('both');
      await choices.first().uncheck();
      assert.deepEqual(await offered(),['','shop']);
      assert.equal(await task.inputValue(),'');
      await task.selectOption('shop');
      await review();
      const shopping=await preview.inputValue();
      ok(shopping.startsWith(shop+'\n') && shopping.includes(note) && !shopping.includes(names[0]) && !shopping.includes(names[2]) &&
        days.length===2 && !days.some(d=>shopping.includes(d)) && await fit(),lang+' · só compras em falta, sem títulos nem dias das refeições');
      await edit();
      await choices.last().uncheck();
      assert.ok(await task.isDisabled() && await sh('.weekShareReview').isDisabled());
      await choices.first().check();await choices.last().check();
      await task.selectOption('both');
      await picks.nth(1).uncheck();
      assert.equal(await task.inputValue(),'both');
      assert.deepEqual(await out(),[]);
      assert.ok(await fit());
      await task.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));
      await shot('pedido');
      await review();
      const approved=await preview.inputValue();
      assert.deepEqual(await out(),[]);
      ok(approved.startsWith(both+'\n') && approved.includes('12:15') && approved.includes('2026') && approved.includes(note) &&
        !/RESERVADO|undefined|NaN|https?:|@/.test(approved) && approved.includes(names[0]) && !approved.includes(names[2]) &&
        approved.includes('×2') && await fit(),lang+' · pedido explícito datado e texto revisto apenas para os pratos escolhidos');
      await shot('previa');
      await p.clock.setFixedTime(new Date('2026-12-15T12:16:00Z'));
      await sh('.weekShareSend').click();
      const sent=await out();
      assert.deepEqual(sent,[{share:{text:approved}}]);
      // Simular a entrega do único campo autorizado num segundo telemóvel sem rede.
      const inbox=await dest.context().newPage();
      await inbox.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><main style="font:16px/1.5 system-ui;white-space:pre-wrap;overflow-wrap:anywhere;padding:10px"></main>');
      await inbox.locator('main').evaluate((n,s)=>n.textContent=s,sent[0].share.text);
      assert.equal(await inbox.locator('main').textContent(),approved);
      assert.ok(await inbox.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      ok((await saved(dest)).babies[0].name==='RESERVADO D' && !await dest.evaluate(()=>outbox.length),
        lang+' · receção simulada num segundo contexto isolado, sem misturar perfis nem alterar a hora do pedido');
      await edit();await review();
      const refreshed=await preview.inputValue();
      assert.equal(refreshed,approved.replace('12:15','12:16'));
      await sh('.weekShareCopy').click();
      assert.deepEqual(await out(),[{share:{text:approved}},{copy:refreshed}]);
      await preview.evaluate(n=>n.value+=' RESERVADO');
      await sh('.weekShareSend').click();
      await sh('.weekShare').waitFor({state:'hidden'});
      assert.equal((await out()).length,2);
      await q('.weekShareOpen').click();
      assert.equal(await task.inputValue(),'');
      assert.deepEqual(await saved(p),before);assert.deepEqual(await saved(dest),original);
      ok(!p.errs.length && !dest.errs.length,lang+' · editar renova a hora, alterar a prévia impede o envio e reabrir limpa o pedido sem mexer nos diários');
    } finally { await p.context().close(); if(dest)await dest.context().close(); }
  }
};
