// O volume comido não responde pelo gosto nem pelas reações. Apenas refeições fictícias.
const { open, state, saved, ok } = require('./lib');
const { session, say } = require('./voz-lib');
const assert = require('node:assert/strict');

module.exports = async ({ browser, base }) => {
  const time = new Date('2026-12-15T16:30:00Z');
  const log = async p => (await saved(p)).babies[0].log;
  const opts = { time, ctx: { reducedMotion: 'reduce', viewport: { width: 375, height: 667 } } };
  const p = await open(browser, base, { ...opts, st: state({ nuvemVoice: false }, 0), wait: 450,
    init: `window.sons=0; HTMLMediaElement.prototype.play=async()=>{sons++};
      localStorage.setItem('pn-frase-dia','2026-12-15');
      delete window.SpeechRecognition; delete window.webkitSpeechRecognition;` });
  try {
    p.setDefaultTimeout(7500);
    const cases = await p.evaluate(() => {
      const nv = DiaryNuvem, foods = DiaryFoods.foods;
      const start = [{ meal: 'lunch', daysAgo: 0, items: [{ id:'pear', like:null, reaction:null }] }];
      const answer = (s, groups=start) => nv.reviseMeals(s, groups, foods);
      const only = ['Comeu pouco', 'Só provou', 'Comeu metade', 'Comeu tudo'].map(s => {
        const x=answer(s)?.groups?.[0].items[0];
        return [x?.amount, x?.like, x?.reaction, nv.parse('Ao almoço ' + s + ' de pera', foods).items[0]?.like];
      });
      const first=answer('Comeu pouco, mas adorou e não teve reação').groups;
      const replaced=answer('Troca pera por banana',first)?.groups?.[0].items[0];
      const two=answer('Acrescenta banana',first).groups;
      const unscoped=answer('Comeu tudo',two);
      const scoped=answer('Comeu metade da banana, mas não gostou e não teve reação',two)?.groups?.[0].items;
      const localized=['pt','es','en','fr'].every(k=>Object.keys(DiaryI18n[k].amountLabels).length===4);
      return {only,replaced,ambiguous:unscoped?.ask,scoped,localized};
    });
    ok(cases.only.every(([a,l,r,parsed],i)=>a===['little','taste','part','all'][i] && l===null && r===null && parsed===null),
      'quatro quantidades sem deduzir gosto nem reação');
    ok(cases.replaced?.id==='banana' && !cases.replaced.amount && cases.replaced.like===null && cases.replaced.reaction===null &&
      cases.ambiguous && cases.scoped?.[0].amount==='little' && cases.scoped[1].amount==='part' && cases.scoped[1].like===-1,
      'ao substituir, acrescentar ou corrigir, a quantidade fica só no alimento certo');
    ok(cases.localized,'rótulos de quantidade nas quatro línguas');
    await p.locator('.wempty').click();
    await p.locator('[data-start=meal]').click();
    await p.locator('.quickDemo .writeMeal').click();
    const card=p.locator('.cvcard.up');
    const send = async text => {
      const field = await card.count() ? card.locator('.nvcorrection input') : p.locator('.cvpanel .nvtype input');
      await field.fill(text); await field.press('Enter');
    };
    await send('Ao almoço comeu pera');
    await card.waitFor();
    await send('Comeu pouco, mas adorou e não teve reação');
    await card.locator('.nvsave:enabled').waitFor();
    ok(await card.locator('.mealAmount').inputValue()==='little' && !(await log(p)).length,
      'resposta por escrito pronta para rever, ainda sem gravar');
    await send('Sim');
    await card.waitFor({state:'hidden'});
    const [item]=await log(p);
    ok(item.food==='pear' && item.amount==='little' && item.like===1 && item.checked && !item.reaction,
      'um sim confirma a quantidade e o gosto positivo');
    await p.locator('.zback').click();
    await p.locator('.cvpanel').waitFor({ state: 'detached' });
    await p.locator('.foryou').dispatchEvent('click');
    await p.locator('.resumeDay .startlink').first().click();
    await p.locator('.dayfull .entry .del').first().click();
    assert.equal(await p.locator('#sheet .mealAmount').inputValue(),'little');
    await p.locator('#sheet textarea').fill('Ensaio');
    await p.locator('#sheet .btnrow .primary').click();
    const updated=(await log(p))[0];
    ok(updated.amount==='little' && updated.note==='Ensaio' && !p.errs.length && await p.evaluate(()=>!sons),
      'editar a nota mantém a quantidade sem ativar áudio');
    await p.reload();
    const same=await p.evaluate(()=>{
      const groups=['lunch','snack'].map(meal=>({meal,daysAgo:0,items:[{id:'pear',like:null,reaction:null}]}));
      const edited=DiaryNuvem.reviseMeals('Ao lanche comeu pouco de pera',groups,DiaryFoods.foods)?.groups;
      return edited && !edited[0].items[0].amount && edited[1].items[0].amount==='little';
    });
    ok(same && (await log(p))[0].amount==='little','sobrevive à reabertura e distingue o mesmo alimento em refeições diferentes');
  } finally { await p.context().close(); }
  const q = await session(browser, base, { ...opts, path:'?companhia=local', st:state({ nuvemVoice:true, since:'2026-12-14' },0) });
  try {
    const card=q.locator('.cvcard.up'), save=card.locator('.nvsave');
    await say(q,'Ao almoço comeu pouco de pera, mas adorou e não teve reação');
    ok(await save.isEnabled() && await card.locator('.mealAmount').inputValue()==='little' && !(await log(q)).length,
      'voz simulada reconhece os três detalhes na primeira frase');
    await say(q,'Sim');
    await say(q,'Ao lanche comeu banana');
    await say(q,'Adorou, mas comeu pouco e não teve reação');
    ok(await save.isEnabled() && (await log(q)).length===1,'ordem inversa por voz aguarda a confirmação');
    await say(q,'Sim');
    await say(q,'Ao jantar comeu tudo de maçã');
    await say(q,'Sim');
    ok(await save.isDisabled() && (await log(q)).length===2,'nem a quantidade nem um sim antecipado completam o cartão');
    await say(q,'Gostou');
    ok(await save.isDisabled(),'falta indicar se houve reação');
    await say(q,'Teve reação');
    await say(q,'Sim');
    const rows=await log(q);
    ok(rows.length===3 && rows.every(e=>e.checked && e.like===1) && rows[0].amount==='little' && rows[1].amount==='little' &&
       rows[2].amount==='all' && rows[2].reaction && !q.errs.length && await q.evaluate(()=>!__call.overlap),
      'a reação positiva mantém-se independente da quantidade e do gosto');
  } finally { await q.context().close(); }
};
