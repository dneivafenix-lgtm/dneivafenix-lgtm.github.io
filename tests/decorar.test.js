// Decorar a ilha: as regras para ganhar enfeites (sem browser) e o modo «Decorar» no mundo do «Hoje»: entrar e sair, pôr um enfeite
// da caixa, arrastar (e ficar guardado depois de recarregar), recusar um sítio que não dá, guardar na caixa, mudar um objeto da horta
// de sítio, repor, desfazer, o nome da ilha, virar/tamanho/cor, os enfeites por ganhar, a nuvem que avisa, o zoom com dois dedos e
// dois toques (com limites), sem deslizar nos 4 idiomas e «reduzir movimento».
const fs = require('fs');
const path = require('path');
const { ROOT, open, state, saved, ok } = require('./lib');

module.exports = async ({ browser, base }) => {
  // ---------- Sem browser: o catálogo e as regras (ilha.js) ----------
  global.window = {};
  for (const f of ['foods.js', 'ilha.js']) new Function('window', fs.readFileSync(path.join(ROOT, f), 'utf8'))(global.window);
  const I = global.window.DiaryIsle, ALL = global.window.DiaryFoods.foods.map(x => x.id);
  delete global.window;
  const kinds = Object.keys(I.DECO);
  ok(kinds.length === 12 && kinds.every(k => { const d = I.DECO[k]; return I.DIM[d.img] && fs.existsSync(path.join(ROOT, I.file(d.img))) && ['ground', 'sky', 'air', 'tree'].includes(d.zone) && d.at.length >= 1; }),
    'catálogo: 12 enfeites, cada um com imagem que já existe, zona e regra');
  const E = st => I.earned({ foods: 0, days: 0, streak: 0, refusals: 0, ...st });
  ok(E({}).flores === 2 && Object.entries(E({})).every(([k, v]) => k === 'flores' || v === 0), 'ao início: só 2 flores');
  ok(E({ foods: 5 }).flores === 3 && E({ foods: 20 }).flores === 6 && E({ foods: 99 }).flores === 6, 'flores: +1 a cada 5 alimentos, no máximo 6');
  ok(E({ foods: 5 }).cesto === 1 && E({ foods: 4 }).cesto === 0 && E({ foods: 8 }).joaninha === 1 && E({ foods: 12 }).borboleta === 1 && E({ foods: 11 }).borboleta === 0,
    'cesto aos 5 alimentos, joaninha aos 8, borboleta aos 12');
  ok(E({ days: 3 }).regador === 1 && E({ days: 2 }).regador === 0 && E({ streak: 7 }).coelhinho === 1 && E({ streak: 6, days: 30 }).coelhinho === 0, 'regador com registos em 3 dias, coelhinho com 7 dias seguidos');
  ok(E({ foods: 10 }).presente === 1 && E({ foods: 50 }).presente === 3 && E({ foods: 100 }).presente === 5, 'um presente por cada marco');
  ok(E({ foods: 10 }).balao === 1 && E({ foods: 25 }).passarinho === 1 && E({ foods: 50 }).estrela === 1 && E({ foods: 100 }).estrela === 3 && E({ foods: 75 }).papagaio === 1 && E({ foods: 74 }).papagaio === 0,
    'balão, passarinho, estrela e papagaio com os marcos do céu');
  ok(E({ refusals: 3 })['nuvem-chuva'] === 1 && E({ refusals: 2 })['nuvem-chuva'] === 0, 'nuvem de chuva depois de 3 recusas');
  ok(JSON.stringify(I.nextEarn('borboleta', { foods: 3 })) === '{"by":"foods","at":12}' && I.nextEarn('cesto', { foods: 9 }) === null, 'o que falta para o próximo');
  const log = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-05', '2026-11-06'].map((date, i) => ({ date, food: 'f' + (i % 3), like: i === 4 ? -1 : 1 }));
  ok(JSON.stringify(I.stats(log, 7)) === '{"foods":7,"days":5,"streak":3,"refusals":1}', 'contas: alimentos (o máximo de sempre), dias, dias seguidos e recusas ' + JSON.stringify(I.stats(log, 7)));
  ok(I.ground(.3, .7) && I.ground(.4, .6) && !I.ground(.705, .79) && !I.ground(.5, .505) && !I.ground(.75, .23) && !I.ground(.5, .995) && !I.ground(.5, .01),
    'chão: a relva, a horta e o caminho sim; o lago, a clareira da nuvem, o telhado da casinha e as nuvens da borda não');
  ok(I.sky(.5, .05) && !I.sky(.4, .6) && !I.sky(.5, .995) && I.air(.3, .5) && !I.air(.5, .505), 'céu: nas nuvens à volta da ilha (dentro do mapa); a flutuar: por cima de tudo, fora da clareira');
  ok(I.fits('water', .705, .79, 'peixe') && !I.fits('water', .3, .7, 'peixe'), 'o peixe só no lago');
  const perch = I.fits('tree', .6, .06, 'passarinho');
  ok(perch && perch[0] === .6 && !I.fits('tree', .3, .7, 'passarinho') && I.fits('tree', .545, .26, 'baloico'), 'o passarinho encaixa num ramo; o baloiço pendura-se numa árvore');
  const spots = kinds.map(k => [k, I.freeSpot(I.DECO[k].zone, [], k, [])]);
  ok(spots.every(([k, p]) => p && I.fits(I.DECO[k].zone, p[0], p[1], k, [])), 'há sempre um sítio livre que serve, em cada zona');
  ok(Object.values(I.HOME).every(([x, y], i) => Object.keys(I.HOME)[i] === 'peixe' ? I.water(x, y) : I.ground(x, y) || x > .9),
    'a casa de cada objeto da horta é um sítio onde ele pode ficar (o peixe no lago)');

  // ---------- No browser ----------
  const MEIO = ['carrot', 'pumpkin', 'sweetpotato', 'broccoli', 'banana', 'apple', 'pear', 'avocado', 'oats', 'egg', 'rice', 'courgette', 'peas', 'yogurt', 'chicken', 'salmon'];
  const day = i => new Date(Date.now() - (2 + (i % 30)) * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Europe/Lisbon' });
  const st = (foods, extra = {}, baby = {}) => {
    const s = state(extra, 0);
    s.babies[0].log = foods.map((f, i) => ({ id: 'i' + i, food: f, date: day(i), like: i < 3 ? -1 : 1, reaction: false, checked: true, note: '', meal: 'lunch', recipe: null }));
    Object.assign(s.babies[0], { marcos: [10, 25, 50, 75, 100].filter(m => m <= foods.length), ilhaVista: { g: 99, n: 999 }, sky: foods.length,
      ilhaDeco: { said: 99, seen: { flores: 6, cesto: 1, regador: 1, joaninha: 1, borboleta: 1, coelhinho: 1, presente: 5, 'nuvem-chuva': 1, balao: 1, passarinho: 1, estrela: 3, papagaio: 1 } } }, baby);
    return s;
  };
  const at = h => `(() => { const T = new Date(); T.setHours(${h}, 10, 0, 0); const T0 = T.getTime(), D0 = Date.now(), RD = Date; window.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [T0 + (RD.now() - D0)])); } static now() { return T0 + (RD.now() - D0); } }; })();`;
  const deco = async q => (await saved(q)).babies[0].ilhaDeco;
  const look = q => q.evaluate(() => ({ on: document.body.classList.contains('decorating'), tray: !!document.querySelector('.decotray'),
    dock: !!(document.querySelector('.wdock') || {}).inert, tabs: getComputedStyle(document.getElementById('tabs')).visibility,
    stage: getComputedStyle(document.querySelector('#isleWorld .wstage')).transform, zoom: +document.getElementById('isleWorld').dataset.zoom,
    tall: document.scrollingElement.scrollHeight - document.scrollingElement.clientHeight, wide: document.documentElement.scrollWidth - innerWidth,
    sign: (document.querySelector('#isleWorld .islesign') || {}).textContent || '', pop: (document.querySelector('.wpop') || {}).innerText || '' }));
  // Onde fica no ecrã um ponto da ilha (frações da imagem da ilha).
  const pt = (q, x, y) => q.evaluate(([x, y]) => { const r = document.querySelector('#isleWorld .islebox').getBoundingClientRect(); return [r.left + x * r.width, r.top + y * r.height]; }, [x, y]);
  // Arrasta uma coisa da ilha pelo pé até ao ponto (x, y) da ilha; `hold` = não larga (para ver o sítio a meio).
  const drag = async (q, sel, x, y, hold) => {
    const [fx, fy] = await q.evaluate(s => { const n = document.querySelector(s), r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .55]; }, sel);
    const foot = await q.evaluate(s => { const n = document.querySelector(s), b = document.querySelector('#isleWorld .islebox').getBoundingClientRect(), r = n.getBoundingClientRect();
      return [(r.left + r.width / 2 - b.left) / b.width, (r.bottom - b.top) / b.height]; }, sel);
    const [tx, ty] = await pt(q, x, y), [ox, oy] = await pt(q, foot[0], foot[1]);
    await q.mouse.move(fx, fy); await q.mouse.down();
    for (let i = 1; i <= 8; i++) await q.mouse.move(fx + (tx - ox) * i / 8, fy + (ty - oy) * i / 8);
    await q.waitForTimeout(120);
    if (!hold) { await q.mouse.up(); await q.waitForTimeout(250); }
  };
  // Traz uma coisa do mapa para (x, y) do ecrã, a arrastar o mapa a partir de um sítio vazio (from).
  const bring = async (q, sel, x = 195, y = 330, from = [80, 420]) => {
    const b = await q.locator(sel).first().boundingBox(), dx = x - (b.x + b.width / 2), dy = y - (b.y + b.height / 2);
    await q.mouse.move(from[0], from[1]); await q.mouse.down();
    for (let i = 1; i <= 12; i++) { await q.mouse.move(from[0] + dx * i / 12, from[1] + dy * i / 12); await q.waitForTimeout(16); }
    await q.waitForTimeout(150); await q.mouse.up(); await q.waitForTimeout(700);
  };
  const tapNode = async (q, sel) => { const b = await q.locator(sel).first().boundingBox(); await q.mouse.click(b.x + b.width / 2, b.y + b.height * .6); await q.waitForTimeout(350); };

  // 1. Entrar: o botão no topo; a gaveta e os separadores saem, a câmara põe a nuvem no meio, por cima da caixa (os que faltam ficam cinzentos).
  let q = await open(browser, base, { st: st(MEIO), init: at(11) });
  ok(await q.locator('.wtop .decopill').count() === 1 && !(await q.locator('.decopill.new').count()), 'o botão «Decorar» está no topo do mundo (sem nada novo, sem pinta)');
  ok(await q.evaluate(() => { const p = document.querySelector('.decopill').getBoundingClientRect(), n = document.querySelector('#isleWorld .islenv').getBoundingClientRect(); return p.bottom < n.top && p.right <= innerWidth; }),
    'o botão não tapa a nuvem');
  ok((await look(q)).sign === 'A ilha de Tomás', 'o letreiro com o nome da ilha está no mundo');
  await q.locator('.decopill').click(); await q.waitForTimeout(800);
  let v = await look(q);
  const mid = await q.evaluate(() => { const n = document.querySelector('#isleWorld .islenv').getBoundingClientRect(), t = document.querySelector('.decotray').getBoundingClientRect();
    return Math.abs((n.left + n.right) / 2 - innerWidth / 2) < 30 && n.top > 0 && n.bottom < t.top; });
  ok(v.on && v.tray && v.dock && v.tabs === 'hidden' && mid && v.zoom === 1, `a decorar: a caixa aberta, sem gaveta nem separadores, a nuvem no meio por cima da caixa (×${v.zoom})`);
  const tiles = await q.evaluate(() => [...document.querySelectorAll('.dtile')].map(x => [x.dataset.kind, x.classList.contains('locked'), x.innerText.replace(/\s+/g, ' ').trim(), x.getAttribute('aria-label')]));
  ok(tiles.length === 12 && tiles.filter(x => x[1]).map(x => x[0]).join() === 'passarinho,estrela,papagaio', 'na caixa: os 12 enfeites; por ganhar (16 alimentos): passarinho, estrela e papagaio ' + tiles.filter(x => x[1]).map(x => x[0]));
  ok(/25 alimentos/.test(tiles.find(x => x[0] === 'passarinho')[2]) && /chega aos 25 alimentos/.test(tiles.find(x => x[0] === 'passarinho')[3]), 'os cinzentos dizem como se ganham');
  ok(await q.evaluate(() => getComputedStyle(document.querySelector('.dtgrid')).display === 'grid' && [...document.querySelectorAll('.decotray *')].every(e => !/auto|scroll/.test(getComputedStyle(e).overflowX))),
    'a caixa é uma grelha que quebra de linha (sem fila a deslizar de lado)');
  ok(v.tall <= 0 && v.wide <= 0, 'a decorar: a página não desliza');

  // 2. Pôr da caixa: aparece num sítio livre que serve.
  await q.locator('.dtile[data-kind=flores]').click(); await q.waitForTimeout(500);
  let d = await deco(q);
  ok(d.items.length === 1 && d.items[0].kind === 'flores' && I.ground(d.items[0].x, d.items[0].y) && await q.locator('#isleWorld .isledeco[data-kind=flores]').count() === 1, 'tocar nas flores põe-nas na ilha, num sítio de relva ou caminho ' + JSON.stringify(d.items[0]));
  ok(/^4$/.test((await q.locator(".dtile[data-kind=flores] .dtcount").innerText()).trim()), "a caixa conta as que ficam (4 das 5 ganhas com 16 alimentos)");
  // 3. Arrastar: fica onde se largou (e continua lá depois de recarregar).
  await drag(q, '#isleWorld .isledeco[data-kind=flores]', .4, .6);
  d = await deco(q);
  ok(Math.abs(d.items[0].x - .4) < .02 && Math.abs(d.items[0].y - .6) < .02, 'arrastar muda as flores de sítio ' + JSON.stringify([d.items[0].x, d.items[0].y]));
  // 4. Sítio que não dá (a clareira da nuvem): fica avermelhada enquanto se arrasta e, ao largar, volta para trás.
  await drag(q, '#isleWorld .isledeco[data-kind=flores]', .56, .5, true);
  ok(await q.evaluate(() => document.querySelector('#isleWorld .isledeco[data-kind=flores]').classList.contains('bad') && /sepia|hue-rotate/.test(getComputedStyle(document.querySelector('#isleWorld .isledeco[data-kind=flores] img')).filter)),
    'por cima da clareira da nuvem fica avermelhada');
  await q.mouse.up(); await q.waitForTimeout(400);
  d = await deco(q);
  ok(Math.abs(d.items[0].x - .4) < .02 && Math.abs(d.items[0].y - .6) < .02 && /relva/.test(await q.locator('#toast').innerText()), 'largada na clareira, volta para trás e explica porquê');
  // 5. O menu: virar, maior, cor; guardar na caixa.
  await tapNode(q, '#isleWorld .isledeco[data-kind=flores]');
  ok(await q.locator('.decomenu').count() === 1 && /Flores/.test(await q.locator('.decomenu').innerText()) && await q.locator('.decomenu .dmtint').count() === 4, 'tocar nas flores abre o menu (virar, tamanho, 4 cores, guardar)');
  await q.locator('.decomenu .dmbtn', { hasText: 'Virar' }).click(); await q.waitForTimeout(200);
  await q.locator('.decomenu .dmbtn', { hasText: 'Maior' }).click(); await q.waitForTimeout(200);
  await q.locator('.decomenu .dmtint').nth(2).click(); await q.waitForTimeout(200);
  d = await deco(q);
  ok(d.items[0].flip && d.items[0].s === 2 && d.items[0].tint === 2 && await q.evaluate(() => { const n = document.querySelector('#isleWorld .isledeco[data-kind=flores]'); return n.classList.contains('flip') && /hue-rotate/.test(n.firstChild.style.filter); }),
    'virar, maior e cor (só nas flores, com hue-rotate)');
  ok(await q.locator('.decomenu .dmbtn', { hasText: 'Maior' }).isDisabled(), 'no tamanho maior, «Maior» fica desligado');
  // Desfazer volta um passo.
  await q.locator('.dtundo').click(); await q.waitForTimeout(200);
  ok((await deco(q)).items[0].tint === 0, 'desfazer volta um passo (a cor)');
  await tapNode(q, '#isleWorld .isledeco[data-kind=flores]');
  await q.locator('.decomenu .dmbtn', { hasText: 'Guardar na caixa' }).click(); await q.waitForTimeout(300);
  ok(!(await deco(q)).items.length && !(await q.locator('#isleWorld .isledeco').count()), '«Guardar na caixa» tira-a da ilha');
  // 6. Mudar uma planta da horta de sítio: muda, mas não se guarda na caixa; «Voltar ao sítio». (A horta fica à esquerda: traz-se primeiro.)
  await bring(q, '#isleWorld .islething[data-k=cenoura]', 120, 300, [300, 300]);
  await drag(q, '#isleWorld .islething[data-k=cenoura]', .35, .45);
  d = await deco(q);
  ok(d.moved.cenoura && Math.abs(d.moved.cenoura[0] - .35) < .02, 'a cenoura muda de sítio ' + JSON.stringify(d.moved));
  await tapNode(q, '#isleWorld .islething[data-k=cenoura]');
  const menu = await q.locator('.decomenu').innerText();
  ok(/Cenoura/.test(menu) && /Voltar ao sítio/.test(menu) && !/Guardar na caixa/.test(menu) && !(await q.locator('.wpop:not(.decomenu)').count()), 'o menu da cenoura não a deixa sair da ilha (só voltar ao sítio), e não abre o balão');
  await q.locator('.decomenu .dmbtn', { hasText: 'Voltar ao sítio' }).click(); await q.waitForTimeout(300);
  ok(!(await deco(q)).moved.cenoura, '«Voltar ao sítio» põe a cenoura em casa');
  // Também o peixe muda, mas só dentro do lago.
  await bring(q, '#isleWorld .islething[data-k=peixe]', 300, 330, [60, 300]);
  await drag(q, '#isleWorld .islething[data-k=peixe]', .55, .72);
  ok(!(await deco(q)).moved.peixe, 'o peixe não sai do lago');
  // 7. O nome da ilha (no máximo 24 letras): o letreiro muda logo.
  await q.locator('.dtinput').fill('Ilha dos Sorrisos do Tomás e da Mãe');
  v = await look(q);
  ok((await deco(q)).name === 'Ilha dos Sorrisos do Tom' && v.sign === 'A ilha de Ilha dos Sorrisos do Tom', 'o nome da ilha muda o letreiro (no máximo 24 letras)');
  await q.locator('.dtinput').fill('Maria Flor');
  ok((await look(q)).sign === 'A ilha de Maria Flor', 'o letreiro diz «A ilha de Maria Flor»');
  // 8. Guardar e recarregar: tudo no sítio.
  await q.locator('.dtile[data-kind=coelhinho]').click(); await q.waitForTimeout(300);
  await drag(q, '#isleWorld .isledeco[data-kind=coelhinho]', .42, .6);
  await bring(q, '#isleWorld .islething[data-k=courgette]', 150, 250, [240, 110]);
  await drag(q, '#isleWorld .islething[data-k=courgette]', .35, .45);
  await q.locator('.dtdone').click(); await q.waitForTimeout(900);
  v = await look(q);
  ok(!v.on && !v.tray && !v.dock && v.tabs === 'visible' && /teu toque/.test(v.pop), '«Feito» sai (volta a gaveta) e a nuvem diz que ficou com o teu toque');
  const before = await deco(q);
  await q.reload(); await q.waitForTimeout(1400);
  const after = await deco(q);
  const node = await q.evaluate(() => { const n = document.querySelector('#isleWorld .isledeco[data-kind=coelhinho]'), b = document.querySelector('#isleWorld .islebox').getBoundingClientRect(), r = n && n.getBoundingClientRect();
    return r ? [(r.left + r.width / 2 - b.left) / b.width, (r.bottom - b.top) / b.height] : null; });
  ok(JSON.stringify(after) === JSON.stringify(before) && node && Math.abs(node[0] - .42) < .02 && Math.abs(node[1] - .6) < .03 && (await look(q)).sign === 'A ilha de Maria Flor',
    'depois de recarregar: o coelhinho, a curgete e o nome continuam (no diário, por bebé) ' + JSON.stringify(node));
  ok(after.moved.courgette && await q.evaluate(() => { const n = document.querySelector('#isleWorld .islething[data-k=courgette]'), b = document.querySelector('#isleWorld .islebox').getBoundingClientRect(), r = n.getBoundingClientRect(); return Math.abs((r.left + r.width / 2 - b.left) / b.width - .35) < .02; }),
    'a curgete fica onde a mãe a pôs ' + JSON.stringify(after.moved));
  // No «Hoje» normal os enfeites não se tocam e tocar numa coisa da horta continua a abrir o balão.
  await q.locator('#isleWorld .islething[data-k=cenoura]').dispatchEvent('click'); await q.waitForTimeout(400);
  ok(/Cenoura/.test((await look(q)).pop) && await q.evaluate(() => getComputedStyle(document.querySelector('#isleWorld .isledeco')).pointerEvents === 'none'), 'fora do modo decorar, tocar numa planta abre o balão; os enfeites não se tocam');
  // 9. Repor (com pergunta): tudo como no início.
  await q.locator('.decopill').click(); await q.waitForTimeout(700);
  await q.locator('.dtreset').click(); await q.waitForTimeout(400);
  ok(/Pôr a ilha como estava/.test(await q.locator('#sheet').innerText()), '«Repor» pergunta primeiro');
  await q.locator('#sheet .danger').click(); await q.waitForTimeout(500);
  d = await deco(q);
  ok(!d.items.length && !Object.keys(d.moved).length && !d.name && !(await q.locator('#isleWorld .isledeco').count()) && (await look(q)).sign === 'A ilha de Tomás', 'repor: sem enfeites, cada coisa na sua casa e o nome do bebé');
  await q.locator('.dtundo').click(); await q.waitForTimeout(300);
  ok((await deco(q)).items.length === 1, 'e até isso se desfaz');
  ok(!q.errs.length, 'decorar: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 10. O passarinho pousa numa árvore (com todos os alimentos, já ganho) e o balão fica no céu.
  q = await open(browser, base, { st: st(ALL), init: at(11), wait: 1200 });
  await q.locator('.decopill').click(); await q.waitForTimeout(700);
  await q.locator('.dtile[data-kind=passarinho]').click(); await q.locator('.dtile[data-kind=balao]').click(); await q.waitForTimeout(400);
  d = await deco(q);
  const bird = d.items.find(x => x.kind === 'passarinho'), ball = d.items.find(x => x.kind === 'balao');
  ok(bird && I.PERCH.concat(I.perches('passarinho', [])).some(p => Math.hypot(p[0] - bird.x, p[1] - bird.y) < .2) && ball && I.sky(ball.x, ball.y), 'o passarinho pousa num ramo e o balão fica no céu ' + JSON.stringify([bird, ball]));
  await bring(q, '#isleWorld .isledeco[data-kind=passarinho]', 195, 200, [80, 420]);
  await drag(q, '#isleWorld .isledeco[data-kind=passarinho]', .62, .3);
  ok(JSON.stringify((await deco(q)).items.find(x => x.kind === 'passarinho')) === JSON.stringify(bird), 'o passarinho não fica no chão');
  ok(!q.errs.length, 'passarinho: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 11. Ganhou-se um enfeite novo: pinta no botão, «Novo» na caixa e a nuvem diz uma frase curta (só em português); depois de ver, a pinta sai.
  q = await open(browser, base, { st: st(MEIO, {}, { ilhaDeco: { said: 2, seen: { flores: 5 } } }), init: at(11), wait: 2400 });
  v = await look(q);
  ok(await q.locator('.decopill.new .tdot').count() === 1 && /Chegou uma nuvenzinha de chuva|coisa nova|mimo novo/.test(v.pop), 'enfeite novo: pinta no botão e a nuvem avisa ' + JSON.stringify(v.pop));
  ok((await deco(q)).said > 2, 'a nuvem só avisa uma vez');
  await q.locator('.decopill').click(); await q.waitForTimeout(600);
  ok(await q.locator('.dtile.new').count() >= 5 && !(await q.locator('.dtile[data-kind=flores].new').count()), 'na caixa, os novos têm pinta (as flores já vistas não)');
  await q.locator('.dtdone').click(); await q.waitForTimeout(400);
  ok(!(await q.locator('.decopill.new').count()), 'depois de abrir a caixa, a pinta sai');
  await q.context().close();

  // 12. Ver de perto: dois dedos aproximam (até 1,6×), o mapa arrasta-se sem sair dos limites e volta com mola, dois toques aproximam/afastam.
  q = await open(browser, base, { st: st(MEIO), init: at(11) });
  const pinch = (q, from, to, at = [.3, .5]) => q.evaluate(async ([from, to, at]) => {
    const box = document.getElementById('isleWorld'), ib = box.querySelector('.islebox').getBoundingClientRect(), cx = ib.left + ib.width * at[0], cy = ib.top + ib.height * at[1];
    const ev = (type, id, x, y) => (type === 'pointerdown' ? box : window).dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: y, bubbles: true, isPrimary: id === 1, pointerType: 'touch' }));
    ev('pointerdown', 1, cx - from, cy); ev('pointerdown', 2, cx + from, cy);
    for (let i = 1; i <= 10; i++) { const d = from + (to - from) * i / 10; ev('pointermove', 1, cx - d, cy); ev('pointermove', 2, cx + d, cy); await new Promise(r => setTimeout(r, 16)); }
    const mid = +box.dataset.zoom; ev('pointerup', 1, cx - to, cy); ev('pointerup', 2, cx + to, cy);
    await new Promise(r => setTimeout(r, 1200)); return [mid, +box.dataset.zoom];
  }, [from, to, at]);
  let z = await pinch(q, 20, 140);
  ok(z[0] > 1.6 && z[1] === 1.6, `dois dedos: aproxima, estica um pouco além do máximo e volta a 1,6× (${z})`);
  // Limites: o mapa cobre sempre o ecrã (pode ficar de fora só uma tira de 2% das nuvens da borda).
  const bound = () => q.evaluate(() => { const b = document.querySelector('#isleWorld .islebox').getBoundingClientRect();
    return { left: Math.round(b.left), ok: b.left <= .5 && b.right >= innerWidth - .5 && b.top <= .5 && b.bottom >= innerHeight - .5, m: b.width * .02, w: b.width,
      // O mundo cresceu (ilhas pequenas à volta do mapa, ilha.js > WORLD = [-.8, -.8, 1.8, .98]): a câmara fica dentro dele.
      wx: b.left <= .8 * b.width + .5 && b.right >= innerWidth - .8 * b.width - .5,
      world: b.left <= .8 * b.width + .5 && b.right >= innerWidth - .8 * b.width - .5 && b.top <= .8 * b.width + .5 && b.bottom >= innerHeight - .5 }; });
  ok((await bound()).ok, 'o mapa ampliado fica dentro dos limites ' + JSON.stringify(await bound()));
  // Arrastar muito para a direita: estica e volta ao limite.
  const sweep = async up => { await q.mouse.move(40, 400); await q.mouse.down(); for (let i = 1; i <= 8; i++) { await q.mouse.move(40 + i * 40, 400); await q.waitForTimeout(16); } await q.waitForTimeout(150); if (up) { await q.mouse.up(); await q.waitForTimeout(900); } };
  for (let i = 0; i < 9; i++) await sweep(true); // até à borda esquerda do mundo (a cozinha fica para lá do mapa)
  await sweep(false);
  const pulled = await bound(); await q.mouse.up(); await q.waitForTimeout(1200);
  const back = await bound();
  ok(pulled.left > back.left + 4 && back.world && Math.abs(back.left - .8 * back.w) < 3, `arrastar passa o limite do mundo (estica, x=${pulled.left}) e ao largar volta (x=${back.left})`);
  // Com zoom, tocar numa planta continua a abrir o balão.
  await q.locator('#isleWorld .islething[data-k=cenoura]').dispatchEvent('click'); await q.waitForTimeout(400);
  ok(/Cenoura/.test((await look(q)).pop), 'com zoom, tocar numa planta abre o balão');
  z = await pinch(q, 140, 10);
  ok(z[1] < .5 && z[1] >= .15 && (await bound()).wx, // afastado, o mundo cabe na altura do ecrã e fica ao meio
    `dois dedos a juntar afastam até ao mínimo (o arquipélago todo à vista), sem sair do mundo (${z})`);
  const dbl = async (x, y) => { await q.mouse.click(x, y); await q.waitForTimeout(80); await q.mouse.click(x, y); await q.waitForTimeout(1200); return (await look(q)).zoom; };
  // Um sítio vazio do mapa à vista (sem plantas, lugares nem a nuvem por baixo).
  const empty = q => q.evaluate(() => { for (let y = 220; y < 480; y += 20) for (let x = 60; x < innerWidth - 60; x += 20) { const e = document.elementFromPoint(x, y);
    if (e && e.matches('#isleWorld, #isleWorld .world, #isleWorld .wstage, #isleWorld .wzoom, #isleWorld .islebox, #isleWorld .isleimg')) return [x, y]; } return [innerWidth - 40, 300]; });
  const d1 = await dbl(...await empty(q)), d2 = await dbl(...await empty(q));
  ok(d1 > 1.5 && d2 === 1, 'dois toques aproximam e outros dois afastam');
  // Sem deslizar a página, com zoom.
  await pinch(q, 20, 100); v = await look(q);
  ok(v.tall <= 0 && v.wide <= 0, 'com zoom a página não desliza');
  ok(!q.errs.length, 'zoom: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 13. Sem deslizar no «Hoje» (com o botão «Decorar») e a decorar, a 390×844 e 375×667, nos 4 idiomas; sem «undefined» na caixa.
  for (const [w, h] of [[390, 844], [375, 667]]) for (const lang of ['pt', 'en', 'es', 'fr']) {
    q = await open(browser, base, { st: st(ALL, { lang }), wait: 700, init: at(11), ctx: { viewport: { width: w, height: h } } });
    v = await look(q);
    const pill = await q.evaluate(() => { const p = document.querySelector('.decopill').getBoundingClientRect(), h = document.querySelector('.wtop .hello').getBoundingClientRect(); return p.right <= innerWidth - 8 && p.left >= h.right - 1; });
    ok(v.tall <= 0 && v.wide <= 0 && pill, `${w}×${h}, ${lang}: o «Hoje» com o botão «Decorar» cabe sem deslizar`);
    await q.locator('.decopill').click(); await q.waitForTimeout(700);
    v = await look(q);
    const fit = await q.evaluate(() => { const t = document.querySelector('.decotray').getBoundingClientRect(), nv = document.querySelector('#isleWorld .islenv').getBoundingClientRect();
      return t.top >= 0 && t.bottom <= innerHeight + 1 && nv.top >= 0 && nv.bottom < t.top && nv.left >= 0 && nv.right <= innerWidth && !/undefined|NaN/.test(document.querySelector('.decotray').innerText); });
    ok(v.on && v.tall <= 0 && v.wide <= 0 && fit, `${w}×${h}, ${lang}: a decorar, a caixa cabe e a nuvem fica à vista`);
    ok(!q.errs.length, `${w}×${h}, ${lang}: sem erros ` + q.errs.join(' | '));
    await q.context().close();
  }

  // 14. «Reduzir movimento»: entrar e sair sem molas, zoom logo no sítio, nada a animar.
  q = await open(browser, base, { st: st(MEIO), init: at(11), ctx: { reducedMotion: 'reduce' } });
  await q.locator('.decopill').click(); await q.waitForTimeout(150);
  ok(await q.evaluate(() => document.body.classList.contains('decorating') && !document.querySelector('.decotray').getAnimations().length && /^0s/.test(getComputedStyle(document.querySelector('.wstage')).transitionDuration)),
    '«reduzir movimento»: a caixa abre sem animação e a ilha vai logo para o sítio');
  await q.locator('.dtile[data-kind=flores]').click(); await q.waitForTimeout(100);
  ok(await q.evaluate(() => document.getElementById('isleWorld').getAnimations({ subtree: true }).length === 0), '«reduzir movimento»: o enfeite aparece sem saltinho e nada mexe');
  await q.locator('.dtdone').click(); await q.waitForTimeout(100);
  const free2 = await empty(q);
  await q.mouse.click(free2[0], free2[1]); await q.waitForTimeout(60); await q.mouse.click(free2[0], free2[1]); await q.waitForTimeout(60);
  ok((await look(q)).zoom > 1.5, '«reduzir movimento»: dois toques aproximam logo, sem mola');
  ok(!q.errs.length, 'parado: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 15. Pela folha da ilha («Mais» > a ilha): o botão «Decorar a ilha» leva ao mundo a decorar.
  q = await open(browser, base, { st: st(MEIO), init: at(11) });
  await q.evaluate(() => document.querySelector('.whandle').click()); await q.waitForTimeout(500);
  await q.locator('.wmore .tnav').nth(2).click(); await q.waitForTimeout(500);
  await q.locator('#sheet .islelink').click(); await q.waitForTimeout(600);
  await q.locator('#sheet .isledeco-go').click(); await q.waitForTimeout(900);
  ok((await look(q)).on && (await look(q)).tray, 'na folha da ilha, «Decorar a ilha» abre o modo decorar no mundo');
  ok(!q.errs.length, 'folha: sem erros ' + q.errs.join(' | '));
  await q.context().close();
};
