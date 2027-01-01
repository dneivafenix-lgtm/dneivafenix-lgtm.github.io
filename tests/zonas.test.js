// Zonas da ilha (protótipo): cada momento do dia acontece num sítio da ilha. A horta (escolher os alimentos) abre pelo «Adicionar», por uma
// refeição vazia, pela terra da horta e por «Ir à horta» no balão de um grupo; um grupo mostra os seus alimentos; escolher dois e guardar cria
// os registos pela lógica de sempre (addFoods); grupos ainda por nascer são sementes e abrem na mesma; «‹ Ilha», Esc e um toque a meio da viagem.
// A casinha (o diário): a casinha do mapa, a sua placa ou o botão «Diário» levam para dentro; escrever põe a nuvem a escrever; guardar vai para o diário do bebé.
// Viagem: 700 ms nas 3 primeiras visitas de cada zona, depois 300 ms; só transform e opacity; com «reduzir movimento» não há viagem.
const fs = require('fs');
const path = require('path');
const { ROOT, open, state, sheet, saved, ok, tapMap } = require('./lib');

module.exports = async ({ browser, base }) => {
  global.window = {};
  for (const f of ['foods.js', 'ilha.js']) new Function('window', fs.readFileSync(path.join(ROOT, f), 'utf8'))(global.window);
  const { DiaryFoods: FD, DiaryIsle: ISLE } = global.window;
  delete global.window;
  const inGroup = g => FD.foods.filter(f => ISLE.group(f.id, f.cat) === g).map(f => f.id);
  const MEIO = ['carrot', 'pumpkin', 'sweetpotato', 'broccoli', 'banana', 'apple', 'pear', 'avocado', 'oats', 'egg', 'rice', 'courgette', 'peas', 'yogurt', 'chicken'];
  const day = i => new Date(Date.now() - (2 + i) * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Europe/Lisbon' });
  const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Lisbon' });
  const st = (extra = {}) => {
    const s = state(extra, 0);
    s.babies[0].log = MEIO.map((f, i) => ({ id: 'i' + i, food: f, date: day(i), like: 1, reaction: false, checked: true, note: '', meal: 'lunch', recipe: null }));
    Object.assign(s.babies[0], { marcos: [10], ilhaVista: { g: 99, n: 999 }, sky: MEIO.length });
    return s;
  };
  const at = h => `(() => { const T = new Date(); T.setHours(${h}, 10, 0, 0); const T0 = T.getTime(), D0 = Date.now(), RD = Date; window.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [T0 + (RD.now() - D0)])); } static now() { return T0 + (RD.now() - D0); } }; })();`;
  const tap = (q, sel) => q.locator(sel).first().dispatchEvent('click'); // a ilha mexe-se (nunca está «parada» para o Playwright)
  const look = q => q.evaluate(() => {
    const stage = document.querySelector('#isleWorld .wstage'), nv = document.querySelector('#isleWorld .islenv'), tray = document.querySelector('.zonetray'), bar = document.querySelector('.zonebar');
    const m = /scale\(([\d.]+)\)/.exec(stage ? stage.style.transform : '');
    return { zone: document.body.dataset.zone || '', trip: document.body.dataset.zoneTrip || '', k: m ? +m[1] : 1, stageT: stage ? stage.style.transform : '', stageTr: stage ? stage.style.transition : '',
      nvT: nv ? nv.style.transform : '', tabsInert: !!document.getElementById('tabs').inert, dockInert: !!(document.querySelector('.wdock') || {}).inert,
      on: !!document.querySelector('.zui.on'), trayTop: tray ? Math.round(tray.getBoundingClientRect().top) : 0, barBottom: bar ? Math.round(bar.getBoundingClientRect().bottom) : 0,
      plants: [...document.querySelectorAll('.zplant')].map(b => { const r = b.getBoundingClientRect(); return { g: b.dataset.g, seed: b.classList.contains('seed'), x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }),
      tiles: document.querySelectorAll('.hortafarm .ztile').length, trayTiles: document.querySelectorAll('.zonetray .ztile').length, tall: document.scrollingElement.scrollHeight - document.scrollingElement.clientHeight, wide: document.documentElement.scrollWidth - innerWidth,
      text: (tray ? tray.innerText : '') + (bar ? bar.innerText : '') + ((document.querySelector('.hortafarm') || {}).textContent || '') + [...document.querySelectorAll('.zsign')].map(x => x.textContent).join(' ') };
  });
  const visits = q => q.evaluate(() => JSON.parse(localStorage.getItem('pn-zonas') || '{}'));
  // A gaveta começa fechada (só a pega); para ver as refeições abre-se um degrau (pelo teclado, na pega).
  const drawer = async (q, s) => {
    for (let i = 0; i < 3 && await q.evaluate(() => document.querySelector('.wdock').dataset.state) !== s; i++) {
      await q.locator('.whandle').focus(); await q.keyboard.press(s === 'min' ? 'ArrowDown' : 'ArrowUp'); await q.waitForTimeout(450);
    }
  };

  // 1. A horta pelo «Adicionar»: viagem calma (700 ms, ease-out, só transform), a nuvem vai lá, as plantas grandes e com nome.
  let q = await open(browser, base, { st: st(), init: at(11) });
  await q.locator('.wadd').click(); await q.waitForTimeout(120);
  let v = await look(q);
  ok(v.zone === 'horta' && v.trip === '700' && /transform 700ms cubic-bezier\(0\.23, 1, 0\.32, 1\)/.test(v.stageTr) && /translate/.test(v.nvT), '«Adicionar» leva à horta: a câmara e a nuvem vão lá numa viagem de 700 ms, ease-out, só transform ' + JSON.stringify({ z: v.zone, t: v.trip, tr: v.stageTr }));
  await q.waitForTimeout(900);
  v = await look(q);
  ok(v.k > 1.1 && v.on && v.tabsInert && v.dockInert, `a horta de perto (${v.k.toFixed(2)}×), com a gaveta e os separadores fora do caminho`);
  const top2 = v.plants.filter(p => ['ervilhas', 'tomate'].includes(p.g));
  ok(v.plants.length === 10 && v.plants.every(p => p.x > 0 && p.x < 390) && top2.length === 2 && top2.every(p => p.y > v.barBottom && p.y < v.trayTop),
    'as 10 plantas estão na horta; a primeira fila (ervilhas e tomate) fica logo à vista entre a barra e a bandeja ' + JSON.stringify(v.plants.map(p => [p.g, Math.round(p.x), Math.round(p.y)])));
  ok(await q.evaluate(() => [...document.querySelectorAll('.zplant')].every(b => { const r = b.getBoundingClientRect(), a = getComputedStyle(b, '::before'); return Math.max(r.width, parseFloat(a.width)) >= 48 && Math.max(r.height, parseFloat(a.height)) >= 48; })),
    'cada planta toca-se numa área grande (pelo menos 48 px)');
  ok(v.plants.find(p => p.g === 'morango').seed && !v.plants.find(p => p.g === 'cenoura').seed && v.tiles === 14 && !v.trayTiles, 'o que ainda não nasceu é semente (morango); o pomar e a quinta (14 grupos) ficam no fim da horta, fora da bandeja');
  ok(/Cenoura/.test(v.text) && /Ilha/.test(v.text) && /A horta/.test(v.text) && /Todos os alimentos/.test(v.text) && /Mais opções/.test(v.text) && /Vamos à horta/.test(v.text), 'nomes das plantas, «‹ Ilha», «Todos os alimentos», «Mais opções» e a nuvem a explicar (1.ª visita)');
  ok(await q.evaluate(() => getComputedStyle(document.querySelector('.zonetray')).transitionProperty === 'opacity'), 'a bandeja aparece só com opacidade');
  ok(v.tall <= 0 && v.wide <= 0, 'a página em si não desliza (só a horta, por dentro)');
  const tr = await q.evaluate(() => { const t = document.querySelector('.zonetray'); return { h: t.offsetHeight, chips: t.querySelectorAll('.zmeals .chip').length, all: !!t.querySelector('.zall'), basket: !!t.querySelector('.zbasket') }; });
  ok(tr.h <= 190 && tr.chips === 4 && tr.all && tr.basket, 'a bandeja é pequena: refeição, uma linha e «Todos os alimentos» ' + JSON.stringify(tr));
  const bed = await q.evaluate(() => {
    const sc = document.querySelector('.hortascroll'), img = sc.querySelector('.hortaimg'), r = img.getBoundingClientRect();
    const signs = [...document.querySelectorAll('.zplant .zsign')].map(s => { const b = s.getBoundingClientRect(), t = s.firstChild;
      return { g: s.parentNode.dataset.g, x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width, t: t.textContent, fits: t.scrollWidth <= s.clientWidth + 1 && t.offsetHeight <= s.clientHeight + 1, fs: parseFloat(t.style.fontSize), font: getComputedStyle(t).fontFamily }; });
    return { src: img.currentSrc.split('/').pop(), nat: img.naturalWidth, r: [r.left, r.top, r.width, r.height], signs, hid: document.getElementById('isleWorld').classList.contains('zhid'),
      tall: sc.scrollHeight - sc.clientHeight, side: sc.scrollWidth - sc.clientWidth, ox: getComputedStyle(sc).overflowX, oy: getComputedStyle(sc).overflowY,
      seeds: [...document.querySelectorAll('.zplant.seed .zpimg')].map(i => i.src.split('/').pop()), nv: !!document.querySelector('.hortanv .nvchar') };
  });
  // Onde fica cada placa na imagem (frações): a placa escrita tem de bater com a placa desenhada.
  const SIGN = Object.fromEntries(ISLE.HORTA.order.map((g, i) => { const R = ISLE.HORTA.rows[i >> 1]; return [g, [R.sx[i % 2], R.sy]]; }));
  ok(bed.src === 'horta-grande.webp' && bed.nat === 1170 && bed.r[0] < 0 && bed.r[0] + bed.r[2] > 390 && bed.r[3] > 700 && bed.hid && bed.nv, 'a horta grande: o canteiro (mais largo e mais alto do que o ecrã) e o mundo de baixo escondido; a nuvem está lá ' + JSON.stringify(bed.r.map(Math.round)));
  ok(bed.tall > 300 && bed.side <= 0 && bed.ox === 'hidden' && bed.oy === 'auto', `a horta desliza só na vertical (${bed.tall} px de horta para ver), nunca para o lado (${bed.side}, ${bed.ox})`);
  ok(bed.signs.length === 10 && bed.signs.every(s => Math.abs(s.x - (bed.r[0] + bed.r[2] * SIGN[s.g][0])) < 3 && Math.abs(s.y - (bed.r[1] + bed.r[3] * SIGN[s.g][1])) < 3),
    'cada nome está na placa desenhada à frente do seu montinho');
  ok(bed.signs.every(s => s.w >= 50 && s.w <= 75), 'as placas têm 50 a 75 px de largura no iPhone 13 ' + JSON.stringify(bed.signs.map(s => Math.round(s.w))));
  ok(bed.signs.every(s => s.fits && s.fs >= 12 && /Gilda/.test(s.font) && !/\u00AD/.test(s.t)), 'os nomes lêem-se bem: cabem inteiros nas placas, Gilda Display, letra ≥ 12 px ' + JSON.stringify(bed.signs.map(s => [s.t, s.fs])));
  ok(bed.seeds.length >= 2 && bed.seeds.every(f => /^semente-[12]\.webp$/.test(f)) && new Set(bed.seeds).size === 2, 'os grupos por nascer são montinhos com um rebento (as duas sementes, alternadas) ' + JSON.stringify(bed.seeds));
  // A nuvem vai pelo caminho ao lado: segue o que está à vista com um bocadinho de atraso (só transform).
  const nvAt = () => q.evaluate(() => { const n = document.querySelector('.hortanv'), r = n.getBoundingClientRect(); return { y: Math.round(r.top + r.height / 2), x: Math.round(r.left + r.width / 2), tf: n.style.transform }; });
  const n0 = await nvAt();
  await q.evaluate(() => document.querySelector('.hortascroll').scrollBy(0, 360)); await q.waitForTimeout(60);
  const n1 = await nvAt();
  await q.waitForTimeout(1200);
  const n2 = await nvAt(), anims = await q.evaluate(() => document.querySelector('.hortanv').getAnimations().length);
  ok(n1.y < n0.y - 200 && n2.y > n1.y + 150 && Math.abs(n2.y - n0.y) < 60 && n2.x > 300 && /translate/.test(n2.tf) && !anims,
    'ao deslizar, a nuvem fica para trás e depois apanha o que está à vista, pelo caminho da direita (só transform) ' + JSON.stringify({ n0, n1, n2 }));
  await q.evaluate(() => { const s = document.querySelector('.hortascroll'); s.scrollTop = s.scrollHeight; }); await q.waitForTimeout(400);
  const end = await q.evaluate(() => { const r = x => x.getBoundingClientRect(), tray = r(document.querySelector('.zonetray')).top, f = document.querySelector('.hortafarm'), qi = f.querySelector('.zquinta'), more = f.querySelector('.zmore');
    const last = ['morango', 'melancia'].map(g => r(document.querySelector('.zplant[data-g=' + g + ']'))), bedB = r(document.querySelector('.hortabed')).bottom;
    return { quinta: qi.complete && qi.naturalWidth === 900 && r(qi).bottom <= r(f.querySelector('.ztgrid')).top + 1, below: r(f).top >= bedB - 1, more: r(more).bottom <= tray + 1, last: last.every(b => b.bottom < bedB) }; });
  ok(end.quinta && end.below && end.more && end.last, 'no fim da horta: a quinta, a grelha do pomar e da quinta e «Mais opções», por cima da bandeja ' + JSON.stringify(end));
  await q.evaluate(() => { document.querySelector('.hortascroll').scrollTop = 0; }); await q.waitForTimeout(300);

  // 2. Um grupo abre os seus alimentos (de foods.js); escolher dois, mudar a refeição e guardar cria os registos pela lógica de sempre.
  const courg = inGroup('courgette');
  await q.locator('.zplant[data-g=courgette]').click(); await q.waitForTimeout(500);
  let sh = await sheet(q);
  ok(/Curgete e outros legumes/.test(sh) && await q.locator('#sheet .pickrow').count() === courg.length && await q.locator('#sheet .pickrow img, #sheet .pickrow .art').count() >= courg.length,
    `tocar numa planta abre os alimentos desse grupo (${courg.length}, com foto)`);
  const before = (await saved(q)).babies[0].log.length;
  await q.locator('#sheet .pickrow').nth(0).click(); await q.locator('#sheet .pickrow').nth(1).click();
  await q.locator('#sheet .zmeals .chip[data-m=dinner]').click();
  ok(/Guardar no jantar \(2\)/.test(await q.locator('#sheet .zsave').innerText()), 'dois alimentos escolhidos e o jantar: «Guardar no jantar (2)»');
  await q.locator('#sheet .zsave').click(); await q.waitForTimeout(250);
  ok(/2 alimentos adicionados: Jantar/.test(await q.locator('#toast').innerText()), 'guardar mostra o aviso de sempre');
  await q.waitForTimeout(1200);
  let log = (await saved(q)).babies[0].log;
  const fresh = log.slice(before);
  ok(fresh.length === 2 && fresh.every(e => e.date === today() && e.meal === 'dinner' && courg.slice(0, 2).includes(e.food) && e.like === null && e.recipe === null),
    'ficam dois registos de hoje, ao jantar, iguais aos da escolha de sempre ' + JSON.stringify(fresh.map(e => [e.food, e.meal])));
  v = await look(q);
  ok(!v.zone && !v.tabsInert && !v.stageT && !v.nvT && await q.locator('.zui').count() === 0, 'depois de guardar volta à ilha (câmara e nuvem no sítio)');
  ok(await q.evaluate(() => document.querySelectorAll('.whandle .wdot.on').length === 1), 'a pega da gaveta mostra o jantar (um ponto cheio)');
  await drawer(q, 'mid');
  ok(await q.locator('.mealtile.has').count() === 1 && /Curgete/.test(await q.locator('.mealtile.has').innerText()), 'o jantar aparece na gaveta');

  // 3. Vários grupos no cesto; as sementes nunca bloqueiam; «Todos os alimentos» e «Mais opções» continuam a um toque.
  await q.locator('.mealtile:not(.has)').first().click(); await q.waitForTimeout(1000);
  ok(await q.evaluate(() => document.querySelector('.zonetray .zmeals [aria-pressed=true]').dataset.m === 'breakfast'), 'uma refeição vazia leva à horta com essa refeição escolhida');
  await q.locator('.hortafarm .ztile[data-g=maca]').click(); await q.waitForTimeout(400);
  await q.locator('#sheet .pickrow').first().click();
  await q.locator('#sheet .zpickbar .ghost').click(); await q.waitForTimeout(400);
  ok(/No cesto: Maçã/.test(await q.locator('.zbasket').innerText()), '«+ Outro grupo» guarda a escolha no cesto da bandeja');
  await q.locator('.zplant[data-g=morango]').click(); await q.waitForTimeout(400);
  sh = await sheet(q);
  ok(/Ainda é uma semente/.test(sh) && await q.locator('#sheet .pickrow').count() === inGroup('morango').length, 'um grupo por nascer (semente) abre na mesma, com todos os seus alimentos');
  await q.locator('#sheet .pickrow').first().click();
  ok(/\(2\)/.test(await q.locator('#sheet .zsave').innerText()), 'o botão conta o cesto todo (dois grupos)');
  await q.locator('#sheet .zsave').click(); await q.waitForTimeout(1300);
  log = (await saved(q)).babies[0].log;
  ok(log.filter(e => e.date === today() && e.meal === 'breakfast').map(e => e.food).sort().join() === ['apple', inGroup('morango')[0]].sort().join(), 'guarda os dois grupos no pequeno-almoço');
  await drawer(q, 'min');
  await q.locator('.wadd').click(); await q.waitForTimeout(900);
  await q.locator('.zonetray .zall').click(); await q.waitForTimeout(500);
  ok(await q.locator('#sheet input.search').count() === 1, '«Todos os alimentos» abre a escolha de sempre, com a pesquisa');
  await q.evaluate(() => document.getElementById('sheet').close()); await q.waitForTimeout(200);

  // 4. Voltar: «‹ Ilha» e Esc, com a mesma viagem; da 4.ª visita em diante a viagem é curta (300 ms).
  ok((await visits(q)).horta === 3 && (await look(q)).trip === '700', '3.ª visita à horta: ainda a viagem calma');
  await q.locator('.zback').click(); await q.waitForTimeout(80);
  v = await look(q);
  ok(v.zone === 'horta' && /700ms/.test(v.stageTr) && v.k === .6, '«‹ Ilha» volta com a mesma viagem (para onde estava a câmara do mundo)');
  await q.waitForTimeout(900);
  ok(!(await look(q)).zone, 'e chega à ilha');
  await q.locator('.wadd').click(); await q.waitForTimeout(80);
  v = await look(q);
  ok(v.trip === '300' && /transform 300ms/.test(v.stageTr) && (await visits(q)).horta === 4, 'da 4.ª visita em diante a viagem é curta (300 ms) ' + JSON.stringify(await visits(q)));
  await q.waitForTimeout(500);
  await q.keyboard.press('Escape'); await q.waitForTimeout(500);
  ok(!(await look(q)).zone, 'Esc volta à ilha');
  // Um toque a meio da viagem salta para o fim (e não carrega no que aparece debaixo do dedo).
  await q.evaluate(() => { localStorage.setItem('pn-zonas', '{}'); });
  await q.locator('.wadd').click(); await q.waitForTimeout(60);
  await q.mouse.click(200, 300); await q.waitForTimeout(40);
  v = await look(q);
  ok(v.zone === 'horta' && v.stageTr === 'none' && v.k > 1.1 && await q.evaluate(() => getComputedStyle(document.querySelector('.zonetray')).opacity === '1') && !(await sheet(q)), 'um toque a meio da viagem salta logo para o fim ' + JSON.stringify({ tr: v.stageTr, k: v.k }));
  await q.locator('.zback').click(); await q.waitForTimeout(900);
  // Pelo mapa, testar a horta por toque e por teclado e «Ir à horta» no balão de um grupo.
  await tapMap(q, 'horta'); await q.waitForTimeout(900);
  ok((await look(q)).zone === 'horta', 'tocar na horta do mapa leva à horta');
  await q.locator('.zback').click(); await q.waitForTimeout(900);
  await q.locator('#isleWorld .isleplace[data-z=horta]').press('Enter'); await q.waitForTimeout(900);
  ok((await look(q)).zone === 'horta', 'a Horta também abre por teclado com as placas recolhidas');
  await q.locator('.zback').click(); await q.waitForTimeout(900);
  await tap(q, '#isleWorld .islething[data-k=banana]'); await q.waitForTimeout(400);
  ok(/Ir ao Pomar dos Sabores/.test(await q.locator('.wpop').innerText()), 'o balão da banana leva ao Pomar');
  await q.locator('.wpop .wpopgo').click();
  await q.locator('.inside[data-place=pomar] .insideCrop.near[data-food=banana]').waitFor({ timeout: 10000 });
  // A placa é realçada ao partir. O botão passa de «Parar» a «Banana» só ao chegar.
  await q.locator('.insideAction').filter({ hasText: 'Banana' }).waitFor({ timeout: 10000 });
  ok(!(await sheet(q)) && await q.locator('.insideCrop.near[data-food=banana]').evaluate(n => {
    const r = n.getBoundingClientRect();
    return n.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
  }),
    'a Nuvem vai à bananeira e espera pela família antes de abrir a ficha');
  await q.locator('.zback:visible').click(); await q.waitForTimeout(900);
  await tap(q, '#isleWorld .islething[data-k=cenoura]'); await q.waitForTimeout(400);
  ok(/Ir à horta/.test(await q.locator('.wpop').innerText()), 'o balão de um grupo tem «Ir à horta»');
  await q.locator('.wpop .wpopgo').click(); await q.waitForTimeout(1100);
  ok((await look(q)).zone === 'horta' && /Cenoura/.test(await sheet(q)), '«Ir à horta» leva à horta e abre esse grupo');
  await q.evaluate(() => document.getElementById('sheet').close()); await q.waitForTimeout(200);
  await q.locator('.zback').click(); await q.waitForTimeout(900);
  ok(!q.errs.length, 'horta: sem erros ' + q.errs.join(' | '));

  // 5. A casinha: tocar na casinha leva para dentro (o interior aparece no fim da viagem); escrever põe a nuvem a escrever; guardar vai para o diário.
  await tap(q, '#isleWorld .isleplace[data-z=casa]'); await q.waitForTimeout(100);
  v = await look(q);
  ok(v.zone === 'casa' && v.k > 2.5 && /transform 700ms/.test(v.stageTr), 'tocar na casinha: o mundo aproxima-se dela (700 ms)');
  await q.waitForTimeout(900);
  const anim = sel => q.evaluate(s => { const n = document.querySelector(s); return { n: n.getAnimations().length, props: [...new Set(n.getAnimations().flatMap(a => a.effect.getKeyframes().flatMap(k => Object.keys(k))).filter(k => !['offset', 'easing', 'composite', 'computedOffset'].includes(k)))] }; }, sel);
  const casa = await q.evaluate(() => { const c = document.querySelector('.casa'), view = c.querySelector('.casaview').getBoundingClientRect(), room = c.querySelector('.casaroomimg'), r = room.getBoundingClientRect(), nv = c.querySelector('.casanv').getBoundingClientRect();
    // o banquinho do quarto (fração da imagem) e o da nuvem (fração do desenho dela) ficam no mesmo sítio
    const stool = [r.left + r.width * .175, r.top + r.height * .859], mine = [nv.left + nv.width * .39, nv.top + nv.height * .906], book = c.querySelector('.casabook').getBoundingClientRect();
    return { op: getComputedStyle(c).opacity, room: room.currentSrc.split('/').pop(), nat: room.naturalWidth, vh: Math.round(view.height), rh: Math.round(r.height), rw: Math.round(r.width), left: Math.round(r.left),
      nvIn: nv.left >= 0 && nv.right <= innerWidth && nv.bottom <= view.bottom, table: r.left + r.width * .25 > 0 && r.left + r.width * .25 < innerWidth, bookTop: Math.round(book.top),
      nv: c.querySelector('.casanv img').currentSrc.split('/').pop(), d: Math.round(Math.hypot(stool[0] - mine[0], stool[1] - mine[1])), hasBook: !!c.querySelector('.casabook textarea'),
      old: c.querySelectorAll('.casawin,.casaitem,.casapencil,.casanote,.nvchar,.casapages').length, hint: (c.querySelector('.casahint') || {}).textContent || '', say: (c.querySelector('.casasay') || {}).textContent || '' }; });
  ok(casa.op === '1' && casa.room === 'casinha-grande.webp' && casa.nat === 2400 && casa.rh === casa.vh && casa.rw > 1.6 * 390 && casa.hasBook && !casa.old,
    'o quarto (arte nova, mais largo do que o ecrã) cabe na altura da cena, com o caderno por baixo ' + JSON.stringify(casa));
  ok(casa.nv === 'nuvem-escreve.webp' && casa.d < 4 && casa.nvIn && casa.table && casa.left <= 0, 'ao entrar, a câmara mostra a mesa e a nuvem sentada no banquinho a escrever ' + JSON.stringify({ d: casa.d, left: casa.left }));
  ok(casa.hint === 'Os teus dias', 'nas primeiras visitas, «Os teus dias» junto à estante');
  // Arrastar para o lado move a câmara (só transform), presa nas pontas; um gesto rápido continua um bocadinho (balanço).
  const camX = () => q.evaluate(() => -parseFloat(/translate3d\((-?[\d.]+)px/.exec(document.querySelector('.casapan').style.transform)[1]));
  const drag = async (x, dx, n = 10, ms = 16, hold = 0, measure = false) => {
    if (measure) await q.evaluate(() => {
      // A posição de referência é a do pointerdown, antes de a estante receber o foco.
      document.querySelector('.casaview').addEventListener('pointerdown', () => {
        window.__panAtContact = -parseFloat(/translate3d\((-?[\d.]+)px/.exec(document.querySelector('.casapan').style.transform)[1]);
      }, { capture: true, once: true });
    });
    await q.mouse.move(x, 280);
    await q.mouse.down();
    const start = measure ? await q.evaluate(() => window.__panAtContact) : null;
    for (let i = 1; i <= n; i++) {
      await q.mouse.move(x + dx * i / n, 280 + i);
      await q.waitForTimeout(ms);
    }
    if (hold) await q.waitForTimeout(hold);
    await q.mouse.up();
    return start;
  };
  const c0 = await camX();
  await drag(340, -100, 4, 8); const c2 = await camX(); await q.waitForTimeout(500); const c3 = await camX();
  ok(c2 > c0 + 80 && c3 > c2 + 5, `um gesto rápido continua um bocadinho depois de largar (${c0.toFixed(0)} → ${c2.toFixed(0)} → ${c3.toFixed(0)})`);
  const slowStart = await drag(200, 100, 10, 30, 150, true); await q.waitForTimeout(300);
  const c1 = await camX();
  ok(Math.abs(slowStart - c1 - 100) < 3, `um arrastar devagar move a câmara o mesmo que o dedo (${slowStart.toFixed(1)} → ${c1.toFixed(1)}, balanço entre gestos: ${(slowStart - c3).toFixed(1)})`);
  await drag(360, -600, 6, 10); await drag(360, -600, 6, 10); await q.waitForTimeout(900);
  const shelfBox = await q.evaluate(() => { const r = document.querySelector('.casashelf').getBoundingClientRect(), rr = document.querySelector('.casaroomimg').getBoundingClientRect(); return { l: r.left, r: r.right, w: r.width, h: r.height, room: rr.right }; });
  ok(Math.abs(shelfBox.room - 390) < 1.5 && shelfBox.l >= 0 && shelfBox.r <= 390 && shelfBox.w >= 100 && shelfBox.h >= 100, 'presa na ponta direita; a estante dos cadernos fica à vista, com uma área de toque grande ' + JSON.stringify(shelfBox));
  await q.locator('.casacradle').click({ position: { x: 60, y: 70 } }); await q.waitForTimeout(80);
  const crib = await anim('.casa .casacrib');
  ok(crib.n === 1 && crib.props.join() === 'transform', 'tocar no berço: baloiça um bocadinho (só transform) ' + JSON.stringify(crib));
  await drag(60, 900, 6, 10); await q.waitForTimeout(900);
  ok(await camX() === 0, 'e presa na ponta esquerda');
  await q.evaluate(() => document.querySelector('.casa').scrollTo(0, 0));
  let br = await anim('.casa .casabreathe'), wb = await anim('.casa .casanvimg');
  ok(br.n === 1 && br.props.join() === 'transform' && wb.n === 0, 'parada, a nuvem só respira (transform) ' + JSON.stringify({ br, wb }));
  ok(/anotando contigo/.test(casa.say), 'na primeira visita, a nuvem diz o que faz (só balão)');
  await q.locator('.casaarea').pressSequentially('Hoje fez uma careta ao provar a curgete', { delay: 15 });
  wb = await anim('.casa .casanvimg');
  ok(await q.evaluate(() => document.querySelector('.casa').classList.contains('writing')) && wb.n === 1 && wb.props.join() === 'transform', 'enquanto a mãe escreve, a nuvem escreve (abana um bocadinho, só transform) ' + JSON.stringify(wb));
  await q.waitForTimeout(1600);
  ok(!(await q.evaluate(() => document.querySelector('.casa').classList.contains('writing'))) && (await anim('.casa .casanvimg')).n === 0, 'quando a mãe pára, a nuvem pára também');
  const jBefore = (await saved(q)).babies[0].journal.length;
  await q.locator('.casabook .primary').click(); await q.waitForTimeout(400);
  const j = (await saved(q)).babies[0].journal;
  ok(j.length === jBefore + 1 && j[j.length - 1].text === 'Hoje fez uma careta ao provar a curgete' && j[j.length - 1].book === 'baby' && j[j.length - 1].date === today() && j[j.length - 1].title.length > 5,
    'guardar escreve na página de hoje do diário do bebé (com a pergunta do dia)');
  ok(/Guardado na página/.test(await q.locator('#toast').innerText()) && /careta ao provar/.test(await q.locator('.casamoments').innerText()) && !(await q.locator('.casaarea').inputValue()), 'o texto fica no caderno e a folha limpa');
  ok(await q.evaluate(() => { const t = document.getElementById('toast').getBoundingClientRect(); return [...document.querySelectorAll('.casabook button')].every(b => { const r = b.getBoundingClientRect(); return r.bottom <= t.top || r.top >= t.bottom || r.right <= t.left || r.left >= t.right; }); }),
    'o aviso «Guardado» nunca tapa os botões do caderno');
  await q.keyboard.press('Escape'); await q.waitForTimeout(100);
  ok(await q.evaluate(() => getComputedStyle(document.querySelector('.casa')).opacity !== '1'), 'Esc: o interior desaparece enquanto o mundo volta');
  await q.waitForTimeout(1000);
  ok(!(await look(q)).zone && await q.locator('.casa').count() === 0, 'e volta à ilha');
  // O botão «Diário» (gaveta aberta) também leva à casinha; a estante dos cadernos abre as páginas do diário.
  await q.locator('.whandle').click(); await q.waitForTimeout(600);
  await q.locator('.wmore .tnav').nth(1).click(); await q.waitForTimeout(1000);
  ok((await look(q)).zone === 'casa' && !(await q.locator('.casasay').count()), 'o botão «Diário» leva à casinha (2.ª visita: a nuvem já não explica)');
  ok(await q.locator('.casashelf').getAttribute('aria-label') === 'Ver todas as páginas', 'a estante diz o que faz a quem usa leitor de ecrã');
  await q.locator('.casashelf').focus(); await q.waitForTimeout(100);
  const previous = await q.evaluateHandle(() => ({ map: document.getElementById('isleWorld'), room: document.querySelector('.casa'), cam: document.querySelector('.casapan').style.transform }));
  await q.keyboard.press('Enter'); await q.waitForTimeout(600);
  ok((await look(q)).zone === 'casa' && await q.evaluate(p => p.map === document.getElementById('isleWorld') && p.room === document.querySelector('.casa') && p.room.inert, previous) &&
    /careta ao provar/.test(await q.locator('main .roompages').innerText()), 'a estante dos cadernos (também pelo teclado) abre o diário com o que se escreveu, mantendo a sala e o mapa');
  await q.keyboard.press('Escape');
  ok(await q.evaluate(p => p.map.isConnected && p.room.isConnected && !p.room.inert && p.cam === p.room.querySelector('.casapan').style.transform && document.activeElement === p.room.querySelector('.casashelf'), previous),
    'Esc volta à mesma estante, com o foco e o enquadramento do quarto');
  await previous.dispose();
  ok(!q.errs.length, 'casinha: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 6. «Reduzir movimento»: sem viagem (a câmara salta), a zona aparece só com opacidade e a nuvem não anima o lápis.
  q = await open(browser, base, { st: st(), init: at(11), ctx: { reducedMotion: 'reduce' } });
  await q.locator('.wadd').click(); await q.waitForTimeout(40);
  v = await look(q);
  ok(v.zone === 'horta' && v.trip === '0' && v.stageTr === 'none' && v.k > 1.1 && !(await q.evaluate(() => document.getElementById('isleWorld').getAnimations({ subtree: true }).length)), '«reduzir movimento»: sem viagem, a câmara salta logo para a horta ' + JSON.stringify(await q.evaluate(() => document.getElementById('isleWorld').getAnimations({ subtree: true }).map(a => a.animationName || (a.effect.target && a.effect.target.className)))));
  await q.waitForTimeout(260);
  ok(await q.evaluate(() => getComputedStyle(document.querySelector('.zonetray')).opacity === '1'), '«reduzir movimento»: a bandeja aparece logo (só opacidade)');
  await q.locator('.zplant[data-g=cenoura]').click(); await q.waitForTimeout(150);
  await q.locator('#sheet .pickrow').first().click(); await q.locator('#sheet .zsave').click(); await q.waitForTimeout(400);
  ok((await saved(q)).babies[0].log.some(e => e.date === today() && e.food === 'carrot') && !(await look(q)).zone, '«reduzir movimento»: escolher e guardar funciona e volta à ilha');
  await tapMap(q, 'casa'); await q.waitForTimeout(250);
  await q.locator('.casaarea').pressSequentially('Olá', { delay: 10 });
  ok(await q.evaluate(() => document.querySelector('.casa').getAnimations({ subtree: true }).length === 0), '«reduzir movimento»: a nuvem da casinha fica quieta (nem respira, nem abana)');
  await q.evaluate(() => document.querySelector('.casa').scrollTo(0, 0));
  const camR = () => q.evaluate(() => document.querySelector('.casapan').style.transform);
  await q.mouse.move(340, 280); await q.mouse.down(); for (let i = 1; i <= 4; i++) { await q.mouse.move(340 - 40 * i, 281); await q.waitForTimeout(8); } await q.mouse.up();
  const r0 = await camR(); await q.waitForTimeout(400);
  ok(r0 === await camR() && /translate3d\(-/.test(r0), '«reduzir movimento»: arrastar move a câmara, mas sem balanço ao largar');
  ok(!q.errs.length, '«reduzir movimento»: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 7. Noutros idiomas e no iPhone SE: os nomes traduzidos, sem «undefined», as plantas à vista e nada a deslizar.
  for (const [lang, vp, hint] of [['en', null, 'Tap a plant'], ['fr', { width: 375, height: 667 }, 'Touchez une plante'], ['es', { width: 375, height: 667 }, 'Toca una planta'], ['pt', { width: 375, height: 667 }, 'Vamos à horta']]) {
    q = await open(browser, base, { st: st({ lang }), init: at(11), ctx: vp ? { viewport: vp } : {} });
    await q.locator('.wadd').click(); await q.waitForTimeout(900);
    v = await look(q);
    const W = vp ? vp.width : 390;
    ok(v.zone === 'horta' && v.text.includes(hint) && !/undefined|NaN/.test(v.text) && v.tall <= 0 && v.wide <= 0, `${lang}${vp ? ' (iPhone SE)' : ''}: a horta traduzida, sem deslizar`);
    ok(v.plants.every(p => p.x > 0 && p.x < W) && v.plants.filter(p => ['ervilhas', 'tomate'].includes(p.g)).every(p => p.y > v.barBottom && p.y < v.trayTop), `${lang}${vp ? ' (iPhone SE)' : ''}: as plantas na largura do ecrã; a primeira fila logo à vista`);
    const sg = await q.evaluate(() => [...document.querySelectorAll('.zsign')].map(s => ({ t: s.textContent, fits: s.firstChild.scrollWidth <= s.clientWidth + 1 && s.firstChild.offsetHeight <= s.clientHeight + 1, fs: parseFloat(s.firstChild.style.fontSize) })));
    ok(sg.length === 10 && sg.every(s => s.fits && s.fs >= 12 && s.t && !/undefined/.test(s.t)), `${lang}${vp ? ' (iPhone SE)' : ''}: os nomes cabem nas placas, letra ≥ 12 px ` + JSON.stringify(sg.map(s => [s.t, s.fs])));
    ok(await q.evaluate(() => [...document.querySelectorAll('.ztname')].every(n => n.scrollWidth <= n.clientWidth + 1)), `${lang}${vp ? ' (iPhone SE)' : ''}: os nomes da bandeja cabem nos quadrados`);
    await q.locator('.zback').click(); await q.waitForTimeout(900);
    await q.locator('.whandle').click(); await q.waitForTimeout(600);
    await q.locator('.wmore .tnav').nth(1).click(); await q.waitForTimeout(1000);
    ok((await look(q)).zone === 'casa' && !(await q.locator('.casasay').count()) === (lang !== 'pt') && await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${lang}${vp ? ' (iPhone SE)' : ''}: a casinha abre (a nuvem só fala em português), sem deslizar para o lado`);
    ok(!q.errs.length, `${lang}: sem erros ` + q.errs.join(' | '));
    await q.context().close();
  }
};
