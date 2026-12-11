// A ilha da nuvem: todos os alimentos caem num objeto da horta; a ilha abre numa folha e mostra um objeto por grupo provado,
// os marcos na ilha e no céu, uma estrela por alimento novo; nunca murcha; o que é novo brota uma vez; o «Hoje» continua numa só tela.
const fs = require('fs');
const path = require('path');
const { ROOT, open, state, sheet, saved, ok } = require('./lib');

module.exports = async ({ browser, base }) => {
  // Sem browser: o mapa dos alimentos para a horta.
  global.window = {};
  for (const f of ['foods.js', 'ilha.js']) new Function('window', fs.readFileSync(path.join(ROOT, f), 'utf8'))(global.window);
  const F = global.window.DiaryFoods, I = global.window.DiaryIsle, STARS = I.STARS;
  const groups = Object.keys(I.GROUPS), listed = Object.values(I.GROUPS).flat();
  const has = k => fs.existsSync(path.join(ROOT, I.file(k)));
  ok(groups.length === 24 && groups.every(g => I.ART[g] && has(I.ART[g])), 'horta: 24 objetos, cada um com a sua imagem');
  const missing = F.foods.filter(x => !listed.includes(x.id)).map(x => x.id);
  ok(!missing.length, 'horta: todos os alimentos de foods.js têm um objeto ' + missing.join(', '));
  ok(listed.length === new Set(listed).size && listed.every(id => F.byId.has(id)), 'horta: nenhum alimento em dois grupos e nenhum id que não exista');
  ok(I.group('alimento-novo', 'fruit') === 'laranja' && I.group('x', 'nada') === 'azeite', 'horta: um alimento fora do mapa cai pela categoria (ou no azeite)');
  ok(groups.every(g => I.HOME[g] && I.DIM[I.ART[g]]), 'horta: há uma casa e um tamanho para cada objeto');
  const noFile = Object.keys(I.DIM).filter(k => !has(k));
  ok(!noFile.length && has('ilha-mini'), 'cada imagem em DIM tem o seu ficheiro ' + noFile.join(', '));
  const imgDims = Object.keys(I.DIM).filter(k => k !== 'ilha').map(k => [k, require('child_process').execFileSync('python3', ['-I', '-c', 'import sys;from PIL import Image;print(*Image.open(sys.argv[1]).size)', path.join(ROOT, I.file(k))]).toString().trim()]);
  const wrongDim = imgDims.filter(([k, s]) => s !== I.DIM[k].join(' ')).map(([k]) => k);
  ok(!wrongDim.length, 'DIM tem o tamanho verdadeiro de cada imagem ' + wrongDim.join(', '));
  ok(Object.values(I.MARCO_ART).every(has) && has('moinho-pas') && ['borboleta', 'joaninha', 'coelhinho', 'regador', 'presente', 'flores', 'floco-neve', 'nuvem-chuva', 'cesto'].every(has),
    'os marcos e a vida da ilha têm imagem');
  // Cada lugar cabe no mundo (de pé dentro da imagem da ilha) e nenhum grupo partilha a casa com outro.
  const AR = I.DIM.ilha[0] / I.DIM.ilha[1];
  const spots = [...Object.entries(I.HOME).map(([g, s]) => [g, s, I.ART[g]]), ...Object.entries(I.MARCO_SPOT).map(([m, s]) => [m, s, I.MARCO_ART[m]]), ['nuvem', I.NUVEM, null],
    ['regador', I.LIFE.regador, 'regador'], ['cesto', I.LIFE.cesto, 'cesto'], ['presente', I.LIFE.presente, 'presente'], ['chuva', I.LIFE.chuva, 'nuvem-chuva'], ...I.LIFE.flores.map(s => ['flores', s, 'flores'])];
  const out = spots.filter(([, [x, y, w], k]) => { const h = k ? w * I.DIM[k][1] / I.DIM[k][0] * AR : 0; return x - w / 2 < 0 || x + w / 2 > 1 || y > .8 || y - h < 0; }).map(([n]) => n);
  ok(!out.length, 'tudo de pé dentro do mundo ' + out.join(', '));
  ok(new Set(Object.values(I.HOME).map(s => s.slice(0, 2).join())).size === 24 && I.GARDEN.every(g => I.HOME[g][0] < .45 && I.HOME[g][1] > .45), 'cada grupo tem a sua casa; as 10 plantas ficam na horta');
  ok(I.rainy('2026-12-02') && !I.rainy('2026-12-11') && I.snowy(new Date(2026, 11, 1)) && I.snowy(new Date(2027, 1, 28)) && !I.snowy(new Date(2027, 2, 1)) && !I.snowy(new Date(2026, 10, 30)),
    'chuva um dia em cada quatro (sempre o mesmo) e neve de 1 de dezembro a 28 de fevereiro');
  const imgs = ['ilha', 'ilha-mini'].map(f => `img/ilha/${f}.webp`)
    .concat(['estrela', 'sol', 'lua', 'balao', 'passarinho', 'arco-iris', 'papagaio', 'estrela-cadente'].map(f => `img/ceu/${f}.webp`));
  ok(imgs.every(f => fs.existsSync(path.join(ROOT, f))), 'as imagens da ilha e do céu existem');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  ok(!/img\/(ilha|ceu)\//.test(sw), 'as imagens da ilha não se pré-carregam no sw.js (ficam na cache depois de vistas)');
  delete global.window;

  // Estados de exemplo: `foods` provados nos últimos dias.
  const ALL = F.foods.map(x => x.id);
  const MEIO = ['carrot', 'pumpkin', 'sweetpotato', 'broccoli', 'banana', 'apple', 'pear', 'avocado', 'oats', 'egg', 'rice', 'courgette', 'peas', 'yogurt', 'chicken'];
  const day = i => new Date(Date.now() - (2 + (i % 30)) * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Europe/Lisbon' });
  const isleState = (foods, extra = {}, baby = {}) => {
    const st = state(extra, 0);
    st.babies[0].log = foods.map((f, i) => ({ id: 'i' + i, food: f, date: day(i), like: 1, reaction: false, checked: true, note: '', meal: 'lunch', recipe: null }));
    Object.assign(st.babies[0], { marcos: [10, 25, 50, 75, 100].filter(m => m <= foods.length) }, baby);
    return st;
  };
  const scene = q => q.evaluate(() => ({
    horta: [...document.querySelectorAll('#sheet .islebox .islething:not(.marco)')].length,
    marcos: [...document.querySelectorAll('#sheet .islething.marco img, #sheet .islesky img')].map(i => i.getAttribute('src').replace(/.*\/(marco-)?|\.webp/g, '')),
    stars: document.querySelectorAll('#sheet .islestar').length, nv: document.querySelectorAll('#sheet .islenv .nvchar').length,
    sun: (document.querySelector('#sheet .islesun') || {}).src || '', fresh: document.querySelectorAll('#sheet button.fresh').length,
    wide: document.documentElement.scrollWidth - innerWidth + [...document.querySelectorAll('#sheet *')].filter(e => e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX)).length }));
  const openIt = async q => { await q.locator('.islebtn').click(); await q.waitForTimeout(700); };
  const close = q => q.evaluate(() => document.getElementById('sheet').close());

  // Sem alimentos: não há ilha no «Hoje».
  let q = await open(browser, base, { st: isleState([]) });
  ok(!(await q.locator('.islebtn').count()), 'sem alimentos ainda não há ilha no «Hoje»');
  await q.context().close();

  // Início (2 alimentos): a ilha pequenina no «Hoje», sem descarregar as imagens grandes antes de abrir.
  q = await open(browser, base, { st: isleState(['carrot', 'banana']), wait: 900 });
  const got = []; q.on('request', r => { if (/img\/(ilha|ceu)\//.test(r.url())) got.push(r.url().replace(/.*img\//, '')); });
  await q.waitForTimeout(400);
  ok(await q.locator('.sky .islebtn.new').count() === 1, 'início: a ilha pequenina está no topo do «Hoje», com a estrelinha de coisa nova');
  ok(!got.filter(u => !/ilha-mini/.test(u)).length, 'início: antes de abrir a ilha só se descarrega a miniatura ' + got.join(', '));
  await openIt(q);
  let v = await scene(q);
  ok(v.horta === 2 && !v.marcos.length && v.stars === 2 && v.nv === 1 && /(sol|lua)\.webp/.test(v.sun), `início: 2 alimentos dão 2 objetos na horta, 2 estrelas, a nuvem e o sol ou a lua (${JSON.stringify(v)})`);
  ok(got.some(u => /ilha\/ilha\.webp/.test(u)) && got.some(u => /planta-cenoura/.test(u)), 'início: as imagens descarregam-se ao abrir a ilha');
  ok(/A ilha de Tomás/.test(await sheet(q)) && /Sem pressa/.test(await sheet(q)) && !/undefined/.test(await sheet(q)), 'início: o título com o nome do bebé e o próximo marco, sem pressa');
  ok((await saved(q)).babies[0].ilha.join() === 'cenoura,banana' || (await saved(q)).babies[0].ilha.join() === 'banana,cenoura', 'início: os grupos ficam guardados com o diário');
  // Tocar num objeto: o nome do grupo e quantos alimentos já provou.
  await q.locator('#sheet .islething[aria-label="Cenoura"]').dispatchEvent('click'); await q.waitForTimeout(300); // a ilha flutua (nunca está «parada»): o toque vai direto ao objeto
  ok(/Cenoura\s*1 alimento provado: Cenoura/.test(await q.locator('#sheet .islecap').innerText()), 'tocar num objeto mostra o grupo e quantos alimentos já provou');
  await q.locator('#sheet .islenv').dispatchEvent('click'); await q.waitForTimeout(200);
  ok(/nuvem/i.test(await q.locator('#sheet .islecap').innerText()), 'a nuvem mora na ilha e responde ao toque');
  await close(q); await q.waitForTimeout(300);
  ok(!(await q.locator('.islebtn.new').count()), 'depois de ver a ilha, a estrelinha de coisa nova sai');
  ok(!q.errs.length, 'início: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // O que é novo brota uma vez (com uma mola só em transform/opacity); na visita seguinte já lá está.
  q = await open(browser, base, { st: isleState(MEIO, {}, { ilha: MEIO.slice(0, 12).map(f => ({ carrot: 'cenoura', pumpkin: 'abobora', sweetpotato: 'batata-doce', broccoli: 'brocolos', banana: 'banana',
    apple: 'maca', pear: 'pera', avocado: 'abacate', oats: 'espiga', egg: 'ovo', rice: 'arroz', courgette: 'courgette' })[f]), ilhaVista: { g: 12, n: 12 }, sky: 12 }) });
  await openIt(q);
  v = await scene(q);
  const anim = await q.evaluate(() => [...document.querySelectorAll('#sheet button.fresh')].flatMap(b => b.getAnimations().map(a => Object.keys(a.effect.getKeyframes()[0]).filter(k => !['offset', 'easing', 'composite', 'computedOffset'].includes(k)))).flat());
  ok(v.horta === 15 && v.fresh === 3 && v.marcos.includes('casinha') && v.marcos.includes('balao'), `meio: 15 grupos e 15 objetos; os 3 novos brotam (${JSON.stringify(v)})`);
  ok(anim.length && anim.every(k => k === 'transform' || k === 'opacity'), 'brotar: só mexe transform e opacity');
  ok(/Nasceram 3 coisas novas/.test(await q.locator('#sheet .islecap').innerText()), 'meio: a legenda diz o que nasceu');
  await close(q); await q.waitForTimeout(300); await openIt(q);
  ok((await scene(q)).fresh === 0, 'meio: na visita seguinte nada volta a brotar');
  ok(!q.errs.length, 'meio: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // Cheio (todos os alimentos): 24 objetos, todos os marcos (ilha e céu), estrelas até ao limite, a caber no iPhone SE.
  for (const lang of ['pt', 'fr']) {
    q = await open(browser, base, { st: isleState(ALL, { lang }), ctx: { viewport: { width: 375, height: 667 } } });
    await openIt(q);
    v = await scene(q);
    const all = ['casinha', 'baloico', 'moinho-corpo', 'moinho-pas', 'balao-ar', 'balao', 'passarinho', 'arco-iris', 'papagaio', 'estrela-cadente'];
    ok(v.horta === 24 && all.every(m => v.marcos.includes(m)) && v.stars === STARS && !v.wide, `cheio ${lang}: 24 objetos, os 9 marcos, ${STARS} estrelas (o limite) e nada a deslizar de lado (${JSON.stringify(v)})`);
    const box = await q.evaluate(() => { const s = document.querySelector('#sheet .isle').getBoundingClientRect(); return [...document.querySelectorAll('#sheet .isle button')].every(b => { const r = b.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1; }); });
    ok(box, `cheio ${lang}: tudo cabe dentro da cena`);
    ok(!/undefined/.test(await sheet(q)) && !q.errs.length, `cheio ${lang}: sem «undefined» e sem erros ` + q.errs.join(' | '));
    await q.context().close();
  }

  // Nunca murcha: apagar registos não tira nada da ilha nem do céu.
  q = await open(browser, base, { st: isleState(['carrot', 'banana', 'apple'], {}, { sky: 12, ilha: ['cenoura', 'banana', 'maca', 'ovo', 'peixe'] }), ctx: { reducedMotion: 'reduce', colorScheme: 'dark' } });
  await openIt(q);
  v = await scene(q);
  ok(v.horta === 5 && v.stars === 12 && v.marcos.includes('casinha'), 'nunca murcha: 3 alimentos no diário, mas a ilha já teve 5 grupos e 12 alimentos');
  await q.locator('#sheet .islething[aria-label="Ovo"]').dispatchEvent('click'); await q.waitForTimeout(200);
  ok(/Ovo/.test(await q.locator('#sheet .islecap').innerText()), 'nunca murcha: um grupo sem registos continua lá e diz o nome');
  ok(await q.evaluate(() => !document.querySelector('#sheet .isle').getAnimations({ subtree: true }).length && !document.querySelector('#sheet .isle').dataset.loop),
    'com «reduzir movimento» nada brota, nada flutua e o ciclo não arranca');
  ok(await q.evaluate(() => !document.querySelector('#sheet .islesnow, #sheet .islepeek, #sheet .isleflyer, #sheet .islerain') && !!document.querySelector('#sheet .islelife[data-k=regador]')),
    'com «reduzir movimento» não há neve, coelhinho, borboleta nem chuva (o regador e as flores ficam, parados)');
  ok(await q.evaluate(() => /rgba\(28, 22, 19/.test(getComputedStyle(document.querySelector('#sheet .isle')).backgroundImage)), 'escuro: a cena tem o véu escuro, como o céu do topo');
  await q.context().close();

  // A ilha viva: flutua, a horta balança ao vento, as camadas mexem-se só com transform/opacity; ao tocar, saltinho de mola; o ciclo pára ao fechar.
  q = await open(browser, base, { st: isleState(MEIO) });
  await openIt(q);
  const live = await q.evaluate(() => {
    const s = document.querySelector('#sheet .isle'), a = s.getAnimations({ subtree: true });
    const props = a.flatMap(x => x.effect.getKeyframes().flatMap(k => Object.keys(k))).filter(k => !['offset', 'easing', 'composite', 'computedOffset'].includes(k));
    return { n: a.length, loop: s.dataset.loop, bob: getComputedStyle(s.querySelector('.islebox')).animationName, sway: getComputedStyle(s.querySelector('.islething:not(.marco):not(.firm) img')).animationName,
      clouds: s.querySelectorAll('.islecloud').length, bad: [...new Set(props.filter(k => k !== 'transform' && k !== 'opacity'))] };
  });
  ok(live.n > 20 && live.loop === 'on' && live.bob === 'islebob' && live.sway === 'islesway' && live.clouds === 3, `viva: a ilha flutua, a horta balança, nuvens passam e o ciclo corre (${JSON.stringify(live)})`);
  ok(!live.bad.length, 'viva: só se anima transform e opacity ' + live.bad.join(', '));
  await q.locator('#sheet .islething').first().dispatchEvent('click'); await q.waitForTimeout(60);
  ok(await q.evaluate(() => document.querySelector('#sheet .islething img').getAnimations().some(a => /scale\(1\.14/.test(JSON.stringify(a.effect.getKeyframes())))), 'viva: ao tocar, um saltinho de mola antes da legenda');
  await q.locator('#sheet .sheethead .x').click(); await q.waitForTimeout(600);
  ok(await q.evaluate(() => document.querySelector('.isle').dataset.loop === 'off'), 'viva: o ciclo pára quando a folha fecha');
  ok(!q.errs.length, 'viva: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // Vida na ilha: num dia de chuva e de marco (2/12, o 25.º alimento foi nesse dia), com todos os grupos: o regador, 3 tufos de flores, o cesto,
  // a joaninha numa planta da horta, o presente à porta da casinha, neve (dezembro), as pás do moinho a rodar; a chuva e a borboleta passam e o coelhinho espreita.
  const T = '2026-12-02T11:00:00';
  const fixDate = `(() => { const T = new Date('${T}').getTime(), D0 = Date.now(), RD = Date; window.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [T + (RD.now() - D0)])); } static now() { return T + (RD.now() - D0); } }; })();`;
  let st = isleState(ALL);
  st.babies[0].log.forEach((e, i) => { e.date = i >= 24 ? '2026-12-02' : '2026-11-' + String(1 + (i % 28)).padStart(2, '0'); });
  q = await open(browser, base, { st, init: fixDate });
  await openIt(q);
  const lifeNow = () => q.evaluate(() => {
    const s = document.querySelector('#sheet .isle'), k = x => s.querySelectorAll(`.islelife[data-k=${x}]`).length;
    const peek = s.querySelector('.islepeek img'), pas = s.querySelector('.islepas');
    return { regador: k('regador'), flores: k('flores'), cesto: k('cesto'), bug: k('joaninha'), gift: k('presente'), flakes: s.querySelectorAll('.isleflake').length,
      pas: pas ? getComputedStyle(pas).animationName : '', rain: !!s.querySelector('.islerain'), fly: !!s.querySelector('.isleflyer'), peek: !!peek, peeking: peek ? peek.getAnimations().length : 0,
      bad: [...new Set(s.getAnimations({ subtree: true }).flatMap(x => x.effect.getKeyframes().flatMap(f => Object.keys(f))).filter(f => !['offset', 'easing', 'composite', 'computedOffset', 'transform', 'opacity'].includes(f)))] };
  });
  v = await lifeNow();
  ok(v.regador === 1 && v.flores === 3 && v.cesto === 1 && v.bug === 1 && v.gift === 1 && v.flakes > 0 && v.flakes <= 8 && v.pas === 'islespin' && v.peek, `vida: regador, flores, cesto, joaninha, presente, neve e moinho a rodar (${JSON.stringify(v)})`);
  await q.waitForTimeout(4200);
  v = await lifeNow();
  ok(v.rain && v.fly && !v.bad.length, `vida: a chuva passa por cima da horta e a borboleta atravessa a ilha, só com transform/opacity (${JSON.stringify(v)})`);
  await q.waitForTimeout(4200);
  ok((await lifeNow()).peeking > 0 || (await lifeNow()).peek, 'vida: o coelhinho está atrás do monte');
  ok(!q.errs.length, 'vida: sem erros ' + q.errs.join(' | '));
  await q.context().close();
  // Num dia sem chuva e sem marco, com poucos grupos: nada de chuva, presente, cesto, joaninha nem coelhinho; uma só flor.
  st = isleState(['carrot', 'banana', 'apple']);
  q = await open(browser, base, { st, init: fixDate.replace('2026-12-02', '2026-12-11') });
  await openIt(q); await q.waitForTimeout(5400);
  v = await lifeNow();
  ok(!v.rain && !v.gift && !v.cesto && !v.bug && !v.peek && v.flores === 1 && !v.pas && v.fly, `vida: com 3 grupos só a borboleta, o regador e uma flor (${JSON.stringify(v)})`);
  await q.context().close();

  // «Mais» também abre a ilha; o «Hoje» continua numa só tela com a ilha pequenina (iPhone SE e iPhone 13, 4 idiomas).
  q = await open(browser, base, { st: isleState(MEIO) });
  await q.locator('.tnav').nth(2).click(); await q.waitForTimeout(500);
  await q.locator('#sheet .islelink').click(); await q.waitForTimeout(600);
  ok(await q.locator('#sheet .isle').count() === 1, '«Mais» tem a linha da ilha, que a abre');
  await q.context().close();
  for (const [w, h] of [[375, 667], [390, 664], [390, 844]]) for (const lang of ['pt', 'en', 'es', 'fr']) {
    q = await open(browser, base, { st: isleState(ALL, { lang }), wait: 700, ctx: { viewport: { width: w, height: h } } });
    const r = await q.evaluate(() => ({ tall: document.scrollingElement.scrollHeight - document.scrollingElement.clientHeight, wide: document.documentElement.scrollWidth - innerWidth,
      btn: !!document.querySelector('.sky .islebtn'), line: document.body.classList.contains('isleline') || !document.getElementById('isleInline').hidden,
      big: performance.getEntriesByType('resource').some(x => /ilha\/ilha\.webp/.test(x.name)), nv: !!(document.querySelector('.skynv') || {}).offsetParent }));
    ok(r.btn && r.tall <= 0 && r.wide <= 0, `«Hoje» com a ilha sem deslizar a ${w}×${h}, ${lang}` + (r.tall > 0 ? ` (sobram ${r.tall} px)` : ''));
    ok(!r.line && !r.big && r.nv === (lang === 'pt'), `${w}×${h}, ${lang}: sem espaço não há ilha em linha nem imagens grandes, e a nuvem fica no topo ${JSON.stringify(r)}`);
    await q.context().close();
  }

  // A ilha em linha (ecrãs grandes): com espaço por baixo dos botões, a cena viva ocupa-o sem criar scroll; a nuvem passa do topo para a ilha
  // (nunca há duas); tocar na ilha abre a folha e, em português, tocar na nuvem abre a conversa; o ciclo pára quando não está à vista.
  const inl = q => q.evaluate(() => {
    const box = document.getElementById('isleInline'), s = box && box.querySelector('.isle'), se = document.scrollingElement;
    const b = box && box.getBoundingClientRect(), r = s && s.getBoundingClientRect();
    const shown = [...document.querySelectorAll('.nvchar')].filter(e => e.getClientRects().length && !e.closest('dialog') && getComputedStyle(e.closest('.nvdock') || e).opacity !== '0').length;
    return { on: !!box && !box.hidden && document.body.classList.contains('isleline'), h: b ? Math.round(b.height) : 0, loop: s ? s.dataset.loop : '',
      inside: !!r && r.left >= b.left - 1 && r.right <= b.right + 1 && r.top >= b.top - 1 && r.bottom <= b.bottom + 1,
      tall: se.scrollHeight - se.clientHeight, wide: document.documentElement.scrollWidth - innerWidth, nuvens: shown,
      top: !!(document.querySelector('.skynv') || {}).offsetParent, mini: !!(document.querySelector('.glance .islebtn') || {}).offsetParent,
      talk: !!(box && box.querySelector('button.islenv')), horta: box ? box.querySelectorAll('.islething:not(.marco)').length : 0,
      empty: !!(box && box.querySelector('.isleinlempty')), nulls: box ? [...box.childNodes].filter(x => x.nodeType === 3).length : 0 };
  });
  for (const [w, h, lang, dark] of [[1024, 1366, 'pt'], [1366, 1024, 'en', 1], [1000, 1150, 'pt', 1]]) {
    q = await open(browser, base, { st: isleState(MEIO, { lang }), ctx: { viewport: { width: w, height: h }, ...(dark ? { colorScheme: 'dark' } : {}) } });
    v = await inl(q);
    ok(v.on && v.h >= 170 && v.inside && v.tall <= 0 && v.wide <= 0 && v.horta === 15 && !v.nulls, `em linha ${w}×${h}, ${lang}: a ilha ocupa o espaço que sobra sem criar scroll ${JSON.stringify(v)}`);
    ok(v.nuvens === 1 && !v.top && !v.mini && v.talk === (lang === 'pt'), `em linha ${w}×${h}, ${lang}: uma só nuvem (a da ilha), sem a do topo nem a ilha pequenina`);
    ok(v.loop === 'on', `em linha ${w}×${h}: a ilha está viva`);
    ok(!q.errs.length, `em linha ${w}×${h}: sem erros ` + q.errs.join(' | '));
    await q.context().close();
  }
  q = await open(browser, base, { st: isleState(MEIO), ctx: { viewport: { width: 1024, height: 1366 } } });
  await q.locator('#isleInline .isleopen').dispatchEvent('click'); await q.waitForTimeout(700);
  ok(await q.locator('#sheet .isle').count() === 1 && (await inl(q)).loop === 'paused', 'em linha: tocar na ilha abre a folha e a do «Hoje» fica em pausa');
  await q.locator('#sheet .sheethead .x').click(); await q.waitForTimeout(700);
  ok((await inl(q)).loop === 'on', 'em linha: ao fechar a folha volta a mexer');
  await q.locator('#isleInline .islenv').dispatchEvent('click'); await q.waitForTimeout(900);
  v = await inl(q);
  ok(await q.locator('dialog.nvstage[open]').count() === 1 && v.loop === 'paused' && !(await sheet(q)), 'em linha: tocar na nuvem da ilha abre a conversa (e não a folha); a ilha fica em pausa');
  await q.evaluate(() => document.querySelector('dialog.nvstage').close()); await q.waitForTimeout(900);
  ok((await inl(q)).loop === 'on', 'em linha: fechada a conversa, volta a mexer');
  await q.evaluate(() => { document.getElementById('isleInline').style.transform = 'translateY(4000px)'; }); await q.waitForTimeout(500);
  ok((await inl(q)).loop === 'paused', 'em linha: fora do ecrã fica em pausa');
  await q.evaluate(() => { document.getElementById('isleInline').style.transform = ''; }); await q.waitForTimeout(500);
  ok((await inl(q)).loop === 'on', 'em linha: de volta ao ecrã, volta a mexer');
  await q.locator('.tabs button').nth(1).click(); await q.waitForTimeout(500);
  ok(await q.evaluate(() => !document.getElementById('isleInline') && !document.body.classList.contains('isleline') && !document.querySelector('.isleinline')), 'em linha: noutro separador a ilha sai e o ciclo pára');
  await q.locator('.tabs button').first().click(); await q.waitForTimeout(600);
  ok((await inl(q)).on, 'em linha: de volta ao «Hoje», a ilha volta');
  // Registar uma refeição: a nuvem da ilha fica contente e dá um salto (como fazia a do topo), depois de a folha fechar.
  await q.locator('.skyadd').click(); await q.waitForTimeout(500);
  await q.locator('#sheet .addopt').first().click(); await q.waitForTimeout(500);
  await q.locator('#sheet .addopt').nth(1).click(); await q.waitForTimeout(500);
  await q.locator('#sheet .pickrow').first().click(); await q.waitForTimeout(200);
  await q.locator('#sheet .primary').click(); await q.waitForTimeout(700);
  ok(await q.evaluate(() => { const c = document.querySelector('#isleInline .nvchar'); return c.dataset.mood === 'happy' && /g-hop/.test(c.querySelector('.nvgest').className) && document.querySelectorAll('.nvchar').length >= 1; }),
    'em linha: ao registar uma refeição, a nuvem da ilha salta de alegria');
  ok((await inl(q)).nuvens === 1, 'em linha: depois do registo continua a haver uma só nuvem');
  await q.setViewportSize({ width: 390, height: 664 }); await q.waitForTimeout(600);
  v = await inl(q);
  ok(!v.on && v.top && v.tall <= 0, 'em linha: ao encolher a janela a ilha sai e a nuvem volta ao topo ' + JSON.stringify(v));
  ok(!q.errs.length, 'em linha: sem erros ' + q.errs.join(' | '));
  await q.context().close();
  // Primeira vez: a nuvem apresenta-se a partir da ilha (a conversa cresce de onde ela mora).
  q = await open(browser, base, { st: isleState(MEIO), nuvemIntro: true, wait: 2200, ctx: { viewport: { width: 1024, height: 1366 } } });
  v = await q.evaluate(() => { const s = document.querySelector('dialog.nvstage[open]'), n = document.querySelector('#isleInline .islenv').getBoundingClientRect();
    const o = s ? s.style.getPropertyValue('--nvo').split(' ').map(parseFloat) : []; return { open: !!s, near: o.length === 2 && Math.abs(o[0] - (n.left + n.width / 2)) < 2 && Math.abs(o[1] - (n.top + n.height / 2)) < 2 }; });
  ok(v.open && v.near, 'em linha: na primeira vez a nuvem apresenta-se a partir da ilha ' + JSON.stringify(v));
  await q.context().close();
  // Ainda sem alimentos: a ilha vazia, com a nuvem e uma frase; com «reduzir movimento», parada.
  q = await open(browser, base, { st: isleState([]), ctx: { viewport: { width: 1024, height: 1366 }, reducedMotion: 'reduce' } });
  v = await inl(q);
  ok(v.on && v.empty && !v.horta && v.nuvens === 1 && v.tall <= 0, 'em linha: sem alimentos, a ilha vazia com «A ilha cresce com cada alimento novo» ' + JSON.stringify(v));
  ok(await q.evaluate(() => !document.querySelector('#isleInline .isle').getAnimations({ subtree: true }).length && !document.querySelector('#isleInline .isle').dataset.loop), 'em linha: com «reduzir movimento» fica parada');
  await q.context().close();
};
