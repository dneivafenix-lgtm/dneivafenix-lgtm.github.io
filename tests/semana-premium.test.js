const { open, state, ok } = require('./lib');

module.exports = async ({ browser, base }) => {
  for (const [lang, width, next, monday, plan] of [
    ['pt',390,'Próxima semana','segunda-feira','Exemplo de planeamento'],
    ['es',320,'Próxima semana','lunes','Ejemplo de planificación'],
    ['en',375,'Next week','Monday','Planning example'],
    ['fr',320,'Semaine prochaine','lundi','Exemple de planning']
  ]) {
    const st = state({ lang, nuvemVoice:false }, 0);
    st.babies[0].name='TestePrivado';
    st.babies[0].birth='';
    const p = await open(browser, base, {
      st, health:false, wait:350, time:new Date('2027-01-03T11:00:00Z'),
      ctx:{ viewport:{ width,height:640 }, reducedMotion:'reduce' },
      init:"localStorage.setItem('pn-descanso', '1')"
    });
    try {
      p.setDefaultTimeout(15000);
      await p.context().setOffline(true);
      await p.locator('#tabs button').last().click();
      const meta = await p.evaluate(lang => {
        const { list, stages } = window.DiaryRecipes, cfg = window.DiaryConfig.subscription;
        return { see:window.DiaryI18n[lang].subSee, ages:stages,
          rows:list.filter(r => r.meals.includes('lunch') || r.meals.includes('dinner')).map(r => ({
            min:r.min, minutes:parseInt(r.tempo,10),
            free:Array.isArray(cfg.freeRecipes) ? cfg.freeRecipes.includes(r.id) : r.min <= cfg.freeStage
          })) };
      },lang);
      const entry = p.getByRole('button',{name:meta.see,exact:true});
      const diary = () => p.evaluate(()=>localStorage.getItem('pn-food-diary'));
      const before = await diary();
      const card = p.locator('#sheet[open] .premiumCompare');
      const demo = card.getByRole('group',{name:new RegExp(plan)});
      const choices = demo.getByRole('button');
      const selected = () => choices.evaluateAll(buttons=>buttons.map(b=>b.getAttribute('aria-pressed')).join());
      const explanation = card.locator('.pvExplain');
      await entry.click();
      await card.locator('summary').click();
      ok(await choices.count() === 2 && await selected() === 'true,false' &&
        (await explanation.innerText()).length > 20 && await choices.evaluateAll(bs=>bs.every(b=>b.offsetHeight>=44 && b.type==='button')),
        lang+' · duas semanas com controlos acessíveis, começa pela atual');
      const following = await choices.last().locator('small').innerText();
      const current = await choices.first().locator('small').innerText();
      const parts = s => (s.match(/\d+/g)||[]).map(Number).join();
      ok(parts(current)==='28,3' && parts(following)==='4,10' && (await choices.last().textContent()).includes(next),
        lang+' · passagem de ano de segunda-feira a domingo');
      await choices.last().focus();
      await p.keyboard.press('Enter');
      const ahead = await explanation.innerText();
      ok(await selected()==='false,true' && ahead.includes(monday) && /Premium/.test(ahead),
        lang+' · distingue planear hoje de esperar por segunda-feira');
      const failed = await card.evaluate((box,meta)=>{
        const age=box.querySelector('.pvAge'),time=box.querySelector('.pvTime');
        const delta=box.querySelector('.pvDelta'),fail=[];
        const change=(e,value)=>{e.value=String(value);e.dispatchEvent(new Event('change'));};
        for(const m of [0,...meta.ages])for(const t of [0,10,15,20,30]){
          change(age,m);change(time,t);
          const pool=max=>meta.rows.filter(r=>(!m||r.min<=m)&&(!max||r.minutes<=max));
          const gain=max=>pool(max).filter(r=>!r.free).length;
          const expected=gain(t)?[gain(t)]:[];
          if(pool(t).length && t && t<30 && gain(30)>gain(t))expected.push(30,gain(30));
          const result=(delta.textContent.match(/\d+/g)||[]).map(Number);
          if(result.join()!==expected.join() || box.scrollWidth>box.clientWidth+1 ||
             (delta.textContent.trim()==='')!==(expected.length===0))fail.push([m,t]);
        }
        return fail;
      },meta);
      ok(!failed.length && await explanation.innerText()===ahead,
        lang+' · vantagem adicional e comparação até 30 minutos, sem duplicar pratos ou perder a semana');
      ok(!/TestePrivado|undefined|NaN|€|\bEUR\b/.test(await card.innerText()) &&
        await card.getByRole('status').count()===1&&await card.locator('select').count()===2,
        lang+' · sem identificação, preços ou campos de perfil');
      await choices.first().click();
      ok(await selected()==='true,false' && await explanation.innerText()!==ahead,lang+' · regressa ao exemplo gratuito');
      await choices.last().click();
      await p.locator('#sheet .skipPremium').click();
      await p.clock.setFixedTime(new Date('2027-01-04T11:00:00Z'));
      await entry.click();
      await card.locator('summary').click();
      ok(await selected()==='true,false' && await choices.first().locator('small').innerText()===following,
        lang+' · na segunda-feira seguinte o exemplo passa para a semana gratuita');
      await p.locator('#sheet .skipPremium').click();
      ok(await diary()===before && !p.errs.length && p.url()===base,lang+' · não altera o diário nem sai da app');
    } finally {await p.context().close();}
  }
};
