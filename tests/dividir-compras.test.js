// Atribuir não significa ter comprado. Só sai o texto revisto e só para o simulador em memória.
const { open, state, saved, ok } = require('./lib');
const assert = require('node:assert/strict');

module.exports = async ({browser,base}) => {
  const fixtures = [
    ['pt',390,844,'Dividir as compras','Podes comprar só estes artigos?'],
    ['es',375,667,'Repartir la compra','¿Puedes comprar solo estos artículos?'],
    ['en',390,664,'Split the shopping','Can you buy just these items?'],
    ['fr',320,640,'Répartir les courses','Peux-tu acheter uniquement ces articles ?']
  ];
  for (const [lang,width,height,title,ask] of fixtures) {
    const st = state({lang,nuvemVoice:false},0);
    Object.assign(st.babies[0],{name:'RESERVADO A',birth:'2025-12-01',
      notes:{'2026-12-28':'RESERVADO B'},plan:{'2026-12-28':[0,2],'2026-12-29':[0]}});
    const p = await open(browser,base,{st,time:new Date('2026-12-30T12:15:00Z'),wait:80,
      ctx:{locale:lang,viewport:{width,height},reducedMotion:'reduce',colorScheme:lang==='fr'?'dark':'light'},
      init:`localStorage.setItem('pn-descanso','1');
        HTMLMediaElement.prototype.play=async()=>{};
        window.sent=[];
        Object.defineProperty(navigator,'share',{value:async data=>sent.push(data)});
        Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>sent.push({text})}});`});
    try {
      p.setDefaultTimeout(11000);
      const q = s=>p.locator('#view '+s), sh = s=>p.locator('#sheet[open] '+s);
      const fit = ()=>p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.splitChoices,.splitTools,.weekShare,.pantryBoard,#sheetBody')]
        .every(e=>e.scrollWidth<=e.clientWidth+1));
      const cancel = async()=>{await p.keyboard.press('Escape');await p.locator('#sheet[open]').waitFor({state:'hidden'});};
      const sent = ()=>p.evaluate(()=>window.sent), openSplit = ()=>q('.splitOpen').click();
      const items = q('.shopline'), picks = sh('.splitChoices input'), review = sh('.weekShareReview');
      const message = sh('.weekSharePreview'), mine = q('.splitMine'), shared = q('.weekShareOpen');
      await p.locator('#tabs button').nth(2).click();
      await q('.seg button').nth(2).click();
      await q('.splitOpen').waitFor();
      await p.context().setOffline(true);
      const n = await items.count();
      await items.first().locator('input').check();
      const bought = await items.first().locator('.shopItem').textContent(), before = await saved(p);
      const dishes = await p.evaluate(k=>[0,2].map(i=>(k==='pt'?DiaryRecipes.list:DiaryRecipesI18n[k])[i].t),lang);
      await openSplit();
      assert.equal(await sh('.sheethead h2').textContent(),title);
      assert.equal(await picks.count(),n-1);
      const choices = sh('.splitChoices label');
      assert.ok(!(await choices.allTextContents()).some(v=>v===bought));
      const group = choices.filter({hasText:'×2'}).first(), line = await group.textContent();
      const check = group.locator('input');
      ok(await review.isDisabled() && await fit(),lang+' · só as compras em falta e sem pedido vazio');
      await check.check();
      await cancel();
      assert.ok(await mine.isHidden());
      await openSplit();
      assert.ok(!await check.isChecked());
      await check.check();await review.click();
      const text = await message.inputValue();
      assert.deepEqual(text.split('\n').filter(l=>l.startsWith('• ')),['• '+line]);
      assert.deepEqual(await sent(),[]);
      ok(text.startsWith(ask) && !dishes.some(name=>text.includes(name)) &&
        !/RESERVADO|undefined|NaN|https?:|@/.test(text) && await fit(),lang+' · uma linha repetida fica junta, sem pratos, nomes ou notas');
      await sh('.weekShareSend').click();
      await sh('.weekShareEdit').click();
      assert.ok(await check.isChecked());
      await check.uncheck();
      assert.ok(await review.isDisabled());
      await cancel();
      assert.ok(await shared.isHidden() && await mine.isVisible());
      await mine.click();
      assert.equal(await q('.shopline:visible').count(),n-2);
      assert.equal(await q('.shopline:visible').filter({hasText:line.split(' ×')[0]}).count(),0);
      assert.deepEqual(await sent(),[{text}]);
      assert.deepEqual(await saved(p),before);
      ok(await fit() && await q('.shopline input:checked').count()===1,lang+' · só a minha parte, sem marcar compras automaticamente');
      await mine.click();
      await q('.splitClear').click();
      assert.ok(await shared.isVisible() && await mine.isHidden());
      assert.equal(await q('.shopline:visible').count(),n);
      await openSplit();await check.check();await review.click();await cancel();
      const assigned = items.filter({hasText:line.split(' ×')[0]}).first();
      await assigned.locator('input').check();
      assert.ok(await mine.isHidden() && await shared.isVisible());
      await assigned.locator('input').uncheck();
      assert.ok(await mine.isHidden());
      ok(true,lang+' · desfazer e confirmar uma compra retiram a atribuição sem a recriar');
      await openSplit();await check.check();await review.click();await cancel();
      await q('.seg button').nth(1).click();await q('.seg button').nth(2).click();
      assert.ok(await mine.isHidden() && await shared.isVisible());
      await openSplit();await check.check();await review.click();
      const button = await sh('.weekShareSend').elementHandle();
      await p.evaluate(()=>localStorage.setItem('pn-food-diary','{}'));
      await button.evaluate(n=>n.click());
      await p.locator('.weekSharePreview').waitFor({state:'detached'});
      assert.deepEqual(await sent(),[{text}]);
      ok(!p.errs.length,lang+' · divisão descartada ao sair e envio bloqueado se outra janela mudar o perfil');
    } finally { await p.context().close(); }
  }
};
