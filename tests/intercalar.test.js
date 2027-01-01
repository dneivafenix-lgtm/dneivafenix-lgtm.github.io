// Dois percursos na mesma sessão, sem relógio real, dados de famílias ou transmissão.
const { open, state, saved, ok } = require('./lib');
const assert = require('node:assert/strict');

module.exports = async ({ browser, base }) => {
  const time = new Date('2026-12-15T12:15:07Z');
  const cases = [['pt',390,'Pedido atualizado'],['es',375,'Petición actualizada'],
    ['fr',320,'Demande mise à jour'],['en',390,'Updated request']];
  for (const [lang,width,label] of cases) {
    const st = state({lang,nuvemVoice:false},0);
    Object.assign(st.babies[0],{birth:'2026-03-05',name:'PRIVADO-A',plan:{'2026-12-14':[100,101],'2026-12-15':[102]},
      notes:{'2026-12-15':'PRIVADO-B'}});
    const p = await open(browser,base,{st,time,wait:100,
      ctx:{locale:lang,viewport:{width,height:725},reducedMotion:'reduce',colorScheme:lang==='fr'?'dark':'light'},
      init:[
        "localStorage.setItem('pn-descanso','1');",
        "HTMLMediaElement.prototype.play=async()=>{};",
        "window.outbox=[];",
        "Object.defineProperty(navigator,'share',{value:async data=>outbox.push(data)});",
        "Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>outbox.push({copy:text})}});"
      ].join('\n')});
    try {
      const q = s=>p.locator('#view '+s), sh = s=>p.locator('#sheet[open] '+s);
      const shot = async n=>{if(process.env.PN_TURNS_SHOTS)
        await p.screenshot({path:process.env.PN_TURNS_SHOTS+'/'+lang+'-'+n+'.png',scale:'css'});};
      const fit=()=>p.evaluate(()=>[document.documentElement,...document.querySelectorAll(
        '.batchSwitch,.batchJump,.weekShare,.weekShareRevision,#sheetBody')].every(e=>e.clientWidth>=e.scrollWidth-1));
      const info=await p.evaluate(k=>(k==='pt'?DiaryRecipes.list:DiaryRecipesI18n[k]).slice(100,103),lang);
      await p.locator('#tabs button').nth(2).click();
      await q('.seg button').nth(1).click();
      await q('.batchOpen').waitFor();
      await p.context().setOffline(true);
      const before=await saved(p);
      const start=async n=>{
        await q('.batchOpen').click();
        for (let i=0;i<n;i++) await sh('.batchSelect input').nth(i).check();
        await sh('.batchStart').click();
        await sh('.batchNext').click();
      };
      const next=()=>sh('.batchNext').click(), jumps=sh('.batchJump');
      const jump=i=>jumps.nth(i).click();
      const at=async(i,k)=>{
        assert.equal(await sh('.batchStep p').textContent(),info[i].passos[k]);
        assert.equal(await jumps.nth(i).getAttribute('aria-current'),'step');
        assert.equal(await sh('.batchJump[aria-current]').count(),1);
        assert.equal(await jumps.nth(i).isDisabled(),true);
        assert.ok((await jumps.nth(i).getAttribute('aria-label')).includes(info[i].t));
        assert.ok(await fit());
      };
      await start(3);
      await next(); await jump(2); await next(); await next(); await at(2,2);
      assert.equal(await sh('.batchFinish').count(),0);
      await jump(1); await at(1,0); await sh('.batchPrev').click(); await next();
      await at(1,0); await jump(0); await at(0,1);
      await jump(2); await at(2,2); await next(); await at(0,1);
      assert.match(await jumps.last().textContent(),/✓/);
      await shot('intercalar');
      ok(true,lang+' · retoma independente de três pratos, inclusive depois de rever ingredientes');
      await next(); await next(); await at(1,0);
      await next(); await next(); await at(1,2);
      assert.equal(await sh('.batch progress').getAttribute('value'),'9');
      await sh('.batchFinish').click();
      await start(2); await at(0,0); await jump(1); await next(); await at(1,1);
      await jump(0); await at(0,0);
      await p.keyboard.press('Escape');
      await p.locator('.batch').waitFor({state:'detached'});
      ok(true,lang+' · só conclui depois de passar por todos os pratos e fechar limpa os passos');
      await q('.weekShareOpen').click();
      const task=sh('.weekShareTask'), replacement=sh('.weekShareReplace'),preview=sh('.weekSharePreview');
      assert.ok(await replacement.isHidden());
      await sh('.weekShareOptions input').last().check();
      await task.selectOption('both');
      const review=async()=>{await sh('.weekShareReview').click();return preview.inputValue();};
      const edit=()=>sh('.weekShareEdit').click(), sent=()=>p.evaluate(()=>window.outbox);
      const first=await review();
      assert.ok(!first.includes(label) && first.includes(info[1].t) && first.includes('12:15:07'));
      await sh('.weekShareSend').click(); await edit();
      await sh('.weekShareDay input').nth(1).uncheck();
      await replacement.check();
      await p.clock.setFixedTime(new Date('2026-12-15T12:15:21Z'));
      const updated=await review();
      assert.ok(updated.startsWith(label) && updated.includes('12:15:21') && !updated.includes(info[1].t));
      assert.ok(!/PRIVADO|undefined|NaN|https?:|@/.test(updated) && await fit());
      await shot('atualizacao');
      assert.deepEqual(await sent(),[{text:first}]);
      await sh('.weekShareSend').click();
      assert.deepEqual(await sent(),[{text:first},{text:updated}]);
      ok(true,lang+' · duas versões no mesmo minuto, substituição manual, texto revisto e partilha simulada');
      await edit();
      assert.ok(await replacement.isChecked());
      await task.selectOption('shop');
      assert.ok(!await replacement.isChecked());
      await replacement.check();
      await task.selectOption('');
      assert.ok(await replacement.isHidden());
      const plain=await review();
      assert.ok(!plain.includes(label) && !plain.includes('12:15'));
      await edit(); await task.selectOption('both');
      assert.ok(!await replacement.isChecked());
      await replacement.check();
      await p.keyboard.press('Escape');
      await p.locator('.weekShare').waitFor({state:'detached'});
      await q('.weekShareOpen').click(); await task.selectOption('cook');
      assert.ok(!await replacement.isChecked());
      assert.equal((await sent()).length,2);
      assert.deepEqual(await saved(p),before);
      ok(!p.errs.length,lang+' · trocar de tarefa ou fechar apaga a marca sem alterar o diário nem reenviar');
    } finally { await p.context().close(); }
  }
};
