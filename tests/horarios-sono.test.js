// Os horários são uma leitura local. Não há sugestões, novos dados ou alterações aos perfis.
const { open, state, saved, ok } = require('./lib');
const { isDeepStrictEqual:same } = require('node:util');
const time = new Date('2026-12-30T12:15:00Z');
const row = (id, when, minutes, fromOffset = 0, toOffset = fromOffset) => {
  const end = Date.parse('2026-12-' + when + ':00Z');
  return { id, start:end - minutes * 60000, end, fromOffset, toOffset };
};
const week = [
  row('later','30T19:00',60), row('night','30T07:30',570),
  row('nap','29T13:45',75), row('eve','29T06:35',545),
  row('edge','24T00:00',120), row('past','23T10:00',55)
];
module.exports = async ({ browser, base }) => {
  const start = async (rows,lang='pt',width=390,grant=true) => {
    const st = state({lang,nuvemVoice:false,sleepGrants:grant ? [{baby:'b1',version:1,at:1}] : []},0);
    st.babies[0].sleep = rows;
    st.babies.push({...st.babies[0],id:'b2',name:'Sol',sleep:[row('other','28T11:10',45)]});
    st.sleepGrants.push({baby:'b2',version:1,at:1});
    const p = await open(browser,base,{st,time,wait:280,
      ctx:{locale:lang,viewport:{width,height:670},colorScheme:lang==='fr'?'dark':'light',reducedMotion:'reduce'}});
    await p.locator('.whandle').waitFor();
    if (await p.locator('.wmore').evaluate(el=>el.inert)) await p.locator('.whandle').click();
    await p.locator('.wmore .sleepOpen').click();
    await p.locator('.sleepBox').waitFor();
    if (grant) await p.locator('.sleepPattern').click();
    return p;
  };
  for (const [lang,width,label] of [['pt',390,'Horários'],['fr',320,'Horaires'],['es',375,'Horarios'],['en',390,'Times']]) {
    const p = await start(week,lang,width);
    try {
      const q = s=>p.locator(s), check=(yes,msg)=>ok(yes,lang+' · '+msg);
      const day = n=>q('.sleepHoursDay[data-wake="2026-12-'+n+'"]');
      const before = await saved(p);
      const show = q('.sleepModeHours'), total = q('.sleepModeTotals');
      check(await total.getAttribute('aria-pressed')==='true' && await show.innerText()===label &&
        !await q('.sleepHours').count(),'duração por omissão e horários só a pedido');
      await show.press('Enter');
      check(await show.getAttribute('aria-pressed')==='true' && !await q('.sleepPatternChart').count() &&
        await q('.sleepHoursDay').count()===7 && await q('.sleepHoursBar').count()===4 &&
        await day(28).locator('.sleepHoursEmpty').count()===1,'só períodos terminados do perfil atual e dos últimos sete dias');
      check(await day(30).getAttribute('aria-pressed')==='true' && await q('.sleepHoursEntry').count()===1 &&
        (await q('.sleepHoursEntry').innerText()).includes('9 h 30 min'),'último dia com dados selecionado');
      const geometry = await day(24).evaluate(btn=>{
        const track=btn.querySelector('.sleepHoursTrack').getBoundingClientRect();
        const bar=btn.querySelector('.sleepHoursBar').getBoundingClientRect();
        return Math.abs((bar.right-track.left)/track.width - 1/3)<0.01 && Math.abs(bar.width/track.width - 2/36)<0.01;
      });
      check(geometry,'barra contínua até à meia-noite do primeiro dia');
      await day(29).press('Space');
      const stamps = await q('.sleepHoursEntry time').evaluateAll(nodes=>nodes.map(el=>el.dateTime));
      check(stamps.join(',')==='2026-12-28T21:30,2026-12-29T06:35,2026-12-29T12:30,2026-12-29T13:45' &&
        (await q('.sleepHoursEntry strong').allTextContents()).join(',')==='9 h 5 min,1 h 15 min',
        'noite e sesta em ordem cronológica com os minutos exatos');
      check(await q('.sleepPatternBody').evaluate(el=>[el,...el.querySelectorAll('button')].every(b=>
        b.scrollWidth<=b.clientWidth+1&&b.clientHeight>=44)),'sem cortes e com alvos de toque de 44 px');
      await total.click(); await show.click();
      check(await day(29).getAttribute('aria-pressed')==='true' && same(await saved(p),before),
        'alternar mantém a escolha na folha sem gravar no diário');
      await day(27).click();
      check(!await q('.sleepHoursEntry').count() && !!await q('.sleepHoursDetail .fine').textContent(),'dia em branco sem preencher horários');
      await day(29).click(); await q('.sleepHoursOpen').click();
      check(await q('.sleepHero strong').innerText()==='10 h 20 min' && !await q('.sleepHours').count() &&
        !p.errs.length,'atalho abre o dia correto e descarta a escolha temporária');
    } finally { await p.context().close(); }
  }
  for(const [kind,rows] of [['offset',[row('flight','29T23:10',75,0,-60)]],
    ['long',[row('long','30T01:00',1440)]],['empty',[]],['noGrant',week]]) {
    const p=await start(rows,'pt',320,kind!=='noGrant');
    try {
      const q = s=>p.locator(s);
      if(kind==='noGrant') {
        ok(!await q('.sleepPattern, .sleepModeHours').count(),'a permissão de outro perfil nunca dá acesso ao gráfico');
        continue;
      }
      await q('.sleepModeHours').click();
      if(kind==='offset') {
        const txt = await q('.sleepHoursEntry').innerText();
        ok(txt.includes('21:55 UTC+00:00') && txt.includes('00:10 UTC+01:00') && txt.includes('1 h 15 min') &&
          await q('[data-wake="2026-12-30"] .sleepHoursDot').count()===1 && !await q('.sleepHoursBar').count(),
          'mudança de fuso mostra hora e desvio de cada ponta sem inferir a hora da transição');
        await q('.sleepPrivacy summary').click();await q('.sleepStop').click();
        ok(!await q('.sleepHours, .sleepModeHours').count(),'a retirada de permissão descarta o gráfico');
      }else if(kind==='long') {
        const bar=await q('.sleepHoursBar').evaluate(el=>[parseFloat(el.style.left),parseFloat(el.style.width)]);
        ok(Math.abs(bar[0]-100/48)<0.01 && bar[1]===50,'24 h atravessam o limite sem recorte');
      }else{
        ok(await q('.sleepHoursEmpty').count()===7 && !await q('.sleepHoursBar, .sleepHoursEntry').count(),
          'sem registos, sem horários ou médias');
      }
    } finally { await p.context().close(); }
  }
};
