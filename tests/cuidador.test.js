// Resumo temporário. Dados fictícios e APIs de envio e de cópia substituídas.
const { state, open, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  const date = '2026-12-19', before = '2026-12-18', time = new Date(date + 'T15:15:00Z');
  const start = async (lang, extra = {}) => {
    const st = state({ lang, nuvemVoice:false, sleepGrants:[{baby:'b1', version:1, at:1}] }, 1);
    const b = st.babies[0], row = { ...b.log[0], note:'PESSOAL', reaction:true, checked:true };
    b.log = [
      { ...row, id:'a', food:'apple', date:before, meal:'lunch' },
      { ...row, id:'b', food:'banana', date:before, meal:'dinner' },
      { ...row, id:'c', food:'pear', date, meal:'breakfast' },
      { ...row, id:'d', food:'pear', date, meal:'breakfast' },
      { ...row, id:'e', food:'carrot', date:'2026-12-17' }
    ];
    b.notes = { [date]:'CADERNO' };
    const sleep = (id, day, a, end) => ({ id, start:Date.parse(day+'T'+a+':00Z'), end:Date.parse(day+'T'+end+':00Z'),
      fromOffset:0, toOffset:0 });
    b.sleep = [sleep('s1', before, '14:30', '15:15'), sleep('s2', before, '16:20', '17:00'),
      sleep('s3', date, '12:30', '13:45')];
    if (extra.noSleep) { delete st.sleepGrants; b.sleep = []; }
    st.babies.push({ ...state({},0).babies[0], id:'b2', name:'OUTRO' });
    if (extra.second) st.current = 'b2';
    const p = await open(browser, base, { st, time, wait:600, health:!extra.paused,
      ctx:{ viewport:{ width:320, height:667 }, reducedMotion:'reduce', timezoneId:'Europe/Lisbon' },
      init:`HTMLMediaElement.prototype.play=async()=>{};
        localStorage.setItem('pn-frase-dia','2026-12-19');
        window.careOut=0;
        Object.defineProperty(navigator,'share',{ value:async()=>careOut++ });
        Object.defineProperty(navigator,'clipboard',{ value:{ writeText:async()=>careOut++ } });` });
    p.setDefaultTimeout(7500);
    await p.locator('.whandle').click();
    await p.locator('.wmore .familyOpen').click();
    await p.locator('.familyNote').fill('RECADO');
    await p.locator('.careNowOpen').click();
    return p;
  };
  for (const [lang, heading] of Object.entries({pt:'Quem vai cuidar agora?', es:'¿Quién se queda ahora con el bebé?',
    en:'Who’s looking after the baby now?', fr:'Qui prend le relais ?'})) {
    const p = await start(lang);
    try {
      const old = await saved(p), tap = s => p.locator(s).click(), panel = p.locator('.careNow');
      const [pear, banana, apple, carrot] = await p.evaluate(l =>
        ['pear','banana','apple','carrot'].map(k => DiaryFoods.name(DiaryFoods.byId.get(k),l)),lang);
      const review = p.locator('.careNowPreview');
      const veil = await p.locator('#sheet').evaluate(d => getComputedStyle(d,'::backdrop').backgroundColor);
      ok(['rgb(232, 223, 211)','rgb(33, 27, 24)'].includes(veil), lang+' · fundo opaco oculta o nome e o diário');
      ok(await p.locator('#sheet h2:focus').innerText() === heading && await p.locator('.careNowShow').isDisabled() &&
        !await p.locator('.careNow [aria-pressed=true]').count() && !await p.locator('.familyNote').count(),
        lang+' · só no aparelho, com foco e sem escolhas prévias');
      await tap('.careNowSleep'); await tap('.careNowShow');
      const sleep = await review.innerText();
      ok(['12:30','13:45','1 h 15 min','16:20','17:00'].every(t => sleep.includes(t)) &&
        !/14:30|15:15/.test(sleep) && !sleep.includes(pear) && !await p.locator('.familyShare,.familyCopy').count(),
        lang+' · só sono autorizado e terminado nas 24 h, sem controlos de envio');
      await tap('.careNowEdit'); await tap('.careNowSleep'); await tap('.careNowMeals'); await tap('.careNowShow');
      const food = await review.innerText();
      ok(food.split(pear).length===2 && !food.includes(banana) && !food.includes(apple) && !food.includes('12:30'),
        lang+' · refeições sem duplicados, exclui o dia do limite sem confirmação');
      await tap('.careNowEdit'); await tap('.careNowSleep');
      await p.locator('.careNowMeal').first().focus(); await p.keyboard.press('Enter');
      await tap('.careNowShow');
      const both = await review.innerText();
      ok(both.includes(pear) && both.includes(banana) && both.includes('13:45') && !both.includes(apple) &&
        !both.includes(carrot) && !/RECADO|PESSOAL|Tomás|OUTRO|CADERNO|undefined/.test(await panel.innerText()) &&
        await panel.evaluate(el => el.scrollWidth <= el.clientWidth + 1),
        lang+' · os dois grupos cabem a 320 px, sem notas, nomes ou períodos omitidos');
      await tap('.careNowEdit'); await tap('.careNowBack');
      ok(await p.locator('.familyNote').inputValue()==='RECADO' && await p.locator('.careNowOpen:focus').count()===1,
        lang+' · voltar preserva o rascunho do resumo manual e o foco');
      await tap('.careNowOpen'); await tap('.careNowMeals'); await tap('.careNowShow');
      await p.evaluate(()=>window.dispatchEvent(new StorageEvent('storage',{ key:'pn-health-v1-b1' })));
      ok(!await panel.count() && !await review.count() && await p.evaluate(()=>careOut===0) &&
        JSON.stringify(old)===JSON.stringify(await saved(p)) && !p.errs.length,
        lang+' · mudança de autorização fecha a vista sem gravar, copiar ou enviar');
    } finally { await p.context().close(); }
  }
  for (const extra of [{ second:true },{ paused:true },{ noSleep:true }]) {
    const p = await start('pt', extra);
    try {
      if (extra.noSleep) {
        ok(await p.locator('.careNowSleep').isDisabled() && await p.locator('.careNowMeals').isEnabled(),
          'Sem sono disponível ainda é possível selecionar refeições');
        await p.locator('.careNowMeals').click(); await p.locator('.careNowShow').click();
        await p.locator('.careNowClose').click();
        await p.locator('.careNowPreview').waitFor({state:'detached'});
        ok(!await p.locator('.careNow').count() && !p.errs.length, 'Fechar elimina a vista e a seleção');
      } else {
        ok(!await p.locator('.careNowShow,.careNowPreview').count() && await p.locator('.careNowBack').isVisible() &&
           !p.errs.length, extra.second?'Perfil vazio não usa dados de outro bebé':'Saúde em pausa sem acesso ao resumo');
      }
    } finally { await p.context().close(); }
  }
};
