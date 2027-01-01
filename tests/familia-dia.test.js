const { state, open, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  const time = new Date('2026-03-30T12:05:00Z');
  const make = async (lang, extra = {}) => {
    const st = state({lang, nuvemVoice:false, sleepGrants:[{baby:'b1', version:1, at:1}]}, 1);
    const b = st.babies[0];
    const row = { ...b.log[0], note:'PESSOAL', checked:true };
    b.birth = '2025-03-12';
    b.log = [
      { ...row, id:'prev', food:'apple', date:'2026-03-23' },
      { ...row, id:'a', food:'apple', date:'2026-03-29' },
      { ...row, id:'b', food:'carrot', date:'2026-03-29' },
      { ...row, id:'c', food:'apple', date:'2026-03-29' },
      { ...row, id:'d', food:'pear', meal:'dinner', date:'2026-03-29' },
      { ...row, id:'e', food:'potato', meal:'', date:'2026-03-27' }
    ];
    b.notes = {'2026-03-29':'RESERVADO'};
    b.sleep = [
      {id:'z1',start:Date.parse('2026-03-28T22:00:00Z'),end:Date.parse('2026-03-29T05:30:00Z'),fromOffset:0,toOffset:-60},
      {id:'z2',start:Date.parse('2026-03-29T10:00:00Z'),end:Date.parse('2026-03-29T10:45:00Z'),fromOffset:-60,toOffset:-60},
      {id:'z3',start:Date.parse('2026-03-26T14:00:00Z'),end:Date.parse('2026-03-26T15:00:00Z'),fromOffset:0,toOffset:0}
    ];
    st.babies.push({ ...state({},0).babies[0], id:'b2', name:'OUTRO' });
    if (extra.second) st.current = 'b2';
    const p = await open(browser, base, { st, time, wait:350, health:!extra.paused,
      init:"localStorage.setItem('pn-descanso', '1')",
      ctx:{ reducedMotion:'reduce', timezoneId:'Europe/Lisbon', viewport:{width:320,height:667} } });
    p.setDefaultTimeout(9000);
    await p.locator('#tabs button').nth(-2).click();
    await p.locator('.familyRecapOpen').click();
    await p.locator('#sheet[open] .familyRecap').waitFor();
    return p;
  };
  for (const [lang, heading] of Object.entries({pt:'Dia a dia',es:'Día a día',en:'Day by day',fr:'Jour par jour'})) {
    const p = await make(lang);
    try {
      const before = await saved(p), f = p.locator('.familyRecap'), toggle = f.locator('.familyDayOpen');
      const detail = f.locator('.familyDayBody'), date = day => f.locator('.familyDay[data-day="2026-03-'+day+'"]');
      const names = await p.evaluate(l=>['apple','carrot','pear','potato'].map(id=>DiaryFoods.name(DiaryFoods.byId.get(id),l)),lang);
      ok((await toggle.innerText()).includes(heading) && !await f.locator('.familyDaily').isVisible(), lang+' · dia a dia opcional');
      await f.locator('.familyChoice').first().click();
      await toggle.click();
      ok(await f.locator('.familyDay').count()===7 && await f.locator('.familyDay.hasLogs').count()===3 &&
        await date(29).getAttribute('aria-pressed')==='true' && !(await date(28).getAttribute('aria-label')).includes('undefined'),
        lang+' · último dia preenchido e indicações de registo');
      const foods = await detail.locator('.familyDayMeals li span').allTextContents();
      ok(foods.join('|')===names[0]+', '+names[1]+'|'+names[2] &&
        (await detail.locator('.familyDayNew span').innerText()).split(', ').sort().join()===names.slice(1,3).sort().join(),
        lang+' · refeições agrupadas, sem duplicados e primeiras provas desse dia');
      const sleep = await detail.locator('.familyDaySleep').innerText();
      ok(['22:00','06:30','11:00','11:45','8 h 15 min'].every(clock=>sleep.includes(clock)) &&
        !/OUTRO|PESSOAL|RESERVADO|undefined/.test(await f.textContent()),
        lang+' · horas do despertar e horas decorridas com mudança de hora, sem notas');
      await date(30).click();
      ok(!await detail.locator('ul,.familyDayNew,.familyDaySleep').count() &&
        (await detail.locator('p').innerText()).length>5, lang+' · dia sem registos');
      await date(27).focus(); await p.keyboard.press('Enter');
      ok((await detail.locator('.familyDayMeals li span').innerText())===names[3] && !await detail.locator('.familyDaySleep').count(),
        lang+' · teclado e alimento sem refeição atribuída');
      await date(26).click();
      ok(!await detail.locator('.familyDayMeals,.familyDayNew').count() && (await detail.innerText()).includes('14:00') &&
        await f.locator('.familyChoice[aria-pressed=true]').count()===1 &&
        await f.evaluate(el=>el.scrollWidth<=el.clientWidth+1), lang+' · só sono, preserva a pausa e cabe a 320 px');
      await f.locator('.familyPeriod').first().click();
      await toggle.click();
      ok(await date(23).getAttribute('aria-pressed')==='true' && !(await date(29).count()) &&
        !await detail.locator('.familyDaySleep').count() && JSON.stringify(before)===JSON.stringify(await saved(p)) && !p.errs.length,
        lang+' · semana anterior independente e diário intacto');
      await p.evaluate(()=>{localStorage.removeItem('pn-health-v1-b1');window.dispatchEvent(new StorageEvent('storage',{key:'pn-health-v1-b1'}));});
      ok(!await p.locator('.familyRecap').count() && !p.errs.length,lang+' · retirar a autorização noutro separador fecha a vista');
    } finally { await p.context().close(); }
  }
  for (const extra of [{second:true},{paused:true}]) {
    const p=await make('pt',extra);
    try {
      ok(!(await p.locator('.familyDayOpen,.familyDaily,.familyDayBody').count()) && !p.errs.length,
        extra.paused?'Dia a dia indisponível com autorização em pausa':'Não mistura o histórico de bebés');
    } finally {await p.context().close();}
  }
};
