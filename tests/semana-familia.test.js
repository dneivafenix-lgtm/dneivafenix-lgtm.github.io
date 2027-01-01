const { state, open, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  const time = new Date('2026-03-30T12:05:00Z');
  const make = async (lang, extra = {}) => {
    const st = state({ lang, nuvemVoice:false, sleepGrants:[{baby:'b1', version:1, at:1}] });
    const first = st.babies[0];
    first.marcos = [10];
    first.birth = '2025-02-10';
    first.log.forEach(e => { e.date = '2026-03-23'; e.note = 'RESERVADO'; });
    first.log.push({ ...first.log[0], id:'a', date:'2026-03-24', food:'potato' },
      { ...first.log[1], id:'b', date:'2026-03-24' }, { ...first.log[2], id:'c', date:'2026-03-30' });
    first.sleep = [{id:'s1', start:Date.parse('2026-03-23T21:40:00Z'), end:Date.parse('2026-03-24T05:10:00Z'), fromOffset:0, toOffset:0}];
    first.notes = {'2026-03-24':'RESERVADO'};
    st.babies.push({ ...state({},0).babies[0], id:'b2', name:'OUTRO' });
    if (extra.second) st.current = 'b2';
    const p = await open(browser, base, { st, time, wait:350, health:!extra.paused,
      init:"localStorage.setItem('pn-descanso', '1')",
      ctx:{ reducedMotion:'reduce', timezoneId:'Europe/Lisbon', viewport:{width:320,height:667} } });
    p.setDefaultTimeout(7000);
    await p.locator('#tabs button').nth(-2).click();
    return p;
  };
  for (const [lang, heading] of Object.entries({pt:'A semana da família',es:'La semana en familia',en:'Your family’s week',fr:'La semaine en famille'})) {
    const p = await make(lang);
    try {
      const before = await saved(p);
      await p.locator('.familyRecapOpen').click();
      const f = p.locator('#sheet[open] .familyRecap');
      await f.waitFor();
      ok((await p.locator('#sheet .sheethead h2').textContent()) === heading, lang + ' · título');
      ok((await f.locator('dd').allTextContents()).join() === '2,2,1' &&
        (await f.locator('.familyFirst time').getAttribute('datetime')) === '2026-03-24' &&
        (await f.locator('.familyMilestones').textContent()).includes('10'), lang + ' · dias, refeições distintas, primeira vez e marco');
      ok((await f.locator('.familySleep').count()) === 1 && !/OUTRO|RESERVADO|undefined/.test(await f.textContent()), lang + ' · sono no dia do despertar, sem notas nem outros perfis');
      await f.locator('summary').click();
      await f.locator('.familyChoice').last().click();
      ok((await f.locator('.familyPrompt').textContent()).length > 15 &&
        await f.evaluate(el => el.scrollWidth <= el.clientWidth + 1), lang + ' · pausa legível a 320 px');
      await f.locator('.familyPeriod').first().click();
      ok((await f.locator('dd').allTextContents()).join() === '1,1,9' &&
        !(await f.locator('.familySleep,.familyMilestones,.familyChoice[aria-pressed=true]').count()), lang + ' · semana anterior independente, mudança de hora');
      await f.locator('.familyChoice').first().click();
      await p.keyboard.press('Escape');
      await p.locator('.familyRecap').waitFor({state:'detached'});
      ok(JSON.stringify(before) === JSON.stringify(await saved(p)) && !p.errs.length, lang + ' · não muda o diário nem deixa a escolha no ecrã');
    } finally { await p.context().close(); }
  }
  for (const extra of [{second:true},{paused:true}]) {
    const p = await make('pt', extra);
    try {
      await p.locator('.familyRecapOpen').click();
      const f = p.locator('#sheet[open] .familyRecap');
      await f.waitFor();
      ok(!(await f.locator('dd,.familySleep,.familyMilestones').count()) &&
        (await f.locator('.familyChoice').count()) === 3 && !p.errs.length, extra.second ? 'Perfil sem registos' : 'Consentimento em pausa');
    } finally { await p.context().close(); }
  }
};
