// Pedidos à nuvem sem IA (escritos, como se fossem ditos): alergénio, «o que comeu», ideias para hoje e corrigir enganos.
// Nada muda no diário sem cartão e «sim»; as frases novas ficam só no balão (sem gravação ainda).
// Com VOZ_SHOTS=<pasta> guarda capturas dos cartões e da dica.
const path = require('path');
const { open, state, saved, ok, iso } = require('./lib');

const FAKE_AUDIO = `
  delete window.SpeechRecognition; delete window.webkitSpeechRecognition;
  window.__aud = [];
  HTMLMediaElement.prototype.play = function () { const s = this.getAttribute('src') || this.src; window.__aud.push(s.split('/').pop());
    setTimeout(() => this.dispatchEvent(new Event('ended')), 200); return Promise.resolve(); };
  HTMLMediaElement.prototype.pause = function () {};
  window.__tts = 0; if (window.speechSynthesis) speechSynthesis.speak = () => { window.__tts++; };`;

// A meio da tarde de hoje (Lisboa), para a nuvem estar acordada e a frase do dia poder aparecer.
const today = iso(new Date());
const AFTERNOON = new Date(today + 'T15:00:00Z');
const entry = (id, food, meal, extra = {}) => Object.assign({ id, food, date: today, like: null, reaction: false, checked: false, note: '', meal, recipe: null }, extra);
const mother = () => {
  const st = state({ nuvemVoice: true }, 3);
  st.babies[0].log.push(entry('t-ban', 'banana', 'breakfast', { like: 1 }), entry('t-egg', 'egg', 'lunch'), entry('t-car', 'carrot', 'lunch'),
    entry('t-pea', 'pear', 'snack', { like: -1 }));
  return st;
};
// Abre a conversa com a nuvem: no «Hoje» é a zona «conversa» do mundo (tocar na nuvem do mapa); noutros casos, a nuvem do canto.
const talk = async p => {
  if (await p.locator('#isleWorld button.islenv').count()) await p.locator('#isleWorld button.islenv').dispatchEvent('click');
  else await p.locator('.nvdock').click();
  await p.waitForTimeout(2600);
};
const shot = async (p, name) => { if (process.env.VOZ_SHOTS) await p.screenshot({ path: path.join(process.env.VOZ_SHOTS, name + '.png') }); };

module.exports = async ({ browser, base }) => {
  const p = await open(browser, base, { st: mother(), init: FAKE_AUDIO, time: AFTERNOON });
  await talk(p);
  const hint = await p.locator('.nvheard').textContent();
  ok(/^Podes (dizer|perguntar)-me: «/.test(hint), `dica dos primeiros dias no ecrã grande: ${hint}`);
  await shot(p, '4-dica-ecra-grande');

  const say = async text => {
    await p.evaluate(() => { window.__aud = []; });
    if (await p.locator('.nvtype').isHidden()) await p.locator('.nvwrite, .montewrite').first().click();
    await p.fill('.nvtype input', text);
    await p.press('.nvtype input', 'Enter');
    await p.waitForTimeout(1400);
    return p.evaluate(() => ({ text: document.querySelector('.nvsay p').textContent, aud: window.__aud.slice(), tts: window.__tts,
      card: document.querySelector('.nvpanel.up') ? document.querySelector('.nvpanel').innerText : '',
      acts: [...document.querySelectorAll('.nvsayacts button, .nvsayacts a, .nvsayacts p')].map(x => x.textContent) }));
  };
  const log = async () => (await saved(p)).babies[0].log;
  const find = async id => (await log()).find(e => e.id === id);

  // «O que comeu hoje?»: resumo por refeição, com o nome do bebé, e um botão para abrir o dia.
  let r = await say('O que é que ele comeu hoje?');
  ok(/Tomás comeu/.test(r.text) && /pequeno-almoço, banana/.test(r.text) && /almoço, ovo e cenoura/.test(r.text) && /Ainda sem registo: jantar/.test(r.text),
    `«o que comeu hoje»: ${r.text}`);
  ok(r.acts.includes('Abrir o dia') && !r.aud.length && !r.tts, '… com «Abrir o dia», só no balão (sem voz do telemóvel)');
  await shot(p, '2-o-que-comeu-hoje');
  r = await say('o que comeu ontem?');
  ok(/^Ontem não ficou nada registado/.test(r.text), `«o que comeu ontem»: ${r.text}`);
  r = await say('o que comeu ao almoço');
  ok(/^Hoje, ao almoço, Tomás comeu ovo e cenoura/.test(r.text), `«o que comeu ao almoço»: ${r.text}`);

  // «O que lhe dou hoje?»: ideias do plano da app; uma pergunta de saúde vai para o pediatra.
  r = await say('O que lhe dou hoje?');
  ok(/^Do plano da app/.test(r.text) && r.acts.includes('Ver o plano'), `«o que lhe dou hoje»: ${r.text}`);
  r = await say('o que lhe dou para a febre?');
  ok(/pediatra/.test(r.text) && !/plano/.test(r.text) && r.acts.some(a => /SNS/.test(a)), '«o que lhe dou para a febre»: «isso é com o pediatra» e SNS 24');

  // Alergénio: «o ovo correu bem» → cartão → «sim» → respondido; «Desfazer» volta atrás.
  r = await say('o ovo correu bem');
  ok(/Alergénio em observação/.test(r.card) && /Ovo: houve alguma reação/.test(r.card), '«o ovo correu bem»: cartão do alergénio');
  ok(!(await find('t-egg')).checked, '… ainda não guardou');
  await shot(p, '1-alergenio-correu-bem');
  await p.evaluate(()=>localStorage.removeItem('pn-health-v1-b1'));
  let declined=false;
  p.once('dialog', d=>{ declined=true; return d.dismiss(); });
  await say('sim');
  ok(declined && !(await find('t-egg')).checked, 'um «sim» na conversa não substitui a autorização separada');
  p.once('dialog', d=>d.accept());
  r = await say('sim');
  let egg = await find('t-egg');
  ok(egg.checked && !egg.reaction && /correu bem/.test(r.text) && r.acts.includes('Desfazer'), 'depois do «sim»: sem reação, e «Desfazer» no balão');
  await p.locator('.nvsayacts button', { hasText: 'Desfazer' }).click();
  await p.waitForTimeout(600);
  ok(!(await find('t-egg')).checked, '«Desfazer» volta a pôr o ovo à espera de resposta');
  r = await say('o ovo ficou com borbulhas');
  ok(/Houve reação/.test(r.card) && r.acts.some(a => /112/.test(a)), '«o ovo ficou com borbulhas»: cartão com reação e o aviso do 112 logo no balão');
  await shot(p, '1b-alergenio-correu-mal');
  r = await say('sim');
  egg = await find('t-egg');
  ok(egg.checked && egg.reaction && /pediatra/.test(r.text) && r.acts.some(a => /112/.test(a)), 'depois do «sim»: reação registada, «fala com o pediatra» e 112');
  r = await say('correu tudo bem com o amendoim');
  ok(/não estava à espera/.test(r.text) && !r.card, '«correu tudo bem com o amendoim» sem nada à espera: diz com carinho, sem cartão');
  const n0 = (await log()).length;
  r = await say('o amendoim fez reação');
  ok(/não estava à espera/.test(r.text) && /Registar uma suspeita de reação|reação/.test(r.card) && (await log()).length === n0, '«o amendoim fez reação» sem nada à espera: oferece o cartão para registar a reação');
  r = await say('não');

  // Corrigir: trocar o alimento, mudar «gostou», apagar. «não» não muda nada.
  r = await say('afinal não foi cenoura, foi abóbora');
  ok(/Cenoura → Abóbora/.test(r.card) && /Almoço/.test(r.card), `«afinal não foi cenoura, foi abóbora»: cartão explícito`);
  await shot(p, '3-corrigir-cenoura-abobora');
  await say('não');
  ok((await find('t-car')).food === 'carrot', 'depois do «não» fica a cenoura');
  await say('afinal foi abóbora e não cenoura');
  r = await say('sim');
  ok((await find('t-car')).food === 'pumpkin' && /corrigi/.test(r.text), 'depois do «sim» passa a abóbora');
  r = await say('afinal ela gostou da pera');
  ok(/Pera: Não gostou → Gostou/.test(r.card), '«afinal ela gostou da pera»: cartão com a mudança');
  await say('sim');
  ok((await find('t-pea')).like === 1, '… e muda para «gostou»');

  // «Apaga o lanche» com outro cartão aberto não é lido como «não»; «apaga» sozinho pergunta o quê.
  await say('ao jantar comeu brócolos');
  r = await say('apaga o lanche');
  ok(/Apagar do diário/.test(r.card) && /Pera · lanche/.test(r.card), '«apaga o lanche» (com outro cartão aberto): cartão para apagar');
  r = await say('sim');
  ok(!(await find('t-pea')) && /apaguei/.test(r.text), 'depois do «sim» o lanche sai do diário');
  r = await say('apaga a banana do pequeno-almoço');
  await say('sim');
  ok(!(await find('t-ban')), '«apaga a banana do pequeno-almoço» apaga só essa');
  const n1 = (await log()).length;
  r = await say('apaga');
  ok(/O que queres que apague/.test(r.text) && !r.card && (await log()).length === n1, '«apaga» sozinho: pergunta o quê, sem apagar');

  // Casos que não podem mexer em nada.
  r = await say('o dia correu mal');
  ok(!r.card && (await log()).length === n1, '«o dia correu mal»: não é lido como alergénio');
  r = await say('correu bem');
  ok(!r.card && r.aud.length, '«correu bem» sem nada à espera: a resposta de sempre, com gravação');
  r = await say('apaga o jantar');
  ok(/Não encontrei/.test(r.text) && r.acts.includes('Abrir o dia'), '«apaga o jantar» sem registos: não encontrou, oferece abrir o dia');
  r = await say('ao almoço comeu cenoura e gostou');
  ok(/Percebi/.test(r.text) && /Cenoura/.test(r.card), 'registar uma refeição continua igual');
  await say('não');
  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();

  // A dica dos primeiros 7 dias também aparece por baixo da frase do dia (no mundo, o balão por cima da nuvem); ao 8.º dia desaparece.
  const q = await open(browser, base, { st: mother(), init: FAKE_AUDIO + "localStorage.removeItem('pn-nuvem-peek');", time: AFTERNOON, wait: 2400 });
  const peek = await q.locator('.nvpeek, #isleWorld .wsay').first().innerText().catch(() => '');
  ok(/Toca em mim e diz/.test(peek), 'frase do dia com a dica por baixo');
  await shot(q, '4b-dica-frase-do-dia');
  await q.context().close();
  const old = iso(new Date(Date.now() - 8 * 864e5));
  const w = await open(browser, base, { st: mother(), init: FAKE_AUDIO + `localStorage.removeItem('pn-nuvem-peek'); localStorage.setItem('pn-nuvem-hint', '${old}');`, time: AFTERNOON, wait: 2400 });
  const peek8 = await w.locator('.nvpeek, #isleWorld .wsay').first().innerText({ timeout: 3000 }).catch(() => null);
  ok(peek8 && !/Toca em mim e diz/.test(peek8), `ao 8.º dia a frase do dia (${peek8}) já não leva a dica`);
  await talk(w);
  ok(!/^Podes/.test(await w.locator('.nvheard').textContent()), '… nem o ecrã grande');
  await w.context().close();
};
