// A nuvem: abre (a partir da ilha do «Hoje», dentro do mundo; e no palco de sempre, onde o mundo não está), responde com frases gravadas,
// regista só depois de confirmar, mostra ajuda num pedido a sério. O resto da conversa no mundo: conversa.test.js.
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
  const audioOk = async (p, files) => (await Promise.all(files.map(f => p.request.head(base + 'audio/nuvem/' + f).then(r => r.ok())))).every(Boolean);
  // Escreve à nuvem (na conversa que estiver aberta: `box` = onde estão os botões, `bal` = o balão) e devolve a resposta.
  const talk = (p, box, bal) => async text => {
    await p.evaluate(() => { window.__aud = []; });
    if (await p.locator(box + ' .nvtype').isHidden()) await p.locator(box + ' .nvwrite, ' + box + ' .montewrite').first().click();
    await p.fill(box + ' .nvtype input', text);
    await p.press(box + ' .nvtype input', 'Enter');
    await p.waitForTimeout(2500);
    return p.evaluate(b => ({ text: document.querySelector(b + ' p').textContent, aud: window.__aud.slice(),
      acts: [...document.querySelectorAll(b + ' .nvsayacts button, ' + b + ' .nvsayacts a')].map(x => x.textContent) }), bal);
  };
  // As mesmas provas no mundo e no palco: responde com gravações, «sim» guarda, «não» não guarda, ajuda a sério com o SNS 24 e o 112.
  const flow = async (p, say, where, card) => {
    for (const [text, what] of [['Olá', 'olá'], ['estou cansada', 'cansaço'], ['quem és tu', 'quem és'], ['obrigada', 'obrigada']]) {
      const r = await say(text);
      ok(r.text.length > 10 && r.aud.length && await audioOk(p, r.aud), `${where}: «${text}»: responde (${what}) com gravação ${r.aud.join(',')}`);
    }
    const before = (await saved(p)).babies[0].log.length;
    let r = await say('ao almoço comeu cenoura e gostou');
    ok(/Percebi/.test(r.text) && await p.locator(card + '.up').count() === 1, `${where}: «ao almoço comeu cenoura»: diz o que percebeu, pergunta e sobe o cartão`);
    ok((await saved(p)).babies[0].log.length === before, `${where}: ainda não guardou`);
    await say('Não teve reação');
    r = await say('sim');
    const log = (await saved(p)).babies[0].log;
    ok(log.length === before + 1 && log[log.length - 1].food === 'carrot' && log[log.length - 1].meal === 'lunch', `${where}: depois do «sim» guarda cenoura ao almoço`);
    r = await say('ao jantar comeu brócolos');
    r = await say('não');
    ok((await saved(p)).babies[0].log.length === before + 1, `${where}: depois do «não» não guarda`);
    r = await say('já não aguento');
    ok(r.text.includes('SNS 24') && r.acts.some(a => /SNS/.test(a)) && r.acts.some(a => /112/.test(a)), `${where}: pedido de ajuda a sério: mostra SNS 24 e 112`);
  };

  // 1. No «Hoje»: tocar na nuvem da ilha abre a conversa ali mesmo, no mundo (sem a janela à parte).
  const p = await open(browser, base, { st: state({ nuvemVoice: true }, 3), init: FAKE_AUDIO });
  ok(await p.locator('.nvdock').count() === 1 && await p.locator('#isleWorld button.islenv').count() === 1, 'a nuvem mora na ilha do Hoje (e a do canto espera)');
  await p.locator('#isleWorld button.islenv').dispatchEvent('click'); // a ilha flutua (nunca está «parada» para o Playwright)
  await p.waitForTimeout(1200);
  ok(await p.evaluate(() => document.body.dataset.zone) === 'conversa' && !(await p.locator('dialog.nvstage').count()), 'ao tocar, a conversa abre no mundo (sem a janela só com a nuvem)');
  await flow(p, talk(p, '.cvpanel', '.cvsay'), 'mundo', '.cvcard');
  ok(!p.errs.length, 'mundo: sem erros ' + p.errs.join(' | '));
  await p.context().close();

  // 2. Onde o mundo não está (aqui: a decorar a ilha), a nuvem do canto abre o palco de sempre, com a mesma conversa.
  const s = await open(browser, base, { st: state({ nuvemVoice: true }, 3), init: FAKE_AUDIO });
  await s.locator('.decopill').click(); await s.waitForTimeout(800);
  await s.evaluate(() => document.querySelector('.nvdock').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })));
  await s.waitForTimeout(800);
  ok(await s.locator('dialog.nvstage[open]').count() === 1 && !(await s.evaluate(() => document.body.dataset.zone)), 'a decorar: abre-se o palco de sempre (o mundo fica como está)');
  ok(await s.evaluate(() => !document.querySelector('.nvstage .nvchar.felt') && !!document.querySelector('.nvstage .nvclip')), 'no palco, a nuvem de peluche (com os clipes animados)');
  await flow(s, talk(s, '.nvstage', '.nvstage .nvsay'), 'palco', '.nvstage .nvpanel');
  await s.keyboard.press('Escape'); await s.waitForTimeout(600);
  ok(!(await s.locator('dialog.nvstage').count()), 'palco: Esc fecha');
  ok(!s.errs.length, 'palco: sem erros ' + s.errs.join(' | '));
  await s.context().close();

  // 3. Tira-dúvidas (na conversa do mundo): leva à ficha do alimento ou ao guia da app; saúde é com o pediatra. Nada disto regista comida.
  const d = await open(browser, base, { st: state({ nuvemVoice: true }, 3), init: FAKE_AUDIO });
  await d.locator('#isleWorld button.islenv').dispatchEvent('click'); await d.waitForTimeout(1200);
  const ask = talk(d, '.cvpanel', '.cvsay');
  const n0 = (await saved(d)).babies[0].log.length;
  let r = await ask('como sirvo a cenoura?');
  ok(/ficha deste alimento/.test(r.text) && r.acts.some(a => /Cenoura/.test(a)) && await audioOk(d, r.aud), '«como sirvo a cenoura?»: leva à ficha da cenoura (com gravação)');
  await d.locator('.cvsay .nvsayacts button').first().click(); await d.waitForTimeout(600);
  ok(/Cenoura/.test(await d.evaluate(() => { const s = document.getElementById('sheet'); return s.open ? s.innerText : ''; })), 'o botão abre a ficha do alimento');
  await d.evaluate(() => document.getElementById('sheet').close()); await d.waitForTimeout(300);
  r = await ask('posso congelar a sopa');
  ok(/guia na app/.test(r.text) && r.acts.some(a => /Conservar/.test(a)), '«posso congelar a sopa»: leva ao guia de conservar');
  r = await ask('o morango dá alergia?');
  ok(/pediatra/.test(r.text) && !/ficha/.test(r.text) && r.acts.some(a => /SNS/.test(a)), 'dúvida de saúde: «isso é com o pediatra», com o SNS 24');
  r = await ask('o bebé tem febre');
  ok(/pediatra/.test(r.text), '«o bebé tem febre»: pediatra, sem conselhos');
  r = await ask('porque é que o céu é azul?');
  ok(/ainda não sei responder/.test(r.text) && r.acts.some(a => /Guias/.test(a)), 'pergunta que não conhece: diz que não sabe e mostra os guias');
  ok((await saved(d)).babies[0].log.length === n0 && !(await d.locator('.cvcard.up').count()), 'uma dúvida não abre o registo nem guarda nada');
  await d.locator('.cvsay .nvsayacts button', { hasText: 'Guias' }).click(); await d.waitForTimeout(900);
  ok(!(await d.evaluate(() => document.body.dataset.zone)) && !(await d.locator('#isleWorld').count()) && /Guias/.test(await d.locator('main').innerText()),
    '«Guias» sai da conversa do mundo e abre os guias');
  ok(!d.errs.length, 'tira-dúvidas: sem erros ' + d.errs.join(' | '));
  await d.context().close();

  // 4. Pergunta do dia: no mundo é um cartão de «Para ti hoje» (logo a seguir ao pedido de conta; sem ele, é o primeiro e a linha da gaveta mostra-a); três respostas de um toque;
  // a nuvem guarda a resposta e lembra-se dela no dia seguinte.
  const day = n => new Date(Date.now() - n * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Europe/Lisbon' });
  const row = q => q.evaluate(() => (document.querySelector('.foryou .rname') || {}).textContent || '');
  const forYou = async q => {
    for (let i = 0; i < 3 && await q.evaluate(() => document.querySelector('.wdock').dataset.state) !== 'max'; i++) {
      await q.locator('.whandle').focus(); await q.keyboard.press('ArrowUp'); await q.waitForTimeout(450);
    }
    await q.locator('.foryou').click(); await q.waitForTimeout(600);
  };
  // Inicializar a decisão uma só vez, sem substituir a resposta ao reabrir o diário.
  const optedIn = `if (!sessionStorage.getItem('caderno-inicial')) {
    sessionStorage.setItem('caderno-inicial','1');
    localStorage.setItem('pn-nuvem-me', JSON.stringify({ choice: { version: 1, at: Date.now(), lang: 'pt' } }));
  }`;
  const c = await open(browser, base, { st: state({ nuvemVoice: true, syncAsk: Date.now() }, 3), init: FAKE_AUDIO + NOON + optedIn });
  ok(/^Como estás hoje\?$/.test(await row(c)), '«Para ti hoje» abre com a pergunta da nuvem: «Como estás hoje?»');
  await forYou(c);
  ok(await c.locator('#sheet .nvcheckin .ciopts button').count() === 3, 'na folha, três respostas de um toque');
  await c.locator('#sheet .nvcheckin .ciopts button').nth(1).click(); await c.waitForTimeout(500);
  const me = await c.evaluate(() => JSON.parse(localStorage.getItem('pn-nuvem-me')));
  ok(me.checkin === day(0) && me.moods[day(0)] === 'tired' && /mais simples/.test(await c.locator('#sheet .nvcheckin').innerText()), 'um toque em «Cansada»: a nuvem responde e guarda em pn-nuvem-me');
  ok(await c.evaluate(() => window.__aud.includes('checkin-cansada.mp3')), 'a resposta fala com a gravação dela (checkin-cansada.mp3)');
  await c.reload(); await c.waitForTimeout(1500);
  ok(await c.evaluate(d => JSON.parse(localStorage.getItem('pn-nuvem-me')).checkin === d, day(0)), 'a resposta da família mantém-se ao recarregar');
  ok(!/Como estás/.test(await row(c)) && !(await c.locator('.nvcheckin').count()), 'depois de responder, a pergunta não volta nesse dia');
  ok(!c.errs.length, 'pergunta do dia: sem erros ' + c.errs.join(' | '));
  await c.context().close();
  const c2 = await open(browser, base, { st: state({ syncAsk: Date.now() }, 3), init: FAKE_AUDIO + NOON + `localStorage.setItem('pn-nuvem-me', JSON.stringify({ choice:{version:1,at:1,lang:'pt'}, checkin: '${day(1)}', days: ['${day(1)}'], moods: { '${day(1)}': 'tired' } }));` });
  ok(/Ontem estavas cansada\. E hoje\?/.test(await row(c2)), 'no dia seguinte lembra-se: «Ontem estavas cansada. E hoje?»');
  await c2.locator('#isleWorld button.islenv').dispatchEvent('click'); await c2.waitForTimeout(2600);
  ok(/disseste-me que estavas cansada/.test(await c2.locator('.cvsay p').first().innerText()), 'e ao abrir a conversa a nuvem também se lembra');
  await c2.context().close();
  const c3 = await open(browser, base, { st: state({ lang: 'en' }, 3), init: NOON });
  ok(!(await c3.locator('.nvcheckin').count()) && !/today\?|hoje\?/i.test(await row(c3)), 'noutros idiomas não há pergunta (a nuvem só fala português)');
  await c3.context().close();
  const off = await open(browser, base, { st: state({}, 3), init: NOON });
  ok(!/Como estás hoje/.test(await row(off)), 'sem escolha de memória não pede um estado de espírito');
  await forYou(off);
  ok(!await off.locator('#sheet .synccard, #sheet .nvcheckin').count(), 'sem adesão, sem pedido de memória nem de envio do diário');
  await off.context().close();
  const c4 = await open(browser, base, { st: state({}, 3), init: NOON + optedIn });
  ok(/Como estás hoje/.test(await row(c4)), 'a pergunta escolhida pela família aparece sem convite à cópia');
  await forYou(c4);
  ok(!await c4.locator('#sheet .synccard').count() && await c4.locator('#sheet .nvcheckin').count() === 1,
    'não oferece novos envios para a loja');
  await c4.keyboard.press('Escape'); await c4.waitForTimeout(500);
  ok(await c4.evaluate(() => { const r = document.scrollingElement; return r.scrollHeight <= r.clientHeight; }), 'com a pergunta do dia, o «Hoje» continua numa só tela');
  await c4.context().close();

  // A semana contada pela nuvem (em português): a folha abre com a observação dela sobre a mãe.
  const s1 = await open(browser, base, { st: state({ nuvemVoice: true }, 9), init: FAKE_AUDIO + NOON + `localStorage.setItem('pn-nuvem-me',JSON.stringify({choice:{version:1,at:1,lang:'pt'},}));` });
  await s1.locator('.tabs button').nth(3).click(); await s1.waitForTimeout(400);
  await s1.getByRole('button', { name: /últimos 7 dias/ }).click(); await s1.waitForTimeout(900);
  ok(/Esta semana estiveste cá quase todos os dias/.test(await s1.locator('#sheet .weeknv.told').innerText()), 'a nuvem conta a semana: semana com muitos dias de registo');
  await s1.context().close();
  const s2 = await open(browser, base, { st: state({}, 9), init: FAKE_AUDIO + NOON + `localStorage.setItem('pn-nuvem-me', JSON.stringify({ choice:{version:1,at:1,lang:'pt'}, days: ['${day(2)}'], moods: { '${day(2)}': 'tired' } }));` });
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
