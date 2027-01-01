// Privacidade e revogação. Todos os perfis são fictícios. Os pedidos de conta e IA são simulados.
const { open, state, saved, ok } = require('./lib');
const campaign = p => p.evaluate(() => JSON.parse(localStorage.getItem('pn-utm')));
const path = '?utm_source=teste&utm_medium=campanha&utm_campaign=primavera';
const allow = `localStorage.setItem('pn-campaign-consent', 'yes');`;
const fakeAccount = `
  localStorage.setItem('pn-account', JSON.stringify({ access:'x', refresh:'y', expires:Date.now()+36e5,
    api:'https://contas.teste/graphql', checked:0, sync:false }));
  const net = window.fetch.bind(window);
  window.__writes = 0;
  window.fetch = async (url, opts) => {
    if (url !== 'https://contas.teste/graphql') return net(url, opts);
    let data = { customer:{id:'gid://shopify/Customer/1', metafield:null, orders:{nodes:[]}} };
    if (opts.body.includes('utm_source')) {
      if (opts.body.includes('metafieldsSet')) {
        window.__writes++;
        data = {metafieldsSet:{userErrors:[]}};
      } else await new Promise(resolve => { window.__resume = resolve; });
    }
    return Response.json({data});
  };`;
const localOnly = `
  delete window.SpeechRecognition; delete window.webkitSpeechRecognition;
  HTMLMediaElement.prototype.play = function () { setTimeout(() => this.dispatchEvent(new Event('ended')), 50); return Promise.resolve(); };
  HTMLMediaElement.prototype.pause = function () {};
  window.__voices = 0;
  if (window.speechSynthesis) {
    speechSynthesis.getVoices = () => [{lang:'pt-PT', name:'Teste', voiceURI:'fake'}];
    speechSynthesis.speak = () => { window.__voices++; };
  }`;
const fakeAi = localOnly + `
  localStorage.setItem('pn-nuvem-me',JSON.stringify({choice:{version:1,at:1,lang:'pt'},}));
  localStorage.setItem('pn-nuvem', '1');
  localStorage.setItem('pn-nuvem-key', 'ficticia');
  localStorage.setItem('pn-nuvem-chat', JSON.stringify([{role:'user', content:'historico-interno'}]));
  localStorage.setItem('pn-nuvem-mem', JSON.stringify({v:2, profile:{ajuda:'perfil-interno'}, notes:[], tidied:new Date().toISOString().slice(0,10)}));
  window.__calls = [];
  const net = window.fetch.bind(window);
  window.fetch = async (url, opts) => {
    if (!String(url).startsWith('https://api.anthropic.com')) return net(url, opts);
    const body = JSON.parse(opts.body);
    window.__calls.push(body);
    if (!body.stream) return Response.json({content:[{type:'text',text:JSON.stringify({tone:'leve', about:[]})}]});
    if (window.__hold) await new Promise(resolve => { window.__resume = resolve; });
    const text = 'Resposta-simulada.\\n@@@'+JSON.stringify({mood:'happy', remember:['nota-nova']});
    const ev = {type:'content_block_delta', delta:{type:'text_delta', text}};
    return new Response('data: '+JSON.stringify(ev)+'\\n\\n', {headers:{'content-type':'text/event-stream'}});
  };`;
const talk = async p => {
  await p.locator('#isleWorld button.islenv').dispatchEvent('click');
  await p.locator('.nvtype input').waitFor({state:'visible', timeout:5000});
  await p.waitForTimeout(1000);
};
const ask = async (p, msg) => {
  await p.fill('.nvtype input', msg);
  await p.press('.nvtype input', 'Enter');
};
const aiState = p => p.evaluate(() => ['pn-nuvem-chat', 'pn-nuvem-mem', 'pn-nuvem-times'].map(k => localStorage.getItem(k)).join('|'));
const st = () => {
  const s = state({nuvemVoice:true}, 3);
  s.babies[0].name = 'BebeFicticio';
  s.babies[0].log[0].note = 'nota-do-diario';
  return s;
};

module.exports = async ({ browser, base }) => {
  let p = await open(browser, base, {path, consent:null, wait:350});
  ok(!(await campaign(p)), 'campanha sem consentimento não é guardada');
  ok(!await p.locator('#consent').count() && !p.fb.length && !new URL(p.url()).search, 'primeira visita sem medição nem aviso publicitário');
  await p.context().close();

  for (const consent of ['yes','no']) {
    p = await open(browser, base, {path,consent, init: allow + fakeAccount, wait:350});
    ok(!(await campaign(p)) && await p.evaluate(() => !window.__resume && !window.__writes &&
      !localStorage.getItem('pn-campaign-consent') && !localStorage.getItem('pn-consent')),
      'uma decisão anterior não permite nova atribuição com a conta aberta: '+consent);
    await p.context().close();
  }

  const old = `localStorage.setItem('pn-utm',JSON.stringify({s:'antiga',d:new Date(Date.now()-31*864e5).toISOString().slice(0,10)}));`;
  for (const consent of ['yes','no']) {
    p = await open(browser, base, {consent, init: allow + old + fakeAccount, wait:450});
    ok(!(await campaign(p)) && await p.evaluate(() => !window.__writes && !window.__resume),
      'campanha expirada não é enviada nem fica guardada com consentimento ' + consent);
    await p.context().close();
  }
  p = await open(browser, base, {path, consent:'no', init: allow + old.replace('31*864e5','864e5') + fakeAccount, wait:450});
  ok(!(await campaign(p)) && await p.evaluate(() => !window.__writes && !window.__resume),
    'recusa com sessão iniciada elimina também a origem recente e impede qualquer envio de campanha');
  await p.context().close();
  p = await open(browser, base, {path, consent:'yes', init: allow + fakeAccount, wait:500});
  ok(await p.evaluate(() => !window.__resume), 'não há leitura de campanha na conta');
  await p.evaluate(() => {
    // Uma segunda janela retirou a autorização enquanto o pedido de leitura estava em curso.
    localStorage.setItem('pn-consent','no'); localStorage.removeItem('pn-campaign-consent'); window.__resume?.();
  });
  await p.waitForTimeout(220);
  ok(await p.evaluate(() => !window.__writes && !JSON.parse(localStorage.getItem('pn-account')).utmSent),
    'retirada durante a consulta impede a escrita pendente na conta');
  await p.context().close();

  for (const off of [true,false]) {
    const init = fakeAi + `localStorage.setItem('pn-nuvem-me',JSON.stringify({choice:{version:1,at:1,lang:'pt'},off:${off},name:'NomePrivado'}));`;
    p = await open(browser, base, {st:st(), init, wait:700});
    await talk(p);
    const before = await aiState(p);
    await ask(p, 'olá nuvem, está sol');
    await p.waitForFunction(() => document.querySelector('.nvsay p')?.textContent.includes('Resposta-simulada'), null, {timeout:5000});
    const calls = await p.evaluate(() => window.__calls);
    const msg = calls.find(b => b.stream)?.messages.at(-1)?.content || '';
    ok(!!msg && calls.length === 2 && !/BebeFicticio|nota-do-diario|NomePrivado|A nuvem tinha dito/.test(JSON.stringify(calls)) &&
      !/Bebé:|Já provou|Hoje:|nada registado/.test(msg), 'sem dados do diário ou resposta anterior no classificador e na IA, memória ' + (off ? 'desligada' : 'ligada'));
    if (off) {
      ok(!/historico-interno|perfil-interno/.test(JSON.stringify(calls)) && calls.find(b => b.stream).system.length === 1,
        'sem memória não envia histórico, notas ou perfil de IA');
      ok((await aiState(p)) === before, 'sem memória não guarda nem altera histórico, notas ou tempos');
    }
    ok(await p.evaluate(() => window.__voices === 0), 'resposta sem gravação não usa síntese de voz');
    ok(!p.errs.length, 'simulação de IA sem erros ' + p.errs.join(' | '));
    await p.context().close();
  }

  p = await open(browser, base, {st:st(), init:fakeAi + 'window.__hold = true;', wait:750});
  await talk(p);
  await ask(p, 'olá nuvem, está sol');
  await p.waitForFunction(() => !!window.__resume, null, {timeout:4500});
  await p.evaluate(() => {
    localStorage.setItem('pn-nuvem-me', JSON.stringify({choice:{version:1,at:1,lang:'pt'},off:true}));
    localStorage.removeItem('pn-nuvem-chat'); localStorage.removeItem('pn-nuvem-mem');
    window.__resume();
  });
  await p.waitForTimeout(400);
  ok((await aiState(p)) === '||' && !/Resposta-simulada/.test(await p.locator('.nvsay p').innerText()),
    'uma resposta atrasada não volta a guardar nem a mostrar informação depois de desligar a memória');
  await p.context().close();

  // Exercitar as proteções de gravação com uma proposta que já se pode confirmar.
  const proposal = async p => {
    await ask(p,'ao almoço comeu pera');
    const card = p.locator('.cvcard.up'), btn = card.locator('.nvsave');
    await btn.waitFor({state:'visible', timeout:4000});
    await card.locator('.nvtaste button').first().click();
    await card.locator('.nvreaction button').last().click();
    ok(await btn.isEnabled(), 'gosto e reação respondidos antes de testar a confirmação');
    return btn;
  };
  const s = st();
  s.babies.push({...s.babies[0], id:'b2', name:'OutroPerfil', log:[]});
  p = await open(browser, base, {st:s, init:localOnly, wait:750});
  await talk(p);
  const confirm = await proposal(p);
  ok((await p.locator('.cvcard.up .nvpanelhead').innerText()).includes('BebeFicticio'), 'o topo do cartão indica o bebé da proposta');
  await p.evaluate(() => {
    const key = 'pn-food-diary', data = JSON.parse(localStorage.getItem(key));
    data.current = 'b2';
    localStorage.setItem(key,JSON.stringify(data));
    dispatchEvent(new StorageEvent('storage',{key, newValue:JSON.stringify(data)}));
  });
  if (await confirm.count()) await confirm.dispatchEvent('click');
  await p.waitForTimeout(350);
  const switched = await saved(p);
  ok(switched.current === 'b2' && switched.babies[0].log.length === 3 && !switched.babies[1].log.length,
    'trocar o bebé noutra janela invalida a confirmação anterior');
  ok(!p.errs.length, 'confirmações sem erros ' + p.errs.join(' | '));
  await p.context().close();

  p = await open(browser, base, {st:st(), init:localOnly, wait:750});
  await talk(p);
  const btn = await proposal(p);
  await p.evaluate(() => { const now = Date.now; Date.now = () => now() + 6*60000; });
  await btn.dispatchEvent('click');
  ok((await saved(p)).babies[0].log.length === 3 && !(await btn.count()), 'uma confirmação expirada não grava');
  await proposal(p);
  await p.evaluate(() => {
    const save = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k, v) {
      if (k === 'pn-food-diary') throw new DOMException('sem espaço','QuotaExceededError');
      return save.call(this,k,v);
    };
    window.__free = () => { Storage.prototype.setItem = save; };
  });
  await btn.dispatchEvent('click');
  ok((await saved(p)).babies[0].log.length === 3 && await btn.count() === 1,
    'armazenamento cheio mantém o cartão sem confirmar sucesso ou perder a proposta');
  await p.evaluate(() => window.__free());
  if (await btn.count()) await btn.dispatchEvent('click');
  ok((await saved(p)).babies[0].log.length === 4 && !(await btn.count()), 'nova tentativa grava uma única vez');
  ok(!p.errs.length, 'gravação sem erros JavaScript ' + p.errs.join(' | '));
  await p.context().close();
};
