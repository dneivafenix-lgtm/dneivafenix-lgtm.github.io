// Modo IA da nuvem (só em teste), sem rede, na conversa do mundo: a API do Claude é simulada dentro da página com uma resposta em fluxo
// (server-sent events) falsa. Verifica o leitor de tom e a escolha do modelo, o texto a entrar no balão aos bocadinhos,
// os tempos, a memória (migração, notas, arrumação diária, «O que a nuvem sabe de mim»), os botões de ajuda numa crise
// sem depender da IA, e as regras das mãos livres («hum» ignorado, «sim» solto só depois de uma pergunta, frases juntas).
const { open, state, saved, ok, iso } = require('./lib');

// Página sem som, com o teste e a chave ligados, e um fetch falso para api.anthropic.com.
// window.__reply = { text, meta } (resposta da nuvem); window.__tone = resposta do leitor de tom; window.__tidy = arrumação.
const FAKE = `
  localStorage.setItem('pn-nuvem-me',JSON.stringify({choice:{version:1,at:1,lang:'pt'},}));
  window.__aud = [];
  HTMLMediaElement.prototype.play = function () { setTimeout(() => this.dispatchEvent(new Event('ended')), 50); return Promise.resolve(); };
  HTMLMediaElement.prototype.pause = function () {};
  if (!sessionStorage.getItem('pn-ia')) {
    sessionStorage.setItem('pn-ia', '1');
    localStorage.setItem('pn-nuvem', '1');
    localStorage.setItem('pn-nuvem-key', 'sk-ant-teste-' + 'x'.repeat(30));
    if (window.__oldMem !== false) localStorage.setItem('pn-nuvem-mem', JSON.stringify(['Trabalha por turnos num hospital', 'A avó ajuda às terças']));
  }
  window.__api = []; window.__snaps = [];
  window.__tone = { tone: 'leve', about: [] };
  window.__tidy = { profile: { ajuda: 'A avó ajuda às terças', trabalho: 'Trabalha por turnos num hospital', fase: '', gosta: '', recusa: '', mae: '', outros: '' },
    notes: [{ d: '${iso(new Date())}', t: 'Anda a dormir pouco', mood: 'emocional' }] };
  window.__reply = { text: 'Que bom saber de ti. Estou aqui contigo, sem pressa.', meta: { mood: 'happy', log: null, journal: null, remember: [] } };
  const real = window.fetch.bind(window), enc = new TextEncoder();
  const sse = (type, data) => 'event: ' + type + '\\ndata: ' + JSON.stringify(Object.assign({ type }, data)) + '\\n\\n';
  window.fetch = (url, opts) => {
    if (!String(url).startsWith('https://api.anthropic.com')) return real(url, opts);
    const body = JSON.parse(opts.body); window.__api.push(body);
    if (!body.stream) {
      const sys = String(body.system);
      const out = /leitor de tom/.test(sys) ? window.__tone : window.__tidy;
      return Promise.resolve(new Response(JSON.stringify({ content: [{ type: 'text', text: JSON.stringify(out) }], stop_reason: 'end_turn',
        usage: { input_tokens: 120, output_tokens: 20 } }), { status: 200, headers: { 'content-type': 'application/json' } }));
    }
    const r = window.__reply, full = r.text + '\\n@@@' + JSON.stringify(r.meta);
    let all = sse('message_start', { message: { usage: { input_tokens: 80, cache_read_input_tokens: 3400, cache_creation_input_tokens: 0, output_tokens: 1 } } }) +
      sse('content_block_start', { index: 0, content_block: { type: 'text', text: '' } });
    for (const p of full.match(/[\\s\\S]{1,6}/g)) all += sse('content_block_delta', { index: 0, delta: { type: 'text_delta', text: p } });
    all += sse('content_block_stop', { index: 0 }) + sse('message_delta', { delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 70 } }) + sse('message_stop', {});
    // Pedaços de 50 bytes, com pausas: os eventos chegam partidos a meio, como na rede.
    const bytes = enc.encode(all);
    const stream = new ReadableStream({ async start(c) {
      for (let i = 0; i < bytes.length; i += 50) { await new Promise(res => setTimeout(res, 12)); c.enqueue(bytes.slice(i, i + 50)); }
      c.close();
    } });
    return Promise.resolve(new Response(stream, { status: 200, headers: { 'content-type': 'text/event-stream' } }));
  };
  // Guarda cada mudança do texto do balão, para ver que entra aos bocadinhos.
  new MutationObserver(() => { const p = document.querySelector('.nvsay p'); if (p && window.__snaps[window.__snaps.length - 1] !== p.textContent) window.__snaps.push(p.textContent); })
    .observe(document, { subtree: true, childList: true, characterData: true });
`;
// Microfone falso: cada start() «ouve» os bocados de window.__sr.shift() (com uma pausa curta entre eles) e só pára
// quando a app chama stop() (depois do silêncio) — como o reconhecimento contínuo do telemóvel.
const FAKE_SR = `
  window.__sr = []; window.__srStarts = 0;
  window.SpeechRecognition = window.webkitSpeechRecognition = class { get processLocally(){ return this.local; } set processLocally(v){ this.local = v; }
    start() {
      window.__srStarts++;
      const bits = window.__sr.shift() || [], results = [];
      bits.forEach((b, i) => setTimeout(() => { results.push([{ transcript: b }]); this.onresult && this.onresult({ results }); }, 150 + i * 700));
      if (!bits.length) setTimeout(() => { this.onerror && this.onerror({ error: 'no-speech' }); this.stop(); }, 300);
    }
    stop() { if (this.ended) return; this.ended = true; setTimeout(() => this.onend && this.onend(), 20); }
    abort() { this.stop(); }
  };`;

// Abre a conversa com a nuvem: no «Hoje» é a zona «conversa» do mundo (tocar na nuvem do mapa); noutros casos, a nuvem do canto.
const talk = async p => {
  if (await p.locator('#isleWorld button.islenv').count()) await p.locator('#isleWorld button.islenv').dispatchEvent('click');
  else await p.locator('.nvdock').click();
  await p.waitForTimeout(1500);
};

module.exports = async ({ browser, base }) => {
  const p = await open(browser, base, { st: state({ nuvemVoice: false }, 3), init: FAKE + FAKE_SR, path: '?nuvem=1' });
  await talk(p);
  ok(await p.locator('.cvtools .nvai, dialog.nvstage[open] .nvai').count() === 1, 'modo de teste: o botão «IA» está na conversa com a nuvem');

  // Memória: a lista antiga passa ao formato novo e é arrumada uma vez por dia com o modelo rápido.
  let mem = await p.evaluate(() => JSON.parse(localStorage.getItem('pn-nuvem-mem')));
  let api = await p.evaluate(() => window.__api);
  const tidy = api.filter(b => !b.stream && /Arrumas a memória/.test(String(b.system)));
  ok(tidy.length === 1 && tidy[0].model === 'claude-haiku-5-5' && /Trabalha por turnos/.test(tidy[0].messages[0].content), 'arrumação diária: um pedido ao modelo rápido com as notas antigas');
  ok(mem && mem.v === 2 && mem.profile.trabalho === 'Trabalha por turnos num hospital' && mem.notes.length === 1 && mem.tidied === iso(new Date()),
    'memória: migrada para perfil + notas e arrumada (contradições e repetidos fora, confirmado → perfil)');

  const type = async (text, wait = 2500) => {
    await p.evaluate(() => { window.__api = []; window.__snaps = []; });
    if (await p.locator('.nvtype').isHidden()) await p.locator('.nvwrite, .montewrite').first().click();
    await p.fill('.nvtype input', text);
    await p.press('.nvtype input', 'Enter');
    await p.waitForTimeout(wait);
    return p.evaluate(() => ({ text: document.querySelector('.nvsay p').textContent, api: window.__api, snaps: window.__snaps.slice(),
      acts: [...document.querySelectorAll('.nvsayacts button, .nvsayacts a')].map(x => x.textContent), times: document.querySelector('.nvtimes') && document.querySelector('.nvtimes').textContent }));
  };

  // Conversa leve: leitor de tom (rápido) → resposta no modelo rápido, em fluxo, com cache nas instruções e no perfil.
  let r = await type('olá nuvem, hoje está um dia bonito');
  const router = r.api.find(b => !b.stream), main = r.api.find(b => b.stream);
  ok(router && router.model === 'claude-haiku-5-5' && router.output_config.format.type === 'json_schema', 'leitor de tom: pedido curto ao modelo rápido, com resposta em JSON');
  ok(main && main.model === 'claude-haiku-5-5' && main.stream === true && main.thinking && main.thinking.type === 'disabled' && !main.fallbacks, 'tom leve → modelo rápido, em fluxo e sem pensar');
  ok(main && main.system.length === 2 && main.system.every(b => b.cache_control && b.cache_control.type === 'ephemeral') && /Perfil/.test(main.system[1].text) && /turnos/.test(main.system[1].text),
    'instruções fixas e perfil estável em cache (cache_control)');
  const ctx = main ? main.messages[main.messages.length - 1].content : '';
  ok(/Tom: leve/.test(ctx) && /Notas/.test(ctx) && /dormir pouco/.test(ctx) && /A pessoa diz: olá nuvem/.test(ctx), 'contexto refeito: tom, notas a propósito e o que a mãe disse');
  ok(r.text === 'Que bom saber de ti. Estou aqui contigo, sem pressa.' && !/@@@|\{/.test(r.text), 'o balão mostra só o texto (sem o separador nem o JSON)');
  ok(r.snaps.filter(s => s.length > 1 && s !== '…').length >= 4 && r.snaps.some(s => s.length > 3 && s.length < r.text.length - 5), `o texto entra no balão aos bocadinhos (${r.snaps.length} passos)`);
  const times = await p.evaluate(() => JSON.parse(localStorage.getItem('pn-nuvem-times') || '[]'));
  const tm = times[times.length - 1] || {};
  ok(times.length === 1 && ['req', 'first', 'sent', 'end'].every(k => typeof tm[k] === 'number') && tm.req <= tm.first && tm.first <= tm.sent && tm.sent <= tm.end && tm.cache === 3400,
    `tempos guardados: pedido ${tm.req} ms → 1.ª palavra ${tm.first} → 1.ª frase ${tm.sent} → fim ${tm.end}`);
  ok(/1\.ª frase/.test(r.times || '') && /haiku/.test(r.times || ''), 'painel dos tempos visível no modo de teste');

  // Desabafo apanhado pela app: vai logo para o modelo grande (sem esperar pelo leitor) e guarda a nota com o tom.
  await p.evaluate(() => { window.__reply = { text: 'Que cansaço, e mesmo assim estás aqui. Senta-te um bocadinho comigo.', meta: { mood: 'care', log: null, journal: null, remember: ['Hoje está exausta depois do turno'] } }; });
  r = await type('estou exausta, não durmo há dias');
  const deep = r.api.find(b => b.stream);
  ok(!r.api.some(b => !b.stream) && deep && deep.model === 'claude-opus-5-5' && deep.fallbacks === 'default' && deep.output_config.effort === 'low', 'emocional → modelo grande (com recurso de segurança), sem passar pelo leitor');
  ok(r.acts.some(a => /Respirar/.test(a)), 'resposta de carinho com o botão para respirar');
  mem = await p.evaluate(() => JSON.parse(localStorage.getItem('pn-nuvem-mem')));
  ok(mem.notes.some(n => n.t === 'Hoje está exausta depois do turno' && n.d === iso(new Date()) && n.mood === 'emocional'), 'nota nova guardada com data e estado');
  await p.evaluate(() => { window.__reply = { text: 'Continuo aqui.', meta: { mood: 'care', log: null, journal: null, remember: ['Está exausta depois do turno.'] } }; });
  await type('ainda estou exausta, nem sei');
  mem = await p.evaluate(() => JSON.parse(localStorage.getItem('pn-nuvem-mem')));
  ok(mem.notes.filter(n => /exausta depois do turno/.test(n.t)).length === 1, 'nota quase igual a outra de hoje não se repete');

  // Crise: os botões do SNS 24 e do 112 aparecem logo e ficam, mesmo que a IA responda sem eles.
  await p.evaluate(() => { window.__reply = { text: 'Estou aqui contigo.', meta: { mood: 'idle', log: null, journal: null, remember: [] } }; });
  await p.evaluate(() => { window.__api = []; });
  await p.fill('.nvtype input', 'já não aguento mais');
  await p.press('.nvtype input', 'Enter');
  await p.waitForTimeout(150);
  const early = await p.evaluate(() => [...document.querySelectorAll('.nvsayacts a')].map(x => x.getAttribute('href')));
  await p.waitForTimeout(2500);
  r = await p.evaluate(() => ({ acts: [...document.querySelectorAll('.nvsayacts a')].map(x => x.getAttribute('href')), api: window.__api }));
  ok(early.includes('tel:808242424') && early.includes('tel:112'), 'crise: SNS 24 e 112 aparecem antes da resposta da IA');
  ok(r.acts.includes('tel:808242424') && r.acts.includes('tel:112') && r.api.find(b => b.stream).model === 'claude-opus-5-5', 'crise: continuam depois da resposta, e vai para o modelo grande');

  // O leitor de tom também pode mandar para o modelo grande.
  await p.evaluate(() => { window.__tone = { tone: 'crise', about: ['bebe', 'respirar'] }; window.__reply = { text: 'Liga já para o 112.', meta: { mood: 'care', log: null, journal: null, remember: [] } }; });
  r = await type('o bebé está com a cara inchada e a respirar mal');
  ok(r.api.find(b => b.stream).model === 'claude-opus-5-5' && r.acts.some(a => /112/.test(a)), 'tom «crise» dado pelo leitor → modelo grande e botões de ajuda');

  // Dúvida (afinado com os juízes de 11/12): vai para o modelo grande; o bloco «Da app» diz só como servir (nunca
  // «aos N meses», que o modelo lia como idade para começar) e a mensagem acaba com o lembrete do formato.
  await p.evaluate(() => { window.__tone = { tone: 'duvida', about: ['uvas'] }; window.__reply = { text: 'A app sugere cortar em quartos.', meta: { mood: 'idle', log: null, journal: null, remember: [] } }; });
  r = await type('como é que corto as uvas?');
  const dq = r.api.find(b => b.stream), dctx = dq ? dq.messages[dq.messages.length - 1].content : '';
  ok(dq && dq.model === 'claude-opus-5-5', 'dúvida → modelo grande');
  ok(/como servir/.test(dctx) && !/\(aos \d/.test(dctx) && /@@@ e o JSON\.\)$/.test(dctx), 'dúvida: bloco «Da app» sem idade de início e lembrete do formato no fim');
  ok(/nunca dizes quando começar/.test(dq.system[0].text) && /Boa pergunta/.test(dq.system[0].text) && /App Store/.test(dq.system[0].text), 'instruções: alergénios, «Boa pergunta» e lojas');

  // Recusa contada pela mãe: vai para o modelo grande e o lembrete pede para a acolher, sem dicas.
  await p.evaluate(() => { window.__tone = { tone: 'registo', about: ['brocolos'] }; window.__reply = { text: 'Ai, os brócolos. Vê se percebi bem.', meta: { mood: 'care', log: null, journal: null, remember: [] } }; });
  r = await type('ao jantar cuspiu os brócolos todos');
  const rq = r.api.find(b => b.stream), rctx = rq ? rq.messages[rq.messages.length - 1].content : '';
  ok(rq && rq.model === 'claude-opus-5-5' && /acolhe a mãe primeiro/.test(rctx), 'recusa → modelo grande, com o lembrete de acolher sem dicas');
  ok(/"unknown" a não ser que a pessoa diga/.test(rq.system[0].text) && /nunca «o seu»/.test(rq.system[0].text), 'instruções: gostos não inventados e sempre por tu');
  await p.evaluate(() => { window.__tone = { tone: 'leve', about: [] }; });

  // «Sim» solto, sem a nuvem ter perguntado nada: é a mãe a acompanhar a conversa; não vai para a IA.
  await p.evaluate(() => { window.__reply = { text: 'Que bom.', meta: { mood: 'happy', log: null, journal: null, remember: [] } }; });
  await type('hoje está sol');
  const said = await p.locator('.nvsay p').textContent();
  r = await type('sim', 1200);
  ok(!r.api.length && r.text === said, '«sim» fora de uma pergunta: ignorado (sem pedido à IA)');
  r = await type('hum', 1200);
  ok(!r.api.length && r.text === said, '«hum»: ignorado');

  // Registo: a IA devolve a refeição, a app mostra o cartão e o «sim» guarda (sem novo pedido).
  await p.evaluate(() => { window.__tone = { tone: 'registo', about: ['jantar'] }; window.__reply = { text: 'Vê se percebi bem.', meta: { mood: 'happy', log: { meal: 'dinner', days_ago: 0, reaction: false, items: [{ food: 'pear', like: 'liked' }] }, journal: null, remember: [] } }; });
  const before = (await saved(p)).babies[0].log.length;
  r = await type('ao jantar comeu pera e adorou');
  ok(await p.locator('.nvpanel.up').count() === 1 && r.api.find(b => b.stream).model === 'claude-haiku-5-5', 'registo → modelo rápido; cartão para confirmar');
  r = await type('Não teve reação', 1200);
  ok(!r.api.length, 'a resposta sobre reações é tratada localmente');
  r = await type('sim', 1200);
  const log = (await saved(p)).babies[0].log;
  ok(!r.api.length && log.length === before + 1 && log[log.length - 1].food === 'pear' && log[log.length - 1].meal === 'dinner', 'depois do «Guardo?», o «sim» guarda a pera ao jantar');

  // «O que a nuvem sabe de mim»: ver e apagar.
  await p.locator('.nvai').click();
  await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'O que a nuvem sabe de mim' }).click();
  await p.waitForTimeout(400);
  const panelText = await p.locator('.nvpanel').innerText();
  ok(/Trabalha por turnos/.test(panelText) && /exausta depois do turno/.test(panelText), '«O que a nuvem sabe de mim» mostra o perfil e as notas');
  const n0 = (await p.evaluate(() => JSON.parse(localStorage.getItem('pn-nuvem-mem')))).notes.length;
  await p.locator('.nvmem').last().locator('button.x').first().click();
  await p.waitForTimeout(300);
  mem = await p.evaluate(() => JSON.parse(localStorage.getItem('pn-nuvem-mem')));
  ok(mem.notes.length === n0 - 1, 'tocar no ✕ apaga a nota');
  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();

  // Mãos livres e primeira semana: duas frases ditas com uma pausa curta juntam-se numa só mensagem; «hum» não conta;
  // na primeira semana da mãe na app a nuvem responde sempre com o modelo grande.
  const q = await open(browser, base, { st: state({ nuvemVoice: false, since: iso(new Date()) }, 3), init: 'window.__oldMem = false;' + FAKE + FAKE_SR, path: '?nuvem=1' });
  await talk(q);
  await q.evaluate(() => { window.__api = []; window.__sr = [['hum'], ['o dia foi longo', 'mas ela comeu tudo']]; });
  await q.locator('.nvmic').click();
  await q.waitForTimeout(7000);
  const v = await q.evaluate(() => ({ api: window.__api, starts: window.__srStarts, heard: document.querySelector('.nvheard').textContent }));
  const vm = v.api.find(b => b.stream);
  ok(v.starts >= 2 && vm && /A pessoa diz: o dia foi longo mas ela comeu tudo/.test(vm.messages[vm.messages.length - 1].content), `«hum» ignorado e as duas partes juntas numa só mensagem (${v.heard})`);
  ok(vm && vm.model === 'claude-opus-5-5' && /primeira semana/.test(vm.messages[vm.messages.length - 1].content), 'primeira semana → modelo grande');
  ok(!q.errs.length, 'sem erros ' + q.errs.join(' | '));
  await q.context().close();
};
