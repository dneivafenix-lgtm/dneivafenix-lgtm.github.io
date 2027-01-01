// Sessão fictícia. A retoma é testada sem ligação, sem pedir permissões ou tocar sons.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok } = require('./lib');
const fits = node => [node,node.closest('#sheetBody')].every(e=>e.scrollWidth<=e.clientWidth+1) &&
  !/undefined|\[object Object\]/.test(node.innerText) && [...node.querySelectorAll('button')].every(b=>b.offsetHeight>=44);
const focused = node => node===document.activeElement;
module.exports = async ({browser,base}) => {
  for (const [lang,width,label,restart] of [
    ['pt',390,'Continuar no passo 2','Recomeçar'],['es',375,'Seguir en el paso 2','Empezar de nuevo'],
    ['en',412,'Continue at step 2','Start over'],['fr',320,'Reprendre à l’étape 2','Recommencer']]) {
    const st = state({lang,nuvemVoice:false},0);
    st.babies[0].birth='2026-06-05';
    if (lang==='pt') st.babies.push({...st.babies[0],id:'b2',name:'Bia'});
    const p = await open(browser,base,{st,time:new Date('2026-12-18T12:15:00Z'),wait:120,
      ctx:{locale:lang,viewport:{width,height:width===320 ? 568 : 768},reducedMotion:'reduce',colorScheme:lang==='en'?'dark':'light'}});
    try {
      p.setDefaultTimeout(7500);
      const q = sel => p.locator('#sheet[open] '+sel);
      const tab = i => p.locator('#tabs button').nth(i).click();
      const recipe = i => p.locator('#view .rlist .recipe').nth(i).click();
      const close = async () => {
        await p.keyboard.press('Escape');
        await p.locator('#sheet[open]').waitFor({state:'hidden'});
      };
      const entry = q('.cookGuideOpen'), resume = q('.cookGuideReturn'), reset = q('.cookGuideRestart');
      const step = q('.cookGuideStep'), next = q('.cookGuideNext'), prev = q('.cookGuidePrev');
      const clock = q('.cookClock'), start = q('.cookClockStart');
      const ready = async () => await clock.innerText()==='00:00' && await start.isDisabled() &&
        await q('.cookWake').getAttribute('aria-pressed')==='false';
      const memory = () => p.evaluate(()=>JSON.stringify([localStorage,sessionStorage]));
      await tab(2); await recipe(0);
      const steps = await q('.steps li').allTextContents();
      ok(steps.length>=2 && !await resume.count(),lang+' · primeira entrada sem marca');
      await p.context().setOffline(true);
      const before = await saved(p), stored = await memory();
      await entry.click(); await next.click();
      await q('.cookClockAdd').first().click(); await start.click();
      await close(); await recipe(0);
      ok(await resume.evaluate(fits) && (await entry.innerText()).includes(label) &&
        (await reset.innerText())===restart,lang+' · escolhas traduzidas e acessíveis');
      ok(await entry.evaluate(btn=>!!document.getElementById(btn.getAttribute('aria-describedby'))?.textContent),
        lang+' · aviso de sessão e temporizador associado ao botão');
      await entry.click();
      ok(await step.evaluate(focused) && (await step.locator('p').innerText())===steps[1] && await ready(),
        lang+' · volta ao segundo passo com o foco, sem tempo ou ecrã ligado');
      await q('.cookGuideBack').click();
      ok(await entry.evaluate(focused) && await resume.isVisible(),lang+' · voltar à ficha mantém a marca');
      await close(); await recipe(1);
      ok(!await resume.count(),lang+' · outra receita começa sem marca');
      await close(); await recipe(0); await reset.click();
      ok(await prev.isDisabled() && await ready() && (await step.locator('p').innerText())===steps[0],
        lang+' · recomeçar no primeiro passo com o temporizador limpo');
      await q('.cookGuideBack').click();
      ok(!await resume.count(),lang+' · recomeçar remove a marca');
      await entry.click();
      for (let i=1;i<steps.length;i++) await next.click();
      await close(); await recipe(0); await entry.click();
      ok((await step.locator('p').innerText())===steps[steps.length-1],lang+' · sair no último passo não significa concluir');
      await next.click();
      ok(!await resume.count() && await entry.evaluate(focused) && same(await saved(p),before) && await memory()===stored,
        lang+' · concluir apaga a marca, sem escrever no diário nem no armazenamento');
      await entry.click(); await next.click(); await close();
      if (lang==='pt') {
        await tab(4);
        await p.locator('#view .chip').filter({hasText:'Bia'}).first().click();
        await tab(2); await recipe(0);
        ok((await saved(p)).current==='b2' && !await resume.count(),lang+' · perfil B sem a marca do A');
        await close(); await tab(4);
        await p.locator('#view .chip').filter({hasText:'Tomás'}).first().click();
        await tab(2); await recipe(0);
        ok((await saved(p)).current==='b1' && !await resume.count(),lang+' · a mudança de perfil termina a sessão anterior');
      } else if (lang==='fr') {
        await p.context().setOffline(false); await p.reload({waitUntil:'domcontentloaded'});
        await tab(2); await recipe(0);
        ok(!await resume.count(),lang+' · recarregar limpa a marca');
      } else {
        await recipe(0);
        await p.evaluate(key=>window.dispatchEvent(new StorageEvent('storage',{key})),lang==='en'?'pn-food-diary':'pn-health-v1-b1');
        await p.locator('#sheet[open]').waitFor({state:'hidden'});
        await recipe(0);
        ok(!await resume.count(),lang+' · mudança externa fecha a escolha e limpa a marca');
      }
      if (lang==='en') {
        await entry.click(); await next.click(); await close(); await recipe(0);
        await resume.waitFor();
        await p.context().setOffline(false);
        await Promise.all([p.waitForEvent('domcontentloaded'),
          p.evaluate(()=>window.dispatchEvent(new StorageEvent('storage',{key:'pn-account'})))]);
        await tab(2); await recipe(0);
        ok(!await resume.count(),lang+' · uma alteração externa da conta termina a sessão');
      }
      ok(!p.errs.length,lang+' · sem erros '+p.errs.join(' '));
    } finally { await p.context().close(); }
  }
};
