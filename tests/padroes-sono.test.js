// Perfis fictícios. Intervalos pelo dia local do despertar, sem previsão ou gravações.
const { open, state, saved, ok } = require('./lib');
const { isDeepStrictEqual:same } = require('node:util');
const sample = () => {
  const row = (id, end, minutes=540, offset=0) => {
    const t=Date.parse('2026-12-'+end+':00Z');
    return {id,end:t,start:t-minutes*60000,fromOffset:offset,toOffset:offset};
  };
  return {
    sleepGrants:[{baby:'b1',version:1,at:1}],
    sleep:[
      row('a','30T07:30',570), row('b','29T13:45',75),
      row('c','29T06:35',545), row('d','28T07:10',550),
      row('e','26T08:15',570), row('f','24T06:10',540),
      row('g','23T07:00',360)
    ]
  };
};
module.exports = async ({browser,base}) => {
  const time=new Date('2026-12-30T12:15:00Z');
  const diary=async p=>{
    await p.locator('.whandle').waitFor();
    if (await p.locator('.wmore').evaluate(el=>el.inert)) await p.locator('.whandle').click();
    await p.locator('.wmore .sleepOpen').click();
    await p.locator('.sleepBox').waitFor();
  };
  for (const [lang,width,label] of [['pt',390,'Ritmo do sono'],['en',390,'Sleep patterns'],
    ['fr',320,'Rythme de sommeil'],['es',375,'Ritmo de sueño']]) {
    const fixture=sample(), st=state({lang,nuvemVoice:false,sleepGrants:fixture.sleepGrants},0);
    st.babies[0].sleep=fixture.sleep;
    const p=await open(browser,base,{st,time,wait:280,
      ctx:{locale:lang,viewport:{width,height:700},colorScheme:lang==='en'?'dark':'light',reducedMotion:'reduce'}});
    try{
      const check=(v,desc)=>ok(v,lang+' · '+desc);
      const q=sel=>p.locator(sel), toggle=q('.sleepPattern'), card=q('.sleepPatternBody');
      const day=d=>card.locator('[data-day="2026-12-'+d+'"]');
      const before=await saved(p);
      await diary(p);
      check((await toggle.innerText()).includes(label) && !await card.isVisible(),'nome local e resumo fechado');
      await toggle.press('Enter');
      check(await card.isVisible() && await toggle.getAttribute('aria-expanded')==='true','abertura pelo teclado');
      check(await card.locator('.sleepPatternDay').count()===7 && !(await day(23).count()) &&
        await day(30).getAttribute('aria-pressed')==='true','sete datas até ao dia escolhido');
      check((await toggle.innerText()).includes('5 / 7') && await day(27).locator('b').innerText()==='—' &&
        await day(27).locator('.sleepPatternTrack').textContent()==='' &&
        await card.locator('.sleepPatternPeriod b').innerText()==='9 h 30 min','só os dias observados contam para a média');
      check(await day(29).locator('b').innerText()==='10 h 20 min','sesta e noite no dia de acordar');
      const obs=await card.locator('.sleepPatternObservation').innerText();
      check(obs.includes('4')&&obs.includes('5')&&obs.includes('06:00')&&obs.includes('07:59'),'uma ocorrência por dia com dados');
      check(await card.evaluate(node=>[node,...node.querySelectorAll('button')].every(e=>e.scrollWidth<=e.clientWidth+1&&e.clientHeight>=44)),'sem corte horizontal e botões acessíveis');
      await day(29).click();
      check(await q('.sleepHero strong').innerText()==='10 h 20 min'&&!await card.isVisible(),'dia aberto a partir do gráfico');
      await toggle.click();
      check(!await day(30).count()&&await day(23).count()===1,'janela acompanha a data');
      await toggle.press('Space');
      check(!await card.isVisible()&&same((await saved(p)).babies,before.babies)&&!p.errs.length,'comparar preserva o diário');
      if(lang==='pt'){
        await q('.sleepPrivacy summary').click();await q('.sleepStop').click();
        check(!await toggle.count()&&await q('.sleepRow').count()===2,'retirar autorização oculta o novo resumo e conserva o histórico');
      }
    }finally{await p.context().close();}
  }

  const original=sample().sleep[0];
  const end=Date.parse('2026-12-29T23:10:00Z');
  const shifted={...original, start:end-75*60000,end,fromOffset:0,toOffset:-60};
  for(const [type,rows] of [['vazio',[]],['fuso',[shifted]],['sem autorização',[original]],['empate',[
    ...sample().sleep.filter(r=>['a','c','d'].includes(r.id)),
    {...original,id:'tie',start:Date.parse('2026-12-28T08:00:00Z'),end:Date.parse('2026-12-28T17:10:00Z')}
  ]]]){
    const st=state({nuvemVoice:false,sleepGrants:type==='sem autorização'?[]:sample().sleepGrants},0);
    st.babies[0].sleep=rows;
    const p=await open(browser,base,{st,time,wait:250,ctx:{reducedMotion:'reduce'}});
    try{
      await diary(p);
      if(type==='sem autorização'){
        ok(!await p.locator('.sleepPattern').count()&&await p.locator('.sleepRow').count()===1,'sem consentimento deste perfil não se calcula um padrão');
        continue;
      }
      await p.locator('.sleepPattern').click();
      const card=p.locator('.sleepPatternBody');
      if(type==='vazio')ok(!await card.locator('.sleepPatternObservation,.sleepPatternPeriod b').count() &&
        await card.locator('.sleepPatternDay b',{hasText:'—'}).count()===7,'sem entradas, sem médias ou tendência');
      if(type==='fuso')ok(await card.locator('[data-day="2026-12-30"] b').innerText()==='1 h 15 min'&&
        !(await card.locator('.sleepPatternObservation').innerText()).includes(':'),'fuso de fim define a data e o tempo decorrido não muda');
      if(type==='empate')ok(!(await card.locator('.sleepPatternObservation').innerText()).includes('06:00'),'dois máximos empatados não inventam um horário');
    }finally{await p.context().close();}
  }
};
