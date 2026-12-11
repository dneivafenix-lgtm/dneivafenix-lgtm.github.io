// A nuvem: abre, responde com frases gravadas, regista só depois de confirmar, mostra ajuda num pedido a sério.
const { open, state, saved, ok } = require('./lib');

// Sem microfone nem som: regista as gravações tocadas e termina-as logo.
const FAKE_AUDIO = `
  delete window.SpeechRecognition; delete window.webkitSpeechRecognition;
  window.__aud = [];
  HTMLMediaElement.prototype.play = function () { const s = this.getAttribute('src') || this.src; window.__aud.push(s.split('/').pop());
    setTimeout(() => this.dispatchEvent(new Event('ended')), 200); return Promise.resolve(); };
  HTMLMediaElement.prototype.pause = function () {};`;

// Meio-dia: a pergunta do dia e o cumprimento não aparecem à noite (a nuvem dorme das 22h às 6h).
const NOON = `
  { const D = Date, off = new D().setHours(12, 0, 0, 0) - D.now();
    window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } }; }`;

module.exports = async ({ browser, base }) => {
  const p = await open(browser, base, { st: state({ nuvemVoice: true }, 3), init: FAKE_AUDIO });
  ok(await p.locator('.nvdock').count() === 1 && await p.locator('.skynv').count() === 1, 'a nuvem está no topo do Hoje (e a do canto espera)');
  await p.locator('.skynv').click();
  await p.waitForTimeout(800);
  ok(await p.locator('dialog.nvstage[open]').count() === 1, 'ao tocar abre-se em grande');

  const say = async text => {
    await p.evaluate(() => { window.__aud = []; });
    if (await p.locator('.nvtype').isHidden()) await p.locator('.nvwrite').first().click();
    await p.fill('.nvtype input', text);
    await p.press('.nvtype input', 'Enter');
    await p.waitForTimeout(2500);
    return p.evaluate(() => ({ text: document.querySelector('.nvsay p').textContent, aud: window.__aud.slice(),
      acts: [...document.querySelectorAll('.nvsayacts button, .nvsayacts a')].map(x => x.textContent) }));
  };
  const audioOk = async files => (await Promise.all(files.map(f => p.request.head(base + 'audio/nuvem/' + f).then(r => r.ok())))).every(Boolean);

  for (const [text, what] of [['Olá', 'olá'], ['estou cansada', 'cansaço'], ['quem és tu', 'quem és'], ['obrigada', 'obrigada']]) {
    const r = await say(text);
    ok(r.text.length > 10 && r.aud.length && await audioOk(r.aud), `«${text}»: responde (${what}) com gravação ${r.aud.join(',')}`);
  }

  const before = (await saved(p)).babies[0].log.length;
  let r = await say('ao almoço comeu cenoura e gostou');
  ok(/Percebi/.test(r.text), '«ao almoço comeu cenoura»: diz o que percebeu e pergunta');
  ok((await saved(p)).babies[0].log.length === before, 'ainda não guardou');
  r = await say('sim');
  const log = (await saved(p)).babies[0].log;
  ok(log.length === before + 1 && log[log.length - 1].food === 'carrot' && log[log.length - 1].meal === 'lunch', 'depois do «sim» guarda cenoura ao almoço');

  r = await say('ao jantar comeu brócolos');
  r = await say('não');
  ok((await saved(p)).babies[0].log.length === before + 1, 'depois do «não» não guarda');

  r = await say('já não aguento');
  ok(r.text.includes('SNS 24') && r.acts.some(a => /SNS/.test(a)) && r.acts.some(a => /112/.test(a)), 'pedido de ajuda a sério: mostra SNS 24 e 112');

  // Tira-dúvidas: leva à ficha do alimento ou ao guia da app; saúde é com o pediatra. Nada disto regista comida.
  const n0 = (await saved(p)).babies[0].log.length;
  r = await say('como sirvo a cenoura?');
  ok(/ficha deste alimento/.test(r.text) && r.acts.some(a => /Cenoura/.test(a)), '«como sirvo a cenoura?»: leva à ficha da cenoura');
  await p.locator('.nvsayacts button').first().click(); await p.waitForTimeout(600);
  ok(/Cenoura/.test(await p.evaluate(() => { const d = document.getElementById('sheet'); return d.open ? d.innerText : ''; })), 'o botão abre a ficha do alimento');
  await p.evaluate(() => document.getElementById('sheet').close()); await p.waitForTimeout(300);
  r = await say('posso congelar a sopa');
  ok(/guia na app/.test(r.text) && r.acts.some(a => /Conservar/.test(a)), '«posso congelar a sopa»: leva ao guia de conservar');
  r = await say('o morango dá alergia?');
  ok(/pediatra/.test(r.text) && !/ficha/.test(r.text) && r.acts.some(a => /SNS/.test(a)), 'dúvida de saúde: «isso é com o pediatra», com o SNS 24');
  r = await say('o bebé tem febre');
  ok(/pediatra/.test(r.text), '«o bebé tem febre»: pediatra, sem conselhos');
  r = await say('porque é que o céu é azul?');
  ok(/ainda não sei responder/.test(r.text) && r.acts.some(a => /Guias/.test(a)), 'pergunta que não conhece: diz que não sabe e mostra os guias');
  ok((await saved(p)).babies[0].log.length === n0 && !(await p.locator('.nvpanel.up').count()), 'uma dúvida não abre o registo nem guarda nada');
  r = await say('ao lanche comeu banana e gostou');
  ok(/Percebi/.test(r.text), 'e registar continua a funcionar depois de uma dúvida');
  r = await say('não');

  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();

  // Primeira vez: a nuvem dorme; manter o dedo acorda-a e só então se apresenta.
  const w = await open(browser, base, { st: state({ nuvemVoice: true }, 3), init: FAKE_AUDIO, nuvemIntro: true, wait: 3000 });
  ok(await w.locator('dialog.nvstage.asleep[open]').count() === 1 && /dormir/.test(await w.locator('.nvwake').innerText()), 'primeira vez: a nuvem abre a dormir e pede para a acordar');
  ok(await w.evaluate(() => getComputedStyle(document.querySelector('.nvsay')).visibility === 'hidden' && !window.__aud.length), 'enquanto dorme não fala');
  const box = await w.locator('.nvbig').boundingBox();
  await w.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await w.mouse.down(); await w.waitForTimeout(300); await w.mouse.up(); await w.waitForTimeout(300);
  ok(await w.locator('dialog.nvstage.asleep').count() === 1 && /Mais um bocadinho/.test(await w.locator('.nvwake').innerText()), 'um toque curto não a acorda');
  await w.mouse.down(); await w.waitForTimeout(1400); await w.mouse.up(); await w.waitForTimeout(2600);
  ok(!(await w.locator('dialog.nvstage.asleep').count()) && /Sou a nuvem/.test(await w.locator('.nvsay > p').innerText()), 'manter o dedo acorda-a e ela apresenta-se');
  ok(await w.evaluate(() => window.__aud.includes('intro-1.mp3')), 'a apresentação tem a voz gravada');
  ok(!w.errs.length, 'sem erros ' + w.errs.join(' | '));
  await w.context().close();
  const w2 = await open(browser, base, { st: state({}, 3), init: FAKE_AUDIO, nuvemIntro: true, wait: 3000, ctx: { reducedMotion: 'reduce' } });
  await w2.locator('.nvwakebtn').click(); await w2.waitForTimeout(1200);
  ok(/Sou a nuvem/.test(await w2.locator('.nvsay > p').innerText()), 'o botão «Acordar a nuvem» também a acorda (sem manter o dedo, com «reduzir movimento»)');
  await w2.context().close();

  // Pergunta do dia: três respostas de um toque; a nuvem guarda a resposta e lembra-se dela no dia seguinte.
  const day = n => new Date(Date.now() - n * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Europe/Lisbon' });
  const c = await open(browser, base, { st: state({ nuvemVoice: true }, 3), init: FAKE_AUDIO + NOON });
  ok(/Como estás hoje\?/.test(await c.locator('.skyask').innerText()) && await c.locator('.ciopts button').count() === 3, 'no topo do «Hoje» a nuvem pergunta «Como estás hoje?» com três respostas');
  await c.locator('.ciopts button').nth(1).click(); await c.waitForTimeout(500);
  const me = await c.evaluate(() => JSON.parse(localStorage.getItem('pn-nuvem-me')));
  ok(me.checkin === day(0) && me.moods[day(0)] === 'tired' && /mais simples/.test(await c.locator('.skysay').innerText()), 'um toque em «Cansada»: a nuvem responde e guarda em pn-nuvem-me');
  ok(await c.evaluate(() => window.__aud.includes('checkin-cansada.mp3')), 'a resposta fala com a gravação dela (checkin-cansada.mp3)');
  await c.reload(); await c.waitForTimeout(1200);
  ok(!(await c.locator('.skyask').count()) && (await c.locator('.skysay').innerText()).length > 10, 'depois de responder, fica a frase do dia');
  ok(!c.errs.length, 'sem erros ' + c.errs.join(' | '));
  await c.context().close();
  const c2 = await open(browser, base, { st: state({}, 3), init: FAKE_AUDIO + NOON + `localStorage.setItem('pn-nuvem-me', JSON.stringify({ checkin: '${day(1)}', days: ['${day(1)}'], moods: { '${day(1)}': 'tired' } }));` });
  ok(/Ontem estavas cansada\. E hoje\?/.test(await c2.locator('.skyask').innerText()), 'no dia seguinte lembra-se: «Ontem estavas cansada. E hoje?»');
  await c2.locator('.skynv').click(); await c2.waitForTimeout(2600);
  ok(/disseste-me que estavas cansada/.test(await c2.locator('.nvsay > p').innerText()), 'e ao abrir a nuvem também se lembra');
  await c2.context().close();
  const c3 = await open(browser, base, { st: state({ lang: 'en' }, 3) });
  ok(!(await c3.locator('.skyask, .skysay').count()), 'noutros idiomas não há pergunta (a nuvem só fala português)');
  await c3.context().close();

  // A semana contada pela nuvem (em português): a folha abre com a observação dela sobre a mãe.
  const s1 = await open(browser, base, { st: state({ nuvemVoice: true }, 9), init: FAKE_AUDIO + NOON });
  await s1.locator('.tabs button').nth(3).click(); await s1.waitForTimeout(400);
  await s1.getByRole('button', { name: /últimos 7 dias/ }).click(); await s1.waitForTimeout(900);
  ok(/Esta semana estiveste cá quase todos os dias/.test(await s1.locator('#sheet .weeknv.told').innerText()), 'a nuvem conta a semana: semana com muitos dias de registo');
  await s1.context().close();
  const s2 = await open(browser, base, { st: state({}, 9), init: FAKE_AUDIO + NOON + `localStorage.setItem('pn-nuvem-me', JSON.stringify({ days: ['${day(2)}'], moods: { '${day(2)}': 'tired' } }));` });
  await s2.locator('.tabs button').nth(3).click(); await s2.waitForTimeout(400);
  await s2.getByRole('button', { name: /últimos 7 dias/ }).click(); await s2.waitForTimeout(900);
  ok(/dias pesados/.test(await s2.locator('#sheet .weeknv.told').innerText()), 'se a mãe lhe contou que estava cansada, a nuvem reconhece a semana pesada');
  ok(!s2.errs.length, 'sem erros ' + s2.errs.join(' | '));
  await s2.context().close();

  // Reduzir movimento: a nuvem fica parada.
  const q = await open(browser, base, { st: state({}, 3), init: FAKE_AUDIO, ctx: { reducedMotion: 'reduce' } });
  const moving = await q.evaluate(() => [...document.querySelectorAll('.nvdock, .nvdock *')].some(e => {
    const s = getComputedStyle(e); return s.animationName !== 'none' && parseFloat(s.animationDuration) > 0.02 && s.animationIterationCount === 'infinite'; }));
  ok(!moving, 'com «reduzir movimento» a nuvem não tem animações em ciclo');
  await q.context().close();
};
