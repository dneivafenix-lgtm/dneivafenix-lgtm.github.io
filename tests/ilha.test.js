// A ilha da nuvem: todos os alimentos caem num objeto da horta; a ilha abre numa folha (a partir de «Mais») e mostra um objeto por grupo
// provado, os marcos na ilha e no céu, uma estrela por alimento novo; nunca murcha; o que é novo brota uma vez. (No «Hoje», a ilha é o
// ecrã inteiro: mundo.test.js.)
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
  // Cada lugar cabe no mundo (de pé dentro do mapa, que é quadrado) e nenhum grupo partilha a casa com outro.
  const AR = 1;
  const spots = [...Object.entries(I.HOME).map(([g, s]) => [g, s, I.ART[g]]), ...Object.entries(I.MARCO_SPOT).map(([m, s]) => [m, s, I.MARCO_ART[m]]), ['nuvem', I.NUVEM, null],
    ['regador', I.LIFE.regador, 'regador'], ['cesto', I.LIFE.cesto, 'cesto'], ['presente', I.LIFE.presente, 'presente'], ['chuva', I.LIFE.chuva, 'nuvem-chuva'], ...I.LIFE.flores.map(s => ['flores', s, 'flores'])];
  const out = spots.filter(([, [x, y, w], k]) => { const h = k ? w * I.DIM[k][1] / I.DIM[k][0] * AR : 0; return x - w / 2 < 0 || x + w / 2 > 1 || y > .95 || y - h < 0; }).map(([n]) => n);
  ok(!out.length, 'tudo de pé dentro do mundo ' + out.join(', '));
  ok(new Set(Object.values(I.HOME).map(s => s.slice(0, 2).join())).size === 24 && I.GARDEN.every(g => { const [x, y] = I.HOME[g], P = I.PLACES.horta; return x > P[0] && x < P[2] && y > P[1] && y < P[3]; }), 'cada grupo tem a sua casa; as 10 plantas ficam na horta (dentro da cerca do mapa)');
  ok(I.rainy('2026-12-02') && !I.rainy('2026-12-11') && I.snowy(new Date(2026, 11, 1)) && I.snowy(new Date(2027, 1, 28)) && !I.snowy(new Date(2027, 2, 1)) && !I.snowy(new Date(2026, 10, 30)),
    'chuva um dia em cada quatro (sempre o mesmo) e neve de 1 de dezembro a 28 de fevereiro');
  const imgs = ['mundo/mundo-2048', 'mundo/mundo-4096', 'mundo/mundo-mini'].map(f => `img/ilha/${f}.webp`)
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
  // A folha da ilha abre-se em «Mais» (na gaveta do «Hoje», aberta).
  const openIt = async q => {
    await q.evaluate(() => { const h = document.querySelector('.whandle'); if (h && h.getAttribute('aria-expanded') !== 'true') h.click(); }); await q.waitForTimeout(600);
    await q.locator('.wmore .tnav').nth(2).click(); await q.waitForTimeout(500);
    await q.locator('#sheet .islelink').click(); await q.waitForTimeout(700);
  };
  const close = q => q.evaluate(() => document.getElementById('sheet').close());

  // Sem alimentos: o «Hoje» é a ilha vazia, mas em «Mais» ainda não há linha da ilha.
  let q = await open(browser, base, { st: isleState([]) });
  await q.locator('.whandle').click(); await q.waitForTimeout(600);
  await q.locator('.wmore .tnav').nth(2).click(); await q.waitForTimeout(500);
  ok(!(await q.locator('#sheet .islelink').count()), 'sem alimentos ainda não há linha da ilha em «Mais»');
  await q.context().close();

  // Início (2 alimentos): as imagens da ilha descarregam-se com o «Hoje» (a ilha é o ecrã) e a folha mostra o mesmo mundo.
  q = await open(browser, base, { st: isleState(['carrot', 'banana']), wait: 900 });
  const got = await q.evaluate(() => performance.getEntriesByType('resource').map(x => x.name).filter(u => /img\/(ilha|ceu)\//.test(u)));
  await openIt(q);
  let v = await scene(q);
  ok(v.horta === 2 && !v.marcos.length && v.stars === 2 && v.nv === 1 && /(sol|lua)\.webp/.test(v.sun), `início: 2 alimentos dão 2 objetos na horta, 2 estrelas, a nuvem e o sol ou a lua (${JSON.stringify(v)})`);
  ok(got.some(u => /ilha\/mundo\/mundo-2048\.webp/.test(u)) && got.some(u => /planta-cenoura/.test(u)), 'início: as imagens da ilha descarregam-se com o «Hoje» (o mapa é o ecrã)');
  ok(/A ilha de Tomás/.test(await sheet(q)) && /Sem pressa/.test(await sheet(q)) && !/undefined/.test(await sheet(q)), 'início: o título com o nome do bebé e o próximo marco, sem pressa');
  ok((await saved(q)).babies[0].ilha.join() === 'cenoura,banana' || (await saved(q)).babies[0].ilha.join() === 'banana,cenoura', 'início: os grupos ficam guardados com o diário');
  // Tocar num objeto: o nome do grupo e quantos alimentos já provou.
  await q.locator('#sheet .islething[aria-label="Cenoura"]').dispatchEvent('click'); await q.waitForTimeout(300); // a ilha flutua (nunca está «parada»): o toque vai direto ao objeto
  ok(/Cenoura\s*1 alimento provado: Cenoura/.test(await q.locator('#sheet .islecap').innerText()), 'tocar num objeto mostra o grupo e quantos alimentos já provou');
  await q.locator('#sheet .islenv').dispatchEvent('click'); await q.waitForTimeout(200);
  ok(/nuvem/i.test(await q.locator('#sheet .islecap').innerText()), 'a nuvem mora na ilha e responde ao toque');
  await close(q); await q.waitForTimeout(300);
  ok(!q.errs.length, 'início: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // O que é novo brota uma vez: no «Hoje» (o mundo), com uma mola só em transform/opacity; depois, a folha já não o repete.
  q = await open(browser, base, { st: isleState(MEIO, {}, { ilha: MEIO.slice(0, 12).map(f => ({ carrot: 'cenoura', pumpkin: 'abobora', sweetpotato: 'batata-doce', broccoli: 'brocolos', banana: 'banana',
    apple: 'maca', pear: 'pera', avocado: 'abacate', oats: 'espiga', egg: 'ovo', rice: 'arroz', courgette: 'courgette' })[f]), ilhaVista: { g: 12, n: 12 }, sky: 12 }) });
  const sprouted = await q.evaluate(() => document.querySelectorAll('#isleWorld button.fresh').length);
  await openIt(q);
  v = await scene(q);
  ok(v.horta === 15 && sprouted === 3 && v.fresh === 0 && v.marcos.includes('balao'), `meio: 15 grupos e 15 objetos; os 3 novos brotam no «Hoje» e a folha já não os repete (${JSON.stringify(v)})`);
  ok(/Toca numa coisa/.test(await q.locator('#sheet .islecap').innerText()), 'meio: a legenda da folha convida a tocar');
  await close(q); await q.waitForTimeout(300); await openIt(q);
  ok((await scene(q)).fresh === 0, 'meio: na visita seguinte nada volta a brotar');
  ok(!q.errs.length, 'meio: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // Cheio (todos os alimentos): 24 objetos, todos os marcos (ilha e céu), estrelas até ao limite, a caber no iPhone SE.
  for (const lang of ['pt', 'fr']) {
    q = await open(browser, base, { st: isleState(ALL, { lang }), ctx: { viewport: { width: 375, height: 667 } } });
    await openIt(q);
    v = await scene(q);
    const all = ['baloico', 'moinho-corpo', 'moinho-pas', 'balao-ar', 'balao', 'passarinho', 'arco-iris', 'papagaio', 'estrela-cadente'];
    ok(v.horta === 24 && all.every(m => v.marcos.includes(m)) && v.stars === STARS && !v.wide, `cheio ${lang}: 24 objetos, os 8 marcos (a casinha já está no mapa), ${STARS} estrelas (o limite) e nada a deslizar de lado (${JSON.stringify(v)})`);
    const box = await q.evaluate(() => { const s = document.querySelector('#sheet .isle').getBoundingClientRect(); return [...document.querySelectorAll('#sheet .isle button')].every(b => { const r = b.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1; }); });
    ok(box, `cheio ${lang}: tudo cabe dentro da cena`);
    ok(!/undefined/.test(await sheet(q)) && !q.errs.length, `cheio ${lang}: sem «undefined» e sem erros ` + q.errs.join(' | '));
    await q.context().close();
  }

  // Nunca murcha: apagar registos não tira nada da ilha nem do céu.
  q = await open(browser, base, { st: isleState(['carrot', 'banana', 'apple'], {}, { sky: 12, ilha: ['cenoura', 'banana', 'maca', 'ovo', 'peixe'] }), ctx: { reducedMotion: 'reduce', colorScheme: 'dark' } });
  await openIt(q);
  v = await scene(q);
  ok(v.horta === 5 && v.stars === 12 && v.marcos.includes('balao'), 'nunca murcha: 3 alimentos no diário, mas a ilha já teve 5 grupos e 12 alimentos');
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
      bad: [...new Set(props.filter(k => k !== 'transform' && k !== 'opacity'))] };
  });
  ok(live.n > 20 && live.loop === 'on' && live.bob === 'none' && live.sway === 'islesway', `viva: o mapa fica parado, a horta balança ao vento e o ciclo corre (${JSON.stringify(live)})`);
  ok(!live.bad.length, 'viva: só se anima transform e opacity ' + live.bad.join(', '));
  await q.locator('#sheet .islething').first().dispatchEvent('click'); await q.waitForTimeout(60);
  ok(await q.evaluate(() => document.querySelector('#sheet .islething img').getAnimations().some(a => /scale\(1\.14/.test(JSON.stringify(a.effect.getKeyframes())))), 'viva: ao tocar, um saltinho de mola antes da legenda');
  await q.locator('#sheet .sheethead .x').click(); await q.waitForTimeout(600);
  ok(await q.evaluate(() => document.querySelector('#sheet .isle').dataset.loop === 'off'), 'viva: o ciclo pára quando a folha fecha');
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
  // A primeira borboleta surge entre 2500 e 5000 ms, não num instante fixo.
  await q.waitForSelector('#sheet .isle .isleflyer', { state: 'attached', timeout: 6500 });
  v = await lifeNow();
  ok(v.rain && v.fly && !v.bad.length, `vida: a chuva passa por cima da horta e a borboleta atravessa a ilha, só com transform/opacity (${JSON.stringify(v)})`);
  await q.waitForTimeout(4200);
  ok((await lifeNow()).peeking > 0 || (await lifeNow()).peek, 'vida: o coelhinho está atrás do monte');
  ok(!q.errs.length, 'vida: sem erros ' + q.errs.join(' | '));
  await q.context().close();
  // Num dia sem chuva e sem marco, com poucos grupos: nada de chuva, presente, cesto, joaninha nem coelhinho; uma só flor.
  st = isleState(['carrot', 'banana', 'apple']);
  q = await open(browser, base, { st, init: fixDate.replace('2026-12-02', '2026-12-11') });
  await openIt(q); await q.waitForSelector('#sheet .isle .isleflyer', { state: 'attached', timeout: 6500 });
  v = await lifeNow();
  ok(!v.rain && !v.gift && !v.cesto && !v.bug && !v.peek && v.flores === 1 && !v.pas && v.fly, `vida: com 3 grupos só a borboleta, o regador e uma flor (${JSON.stringify(v)})`);
  await q.context().close();

  // «Mais» abre a ilha, também com o mundo do «Hoje» por trás (o ciclo do «Hoje» fica em pausa e só a folha mexe).
  q = await open(browser, base, { st: isleState(MEIO) });
  await openIt(q);
  ok(await q.locator('#sheet .isle').count() === 1 && await q.evaluate(() => document.querySelector('#isleWorld .isle').dataset.loop === 'paused' && document.querySelector('#sheet .isle').dataset.loop === 'on'),
    '«Mais» tem a linha da ilha, que a abre; o mundo do «Hoje» fica em pausa');
  ok(!q.errs.length, '«Mais»: sem erros ' + q.errs.join(' | '));
  await q.context().close();
};
