// O mundo no «Hoje» (como o planeta do Tolan): o mapa da ilha a encher o ecrã, sem moldura, com o nome do bebé e o «Decorar» a flutuar
// e a gaveta por cima. Cabe sem deslizar; a gaveta tem três estados (só a pega com as 4 refeições, com o dia e as refeições, aberta);
// tocar numa coisa da ilha abre um balão; uma só nuvem (a da ilha); o ciclo pára quando não está à vista; com «reduzir movimento» fica
// tudo parado. A câmara, as placas e o monte: mundo-grande.test.js.
const fs = require('fs');
const path = require('path');
const { ROOT, open, pickPastDay, state, sheet, saved, ok } = require('./lib');

module.exports = async ({ browser, base }) => {
  global.window = {};
  for (const f of ['foods.js', 'ilha.js']) new Function('window', fs.readFileSync(path.join(ROOT, f), 'utf8'))(global.window);
  const ALL = global.window.DiaryFoods.foods.map(x => x.id);
  delete global.window;
  const MEIO = ['carrot', 'pumpkin', 'sweetpotato', 'broccoli', 'banana', 'apple', 'pear', 'avocado', 'oats', 'egg', 'rice', 'courgette', 'peas', 'yogurt', 'chicken'];
  const GRUPOS = { carrot: 'cenoura', pumpkin: 'abobora', sweetpotato: 'batata-doce', broccoli: 'brocolos', banana: 'banana', apple: 'maca', pear: 'pera', avocado: 'abacate',
    oats: 'espiga', egg: 'ovo', rice: 'arroz', courgette: 'courgette', peas: 'ervilhas', yogurt: 'iogurte', chicken: 'frango' };
  const day = i => new Date(Date.now() - (2 + (i % 30)) * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Europe/Lisbon' });
  // Uma mãe com `foods` provados nos últimos dias; por omissão já viu tudo na ilha (nada brota).
  const st = (foods, extra = {}, baby = {}) => {
    const s = state(extra, 0);
    s.babies[0].log = foods.map((f, i) => ({ id: 'i' + i, food: f, date: day(i), like: 1, reaction: false, checked: true, note: '', meal: 'lunch', recipe: null }));
    Object.assign(s.babies[0], { marcos: [10, 25, 50, 75, 100].filter(m => m <= foods.length), ilha: foods.map(f => GRUPOS[f]).filter(Boolean), ilhaVista: { g: 99, n: 999 }, sky: foods.length }, baby);
    return s;
  };
  // Tudo o que interessa no ecrã, medido de verdade.
  const look = q => q.evaluate(() => {
    const W = document.getElementById('isleWorld'), sh = document.querySelector('.wsheet'), se = document.scrollingElement, tabs = document.getElementById('tabs').getBoundingClientRect();
    const r = x => x ? x.getBoundingClientRect() : null, sr = r(sh), nv = r(W && W.querySelector('.islenv')), top = r(document.querySelector('.wtop'));
    const box = r(W && W.querySelector('.islebox')), vis = sr ? Math.max(0, tabs.top - sr.top) : 0, img = W && W.querySelector('.isleimg');
    const nuvens = [...document.querySelectorAll('.nvchar')].filter(e => e.getClientRects().length && !e.closest('dialog') && getComputedStyle(e.closest('.nvdock') || e).opacity !== '0').length;
    return { on: !!W && document.body.classList.contains('onworld') && document.body.classList.contains('isleline') && !!W.querySelector('.isle'),
      tall: se.scrollHeight - se.clientHeight, wide: document.documentElement.scrollWidth - innerWidth,
      fixed: !!W && getComputedStyle(W).position === 'fixed' && r(W).top <= 0 && r(W).height >= innerHeight - 1,
      sky: !!img && /mundo\/mundo-(2048|4096)\.webp/.test(img.src),
      state: (document.querySelector('.wdock') || {}).dataset ? document.querySelector('.wdock').dataset.state : '',
      expanded: (document.querySelector('.whandle') || { getAttribute: () => '' }).getAttribute('aria-expanded'),
      sheetTop: sr ? Math.round(tabs.top - vis) : 0, vis: Math.round(vis), sheetW: sr ? Math.round(sr.width) : 0, sheetX: sr ? Math.round(sr.left + sr.width / 2 - innerWidth / 2) : 0,
      nvBottom: nv ? Math.round(nv.bottom) : 0, nvTop: nv ? Math.round(nv.top) : 0, topBottom: top ? Math.round(top.bottom) : 0, isleW: box ? Math.round(box.width) : 0,
      // A ponte pode começar sob a gaveta. A ilha central cobre a parte visível até à barra de separadores.
      isleIn: !!box && +W.dataset.zoom === .6 && Math.abs(box.width - .6 * r(W.querySelector('.wstage')).width) < 1 &&
        box.left <= 1 && box.right >= innerWidth - 1 && box.top - .8 * box.height <= 1 &&
        box.top + .98 * box.height >= tabs.top - 1 && box.top + window.DiaryIsle.WORLD[3] * box.height >= innerHeight - 1 &&
        Math.abs(box.left + box.width / 2 - innerWidth / 2) < 1,
      head: !!document.querySelector('header.top') && getComputedStyle(document.querySelector('header.top')).display !== 'none',
      mealsInert: !!(document.querySelector('.wmeals') || {}).inert, moreInert: !!(document.querySelector('.wmore') || {}).inert,
      nuvens, talk: !!(W && W.querySelector('button.islenv[aria-label="Falar com a nuvem"]')), skynv: !!document.querySelector('.skynv'),
      dock: getComputedStyle(document.querySelector('.nvdock') || document.body).opacity, peek: !!(document.querySelector('.nvpeek') || {}).offsetParent,
      loop: W && W.querySelector('.isle') ? W.querySelector('.isle').dataset.loop || '' : '', pop: (document.querySelector('.wpop') || {}).innerText || '' };
  });
  // A hora do telemóvel (de dia a nuvem acorda; das 22h às 6h dorme e não salta), para os testes não dependerem da hora a que correm.
  const at = h => `(() => { const T = new Date(); T.setHours(${h}, 10, 0, 0); const T0 = T.getTime(), D0 = Date.now(), RD = Date; window.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [T0 + (RD.now() - D0)])); } static now() { return T0 + (RD.now() - D0); } }; })();`;
  const tap = (q, sel) => q.locator(sel).first().dispatchEvent('click'); // a ilha mexe-se (nunca está «parada» para o Playwright)
  // Arrasta o mapa (devagar e parando antes de largar, sem balanço) até a coisa `sel` ficar perto do sítio (x, y) do ecrã.
  const bring = async (q, sel, x = 195, y = 300) => {
    const b = await q.locator(sel).first().boundingBox(), dx = x - (b.x + b.width / 2), dy = y - (b.y + b.height / 2);
    await q.mouse.move(200, 330); await q.mouse.down();
    for (let i = 1; i <= 12; i++) { await q.mouse.move(200 + dx * i / 12, 330 + dy * i / 12); await q.waitForTimeout(16); }
    await q.waitForTimeout(150); await q.mouse.up(); await q.waitForTimeout(700);
  };
  const drag = async (q, dy) => {
    const b = await q.locator('.whandle').boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
    await q.mouse.move(x, y); await q.mouse.down();
    for (let i = 1; i <= 10; i++) await q.mouse.move(x, y + dy * i / 10);
    await q.mouse.up(); await q.waitForTimeout(700);
  };

  // 1. O mundo no iPhone 13: a ilha abre a 0,60×, a nuvem na clareira, entre o topo e a gaveta.
  let q = await open(browser, base, { st: st(MEIO), init: at(11) });
  let v = await look(q);
  ok(v.on && v.fixed && v.sky && v.tall <= 0 && v.wide <= 0 && !v.head, 'iPhone 13: o «Hoje» é o mapa da ilha em ecrã inteiro, sem cabeçalho e sem deslizar ' + JSON.stringify(v));
  ok(v.isleIn, `iPhone 13: a ilha abre centrada a 0,60× com o mundo a ocupar o ecrã (${v.isleW} px)`);
  ok(v.nvTop >= v.topBottom - 2 && v.nvBottom < v.sheetTop - 4, `a nuvem mora na clareira, entre o topo e a gaveta (nuvem ${v.nvTop}–${v.nvBottom}, topo ${v.topBottom}, gaveta ${v.sheetTop})`);
  ok(v.nuvens === 1 && v.talk && !v.skynv && v.dock === '0' && !v.peek, 'uma só nuvem (a da ilha): a do topo não existe e a do canto espera ' + JSON.stringify({ n: v.nuvens, dock: v.dock }));
  ok(v.loop === 'on', 'o mundo está vivo (o ciclo da ilha corre)');
  ok(/Tomás · \d+ meses/.test(await q.locator('.wtop .wpill').innerText()) && !(await q.locator('.wtop .skysay').count()) && await q.locator('.wtop .decopill').count() === 1, 'o topo: só o nome e a idade do bebé e o «Decorar» redondo, a flutuar');
  // A gaveta fechada: só a pega, com as quatro refeições em pontos; o resto está escondido (inert).
  ok(v.state === 'min' && v.expanded === 'false' && v.mealsInert && v.moreInert && await q.locator('.whandle .wdot').count() === 4, 'gaveta fechada: a pega com 4 pontos, o resto fechado ' + JSON.stringify({ s: v.state, e: v.expanded }));
  await q.locator('.whandle').click(); await q.waitForTimeout(700); await q.locator('.whandle').click(); await q.waitForTimeout(700);
  v = await look(q);
  ok(v.state === 'mid' && !v.mealsInert && await q.evaluate(() => { const t = document.getElementById('tabs').getBoundingClientRect().top; return [...document.querySelectorAll('.mealtile')].every(m => m.getBoundingClientRect().bottom <= t + 1) && document.querySelectorAll('.mealtile').length === 4; }),
    'a meio: as quatro refeições ficam por cima dos separadores');
  // Tocar na pega abre a gaveta (com «Para ti hoje» e os três botões); outra vez fecha.
  await q.locator('.whandle').click(); await q.waitForTimeout(700);
  v = await look(q);
  ok(v.state === 'max' && v.expanded === 'true' && !v.moreInert && await q.locator('.wmore .tnav').count() === 3 && await q.locator('.wmore .foryou').count() === 1, 'tocar na pega abre a gaveta: «Para ti hoje» e os três botões');
  ok(await q.evaluate(() => { const t = document.getElementById('tabs').getBoundingClientRect().top; return [...document.querySelectorAll('.wmore .tnav')].every(m => m.getBoundingClientRect().bottom <= t + 1); }), 'aberta: os três botões ficam à vista');
  ok(v.tall <= 0, 'aberta: a página continua sem deslizar');
  await q.locator('.wmore .tnav').first().click(); await q.waitForTimeout(600);
  ok(await q.locator('#sheet .cday').count() >= 7 && (await look(q)).loop === 'paused', 'o calendário abre numa folha e o mundo fica em pausa');
  await q.locator('#sheet .sheethead .x').click(); await q.waitForTimeout(700);
  ok((await look(q)).loop === 'on', 'fechada a folha, o mundo volta a mexer');
  await q.locator('.whandle').click(); await q.waitForTimeout(700);
  ok((await look(q)).state === 'mid', 'tocar outra vez na pega volta ao meio');
  // Arrastar para baixo: só a pega (o mapa não muda de tamanho: é o chão).
  const w0 = (await look(q)).isleW;
  await drag(q, 200);
  v = await look(q);
  ok(v.state === 'min' && v.mealsInert && v.moreInert && v.isleW === w0, `arrastar para baixo: só a pega, e o mapa fica igual (${w0} → ${v.isleW} px)`);
  ok(await q.evaluate(() => document.querySelector('.wsheet').getAnimations().length === 0 && /transform/.test(getComputedStyle(document.querySelector('.wsheet')).transitionProperty)), 'a gaveta muda com uma mola em transform (sem outras propriedades)');
  // Arrastar para cima, devagar e até ao fim: abre.
  await drag(q, -320);
  ok((await look(q)).state === 'max', 'arrastar para cima abre a gaveta');
  // Teclado: a pega é um botão com aria-expanded; setas para cima e para baixo mudam o estado.
  await q.locator('.whandle').focus(); await q.keyboard.press('ArrowDown'); await q.waitForTimeout(400);
  ok((await look(q)).state === 'mid', 'teclado: seta para baixo fecha um degrau');
  await q.keyboard.press('ArrowDown'); await q.waitForTimeout(400);
  ok((await look(q)).state === 'min', 'teclado: outra vez, fica só a pega');
  await q.keyboard.press('Enter'); await q.waitForTimeout(400);
  ok((await look(q)).expanded === 'true', 'teclado: Enter na pega abre a gaveta');
  await q.keyboard.press('ArrowDown'); await q.waitForTimeout(400);
  // O estado fica lembrado nesta sessão (ao voltar ao «Hoje» e ao recarregar).
  await q.locator('.tabs button').nth(1).click(); await q.waitForTimeout(500);
  ok(await q.evaluate(() => !document.getElementById('isleWorld') && !document.body.classList.contains('onworld') && !document.body.classList.contains('isleline')), 'noutro separador o mundo sai (e o ciclo pára)');
  await q.locator('.tabs button').first().click(); await q.waitForTimeout(600);
  ok((await look(q)).state === 'mid', 'de volta ao «Hoje», a gaveta está como ficou');
  await q.reload(); await q.waitForTimeout(1200);
  ok((await look(q)).state === 'mid' && await q.evaluate(() => sessionStorage.getItem('pn-gaveta') === 'mid'), 'ao recarregar, a gaveta continua como ficou (nesta sessão)');
  ok(!q.errs.length, 'iPhone 13: sem erros ' + q.errs.join(' | '));

  // 2. Tocar numa coisa da ilha: um balão perto dela, com os alimentos provados desse grupo e o dia do primeiro. Tocar fora fecha.
  await bring(q, '#isleWorld .islething[data-k=cenoura]');
  await tap(q, '#isleWorld .islething[data-k=cenoura]'); await q.waitForTimeout(400);
  v = await look(q);
  ok(/Cenoura/.test(v.pop) && /1 alimento provado: Cenoura/.test(v.pop) && /O primeiro foi a \d+ de \w+/.test(v.pop), 'tocar numa planta: o grupo, o que já provou e o dia do primeiro ' + JSON.stringify(v.pop));
  ok(await q.evaluate(() => { const p = document.querySelector('.wpop').getBoundingClientRect(), n = document.querySelector('#isleWorld .islething[data-k=cenoura]').getBoundingClientRect();
    return p.left >= 0 && p.right <= innerWidth && (p.bottom <= n.top + 2 || p.top >= n.bottom - 2) && Math.abs((p.left + p.right) / 2 - (n.left + n.right) / 2) < 160; }), 'o balão fica perto da planta e dentro do ecrã');
  await tap(q, '#isleWorld .islething[data-k=courgette]'); await q.waitForTimeout(400);
  ok(/Curgete e outros legumes/.test((await look(q)).pop) && await q.locator('.wpop').count() === 1, 'tocar noutra planta troca o balão');
  const out = await q.evaluate(() => { const p = document.querySelector('.wtop .wpill').getBoundingClientRect(); return [p.left + 20, p.top + p.height / 2]; });
  await q.mouse.click(out[0], out[1]); await q.waitForTimeout(300);
  ok(!(await q.locator('.wpop').count()), 'tocar fora fecha o balão');
  await tap(q, '#isleWorld .islesky[data-k=balao]'); await q.waitForTimeout(400);
  ok(/Um balão/.test((await look(q)).pop) && /Chegou aos 10 alimentos/.test((await look(q)).pop), 'tocar num marco: o que é e quando chegou (a casinha leva para dentro: zonas.test.js)');
  await q.keyboard.press('Escape'); await q.waitForTimeout(200);
  ok(!(await q.locator('.wpop').count()), 'Esc fecha o balão');
  ok(await q.evaluate(() => [...document.querySelectorAll('#isleWorld .isle button')].every(b => { const r = b.getBoundingClientRect(), a = getComputedStyle(b, '::before');
    return Math.max(r.width, parseFloat(a.width) || 0) >= 39 && Math.max(r.height, parseFloat(a.height) || 0) >= 39; })), 'cada coisa da ilha toca-se numa área de pelo menos 40 px');
  // Tocar na nuvem da ilha abre a conversa ali mesmo, no mundo (e não um balão nem a janela à parte); o mundo continua vivo à volta.
  await tap(q, '#isleWorld .islenv'); await q.waitForTimeout(900);
  ok(await q.evaluate(() => document.body.dataset.zone) === 'conversa' && !(await q.locator('dialog.nvstage').count()) && !(await q.locator('.wpop').count()) && (await look(q)).loop === 'on',
    'tocar na nuvem da ilha abre a conversa no mundo; o mundo continua a mexer');
  await q.keyboard.press('Escape'); await q.waitForTimeout(900);
  ok(!(await q.evaluate(() => document.body.dataset.zone)) && (await look(q)).loop === 'on', 'Esc volta ao mundo, que continua a mexer');
  // Arrastar o mapa move a câmara (só transform no .wzoom); o resto (balanço, limites, zoom): mundo-grande.test.js.
  const cam0 = await q.evaluate(() => document.querySelector('#isleWorld .wzoom').style.transform);
  await q.mouse.move(260, 300); await q.mouse.down(); for (let i = 1; i <= 6; i++) await q.mouse.move(260 - i * 14, 300 - i * 10); await q.mouse.up(); await q.waitForTimeout(900);
  ok(cam0 !== await q.evaluate(() => document.querySelector('#isleWorld .wzoom').style.transform), 'arrastar o dedo pelo mapa move a câmara');
  // Registar uma refeição: a nuvem da ilha salta de alegria (depois de a folha fechar) e continua a haver só uma.
  await q.evaluate(() => { window.__hop = 0; new MutationObserver(() => { if (document.querySelector('#isleWorld .nvgest.g-hop')) window.__hop++; }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] }); });
  await q.locator('.wadd').click(); await q.waitForTimeout(900); // o «+» redondo leva à horta (zonas da ilha)
  await q.locator('.zplant[data-g=cenoura]').dispatchEvent('click'); await q.waitForTimeout(500);
  await q.locator('#sheet .pickrow').first().click(); await q.waitForTimeout(200);
  await q.evaluate(() => { window.__hop = 0; }); // a nuvem também dá um saltinho ao ir para a horta: conta só o de depois de guardar
  await q.locator('#sheet .zsave').click(); await q.waitForTimeout(1800);
  ok(await q.evaluate(() => window.__hop > 0), 'ao registar uma refeição, a nuvem da ilha salta de alegria');
  ok((await look(q)).nuvens === 1, 'depois do registo continua a haver uma só nuvem');
  ok(!q.errs.length, 'ilha: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 3. O que nasceu desde a última vez brota no mundo (só transform/opacity) e fica visto: no desenho seguinte já não brota.
  q = await open(browser, base, { st: st(MEIO, {}, { ilha: MEIO.slice(0, 12).map(f => GRUPOS[f]), ilhaVista: { g: 12, n: 12 }, sky: 12 }), wait: 600 });
  const sprout = await q.evaluate(() => { const f = [...document.querySelectorAll('#isleWorld button.fresh')];
    return { n: f.length, props: [...new Set(f.flatMap(b => b.getAnimations().flatMap(a => a.effect.getKeyframes().flatMap(k => Object.keys(k)))).filter(k => !['offset', 'easing', 'composite', 'computedOffset'].includes(k)))] }; });
  ok(sprout.n === 3 && sprout.props.length && sprout.props.every(k => k === 'transform' || k === 'opacity'), 'o que nasceu brota no mundo, só com transform e opacity ' + JSON.stringify(sprout));
  ok((await saved(q)).babies[0].ilhaVista.g === 15, 'e fica visto');
  await q.locator('.tabs button').nth(1).click(); await q.waitForTimeout(300); await q.locator('.tabs button').first().click(); await q.waitForTimeout(500);
  ok(!(await q.locator('#isleWorld button.fresh').count()), 'no desenho seguinte já não brota');
  await q.context().close();

  // De noite: a lua, o céu escuro e a nuvem a dormir na ilha.
  q = await open(browser, base, { st: st(MEIO), init: at(23) });
  ok(await q.evaluate(() => document.getElementById('isleWorld').classList.contains('night') && /lua\.webp/.test(document.querySelector('#isleWorld .islesun').src) && document.querySelector('#isleWorld .islenv .nvchar').dataset.mood === 'sleep'),
    'de noite: céu escuro, a lua e a nuvem a dormir');
  await q.context().close();

  // 4. Sem alimentos (mãe nova): a ilha vazia com a nuvem e a frase «A ilha cresce com cada alimento novo».
  q = await open(browser, base, { st: st([]) });
  v = await look(q);
  const guide = q.locator('#isleWorld .wempty');
  ok(v.on && v.nuvens === 1 && v.tall <= 0 && !(await q.locator('#isleWorld .islething').count()) &&
    await guide.isVisible() && /A ilha cresce/.test(await guide.getAttribute('aria-label')), 'mãe nova em ecrã pequeno · a ilha vazia, a nuvem e a ajuda com a frase acessível');
  await q.setViewportSize({ width: 768, height: 1024 });
  await q.waitForSelector('#isleWorld:not(.compactMap) .wempty');
  ok(/A ilha cresce/.test(await guide.innerText()), 'num ecrã grande a frase da ilha vazia está à vista');
  await q.context().close();

  // 5. Em ES a Nube conversa por escrito. EN e FR mantêm a apresentação. Não há frase do dia.
  for (const lang of ['en', 'es', 'fr']) {
    q = await open(browser, base, { st: st(MEIO, { lang }), wait: 900 });
    v = await look(q);
    ok(v.on && !v.talk && !v.skynv && !(await q.locator('#isleWorld .wsay').count()) && v.nuvens === 1, `${lang}: o mundo, com uma única nuvem e sem frase do dia`);
    await tap(q, '#isleWorld .islenv'); await q.waitForTimeout(400);
    if (lang==='es') {
      const nube = q.locator('#sheet[open] .nubeEs');
      await nube.locator('textarea').waitFor();
      ok(await nube.isVisible() && /Hablar con Nube/.test(await q.locator('#sheet .sheethead').innerText()) &&
        !/undefined/.test(await nube.innerText()) && !(await q.locator('dialog.nvstage[open],.nubeEs .nvmic').count()) &&
        !(await q.evaluate(() => document.body.dataset.zone)), 'es: a Nube abre a conversa escrita na ilha, sem voz');
      await q.locator('#sheet[open] .sheethead .x').first().click();
      await q.locator('#sheet[open]').waitFor({state:'detached'});
    } else {
      ok(!(await q.locator('dialog.nvstage[open]').count()) && !(await q.evaluate(() => document.body.dataset.zone)) && (await look(q)).pop.length > 5 && !/undefined/.test((await look(q)).pop), `${lang}: tocar na nuvem mostra um balão (sem conversa)`);
    }
    await tap(q, '#isleWorld .islething[data-k=cenoura]'); await q.waitForTimeout(400);
    ok(!/undefined|NaN/.test((await look(q)).pop) && (await look(q)).pop.split('\n').length >= 3, `${lang}: o balão de uma planta tem o grupo, os alimentos e o dia do primeiro`);
    ok(!q.errs.length, `${lang}: sem erros ` + q.errs.join(' | '));
    await q.context().close();
  }

  // 6. Sem deslizar, com a gaveta fechada, no iPhone 13 (ecrã inteiro e Safari) e no iPhone SE, nos 4 idiomas, com a ilha cheia.
  for (const [w, h] of [[390, 844], [390, 664], [375, 667]]) for (const lang of ['pt', 'en', 'es', 'fr']) {
    q = await open(browser, base, { st: st(ALL, { lang }), wait: 700, ctx: { viewport: { width: w, height: h } } });
    v = await look(q);
    ok(v.on && v.tall <= 0 && v.wide <= 0 && v.isleIn && v.nvBottom < v.sheetTop && v.nvTop >= v.topBottom - 2, `${w}×${h}, ${lang}: o mapa enche o ecrã sem deslizar, com a nuvem à vista entre o topo e a gaveta` + (v.tall > 0 ? ` (sobram ${v.tall} px)` : '') + ` ${JSON.stringify({ nv: [v.nvTop, v.nvBottom], top: v.topBottom, sheet: v.sheetTop })}`);
    await q.context().close();
  }

  // 7. Tablets: o mesmo mundo (vê-se mais do mapa) e a gaveta ao centro (no máximo 560 px).
  for (const [w, h, lang, dark] of [[540, 554, 'pt'], [820, 1180, 'pt'], [1024, 1048, 'pt'], [1024, 1366, 'en', 1], [1366, 1024, 'pt']]) {
    q = await open(browser, base, { st: st(MEIO, { lang }), ctx: { viewport: { width: w, height: h }, ...(dark ? { colorScheme: 'dark' } : {}) } });
    v = await look(q);
    ok(v.on && v.tall <= 0 && v.wide <= 0 && v.isleIn && v.sheetW <= 560 && Math.abs(v.sheetX) <= 1 && v.nuvens === 1 && v.nvBottom < v.sheetTop, `${w}×${h}, ${lang}: o mapa enche o ecrã (${v.isleW} px), gaveta ao centro (${v.sheetW} px), uma só nuvem, sem deslizar`);
    const pomar = q.locator('#isleWorld .isignx[data-z=pomar]');
    ok(!await pomar.isVisible() && await q.locator('.walkStart').isVisible(), `${w}×${h}, ${lang}: a vista inicial mostra Explorar sem a placa do Pomar`);
    await q.locator('.walkStart').click();
    await q.waitForTimeout(900);
    const south = await q.evaluate(() => {
      const board = document.querySelector('#isleWorld .isignx[data-z=pomar]'), r = board.firstChild.getBoundingClientRect();
      return r.left >= 0 && r.right <= innerWidth && r.bottom <= document.querySelector('#isleWorld .walkBar').getBoundingClientRect().top &&
        board.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    });
    ok(south, `${w}×${h}, ${lang}: em Explorar, a placa do Pomar aceita o toque acima dos comandos`);
    await q.locator('#isleWorld .walkExit').click();
    ok(!await pomar.isVisible(), `${w}×${h}, ${lang}: a placa volta a desaparecer ao sair`);
    ok(!q.errs.length, `${w}×${h}: sem erros ` + q.errs.join(' | '));
    await q.context().close();
  }
  // Primeira vez: a nuvem apresenta-se ali mesmo, no mundo: a câmara vai até ela, que está a dormir (o resto: conversa.test.js).
  q = await open(browser, base, { st: st(MEIO), nuvemIntro: true, wait: 2600, init: at(12) });
  v = await q.evaluate(() => ({ zone: document.body.dataset.zone, stage: !!document.querySelector('dialog.nvstage'), mood: document.querySelector('#isleWorld .islenv .nvchar').dataset.mood,
    say: (document.querySelector('.cvsay') || {}).innerText || '' }));
  ok(v.zone === 'conversa' && !v.stage && v.mood === 'sleep' && /a dormir/.test(v.say), 'na primeira vez a nuvem apresenta-se no mundo (a dormir, à espera do dedo) ' + JSON.stringify(v));
  await q.context().close();

  // 8. «Reduzir movimento»: nada mexe (nem a ilha, nem o ciclo, nem a gaveta, nem o balão), e tudo continua a funcionar.
  q = await open(browser, base, { st: st(MEIO), ctx: { reducedMotion: 'reduce' } });
  v = await look(q);
  const calm = await q.evaluate(() => ({ anims: document.getElementById('isleWorld').getAnimations({ subtree: true }).length, loop: document.querySelector('#isleWorld .isle').dataset.loop || '',
    trans: getComputedStyle(document.querySelector('.wsheet')).transitionDuration, stage: getComputedStyle(document.querySelector('.wstage')).transitionDuration }));
  ok(v.on && !calm.anims && !calm.loop && /^0s/.test(calm.trans) && /^0s/.test(calm.stage), 'com «reduzir movimento» o mundo fica parado e a gaveta salta sem mola ' + JSON.stringify(calm));
  await q.locator('.whandle').click(); await q.waitForTimeout(100);
  ok((await look(q)).state === 'max' && !(await q.evaluate(() => document.querySelector('.wsheet').getAnimations().length)), 'com «reduzir movimento» a pega abre a gaveta logo');
  await q.locator('.whandle').click(); await q.waitForTimeout(100);
  await tap(q, '#isleWorld .islething[data-k=cenoura]'); await q.waitForTimeout(100);
  ok(/Cenoura/.test((await look(q)).pop) && !(await q.evaluate(() => document.querySelector('.wpop').getAnimations().length + document.querySelector('#isleWorld .islething[data-k=cenoura] img').getAnimations().length)), 'com «reduzir movimento» o balão aparece sem saltinho');
  ok(!q.errs.length, 'parado: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 9. Um dia que não é hoje continua com o ecrã de antes (topo, resumo do dia e o botão redondo), sem o mundo.
  q = await open(browser, base, { st: st(MEIO) });
  await q.locator('.whandle').click(); await q.waitForTimeout(500);
  await q.locator('.wmore .tnav').first().click(); await q.waitForTimeout(500);
  await pickPastDay(q); await q.waitForTimeout(600);
  ok(await q.evaluate(() => !document.getElementById('isleWorld') && !document.body.classList.contains('onworld') && !!document.querySelector('.sky.past') && !!document.querySelector('main .fab')), 'outro dia: o ecrã de antes, sem o mundo');
  ok(!(await sheet(q)) && !q.errs.length, 'outro dia: sem erros ' + q.errs.join(' | '));
  await q.context().close();
};
