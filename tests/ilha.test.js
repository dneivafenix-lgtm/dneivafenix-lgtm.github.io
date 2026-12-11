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
  ok(groups.length === 24 && groups.every(g => fs.existsSync(path.join(ROOT, `img/ilha/horta-${g}.webp`))), 'horta: 24 objetos, cada um com a sua imagem');
  const missing = F.foods.filter(x => !listed.includes(x.id)).map(x => x.id);
  ok(!missing.length, 'horta: todos os alimentos de foods.js têm um objeto ' + missing.join(', '));
  ok(listed.length === new Set(listed).size && listed.every(id => F.byId.has(id)), 'horta: nenhum alimento em dois grupos e nenhum id que não exista');
  ok(I.group('alimento-novo', 'fruit') === 'laranja' && I.group('x', 'nada') === 'azeite', 'horta: um alimento fora do mapa cai pela categoria (ou no azeite)');
  ok(groups.every(g => I.DIM[g]) && I.SLOTS.length >= groups.length, 'horta: há um lugar e um tamanho para cada objeto');
  const imgs = ['ilha', 'ilha-mini', 'marco-casinha', 'marco-baloico', 'marco-moinho', 'marco-balao-ar'].map(f => `img/ilha/${f}.webp`)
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
  ok(got.some(u => /ilha\/ilha\.webp/.test(u)) && got.some(u => /horta-cenoura/.test(u)), 'início: as imagens descarregam-se ao abrir a ilha');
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
    const all = ['casinha', 'baloico', 'moinho', 'balao-ar', 'balao', 'passarinho', 'arco-iris', 'papagaio', 'estrela-cadente'];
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
  ok(await q.evaluate(() => /rgba\(28, 22, 19/.test(getComputedStyle(document.querySelector('#sheet .isle')).backgroundImage)), 'escuro: a cena tem o véu escuro, como o céu do topo');
  await q.context().close();

  // A ilha viva: flutua, a horta balança ao vento, as camadas mexem-se só com transform/opacity; ao tocar, saltinho de mola; o ciclo pára ao fechar.
  q = await open(browser, base, { st: isleState(MEIO) });
  await openIt(q);
  const live = await q.evaluate(() => {
    const s = document.querySelector('#sheet .isle'), a = s.getAnimations({ subtree: true });
    const props = a.flatMap(x => x.effect.getKeyframes().flatMap(k => Object.keys(k))).filter(k => !['offset', 'easing', 'composite', 'computedOffset'].includes(k));
    return { n: a.length, loop: s.dataset.loop, bob: getComputedStyle(s.querySelector('.islebox')).animationName, sway: getComputedStyle(s.querySelector('.islething:not(.marco) img')).animationName,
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

  // «Mais» também abre a ilha; o «Hoje» continua numa só tela com a ilha pequenina (iPhone SE e iPhone 13, 4 idiomas).
  q = await open(browser, base, { st: isleState(MEIO) });
  await q.locator('.tnav').nth(2).click(); await q.waitForTimeout(500);
  await q.locator('#sheet .islelink').click(); await q.waitForTimeout(600);
  ok(await q.locator('#sheet .isle').count() === 1, '«Mais» tem a linha da ilha, que a abre');
  await q.context().close();
  for (const [w, h] of [[375, 667], [390, 664]]) for (const lang of ['pt', 'en', 'es', 'fr']) {
    q = await open(browser, base, { st: isleState(ALL, { lang }), wait: 700, ctx: { viewport: { width: w, height: h } } });
    const r = await q.evaluate(() => ({ tall: document.scrollingElement.scrollHeight - document.scrollingElement.clientHeight, wide: document.documentElement.scrollWidth - innerWidth,
      btn: !!document.querySelector('.sky .islebtn') }));
    ok(r.btn && r.tall <= 0 && r.wide <= 0, `«Hoje» com a ilha sem deslizar a ${w}×${h}, ${lang}` + (r.tall > 0 ? ` (sobram ${r.tall} px)` : ''));
    await q.context().close();
  }
};
