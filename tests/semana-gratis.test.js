// A amostra de compras não é um plano. Uma semana real respeita a idade,
// as restrições e a data no momento de cada gravação, mesmo após perder acesso.
const { open, state, saved, ok } = require('./lib');
const assert = require('node:assert/strict');

module.exports = async ({ browser, base }) => {
  const mon = '2026-12-14', next = '2026-12-21', time = new Date('2026-12-15T12:15:00Z');
  for (const [lang,width] of [['pt',390],['es',375],['en',390],['fr',320]]) {
    const st = state({ lang, nuvemVoice:false },0), child = st.babies[0];
    // Receitas pagas pré-existentes, uma delas na semana seguinte.
    Object.assign(child,{birth:'2026-06-05',plan:{[mon]:[30],[next]:[5]},log:[
      {id:'p1',date:'2026-12-09',food:'banana',meal:'lunch',reaction:true,like:0,note:'',checked:true,recipe:null}
    ]});
    const p = await open(browser,base,{st,time,wait:200,ctx:{locale:lang,viewport:{width,height:667},reducedMotion:'reduce'}});
    try {
      p.setDefaultTimeout(7500);
      const q = s=>p.locator('#view '+s), sh = s=>p.locator('#sheet[open] '+s);
      const entry = async()=>p.locator('#tabs button').nth(2).click();
      const segment = n=>q('.seg button').nth(n).click();
      const baby = async()=>(await saved(p)).babies[0];
      const first = await baby();
      const fitting = () => p.evaluate(()=>[...document.querySelectorAll('#view,.freeWeekHead,.freeWeekStart,.freeWeekBar,.pday,.shoppingCard,.planOverview')]
        .every(e=>e.clientWidth === 0 || e.scrollWidth<=e.clientWidth+1));
      await entry();
      await q('.freeWeekStart').click();
      ok(await q('.pday').count()===7 && await q('.freeWeekOmitted').isVisible() && !await q('.pday .recipe,.wnav').count() && await fitting(),
        lang+' · só esta semana, sem remover ou expor as receitas Premium antigas');
      await q('.freeWeekPreview').click();
      await sh('.samplePlan').waitFor();
      await sh('.freeWeekStart').click();
      assert.deepEqual((await baby()).plan, first.plan);
      await q('.planSuggest').click();
      const updated=await baby();
      const ids=Object.entries(updated.plan).filter(([date])=>date!==next).flatMap(([,a])=>a).filter(id=>id!==30);
      const valid=await p.evaluate(ids=>ids.every(id=>{
        const r=DiaryRecipes.list[id];return r.min<=6 && !r.foods.includes('banana');
      }),ids);
      ok(ids.length>1 && valid && updated.plan[mon].includes(30) && updated.plan[next][0]===5 && await fitting(),
        lang+' · sugestões reais só de receitas da idade sem o alimento com reação');
      await q('.planGroceries').click();
      const checklist=q('.shoppingCard .shopline input');
      await checklist.first().check();
      const original=await baby();
      ok(original.bought.week===mon && original.bought.lines.length===1 && await fitting(), lang+' · compras guardadas na semana do perfil');
      await p.reload();
      await entry();
      await segment(2);
      ok(await checklist.first().isChecked() && !await q('.wnav').count(),lang+' · as marcas sobrevivem à reabertura');
      await segment(1);
      await q('.planClear').click();
      await sh('.confirmClear').click();
      const clean=await baby();
      assert.deepEqual(clean.plan,first.plan);
      assert.deepEqual(clean.log,first.log);
      ok(!clean.bought.lines.length && !p.errs.length,lang+' · a limpeza só retira as receitas livres e respetivas marcas');
      if (lang==='pt') {
        await q('.planAdd').first().click();
        const option=sh('.rlist .recipe').first();
        await option.waitFor();
        await p.clock.setFixedTime(new Date(next+'T12:15:00Z'));
        await option.click();
        assert.deepEqual((await baby()).plan, first.plan);
        ok(!p.errs.length,'pt · uma escolha pendente da semana anterior não escreve depois da mudança de data');
      }
    } finally { await p.context().close(); }
  }
};
