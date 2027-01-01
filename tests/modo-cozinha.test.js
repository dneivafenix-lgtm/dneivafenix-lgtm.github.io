// Perfis fictícios, tempo controlado, bloqueio de ecrã simulado. Não é pedida qualquer permissão.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok } = require('./lib');
const startTime = Date.parse('2026-12-18T12:15:00Z');
const mock = () => {
  const calls = window.cookTest = { requests:0, releases:0, result:'ok' };
  const make = async type => {
    if (type !== 'screen') throw Error('tipo desconhecido');
    calls.requests++;
    if (calls.result === 'no') throw Error('indisponível');
    if (calls.result === 'later') await new Promise(resolve=>{ calls.finish=resolve; });
    const token = new EventTarget();
    token.release = async () => {
      token.released = true;
      calls.releases++;
      token.dispatchEvent(new Event('release'));
    };
    return token;
  };
  Object.defineProperty(navigator,'wakeLock',{value:navigator.language.startsWith('fr') ? undefined : { request:make }});
};
const fits = node => [node,node.closest('#sheetBody')].every(e=>e.scrollWidth<=e.clientWidth+1) && !/undefined|\[object Object\]/.test(node.innerText);

module.exports = async ({browser,base}) => {
  for (const [lang,width,height,label] of [['pt',390,844,'Modo Cozinha'],['es',375,667,'Modo cocina'],['en',390,664,'Cooking mode'],['fr',320,568,'Mode cuisine']]) {
    const st = state({lang,nuvemVoice:false},0);
    st.babies[0].birth = '2026-06-05';
    const p = await open(browser,base,{st,time:new Date(startTime),wait:120,init:'('+mock+')()',
      ctx:{locale:lang,viewport:{width,height},reducedMotion:'reduce',colorScheme:lang==='en'?'dark':'light'}});
    try {
      const q = sel => p.locator('#sheet[open] '+sel);
      await p.locator('#tabs button').nth(2).click();
      await p.locator('#view .rlist .recipe').first().click();
      const entry = q('.cookGuideOpen'), guide = q('.cookGuide');
      const steps = await q('.steps li').allTextContents(), ing = await q('.ing li').allTextContents();
      const name = await q('.sheethead h2').textContent(), before = await saved(p);
      await p.context().setOffline(true);
      ok(steps.length>=2 && (await entry.innerText()).includes(label),lang+' · acesso na ficha');
      await entry.click();
      const step = q('.cookGuideStep p'), next = q('.cookGuideNext'), prev = q('.cookGuidePrev');
      const clock = q('.cookClock'), start = q('.cookClockStart'), plus = q('.cookClockAdd'), wake = q('.cookWake');
      ok(await guide.evaluate(fits) && await prev.isDisabled() && await q('.sheethead h2').textContent()===name &&
        await step.innerText()===steps[0] && await p.evaluate(()=>!window.cookTest.requests),lang+' · primeiro passo, sem ativar o ecrã');
      await q('.cookGuideIngredients summary').click();
      ok(await guide.evaluate(fits) && same(await q('.ing li').allTextContents(),ing) && await q('.cookGuideIngredients .fine').count()>=2,
        lang+' · ingredientes da ficha e avisos');
      await q('.cookGuideIngredients summary').click();
      await plus.nth(1).click(); await plus.nth(0).click(); await start.click();
      await p.clock.setFixedTime(new Date(startTime+30000));
      await next.click(); await start.click();
      ok(await step.innerText()===steps[1] && await clock.innerText()==='01:00',lang+' · o tempo continua entre passos e pausa pelo relógio');
      await p.clock.setFixedTime(new Date(startTime+120000));
      await prev.click(); await start.click();
      ok(await step.innerText()===steps[0] && await clock.innerText()==='01:00',lang+' · voltar e retomar');
      await p.clock.setFixedTime(new Date(startTime+181000));
      await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
      ok(await clock.innerText()==='00:00' && await q('.cookGuideTimer.ended').count()===1 && await start.isDisabled(),lang+' · tempo terminado ao regressar');
      await q('.cookClockReset').click();
      await plus.last().click();
      ok(await clock.innerText()==='05:00' && !await q('.cookGuideTimer.ended').count(),lang+' · limpar e escolher um novo tempo');
      if (lang==='fr') {
        ok(await wake.isHidden() && await q('.cookGuide > .fine').isVisible(),lang+' · alternativa em equipamento sem suporte');
      } else {
        if (lang==='en') await p.evaluate(()=>{window.cookTest.result='no';});
        await wake.click();
        if (lang==='en') ok(await q('.cookGuide > .fine').isVisible() && await wake.getAttribute('aria-pressed')==='false',lang+' · pedido recusado');
        else ok(await wake.getAttribute('aria-pressed')==='true' && await p.evaluate(()=>window.cookTest.requests===1),lang+' · pedido por toque');
      }
      let complete=true;
      for (let i=1;i<steps.length;i++) {
        await next.click();
        complete = complete && (await step.innerText())===steps[i] && await guide.evaluate(fits);
      }
      ok(complete,lang+' · passos iguais à receita, sem excesso lateral');
      await next.click();
      ok(await entry.isVisible() && !await guide.count() && (await p.evaluate(()=>window.cookTest.releases))===Number(['pt','es'].includes(lang)) &&
        same(await saved(p),before),lang+' · regresso à receita sem modificar o diário ou manter o ecrã ligado');
      if (lang==='pt') {
        await entry.click();
        await p.evaluate(()=>{ window.cookTest.result='later'; });
        await wake.click();
        await p.keyboard.press('Escape');
        await p.locator('#sheet[open]').waitFor({state:'hidden'});
        await p.evaluate(()=>window.cookTest.finish());
        ok(await p.evaluate(()=>window.cookTest.releases===2),lang+' · fechar durante o pedido liberta a autorização tardia');
      }
      if (lang==='es') {
        await entry.click(); await wake.click();
        await p.evaluate(()=>{
          Object.defineProperty(document,'hidden',{value:true,configurable:true});
          document.dispatchEvent(new Event('visibilitychange'));
          delete document.hidden;
          document.dispatchEvent(new Event('visibilitychange'));
        });
        ok(await wake.getAttribute('aria-pressed')==='false' && await p.evaluate(()=>window.cookTest.releases===2 && window.cookTest.requests===2),
          lang+' · ocultar a página liberta o ecrã, sem um novo pedido ao regressar');
        await q('.cookGuideBack').click();
        ok(await entry.evaluate(btn=>btn===document.activeElement),lang+' · foco no botão de entrada ao voltar');
        await entry.click();
        await p.evaluate(()=>window.dispatchEvent(new StorageEvent('storage',{key:'pn-food-diary'})));
        ok(!await guide.count(),lang+' · o modo fecha na mudança externa do diário');
      }
      ok(!p.errs.length,lang+' · sem erros '+p.errs.join(' '));
    } finally { await p.context().close(); }
  }
  for (const reason of ['idade','reação']) {
    const st = state({lang:'pt',nuvemVoice:false},0), baby = st.babies[0];
    baby.birth = reason==='idade' ? '2026-11-11' : '2026-06-05';
    if (reason==='reação') baby.log.push({id:'a',food:'apple',date:'2026-12-10',like:null,reaction:true,checked:true,note:'',meal:'lunch',recipe:null});
    const p = await open(browser,base,{st,time:new Date(startTime),wait:120,ctx:{reducedMotion:'reduce'}});
    try {
      await p.locator('#tabs button').nth(2).click();
      await p.locator('#view .rlist .recipe').first().click();
      const sheet = p.locator('#sheet[open]');
      const warning = reason==='idade' ? '.ageNotice' : '.recipeHold';
      ok(await sheet.locator(warning).isVisible() && !await sheet.locator('.cookGuideOpen').count() && !p.errs.length,
        reason+' · sem acesso ao modo Cozinha, mantém o aviso da ficha');
    } finally { await p.context().close(); }
  }
};
