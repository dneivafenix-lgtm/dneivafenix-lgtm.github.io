// Zonas da ilha (protótipo): cada momento do dia acontece num sítio da ilha. A horta (escolher os alimentos) abre pelo «Adicionar», por uma
// refeição vazia, pela terra da horta e por «Ir à horta» no balão de um grupo; um grupo mostra os seus alimentos; escolher dois e guardar cria
// os registos pela lógica de sempre (addFoods); grupos ainda por nascer são sementes e abrem na mesma; «‹ Ilha», Esc e um toque a meio da viagem.
// A casinha (o diário): a casinha ou o botão «Diário» levam para dentro; escrever põe a nuvem a escrever; guardar vai para o diário do bebé.
// Viagem: 700 ms nas 3 primeiras visitas de cada zona, depois 300 ms; só transform e opacity; com «reduzir movimento» não há viagem.
const fs = require('fs');
const path = require('path');
const { ROOT, open, state, sheet, saved, ok } = require('./lib');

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
  const tap = (q, sel) => q.locator(sel).first().dispatchEvent('click'); // a ilha flutua (nunca está «parada» para o Playwright)
  const look = q => q.evaluate(() => {
    const stage = document.querySelector('#isleWorld .wstage'), nv = document.querySelector('#isleWorld .islenv'), tray = document.querySelector('.zonetray'), bar = document.querySelector('.zonebar');
    const m = /scale\(([\d.]+)\)/.exec(stage ? stage.style.transform : '');
    return { zone: document.body.dataset.zone || '', trip: document.body.dataset.zoneTrip || '', k: m ? +m[1] : 1, stageT: stage ? stage.style.transform : '', stageTr: stage ? stage.style.transition : '',
      nvT: nv ? nv.style.transform : '', tabsInert: !!document.getElementById('tabs').inert, dockInert: !!(document.querySelector('.wdock') || {}).inert,
      on: !!document.querySelector('.zui.on'), trayTop: tray ? Math.round(tray.getBoundingClientRect().top) : 0, barBottom: bar ? Math.round(bar.getBoundingClientRect().bottom) : 0,
      plants: [...document.querySelectorAll('.zplant')].map(b => { const r = b.getBoundingClientRect(); return { g: b.dataset.g, seed: b.classList.contains('seed'), x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }),
      tiles: document.querySelectorAll('.zonetray .ztile').length, tall: document.scrollingElement.scrollHeight - document.scrollingElement.clientHeight, wide: document.documentElement.scrollWidth - innerWidth,
      text: (tray ? tray.innerText : '') + (bar ? bar.innerText : '') + [...document.querySelectorAll('.zsign')].map(x => x.textContent).join(' ') };
  });
  const visits = q => q.evaluate(() => JSON.parse(localStorage.getItem('pn-zonas') || '{}'));

  // 1. A horta pelo «Adicionar»: viagem calma (700 ms, ease-out, só transform), a nuvem vai lá, as plantas grandes e com nome.
  let q = await open(browser, base, { st: st(), init: at(11) });
  await q.locator('.whead .skyadd').click(); await q.waitForTimeout(120);
  let v = await look(q);
  ok(v.zone === 'horta' && v.trip === '700' && /transform 700ms cubic-bezier\(0\.23, 1, 0\.32, 1\)/.test(v.stageTr) && /translate/.test(v.nvT), '«Adicionar» leva à horta: a câmara e a nuvem vão lá numa viagem de 700 ms, ease-out, só transform ' + JSON.stringify({ z: v.zone, t: v.trip, tr: v.stageTr }));
  await q.waitForTimeout(900);
  v = await look(q);
  ok(v.k > 2 && v.on && v.tabsInert && v.dockInert, `a horta de perto (${v.k.toFixed(2)}×), com a gaveta e os separadores fora do caminho`);
  ok(v.plants.length === 10 && v.plants.every(p => p.x > 0 && p.x < 390 && p.y > v.barBottom && p.y < v.trayTop), 'as 10 plantas da horta ficam à vista, entre a barra e a bandeja ' + JSON.stringify(v.plants.map(p => [p.g, Math.round(p.x), Math.round(p.y)])));
  ok(await q.evaluate(() => [...document.querySelectorAll('.zplant')].every(b => { const r = b.getBoundingClientRect(), a = getComputedStyle(b, '::before'); return Math.max(r.width, parseFloat(a.width)) >= 48 && Math.max(r.height, parseFloat(a.height)) >= 48; })),
    'cada planta toca-se numa área grande (pelo menos 48 px)');
  ok(v.plants.find(p => p.g === 'morango').seed && !v.plants.find(p => p.g === 'cenoura').seed && v.tiles === 14, 'o que ainda não nasceu é semente (morango); o pomar e a quinta (14 grupos) estão na bandeja');
  ok(/Cenoura/.test(v.text) && /Ilha/.test(v.text) && /A horta/.test(v.text) && /Todos os alimentos/.test(v.text) && /Mais opções/.test(v.text) && /Vamos à horta/.test(v.text), 'nomes das plantas, «‹ Ilha», «Todos os alimentos», «Mais opções» e a nuvem a explicar (1.ª visita)');
  ok(await q.evaluate(() => getComputedStyle(document.querySelector('.zonetray')).transitionProperty === 'opacity'), 'a bandeja aparece só com opacidade');
  ok(v.tall <= 0 && v.wide <= 0, 'a horta não desliza (nem para baixo, nem para o lado)');
  const bed = await q.evaluate(() => {
    const img = document.querySelector('.hortabg .hortaimg'), r = img.getBoundingClientRect(), tray = document.querySelector('.zonetray').getBoundingClientRect().top;
    const signs = [...document.querySelectorAll('.zplant .zsign')].map(s => { const b = s.getBoundingClientRect(), t = s.firstChild;
      return { g: s.parentNode.dataset.g, x: b.left + b.width / 2, y: b.top + b.height / 2, fits: t.scrollWidth <= s.clientWidth + 1 && t.offsetHeight <= s.clientHeight + 1, fs: parseFloat(t.style.fontSize), font: getComputedStyle(t).fontFamily }; });
    return { src: img.currentSrc.split('/').pop(), nat: img.naturalWidth, r: [r.left, r.top, r.width, r.height].map(Math.round), tray, signs, hid: document.getElementById('isleWorld').classList.contains('zhid'),
      seeds: [...document.querySelectorAll('.zplant.seed .zpimg')].map(i => i.src.split('/').pop()), nv: !!document.querySelector('.hortanv .nvchar') };
  });
  // Onde fica cada placa na imagem (frações): a placa escrita tem de bater com a placa desenhada.
  const SIGN = Object.fromEntries(ISLE.HORTA.order.map((g, i) => { const R = ISLE.HORTA.rows[i < 5 ? 0 : 1]; return [g, [R.signs[i % 5], R.sign]]; }));
  ok(bed.src === 'horta-perto.webp' && bed.nat === 1400 && bed.r[0] < 0 && bed.r[0] + bed.r[2] > 390 && bed.hid && bed.nv, 'a horta de perto: o canteiro (arte nova) cobre a largura e o mundo de baixo fica escondido; a nuvem está lá ' + JSON.stringify(bed.r));
  ok(bed.signs.length === 10 && bed.signs.every(s => Math.abs(s.x - (bed.r[0] + bed.r[2] * SIGN[s.g][0])) < 3 && Math.abs(s.y - (bed.r[1] + bed.r[3] * SIGN[s.g][1])) < 3),
    'cada nome está na placa desenhada por baixo do seu montinho');
  ok(bed.signs.every(s => s.fits && s.fs >= 6.5 && /Gilda/.test(s.font)), 'os nomes cabem nas placas (Gilda Display, letra ≥ 6,5 px) ' + JSON.stringify(bed.signs.map(s => [s.g, s.fs])));
  ok(bed.seeds.length >= 2 && bed.seeds.every(f => /^semente-[12]\.webp$/.test(f)) && new Set(bed.seeds).size === 2, 'os grupos por nascer são montinhos com um rebento (as duas sementes, alternadas) ' + JSON.stringify(bed.seeds));
  ok(await q.evaluate(() => { const i = document.querySelector('.zonetray .zquinta'); return !!i && i.complete && i.naturalWidth === 900 && i.getBoundingClientRect().bottom <= document.querySelector('.ztgrid').getBoundingClientRect().top + 1; }),
    'a quinta (macieira, cerca e galinheiro) por cima da grelha do pomar e da quinta');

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
  ok(await q.locator('.mealtile.has').count() === 1 && /Curgete/.test(await q.locator('.mealtile.has').innerText()), 'o jantar aparece na gaveta');

  // 3. Vários grupos no cesto; as sementes nunca bloqueiam; «Todos os alimentos» e «Mais opções» continuam a um toque.
  await q.locator('.mealtile:not(.has)').first().click(); await q.waitForTimeout(1000);
  ok(await q.evaluate(() => document.querySelector('.zonetray .zmeals [aria-pressed=true]').dataset.m === 'breakfast'), 'uma refeição vazia leva à horta com essa refeição escolhida');
  await q.locator('.zonetray .ztile[data-g=maca]').click(); await q.waitForTimeout(400);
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
  await q.locator('.whead .skyadd').click(); await q.waitForTimeout(900);
  await q.locator('.zonetray .zfoot button').first().click(); await q.waitForTimeout(500);
  ok(await q.locator('#sheet input.search').count() === 1, '«Todos os alimentos» abre a escolha de sempre, com a pesquisa');
  await q.evaluate(() => document.getElementById('sheet').close()); await q.waitForTimeout(200);

  // 4. Voltar: «‹ Ilha» e Esc, com a mesma viagem; da 4.ª visita em diante a viagem é curta (300 ms).
  ok((await visits(q)).horta === 3 && (await look(q)).trip === '700', '3.ª visita à horta: ainda a viagem calma');
  await q.locator('.zback').click(); await q.waitForTimeout(80);
  v = await look(q);
  ok(v.zone === 'horta' && /700ms/.test(v.stageTr) && !v.stageT, '«‹ Ilha» volta com a mesma viagem');
  await q.waitForTimeout(900);
  ok(!(await look(q)).zone, 'e chega à ilha');
  await q.locator('.whead .skyadd').click(); await q.waitForTimeout(80);
  v = await look(q);
  ok(v.trip === '300' && /transform 300ms/.test(v.stageTr) && (await visits(q)).horta === 4, 'da 4.ª visita em diante a viagem é curta (300 ms) ' + JSON.stringify(await visits(q)));
  await q.waitForTimeout(500);
  await q.keyboard.press('Escape'); await q.waitForTimeout(500);
  ok(!(await look(q)).zone, 'Esc volta à ilha');
  // Um toque a meio da viagem salta para o fim (e não carrega no que aparece debaixo do dedo).
  await q.evaluate(() => { localStorage.setItem('pn-zonas', '{}'); });
  await q.locator('.whead .skyadd').click(); await q.waitForTimeout(60);
  await q.mouse.click(200, 300); await q.waitForTimeout(40);
  v = await look(q);
  ok(v.zone === 'horta' && v.stageTr === 'none' && v.k > 2 && await q.evaluate(() => getComputedStyle(document.querySelector('.zonetray')).opacity === '1') && !(await sheet(q)), 'um toque a meio da viagem salta logo para o fim ' + JSON.stringify({ tr: v.stageTr, k: v.k }));
  await q.locator('.zback').click(); await q.waitForTimeout(900);
  // Pela ilha: a terra da horta e «Ir à horta» no balão de um grupo.
  await tap(q, '#isleWorld .islebed'); await q.waitForTimeout(900);
  ok((await look(q)).zone === 'horta', 'tocar na terra da horta leva à horta');
  await q.locator('.zback').click(); await q.waitForTimeout(900);
  await tap(q, '#isleWorld .islething[data-k=banana]'); await q.waitForTimeout(400);
  ok(/Ir à horta/.test(await q.locator('.wpop').innerText()), 'o balão de um grupo tem «Ir à horta»');
  await q.locator('.wpop .wpopgo').click(); await q.waitForTimeout(1100);
  ok((await look(q)).zone === 'horta' && /Banana/.test(await sheet(q)), '«Ir à horta» leva à horta e abre esse grupo');
  await q.evaluate(() => document.getElementById('sheet').close()); await q.waitForTimeout(200);
  await q.locator('.zback').click(); await q.waitForTimeout(900);
  ok(!q.errs.length, 'horta: sem erros ' + q.errs.join(' | '));

  // 5. A casinha: tocar na casinha leva para dentro (o interior aparece no fim da viagem); escrever põe a nuvem a escrever; guardar vai para o diário.
  await tap(q, '#isleWorld .islething[data-k=casinha]'); await q.waitForTimeout(100);
  v = await look(q);
  ok(v.zone === 'casa' && v.k > 2.5 && /transform 700ms/.test(v.stageTr), 'tocar na casinha: o mundo aproxima-se dela (700 ms)');
  await q.waitForTimeout(900);
  const casa = await q.evaluate(() => { const c = document.querySelector('.casa'), room = c.querySelector('.casaroomimg'), r = room.getBoundingClientRect(), nv = c.querySelector('.casanv').getBoundingClientRect();
    // o banquinho do quarto (fração da imagem) e o da nuvem (fração do desenho dela) ficam no mesmo sítio
    const stool = [r.left + r.width * .727, r.top + r.height * .643], mine = [nv.left + nv.width * .39, nv.top + nv.height * .906];
    return { op: getComputedStyle(c).opacity, room: room.currentSrc.split('/').pop(), nat: room.naturalWidth, cover: r.left <= 0 && r.right >= innerWidth && Math.abs(r.top) < 1 && r.bottom >= innerHeight,
      nv: c.querySelector('.casanv img').currentSrc.split('/').pop(), d: Math.round(Math.hypot(stool[0] - mine[0], stool[1] - mine[1])), book: !!c.querySelector('.casabook textarea'),
      old: c.querySelectorAll('.casawin,.casashelf,.casaitem,.casapencil,.casanote,.nvchar').length, say: (c.querySelector('.casasay') || {}).textContent || '' }; });
  ok(casa.op === '1' && casa.room === 'casinha-dentro.webp' && casa.nat === 1080 && casa.cover && casa.book && !casa.old, 'o interior (arte nova) cobre o ecrã, preso em cima, com o caderno por baixo ' + JSON.stringify(casa));
  ok(casa.nv === 'nuvem-escreve.webp' && casa.d < 4, 'a nuvem senta-se no banquinho ao lado da mesa, a escrever no caderno dela ' + JSON.stringify({ d: casa.d }));
  const anim = sel => q.evaluate(s => { const n = document.querySelector(s); return { n: n.getAnimations().length, props: [...new Set(n.getAnimations().flatMap(a => a.effect.getKeyframes().flatMap(k => Object.keys(k))).filter(k => !['offset', 'easing', 'composite', 'computedOffset'].includes(k)))] }; }, sel);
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
  await q.keyboard.press('Escape'); await q.waitForTimeout(100);
  ok(await q.evaluate(() => getComputedStyle(document.querySelector('.casa')).opacity !== '1'), 'Esc: o interior desaparece enquanto o mundo volta');
  await q.waitForTimeout(1000);
  ok(!(await look(q)).zone && await q.locator('.casa').count() === 0, 'e volta à ilha');
  // O botão «Diário» (gaveta aberta) também leva à casinha; «Ver todas as páginas» abre o diário.
  await q.locator('.whandle').click(); await q.waitForTimeout(600);
  await q.locator('.wmore .tnav').nth(1).click(); await q.waitForTimeout(1000);
  ok((await look(q)).zone === 'casa' && !(await q.locator('.casasay').count()), 'o botão «Diário» leva à casinha (2.ª visita: a nuvem já não explica)');
  await q.locator('.casapages').click(); await q.waitForTimeout(600);
  ok(!(await look(q)).zone && await q.evaluate(() => !document.getElementById('isleWorld')) && /careta ao provar/.test(await q.locator('main').innerText()), '«Ver todas as páginas» abre o diário, com o que se escreveu');
  ok(!q.errs.length, 'casinha: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 6. «Reduzir movimento»: sem viagem (a câmara salta), a zona aparece só com opacidade e a nuvem não anima o lápis.
  q = await open(browser, base, { st: st(), init: at(11), ctx: { reducedMotion: 'reduce' } });
  await q.locator('.whead .skyadd').click(); await q.waitForTimeout(40);
  v = await look(q);
  ok(v.zone === 'horta' && v.trip === '0' && v.stageTr === 'none' && v.k > 2 && !(await q.evaluate(() => document.getElementById('isleWorld').getAnimations({ subtree: true }).length)), '«reduzir movimento»: sem viagem, a câmara salta logo para a horta');
  await q.waitForTimeout(260);
  ok(await q.evaluate(() => getComputedStyle(document.querySelector('.zonetray')).opacity === '1'), '«reduzir movimento»: a bandeja aparece logo (só opacidade)');
  await q.locator('.zplant[data-g=cenoura]').click(); await q.waitForTimeout(150);
  await q.locator('#sheet .pickrow').first().click(); await q.locator('#sheet .zsave').click(); await q.waitForTimeout(400);
  ok((await saved(q)).babies[0].log.some(e => e.date === today() && e.food === 'carrot') && !(await look(q)).zone, '«reduzir movimento»: escolher e guardar funciona e volta à ilha');
  await tap(q, '#isleWorld .islething[data-k=casinha]'); await q.waitForTimeout(250);
  await q.locator('.casaarea').pressSequentially('Olá', { delay: 10 });
  ok(await q.evaluate(() => document.querySelector('.casa').getAnimations({ subtree: true }).length === 0), '«reduzir movimento»: a nuvem da casinha fica quieta (nem respira, nem abana)');
  ok(!q.errs.length, '«reduzir movimento»: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 7. Noutros idiomas e no iPhone SE: os nomes traduzidos, sem «undefined», as plantas à vista e nada a deslizar.
  for (const [lang, vp, hint] of [['en', null, 'Tap a plant'], ['fr', { width: 375, height: 667 }, 'Touchez une plante'], ['es', { width: 375, height: 667 }, 'Toca una planta'], ['pt', { width: 375, height: 667 }, 'Vamos à horta']]) {
    q = await open(browser, base, { st: st({ lang }), init: at(11), ctx: vp ? { viewport: vp } : {} });
    await q.locator('.whead .skyadd').click(); await q.waitForTimeout(900);
    v = await look(q);
    const W = vp ? vp.width : 390;
    ok(v.zone === 'horta' && v.text.includes(hint) && !/undefined|NaN/.test(v.text) && v.tall <= 0 && v.wide <= 0, `${lang}${vp ? ' (iPhone SE)' : ''}: a horta traduzida, sem deslizar`);
    ok(v.plants.every(p => p.x > 0 && p.x < W && p.y > v.barBottom && p.y < v.trayTop), `${lang}${vp ? ' (iPhone SE)' : ''}: as plantas ficam à vista entre a barra e a bandeja`);
    const sg = await q.evaluate(() => [...document.querySelectorAll('.zsign')].map(s => ({ t: s.textContent, fits: s.firstChild.scrollWidth <= s.clientWidth + 1 && s.firstChild.offsetHeight <= s.clientHeight + 1, fs: parseFloat(s.firstChild.style.fontSize) })));
    ok(sg.length === 10 && sg.every(s => s.fits && s.fs >= 6 && s.t && !/undefined/.test(s.t)), `${lang}${vp ? ' (iPhone SE)' : ''}: os nomes cabem nas placas ` + JSON.stringify(sg.map(s => [s.t, s.fs])));
    ok(await q.evaluate(() => [...document.querySelectorAll('.ztname')].every(n => n.scrollWidth <= n.clientWidth + 1)), `${lang}${vp ? ' (iPhone SE)' : ''}: os nomes da bandeja cabem nos quadrados`);
    await q.locator('.zback').click(); await q.waitForTimeout(900);
    await q.locator('.whandle').click(); await q.waitForTimeout(600);
    await q.locator('.wmore .tnav').nth(1).click(); await q.waitForTimeout(1000);
    ok((await look(q)).zone === 'casa' && !(await q.locator('.casasay').count()) === (lang !== 'pt') && await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${lang}${vp ? ' (iPhone SE)' : ''}: a casinha abre (a nuvem só fala em português), sem deslizar para o lado`);
    ok(!q.errs.length, `${lang}: sem erros ` + q.errs.join(' | '));
    await q.context().close();
  }
};
