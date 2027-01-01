// A refeição sugerida usa apenas o catálogo local e o bebé ativo.
const { open, state, saved, ok, tapMap } = require('./lib');
const path = require('node:path');
const assert = require('node:assert/strict');

module.exports = async ({ browser, base }) => {
  const pageFor = async ({ lang = 'pt', width = 390, height = 844, premium = false, profile = {}, second = false, started = true }) => {
    const st = state({ lang, started, nuvemVoice: false }, 0);
    if (second) {
      st.babies[0].birth = '2026-11-11';
      st.babies.push({ ...st.babies[0], id: 'b2', name: 'Luz' }); st.current = 'b2';
    }
    const baby = st.babies.at(-1);
    Object.assign(baby, { birth: '2025-11-02', ilhaDeco: { map: 2, said: 99, items: [] } }, profile);
    const p = await open(browser, base, {
      st, time: new Date('2026-12-21T13:12:00Z'), wait: 220,
      ctx: { viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce', permissions: [] },
      init: "localStorage.setItem('pn-frase-dia','2026-12-21'); HTMLMediaElement.prototype.play=async function(){this.muted=true};" +
        (premium ? "localStorage.setItem('pn-account',JSON.stringify({paymentVerified:true,until:Date.now()+864e5*400}));" : '')
    });
    try {
      p.setDefaultTimeout(7500);
      await tapMap(p, 'cozinha');
      await p.locator('.roomall').tap();
      const entry = p.locator('.roombody .familyMealOpen');
      await entry.waitFor();
      const snap = async name => {
        if (process.env.JANTAR) {
          await p.evaluate(()=>document.fonts.ready);
          await p.waitForTimeout(280);
          await p.screenshot({path:path.join(process.env.JANTAR, name+'.png')});
        }
      };
      if (lang === 'pt' && second) await snap('receitas-pt');
      const before = (await saved(p)).babies;
      await entry.tap();
      const dish = p.locator('#sheet[open] .familyMealDish');
      await dish.waitFor();
      return { p, dish, before, snap, time:p.locator('.familyMealTime'), adults:p.locator('.familyMealAdults'),
        swap:p.locator('.familyMealSwap'), read:p.locator('.familyMealRecipe'),
        id: async () => dish.getAttribute('data-recipe') };
    } catch (e) { await p.context().close(); throw e; }
  };

  for (const [lang, width, height] of [['pt',390,844],['en',390,664],['es',375,667],['fr',320,568]]) {
    const {p,dish,before,snap,time,adults,swap,read,id} = await pageFor({lang,width,height,second:true});
    try {
      const first = await id();
      ok(await p.locator('.familyMealProfile').evaluate(x=>x.textContent.includes('Luz')) &&
        !!first && await dish.locator('h3').count() === 1 && await swap.isVisible(), lang+' · só uma sugestão para o bebé ativo');
      const title = await p.evaluate(([l,i])=>(l==='pt'?DiaryRecipes.list:DiaryRecipesI18n[l])[i].t,[lang,first]);
      ok(await dish.locator('h3').textContent() === title && await p.evaluate(() =>
        ['.roombody','#sheetBody','.familyMealControls'].every(s=>{const el=document.querySelector(s);return el.scrollWidth<=el.clientWidth+1;}) &&
        !/undefined|\bfalse\b/.test(document.querySelector('#sheet').innerText)), lang+' · ficha traduzida sem deslocação horizontal');
      await snap('base-'+lang);
      await swap.tap();
      const next = await id();
      ok(next !== first && await p.evaluate(i=>DiaryRecipes.list[i].min===6,next),lang+' · troca sem abrir receitas Premium');
      await adults.selectOption('1'); await time.selectOption('10');
      ok(await id() === null && !await read.isVisible() && !await swap.isVisible() && await dish.locator('.info').isVisible(),
        lang+' · se o tempo não chegar, sem receitas bloqueadas ou pedido de compra');
      await time.selectOption('20');
      ok(await id() !== null && await dish.innerText().then(s=>s.includes('1 adult')),lang+' · refeição para um adulto e o bebé');
      await dish.locator('summary').tap();
      const ingredients = await dish.locator('.ing li').allTextContents();
      const expected = await dish.locator('h3').textContent();
      await read.tap();
      ok(await p.locator('#sheet[open] .sheethead h2').textContent()===expected && await p.locator('#sheet .steps').isVisible(),
        lang+' · abre a preparação original');
      assert.deepEqual(await p.locator('#sheet .ing li').allTextContents(),ingredients);
      ok(ingredients.length>0,lang+' · as quantidades são as da receita original');
      assert.deepEqual((await saved(p)).babies,before);
      ok(!p.errs.length,lang+' · sem erros nem registos automáticos');
    } finally { await p.context().close(); }
  }

  const reaction = {id:'z1',meal:'lunch',date:'2026-12-19',food:'lentils',reaction:true,checked:true,note:'',like:null};
  const premium = await pageFor({premium:true,profile:{diet:'vegan',avoid:['milk','gluten'],log:[reaction]}});
  try {
    const {id,adults,time,dish,snap,p} = premium;
    await time.selectOption('45');
    ok(await id()==='43' && !await dish.locator('.familyMealYield').count(),'respeita a dieta e prefere uma ficha para a família');
    await snap('familia-pt');
    await adults.selectOption('5');
    ok(await id()==='51','cinco adultos e o bebé · só a ficha de família com tamanho suficiente');
    await premium.swap.tap();
    const dishFoods = await p.evaluate(i=>DiaryRecipes.list[i].foods,await id());
    ok(!dishFoods.includes('lentils') && !dishFoods.includes('chicken') && !dishFoods.includes('pasta'),
      'a troca mantém as reações, a dieta e as exclusões');
    await time.selectOption('10');
    ok(await id()===null,'a alternativa rápida de ovo fica fora da dieta');
    await snap('sem-prato-pt');
  } finally { await premium.p.context().close(); }

  // O único jantar de 10 minutos neste perfil é a omelete de espinafres.
  // A idade do prato e a exclusão de ovo são condições independentes.
  for (const [birth, months] of [['2026-03-20',9],['2025-12-22',11],['2025-12-21',12]]) {
    for (const avoid of [[],['egg']]) {
      const {p,id,time} = await pageFor({premium:true,profile:{birth,avoid}});
      try {
        await time.selectOption('10');
        const expected = months >= 12 && !avoid.length ? '29' : null;
        ok(await id()===expected, months+' meses · omelete de espinafres '+
          (expected ? 'disponível' : avoid.length ? 'fora das sugestões com exclusão de ovo' : 'fora das sugestões antes dos 12 meses'));
      } finally { await p.context().close(); }
    }
  }

  for (const profile of [{birth:''},{birth:'2026-09-11'}]) {
    const {p,id} = await pageFor({profile});
    try { ok(await id()===null,'sem sugestões antes da primeira fase ou com idade desconhecida'); }
    finally { await p.context().close(); }
  }
};
