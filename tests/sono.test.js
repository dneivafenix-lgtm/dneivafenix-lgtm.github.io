// Sono e preferências locais. Conversa escrita, sem gravar ou reproduzir áudio.
const {open, state, saved, ok} = require('./lib');
const {session, say} = require('./voz-lib');
const date = new Date('2026-12-19T16:30:00Z');
const start = "HTMLMediaElement.prototype.play=async()=>{};localStorage.setItem('pn-frase-dia','2026-12-19');";
const ctx = {reducedMotion:'reduce', viewport:{width:375,height:667}};
const openLocal = async (browser,base) => {
  const st = state({nuvemVoice:false},0);
  st.babies[0].name='Luz';
  const p = await open(browser,base,{time:date,st,init:start,ctx,wait:550,health:false});
  p.setDefaultTimeout(5800);
  return p;
};
const diary = async p => (await saved(p)).babies[0].sleep || [];
const memory = p => p.evaluate(()=>JSON.parse(localStorage.getItem('pn-nuvem-me') || '{}'));
const enter = async p => {
  await p.locator('#isleWorld .islenv').dispatchEvent('click');
  await p.locator('.cvpanel').waitFor();
};
const phrase = async (p,what) => {
  const reply = p.locator('.nvpanel.up .sleepReply input');
  const field = await reply.isVisible() ? reply : p.locator('.cvpanel .nvtype input');
  if (!await field.isVisible()) await p.locator('.cvpanel .montewrite').click();
  if (field === reply) await field.click();
  await field.fill(what); await field.press('Enter');
  await p.waitForTimeout(100);
};
const speech = p => p.locator('.cvsay>p').textContent();
const localOnly = async p => {
  const stored = await p.evaluate(()=>JSON.stringify(localStorage));
  return !stored.includes('Dormiu das') && !stored.includes('Afinal das') && !stored.includes('melhor desabafar');
};
module.exports = async ({browser,base}) => {
  const p = await openLocal(browser,base);
  const tap = s => p.locator(s).click();
  const confirm = () => p.once('dialog',d=>d.accept());
  const openDiary = async () => {
    await p.locator('.whandle').waitFor();
    if (await p.locator('.wmore').evaluate(el=>el.inert)) await tap('.whandle');
    await tap('.wmore .sleepOpen');
  };
  const form = async (a,b) => {await p.fill('#sleep-start',a);await p.fill('#sleep-end',b);await tap('.sleepReview');};
  const err = () => p.locator('#sheet .sleepError').innerText();
  try {
    await openDiary();
    ok(!await p.locator('.sleepRow').count() && !await memory(p).then(m=>m.family),'sono vazio e sem memória familiar por defeito');
    await tap('.sleepAdd');await form('21:00','07:30');
    ok(await p.locator('.sleepSum strong').innerText()==='10 h 30 min' && !(await diary(p)).length,'rever a noite não a grava');
    await tap('.sleepSave');
    ok((await err()).includes('autoriza') && !(await diary(p)).length,'a confirmação não autoriza por si só');
    await p.check('#sleep-consent');await tap('.sleepSave');
    ok((await diary(p)).length===1 && (await saved(p)).sleepGrants.length===1,'o registo e a escolha do perfil ficam juntos');
    await tap('.sleepAdd');await form('21:00','07:30');
    ok((await err()).includes('já está'),'recusa um período repetido');
    await form('20:00','04:00');
    ok((await err()).includes('Já há'),'recusa períodos parcialmente sobrepostos');
    await p.locator('.sleepMode').last().click();await form('16:20','16:45');
    ok((await err()).includes('terminou'),'rejeita uma hora futura');
    await form('14:00','15:15');await tap('.sleepSave');
    ok(await p.locator('.sleepHero strong').innerText()==='11 h 45 min' && (await diary(p)).length===2,'a noite e a sesta contam uma vez no dia do despertar');
    await p.locator('.sleepEdit').first().click();await form('14:00','15:00');await tap('.sleepSave');
    ok((await diary(p)).length===2 && await p.locator('.sleepHero strong').innerText()==='11 h 30 min','corrigir substitui apenas o período escolhido');
    await tap('.sleepUndo');
    ok(await p.locator('.sleepHero strong').innerText()==='11 h 45 min','desfazer a correção repõe o intervalo original');
    confirm();await p.locator('.sleepRemove').first().click();
    ok((await diary(p)).length===1,'apagar um período após confirmação');
    await tap('.sleepUndo');await p.locator('.sleepStep').first().click();
    ok(!await p.locator('.sleepRow').count() && await p.locator('.sleepDay b').innerText()==='11 h 45 min','o dia anterior não duplica a noite e permite voltar ao total');
    await tap('.sleepDay');await tap('.sleepMemory');
    await p.selectOption('#family-ritual','story');await p.selectOption('#family-welcome','you');await p.check('#family-recall');await tap('.familySave');
    ok(!(await memory(p)).family,'escolher opções sem autorizar não cria memória');
    await p.check('#family-consent');await tap('.familySave');
    ok((await memory(p)).family?.[0]?.active && !(await memory(p)).choice,'a preferência do bebé não ativa o registo pessoal de estados de espírito');
    await p.reload();await p.locator('#isleWorld .islenv').waitFor();await p.waitForTimeout(650);
    await enter(p);
    await p.locator('.cvsay>p',{hasText:'como estás tu hoje'}).waitFor();
    ok((await diary(p)).length===2 && (await speech(p)).includes('como estás tu hoje'),'a saudação escolhida e o sono sobrevivem ao reinício');
    await phrase(p,'Qual é a nossa rotina?');
    ok((await speech(p)).includes('história'),'recorda apenas a preferência estruturada');
    await phrase(p,'Quanto dormiu?');
    ok((await speech(p)).includes('1 h 15 min'),'a consulta autorizada usa o último período');
    await phrase(p,'Quanto dormiu hoje?');
    ok((await speech(p)).includes('11 h 45 min'),'o resumo diário soma as sestas e a noite pelo despertar');
    await phrase(p,'Como foi a noite?');
    ok((await speech(p)).includes('10 h 30 min'),'a sesta não substitui a noite na pergunta sobre a noite');
    const [other] = await Promise.all([p.context().waitForEvent('page'),p.evaluate(()=>{window.open('config.js');})]);
    await other.waitForLoadState();
    await other.evaluate(()=>{
      const k='pn-food-diary', data=JSON.parse(localStorage.getItem(k));
      data.babies[0].sleep=data.babies[0].sleep.slice(1);
      localStorage.setItem(k,JSON.stringify(data));
    });
    await p.waitForSelector('#local-warning');
    await phrase(p,'Quanto dormiu?');
    ok(!(await speech(p)).includes('1 h 15 min') && !(await speech(p)).includes('10 h 30 min'),'uma janela desatualizada não revela períodos apagados noutra');
    await other.close();
    await p.reload();await openDiary();await tap('.sleepPrivacy summary');await tap('.sleepStop');
    ok(!(await saved(p)).sleepGrants?.length && (await diary(p)).length===1,'retirar consentimento mantém os períodos anteriores');
    await tap('.sleepMemory');
    ok(!await p.locator('#family-recall').count(),'a consulta fica indisponível sem permissão de sono');
    await p.keyboard.press('Escape');await p.reload();await openDiary();await tap('.sleepPrivacy summary');
    confirm();await tap('.sleepClear');
    ok(!(await diary(p)).length && (await memory(p)).family[0].ritual==='story','apagar o sono não apaga uma preferência independente');
    ok(!p.errs.length,'diário, memória e navegação sem erros');
  } finally {await p.context().close();}
  const q = await openLocal(browser,base), ask = what=>phrase(q,what), night='Dormiu das 21h às 7h30.';
  const requests=[];
  q.on('request', req=>{if(!req.url().startsWith(base) || req.method()!=='GET')requests.push(req.method());});
  try {
    await enter(q);await ask(night);
    ok(await q.locator('.nvpanel.up .sleepSave').isVisible() && (await speech(q)).includes('10 h 30 min') &&
      (await q.locator('.nvpanel.up').innerText()).includes('Luz'),'a Nuvem mostra o bebé, as horas e a duração');
    await ask('Sim');
    ok(!(await diary(q)).length,'o primeiro sim não concede permissão pelo adulto');
    await ask('Afinal das 21h30 às 7h45.');
    ok((await speech(q)).includes('10 h 15 min') && !(await diary(q)).length,'a correção requer nova confirmação');
    await q.check('#sleep-consent');await ask('Sim');
    ok((await diary(q)).length===1 && (await diary(q))[0].start===Date.parse('2026-12-18T21:30Z'),'sim guarda uma vez a hora corrigida');
    await q.locator('.cvsay .sleepUndo').click();
    ok(!(await diary(q)).length,'desfazer no balão retira o novo registo');
    await ask(night);await ask('Sim, mas não guardes');await ask('Sim');
    ok(!(await diary(q)).length,'a recusa prevalece e invalida o cartão');
    for (const word of ['Sim?', 'Sim 🙅', 'Silêncio', 'Não, está com febre', 'Não respira', 'Não acorda', 'Não, teve reação à pera', 'É seguro dar ovo?']) {
      await ask(night); await ask(word);
      const help = await q.locator('.cvsay a[href="tel:112"]').isVisible();
      const clear = !await q.locator('.nvpanel.up').count();
      await ask('Sim');
      ok(clear && !(await diary(q)).length && (!/febre|respira|acorda|reação/.test(word) || help),'interrompe a proposta perante «'+word+'»');
    }
    await ask(night);await ask('Sim');await ask('Sim');await ask(night);
    ok((await diary(q)).length===1 && !await q.locator('.nvpanel.up').count(),'nem o eco nem uma proposta repetida duplicam a noite');
    await ask('Quanto dormiu?');
    ok(!(await speech(q)).includes('10 h') && (await speech(q)).includes('autorização'),'a permissão de escrita não autoriza uma leitura conversacional');
    await ask('Sesta das 14h às 15h');await q.clock.setFixedTime(new Date(+date+301000));await ask('Sim');
    ok((await diary(q)).length===1,'uma proposta expirada não grava');
    await ask('Quero só desabafar');await ask(night);await ask('Sim');
    ok((await diary(q)).length===1 && !await q.locator('.nvpanel.up').count() && !(await speech(q)).includes('10 h'),'o desabafo não consulta nem cria sono');
    await ask('Voltar ao diário');await ask('Sesta das 14h às 15h');await ask('Não aguento mais');await ask('Sim');
    ok((await diary(q)).length===1 && !await q.locator('.nvpanel.up').count(),'ajuda urgente invalida o cartão');
    ok(await localOnly(q) && requests.length===0 && !q.errs.length,'sem transcrições persistentes, envio externo ou erros');
  } finally { await q.context().close(); }
  const f=await openLocal(browser,base);
  try {
    await enter(f);await phrase(f,night);await f.check('#sleep-consent');
    await f.evaluate(()=>{
      const put=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
        if(k==='pn-food-diary' && JSON.parse(v).babies.some(b=>b.sleep?.length))throw new Error('cheio');
        return put.call(this,k,v);
      };
    });
    await phrase(f,'Sim');
    ok(!(await diary(f)).length && !(await saved(f)).sleepGrants?.length && !await f.locator('.sleepUndo').count(),'falha de espaço não confirma o registo nem guarda a autorização');
    await f.evaluate(()=>window.dispatchEvent(new StorageEvent('storage',{key:'pn-food-diary'})));
    ok(!await f.locator('.nvpanel.up').count(),'outra sessão invalida a proposta');
  }finally{await f.context().close();}
  const v=await session(browser,base,{time:date,ctx});
  try {
    await say(v,night);await v.check('#sleep-consent');await say(v,'Sim');
    ok((await diary(v)).length===1 && !v.errs.length,'ditado local e sim simulados, sem microfone real');
  }finally{await v.context().close();}
};
