// Resumo manual. Só dados fictícios, com a partilha e a área de transferência substituídas.
const { open, state, saved, ok } = require('./lib');
module.exports = async ({browser,base}) => {
  const date='2026-12-19', time=new Date(date+'T15:15:00Z');
  const st=state({nuvemVoice:false},0), baby=st.babies[0];
  const entry={food:'pear',id:'pera',date,meal:'lunch',note:'NOTA-PRIVADA',amount:'little',like:1,reaction:true,checked:true};
  baby.log=[entry,{...entry,id:'ban',food:'banana',meal:'snack',checked:false,reaction:false,like:null,amount:''},
    {...entry,id:'outro',food:'apple',meal:'snack',date:'2026-12-18'}];
  baby.notes[date]='CADERNO-PRIVADO';
  st.babies.push({...baby,id:'b2',name:'Outro perfil',log:[{...entry,id:'cen',food:'carrot'}]});
  const silent="HTMLMediaElement.prototype.play=async()=>{};localStorage.setItem('pn-frase-dia','2026-12-19');";
  const ctx={reducedMotion:'reduce',viewport:{width:375,height:667}};
  const shoot=async (p,name)=>{
    if (process.env.PN_FAMILY_SHOTS) await p.screenshot({path:process.env.PN_FAMILY_SHOTS+'/'+name+'.png',scale:'css'});
  };
  const p=await open(browser,base,{st,time,ctx,wait:550,init:silent+`
    window.shared=[]; window.copied=[];
    Object.defineProperty(navigator,'share',{value:async data=>{shared.push(data);throw new DOMException('Cancel','AbortError')}});
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{copied.push(text)}}});
  `});
  try {
    p.setDefaultTimeout(5800);
    const tap=s=>p.locator(s).click(), value=()=>p.locator('.familyPreview').inputValue();
    const counts=()=>p.evaluate(()=>[shared.length,copied.length].join());
    await tap('.whandle');
    await p.locator('.wmore .familyOpen').waitFor();
    await shoot(p,'Hoje');
    await tap('.wmore .familyOpen');
    ok(await p.locator('.familyPick[aria-pressed=true]').textContent()==='Lanche' &&
      !await p.locator('.familyHealth input').isChecked(),'só a última refeição e sem reações por defeito');
    await tap('.familyReview');
    let text=await value();
    ok(/banana/i.test(text) && !/pera|NOTA|CADERNO|Tomás|cenoura|maçã|possível|confirmar/i.test(text) && await counts()==='0,0',
      'prévia local, sem nome, outro bebé, outro dia, desabafos ou informação sobre reações');
    await tap('.familyEdit'); await tap('.familyPick >> nth=0');
    await p.locator('.familyNote').fill('A sopa ficou no frigorífico.');
    await shoot(p,'Escolher');
    await tap('.familyHealth input'); await tap('.familyReview');
    text=await value();
    ok(/pera · comeu pouco · gostou · possível reação/i.test(text) && /banana · reação por confirmar/i.test(text) &&
      /frigorífico/.test(text) && !/NOTA|CADERNO|Tomás|cenoura|maçã/i.test(text),'só os campos escolhidos, distinguindo reação possível e desconhecida');
    await shoot(p,'Rever');
    await tap('.familyShare');
    ok(await p.evaluate(t=>JSON.stringify(shared)===JSON.stringify([{text:t}])&&!copied.length,text) &&
      await p.locator('.familyPreview').isVisible(),'a partilha simulada contém exatamente a revisão e cancelar não copia');
    await tap('.familyCopy');
    ok(await p.evaluate(t=>copied[0]===t,text) && !JSON.stringify(await saved(p)).includes('frigorífico'),
      'a cópia explícita usa a revisão e o recado não fica gravado');
    await tap('#sheet .sheethead .x');
    await p.locator('.familySummary').waitFor({state:'detached'});
    await tap('.wmore .wday'); await tap('#sheet .familyOpen');
    ok(!await p.locator('.familyNote').inputValue(),'a ficha do dia abre um recado novo');
    await tap('.familyReview');
    await p.evaluate(()=>window.dispatchEvent(new StorageEvent('storage',{key:'pn-food-diary'})));
    ok(!await p.locator('.familyPreview').count() && await counts()==='1,1','a mudança do diário invalida a prévia anterior');
    await p.reload({waitUntil:'domcontentloaded'});
    await p.locator('#isleWorld .islenv').waitFor();
    await p.waitForTimeout(620);
    const ask=async phrase=>{
      await p.locator('#isleWorld .islenv').dispatchEvent('click');
      await p.locator('.cvpanel').waitFor();
      if (!await p.locator('.cvpanel .nvtype input').isVisible()) await tap('.cvpanel .montewrite');
      const input=p.locator('.cvpanel .nvtype input');
      await input.fill(phrase); await input.press('Enter');
      await tap('.nvFamily');
    };
    await ask('Resumo para a família');
    await p.locator('.familyNote').waitFor();
    ok(await counts()==='0,0','a Nuvem abre o resumo sem enviar nada');
    await tap('#sheet .sheethead .x'); await p.waitForTimeout(550);
    await ask('Jantar em família em 15 minutos para 3 adultos');
    ok(await p.locator('.familyMealTime').inputValue()==='15' && await p.locator('.familyMealAdults').inputValue()==='3',
      'a Nuvem passa o tempo e o número de adultos ao jantar');
  } finally { await p.context().close(); }
  for(const lang of ['en','es','fr']) {
    const other=state({lang,nuvemVoice:false},1);
    other.babies[0].log[0].date='2026-12-17';
    const q=await open(browser,base,{st:other,time,health:false,ctx,wait:450,init:silent+`
      for(const key of ['share','clipboard'])Object.defineProperty(navigator,key,{value:undefined});
    `});
    try{
      q.setDefaultTimeout(4800);
      await q.locator('.whandle').click(); await q.locator('.wmore .familyOpen').click();
      ok(await q.locator('.familyReview').isDisabled() && !await q.locator('.familyHealth').count(),lang+' · dia vazio, sem consentimento');
      await q.locator('.familyNote').fill('Olá <b>123</b>');
      await q.locator('.familyReview').click(); await q.locator('.familyCopy').click();
      ok(await q.locator('.familyPreview').evaluate(e=>e.selectionEnd===e.value.length && e.selectionStart===0 && e.value.includes('<b>123</b>')) &&
        !(await q.locator('.familyShare').count()) && await q.evaluate(()=>document.querySelector('#sheetBody').scrollWidth<=document.querySelector('#sheetBody').clientWidth+1),
        lang+' · só texto selecionável com as APIs de partilha desligadas, sem corte lateral');
    } finally { await q.context().close(); }
  }
};
