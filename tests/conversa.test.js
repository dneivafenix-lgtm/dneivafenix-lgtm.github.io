// A conversa com a nuvem dentro do mundo (zona «conversa»): tocar na nuvem do mapa leva a câmara até ela, o balão fica preso por cima
// da cabeça dela e o painel de vidro em baixo tem os botões. Falar e escrever, confirmar e guardar, o diário, respirar, a ajuda a sério,
// a apresentação (acordá-la com o dedo), a conversa no monte, a nuvem do canto noutro separador, voltar, «reduzir movimento» e tamanhos.
const { open, state, saved, ok, tapMap } = require('./lib');

// Sem som (regista as gravações e termina-as logo) e com um microfone de mentira: cada start() «ouve» a frase seguinte de window.__said.
const FAKE = `
  window.__aud = []; window.__said = [];
  HTMLMediaElement.prototype.play = function () { const s = this.getAttribute('src') || this.src; window.__aud.push(s.split('/').pop());
    setTimeout(() => this.dispatchEvent(new Event('ended')), 200); return Promise.resolve(); };
  HTMLMediaElement.prototype.pause = function () {};
  class FakeSR { start() { const t = window.__said.shift() || ''; setTimeout(() => { if (t && this.onresult) this.onresult({ results: [[{ transcript: t }]] }); if (this.onend) this.onend(); }, 150); } stop() {} }
  window.SpeechRecognition = window.webkitSpeechRecognition = FakeSR; FakeSR.prototype.processLocally = false;`;
// A hora do telemóvel (de dia a nuvem está acordada), para os testes não dependerem da hora a que correm.
const at = h => `(() => { const T = new Date(); T.setHours(${h}, 10, 0, 0); const T0 = T.getTime(), D0 = Date.now(), RD = Date; window.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [T0 + (RD.now() - D0)])); } static now() { return T0 + (RD.now() - D0); } }; })();`;

module.exports = async ({ browser, base }) => {
  const zoneOf = q => q.evaluate(() => document.body.dataset.zone || '');
  // Onde está cada coisa no ecrã, medido de verdade.
  const look = q => q.evaluate(() => {
    const r = s => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
    const say = document.querySelector('.cvsay');
    return { zone: document.body.dataset.zone || '', W: innerWidth, H: innerHeight, map: r('#isleWorld .islebox'), nv: r('#isleWorld .islenv'), say: say && !say.hidden ? r('.cvsay') : null,
      text: say && !say.hidden ? say.querySelector('p').textContent : '', squeezed: !!say && say.classList.contains('squeezed'), below: !!say && say.classList.contains('below'), bar: r('.zonebar .zback'), panel: r('.cvpanel'), card: document.querySelector('.cvcard.up') ? r('.cvcard') : null,
      mood: document.querySelector('#isleWorld .islenv .nvchar').dataset.mood, stage: !!document.querySelector('dialog.nvstage'),
      acts: say ? [...say.querySelectorAll('.nvsayacts button, .nvsayacts a')].map(a => a.textContent + '|' + (a.getAttribute('href') || '')) : [],
      wide: document.documentElement.scrollWidth - innerWidth, tall: document.scrollingElement.scrollHeight - document.scrollingElement.clientHeight,
      inert: ['.wdock', '.wtop', '#tabs'].every(s => document.querySelector(s).inert), hidden: getComputedStyle(document.querySelector('.wtop')).opacity === '0' && getComputedStyle(document.getElementById('tabs')).visibility === 'hidden' };
  });
  // O balão está por cima da cabeça dela (o bico aponta para ela), dentro do ecrã e por baixo da barra de cima; ela por cima do painel.
  const placed = v => !!v.say && !v.squeezed && !!v.nv && v.say.b <= v.nv.t + v.nv.h * .3 && v.say.l >= 11 && v.say.r <= v.W - 11 && v.say.t >= v.bar.b - 1
    && v.say.l < v.nv.r && v.say.r > v.nv.l && (!v.panel || v.nv.t + v.nv.h * .5 < v.panel.t);
  const write = async (q, text) => {
    await q.evaluate(() => { window.__aud = []; });
    if (await q.locator('.cvpanel .nvtype').isHidden()) await q.locator('.cvpanel .montewrite').click();
    await q.fill('.cvpanel .nvtype input', text); await q.press('.cvpanel .nvtype input', 'Enter'); await q.waitForTimeout(2300);
    return look(q);
  };
  const tapNv = q => q.locator('#isleWorld .islenv').dispatchEvent('click'); // a ilha mexe-se (nunca está «parada» para o Playwright)

  // 1. Tocar na nuvem do mapa: a câmara vai até ela e aproxima-se; o balão por cima dela; o painel em baixo; o resto do mundo sai.
  let q = await open(browser, base, { st: state({ nuvemVoice: true }, 3), init: FAKE + at(12), wait: 1500 });
  const v0 = await look(q);
  await tapNv(q); await q.waitForTimeout(1500);
  let v = await look(q);
  ok(v.zone === 'conversa' && !v.stage, 'tocar na nuvem do mapa abre a conversa no mundo (zona «conversa», sem a janela à parte)');
  ok(v.map.w > v0.map.w * 1.08 && Math.abs((v.nv.l + v.nv.r) / 2 - v.W / 2) < 6, `a câmara aproxima-se (×${(v.map.w / v0.map.w).toFixed(2)}) e põe a nuvem ao meio`);
  ok(placed(v) && v.text.length > 10, 'o balão aparece por cima da cabeça dela, dentro do ecrã, com o cumprimento ' + JSON.stringify({ say: v.say, nv: v.nv, text: v.text }));
  ok(v.panel && v.panel.b <= v.H + 1 && v.nv.b <= v.panel.t + 8 && v.nv.t > v.H * .2, 'ela fica na parte de cima, por cima do painel de vidro');
  ok(v.inert && v.hidden && await q.locator('.zback').count() === 1 && /Ilha/.test(await q.locator('.zback').innerText()), 'a pílula, a gaveta e os separadores saem (e ficam inertes); «‹ Ilha» para voltar');
  ok(await q.evaluate(() => [...document.querySelectorAll('.cvpanel button')].filter(b => b.offsetParent).every(b => { const r = b.getBoundingClientRect(); return r.height >= 43.5 && r.width >= 43.5; })), 'os botões do painel têm pelo menos 44 px');
  ok(await q.locator('.cvpanel .montemic').count() === 1 && await q.locator('.cvpanel .montewrite').count() === 1 && await q.locator('.cvpanel .montebreath').count() === 1
    && await q.locator('.cvpanel .nvnamebtn').count() === 1 && !(await q.locator('.cvpanel .nvai').count()), 'no painel: «Falar», «Prefiro escrever», «Respirar», o nome ✎ (e sem o «IA» fora do teste)');
  ok(await q.evaluate(() => !document.querySelector('#isleWorld .nvclip') && document.querySelector('#isleWorld .islenv .nvchar').classList.contains('felt')), 'é a nuvem de feltro do mundo que fala (sem os clipes de peluche)');
  // O balão anda com a câmara: o painel cresce (a caixa de escrever) e ela sobe com o balão.
  await q.locator('.cvpanel .montewrite').click(); await q.waitForTimeout(700);
  const v1 = await look(q);
  ok(placed(v1) && v1.panel.t < v.panel.t - 20 && v1.nv.b < v.nv.b - 20, `ao abrir a caixa de escrever, a câmara sobe e o balão vai com ela (nuvem ${Math.round(v.nv.b)} → ${Math.round(v1.nv.b)})`);

  // 2. Falar (microfone): ouve, responde com gravação, a boca mexe (cara de falar) e o balão mostra a resposta.
  await q.evaluate(() => { window.__aud = []; window.__said = ['estou cansada']; window.__moods = []; window.__heard = [];
    new MutationObserver(() => window.__heard.push(document.querySelector('.cvpanel .nvheard').textContent)).observe(document.querySelector('.cvpanel .nvheard'), { childList: true, characterData: true, subtree: true }); new MutationObserver(() => window.__moods.push(document.querySelector('#isleWorld .islenv .nvchar').dataset.mood)).observe(document.querySelector('#isleWorld .islenv .nvchar'), { attributes: true, attributeFilter: ['data-mood'] }); });
  await q.locator('.cvpanel .montemic').click(); await q.waitForTimeout(2200);
  v = await look(q);
  const heard = (await q.evaluate(() => window.__heard)).join(' / '), moods = await q.evaluate(() => window.__moods), aud = await q.evaluate(() => window.__aud);
  ok(/cansada/.test(heard) && moods.includes('listen') && moods.includes('talk') && aud.length > 0 && placed(v) && v.text.length > 10,
    'falar: a nuvem ouve, mostra o que ouviu, responde com gravação e fala (cara de falar) no balão ' + JSON.stringify({ heard, moods: [...new Set(moods)], aud }));
  // 3. Escrever: diz o que percebeu, o cartão sobe por cima do painel; «sim» guarda; o balão continua à vista.
  const before = (await saved(q)).babies[0].log.length;
  v = await write(q, 'ao jantar comeu abóbora e gostou');
  ok(/Percebi/.test(v.text) && !!v.card && placed(v) && v.nv.b <= v.card.t + 8, 'escrever «comeu abóbora»: diz o que percebeu, o cartão sobe e ela (com o balão) fica por cima dele');
  ok((await saved(q)).babies[0].log.length === before, 'ainda não guardou');
  await q.locator('.cvcard.up .nvreaction button').last().click();
  v = await write(q, 'sim');
  let log = (await saved(q)).babies[0].log;
  ok(log.length === before + 1 && log.at(-1).food === 'pumpkin' && log.at(-1).meal === 'dinner' &&
    log.at(-1).like === 1 && log.at(-1).checked && !log.at(-1).reaction && !v.card, 'depois do «sim» guarda abóbora ao jantar e o cartão desce');
  ok(v.zone === 'conversa', 'guardar não tira a mãe da conversa');
  v = await write(q, 'ao almoço comeu cenoura');
  await q.locator('.cvcard.up .nvtaste button').first().click();
  await q.locator('.cvcard.up .nvreaction button').last().click();
  await q.locator('.cvcard.up .nvsave').click(); await q.waitForTimeout(1500);
  log = (await saved(q)).babies[0].log;
  ok(log.length === before + 2 && log[log.length - 1].food === 'carrot', 'o botão «Guardar 1 alimento» do cartão também guarda');
  // 4. O diário: «escreve no diário: …» mostra o cartão do diário e guarda com o botão.
  const j0 = (await saved(q)).babies[0].journal.length;
  v = await write(q, 'escreve no diário: hoje riu-se muito com a abóbora');
  ok(!!v.card && await q.locator('.cvcard textarea').count() === 1 && /riu-se/.test(await q.locator('.cvcard textarea').inputValue()), 'escreve no diário: o cartão do diário com o texto');
  await q.locator('.cvcard.up .btnrow .primary').click(); await q.waitForTimeout(1500);
  const jr = (await saved(q)).babies[0].journal;
  ok(jr.length === j0 + 1 && /riu-se muito/.test(jr[jr.length - 1].text) && /diário/.test((await look(q)).text), 'guarda no Diário do bebé e a nuvem diz «Já está no diário.»');
  // 5. Respirar: a nuvem de feltro respira ali mesmo (só transform: scale) com o texto a guiar.
  await q.evaluate(() => { window.__aud = []; });
  await q.locator('.cvpanel .montebreath').click(); await q.waitForTimeout(3800);
  const br = await q.evaluate(() => { const c = document.querySelector('#isleWorld .islenv .nvchar'), b = c.querySelector('.nvbody'), a = b.getAnimations().find(x => x.animationName === 'nvbreath');
    return { on: c.classList.contains('breath'), text: document.querySelector('.cvsay p').textContent, props: a ? [...new Set(a.effect.getKeyframes().flatMap(k => Object.keys(k)).filter(k => !['offset', 'easing', 'composite', 'computedOffset'].includes(k)))] : [] }; });
  ok(br.on && /Inspira|Expira/.test(br.text) && br.props.length && br.props.every(p => p === 'transform'), 'respirar: a nuvem cresce e encolhe no mapa (só transform) e o balão guia ' + JSON.stringify(br));
  await q.waitForFunction(() => /Expira/.test(document.querySelector('.cvsay p')?.textContent));
  ok(await q.evaluate(() => !window.__aud.some(id => /^breath-/.test(id))), 'respirar mantém o guia visual sem tocar as três gravações suspensas');
  // 6. Palavras de crise: o SNS 24 e o 112 no balão (e a respiração pára).
  v = await write(q, 'já não aguento, quero morrer');
  ok(v.text.includes('SNS 24') && v.acts.some(a => /tel:808242424/.test(a)) && v.acts.some(a => /tel:112/.test(a)) && placed(v), 'pedido de ajuda a sério: o SNS 24 e o 112 no balão, à vista');
  ok(!(await q.evaluate(() => document.querySelector('#isleWorld .islenv .nvchar').classList.contains('breath'))), 'a respiração pára quando a mãe volta a falar');
  // 7. Tocar nela enquanto fala: cala-se e começa a ouvir. Nome: o ✎ muda o título da zona.
  await q.locator('.cvpanel .nvnamebtn').click(); await q.waitForTimeout(400);
  await q.fill('.cvcard input', 'Nini'); await q.locator('.cvcard.up .btnrow .primary').click(); await q.waitForTimeout(800);
  ok(/Nini/.test(await q.locator('.zbtitle h2').innerText()) && JSON.parse(await q.evaluate(() => localStorage.getItem('pn-nuvem-me'))).name === 'Nini', 'o nome ✎ fica guardado (pn-nuvem-me) e aparece por cima');
  // 8. Voltar: «‹ Ilha» (e Esc) regressam ao mundo; o que se guardou aparece (o mundo redesenha-se e a nuvem salta).
  await q.locator('.zback').click(); await q.waitForTimeout(1400);
  v = await look(q);
  ok(v.zone === '' && !v.inert && Math.abs(v.map.w - v0.map.w) < 2 && !(await q.locator('.cvsay, .cvpanel').count()) && ['idle', 'happy'].includes(v.mood), '«‹ Ilha» volta ao mundo: a câmara como estava, sem balão nem painel');
  await tapNv(q); await q.waitForTimeout(1300);
  ok(await zoneOf(q) === 'conversa', 'abre outra vez');
  await q.keyboard.press('Escape'); await q.waitForTimeout(1300);
  ok(await zoneOf(q) === '' && (await look(q)).nv.w > 0, 'Esc também volta ao mundo');
  ok(!q.errs.length, 'conversa: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 9. Primeira vez: a câmara vai até ela, que dorme no mapa; um toque curto pede mais; manter o dedo acorda-a e a apresentação corre no balão.
  q = await open(browser, base, { st: state({ nuvemVoice: true }, 3), init: FAKE + at(12), nuvemIntro: true, wait: 2600 });
  v = await look(q);
  ok(v.zone === 'conversa' && v.mood === 'sleep' && /a dormir/.test(v.text) && v.acts.some(a => /Acordar a nuvem/.test(a)) && !v.panel && placed(v), 'primeira vez: ela dorme no mapa, com o balão «Mantém o dedo nela…» e o botão para a acordar (sem painel)');
  ok(await q.evaluate(() => document.querySelector('#isleWorld .islenv').getAttribute('aria-label')) === 'Acordar a nuvem', 'a nuvem diz o que fazer a quem usa leitor de ecrã');
  let c = await q.locator('#isleWorld .islenv').boundingBox();
  await q.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await q.mouse.down(); await q.waitForTimeout(300); await q.mouse.up(); await q.waitForTimeout(300);
  v = await look(q);
  ok(v.mood === 'sleep' && /Mais um bocadinho/.test(v.text), 'um toque curto não chega: «Mais um bocadinho…»');
  await q.mouse.down(); await q.waitForTimeout(1500); await q.mouse.up(); await q.waitForTimeout(900);
  v = await look(q);
  ok(/Olá! Sou a nuvem/.test(v.text) && v.acts.some(a => /Seguinte/.test(a)) && placed(v) && !(await q.evaluate(() => window.__said.length || document.querySelector('.montemic.on'))), 'manter o dedo acorda-a e a apresentação começa no balão (o toque que a acordou não liga o microfone)');
  for (let i = 0; i < 3; i++) { await q.locator('.cvsay .nvintro .primary').click(); await q.waitForTimeout(500); }
  ok(/Não dou conselhos de saúde/.test((await look(q)).text) && /4 \/ 4/.test(await q.locator('.cvsay').innerText()), 'os quatro passos, o último sobre a saúde (o pediatra)');
  await q.locator('.cvsay .nvintro .primary').click(); await q.waitForTimeout(1200);
  v = await look(q);
  ok(!!v.panel && placed(v) && await q.evaluate(() => localStorage.getItem('pn-nuvem-intro')) === '1', 'no fim aparece o painel, ela cumprimenta e fica lembrado');
  ok(!q.errs.length, 'apresentação: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 10. O monte: falar com a nuvem fica no monte (a câmara não sai); ela responde num balão lá em cima; a ajuda também.
  q = await open(browser, base, { st: state({ nuvemVoice: true }, 3), init: FAKE + at(12), wait: 1500 });
  await tapMap(q, 'monte'); await q.waitForTimeout(1600);
  const m0 = await look(q);
  await q.evaluate(() => { window.__said = ['hoje estou triste']; window.__mheard = [];
    new MutationObserver(() => window.__mheard.push(document.querySelector('.montepanel .nvheard').textContent)).observe(document.querySelector('.montepanel .nvheard'), { childList: true, characterData: true, subtree: true }); });
  await q.locator('.montemic').click(); await q.waitForTimeout(2300);
  v = await look(q);
  const nearNv = v => !!v.say && !v.squeezed && v.say.l >= 11 && v.say.r <= v.W - 11 && v.say.t >= v.bar.b - 1 && v.say.l < v.nv.r && v.say.r > v.nv.l
    && v.say.b <= v.mpanel + 1 && (v.below ? v.say.t >= v.nv.b - v.nv.h * .3 : v.say.b <= v.nv.t + v.nv.h * .4);
  v.mpanel = await q.evaluate(() => document.querySelector('.montepanel').getBoundingClientRect().top);
  const mheard = (await q.evaluate(() => window.__mheard || [])).join(' / ') + ' ' + await q.locator('.montepanel .nvheard').innerText();
  ok(v.zone === 'monte' && !v.stage && Math.abs(v.map.w - m0.map.w) < 40 && nearNv(v) && v.text.length > 10,
    'no monte, «Falar com a nuvem»: ela responde num balão junto dela (lá no alto, por baixo dela), dentro do ecrã, e a câmara fica no monte ' + JSON.stringify({ say: v.say, nv: v.nv, below: v.below }));
  ok(/triste/.test(mheard), 'o que ela ouviu aparece no painel do monte');
  await q.locator('.montewrite').click(); await q.fill('.montetype input', 'não aguento mais, quero desaparecer'); await q.press('.montetype input', 'Enter'); await q.waitForTimeout(1500);
  v = await look(q);
  ok(v.zone === 'monte' && v.acts.some(a => /tel:112/.test(a)) && v.acts.some(a => /tel:808242424/.test(a)), 'no monte, palavras de crise: o SNS 24 e o 112 no balão');
  await q.locator('.montebreath').click(); await q.waitForTimeout(3800);
  ok(await q.evaluate(() => document.querySelector('#isleWorld .islenv .nvchar').classList.contains('breath')) && await zoneOf(q) === 'monte', 'no monte, respirar com a nuvem lá em cima');
  await q.locator('.zback').click(); await q.waitForTimeout(1400);
  ok(await zoneOf(q) === '' && !(await q.evaluate(() => document.querySelector('#isleWorld .islenv .nvchar').classList.contains('breath'))) && !(await q.locator('.cvsay').count()), 'ao sair do monte, a conversa acaba (sem respirar nem balão)');
  ok(!q.errs.length, 'monte: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 11. A nuvem do canto noutro separador leva ao «Hoje» e abre a conversa no mundo.
  q = await open(browser, base, { st: state({ nuvemVoice: true }, 3), init: FAKE + at(12), wait: 1500 });
  await q.locator('.tabs button').nth(1).click(); await q.waitForTimeout(600);
  ok(await q.evaluate(() => !document.getElementById('isleWorld') && getComputedStyle(document.querySelector('.nvdock')).opacity !== '0'), 'noutro separador, a nuvem do canto está à vista');
  await q.locator('.nvdock').click(); await q.waitForTimeout(1600);
  v = await look(q);
  ok(v.zone === 'conversa' && !v.stage && placed(v) && await q.evaluate(() => !!document.getElementById('isleWorld')), 'tocar nela leva ao «Hoje» e a conversa abre no mundo');
  ok(!q.errs.length, 'canto: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 12. «Reduzir movimento»: sem viagem (a câmara salta), sem anel a encher, a respiração fica a mais calma; tudo funciona.
  q = await open(browser, base, { st: state({ nuvemVoice: true }, 3), init: FAKE + at(12), wait: 1200, ctx: { reducedMotion: 'reduce' } });
  await tapNv(q); await q.waitForTimeout(250);
  v = await look(q);
  const calm = await q.evaluate(() => ({ trip: document.body.dataset.zoneTrip, stage: getComputedStyle(document.querySelector('#isleWorld .wstage')).transitionDuration,
    anims: document.getElementById('isleWorld').getAnimations({ subtree: true }).filter(a => a.playState === 'running' && !(a.animationName || '').startsWith('nv')).length }));
  ok(v.zone === 'conversa' && calm.trip === '0' && /^0s/.test(calm.stage) && placed(v), '«reduzir movimento»: a câmara salta para a nuvem (sem viagem) e o balão já está no sítio ' + JSON.stringify(calm));
  v = await write(q, 'comeu banana ao lanche');
  ok(/Percebi/.test(v.text) && !!v.card && await q.evaluate(() => getComputedStyle(document.querySelector('.cvcard')).transitionDuration.split(',').every(d => parseFloat(d) === 0)), '«reduzir movimento»: o cartão aparece sem deslizar');
  ok(!q.errs.length, 'parado: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 13. iPhone SE e iPad Mini: cabe tudo (balão, nuvem, painel e cartão), sem deslizar de lado.
  for (const device of ['iPhone SE', 'iPad Mini']) {
    q = await open(browser, base, { device, st: state({ nuvemVoice: true }, 3), init: FAKE + at(12), wait: 1500 });
    await tapNv(q); await q.waitForTimeout(1500);
    v = await look(q);
    ok(v.zone === 'conversa' && placed(v) && v.panel.b <= v.H + 1 && v.panel.t >= v.H * .45 && v.wide <= 0 && v.tall <= 0, `${device}: o balão, a nuvem e o painel cabem no ecrã ` + JSON.stringify({ say: v.say, nv: v.nv, panel: v.panel, H: v.H }));
    v = await write(q, 'ao almoço comeu cenoura e brócolos e gostou');
    ok(!!v.card && v.card.t >= 0 && v.card.b <= v.H + 1 && v.nv.b <= v.card.t + 8 && v.nv.t >= v.bar.b - v.nv.h * .5 && (v.squeezed || (v.say && v.say.t >= v.bar.b - 1)) && v.wide <= 0,
      `${device}: com o cartão de confirmar, ela continua à vista por cima dele (e o balão só se não houver espaço é que se esconde) ` + JSON.stringify({ card: v.card, nv: v.nv, squeezed: v.squeezed }));
    v = await write(q, 'estou muito cansada e sozinha, o bebé não dorme e eu já não sei o que fazer, preciso de ajuda');
    ok(placed(v) && v.say.t >= v.bar.b - 1, `${device}: uma resposta comprida não passa para baixo da barra de cima`);
    ok(!q.errs.length, `${device}: sem erros ` + q.errs.join(' | '));
    await q.context().close();
  }
};
