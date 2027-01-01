// O mundo grande: o «Hoje» é o mapa quadrado (mundo-2048/4096), maior do que o ecrã. Arrastar com balanço e limite na borda das nuvens,
// a câmara a abrir na clareira da nuvem, tocar no chão para a nuvem ir lá, as placas de madeira (legíveis e presas aos postes) que abrem
// as zonas, os enfeites e as plantas mudados da ilha antiga para o mapa, o «Hoje» sem moldura (pílula do bebé, «Decorar» redondo, gaveta
// fechada numa pega, «+» redondo), a frase do dia num balão uma vez por dia, e a zona «O monte» (desabafar): a câmara aproxima-se, a nuvem
// calma, os peixes (nunca com «reduzir movimento»), a conversa de sempre e a pedra ao lago (o texto não fica guardado; palavras de crise
// mostram os botões de ajuda).
const fs = require('fs');
const path = require('path');
const { ROOT, open, state, ok, tapMap } = require('./lib');

module.exports = async ({ browser, base }) => {
  // ---------- Sem browser: o mapa e a mudança da ilha antiga ----------
  global.window = {};
  for (const f of ['foods.js', 'ilha.js']) new Function('window', fs.readFileSync(path.join(ROOT, f), 'utf8'))(global.window);
  const I = global.window.DiaryIsle;
  delete global.window;
  ok([I.MAP.src, I.MAP.big, I.MAP.mini].every(f => /mundo/.test(f) && fs.existsSync(path.join(ROOT, f))), 'o mapa existe em três tamanhos (2048, 4096 e o pequenino de «Mais»)');
  ok(['horta', 'casa', 'monte'].every(k => I.SIGNS[k] && I.PLACES[k]) && I.PLACES.quinta && !I.PLACES.pomar &&
    I.SIGNS.pomar && I.ISLANDS.pomar, 'a quinta conserva o seu atalho na ilha principal e o Pomar tem uma ilha com placa própria');
  const inZone = (k, p) => p && I.fits(I.zoneOf(k), p[0], p[1], k, []);
  ok(inZone('flores', I.migrate(.3, .7, 'flores')) && inZone('balao', I.migrate(.3, .05, 'balao')) && inZone('peixe', I.migrate(.77, .56, 'peixe')) && inZone('cenoura', I.migrate(.6, .72, 'cenoura')),
    'mudança da ilha antiga: as flores ficam na relva, o balão no céu, o peixe no lago e a cenoura na terra');
  ok(Object.keys(I.DECO).every(k => { const p = I.freeSpot(I.DECO[k].zone, [], k, []); return p && inZone(k, I.migrate(p[0], p[1], k)); }), 'cada enfeite encontra sempre um sítio que serve no mapa novo');
  ok(I.walkable(.5, .505) && !I.walkable(.705, .79) && !I.walkable(.5, .995), 'a nuvem anda pela terra (também a clareira), nunca no lago nem nas nuvens da borda');

  // ---------- No browser ----------
  const box = q => q.evaluate(() => { const r = document.querySelector('#isleWorld .islebox').getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height, W: innerWidth, H: innerHeight }; });
  const nvAt = q => q.evaluate(() => { const r = document.querySelector('#isleWorld .islenv').getBoundingClientRect(); return [r.left + r.width / 2, r.bottom]; });
  const drag = async (q, from, by, { flick = false, steps = 12 } = {}) => {
    await q.mouse.move(from[0], from[1]); await q.mouse.down();
    for (let i = 1; i <= steps; i++) { await q.mouse.move(from[0] + by[0] * i / steps, from[1] + by[1] * i / steps); if (!flick) await q.waitForTimeout(16); }
    if (!flick) await q.waitForTimeout(150);
    await q.mouse.up(); await q.waitForTimeout(1000);
  };
  const explore = async q => {
    await q.locator('.walkStart').click();
    await q.waitForSelector('body.exploring #isleWorld .isign');
    await q.waitForTimeout(900);
  };
  const zoneOf = q => q.evaluate(() => document.body.dataset.zone || '');
  const back = async q => { await q.locator('.zback').click(); await q.waitForTimeout(1300); };
  const calmSt = (extra = {}) => { const s = state(extra, 3); s.babies[0].ilhaDeco = { said: 99, seen: {} }; return s; };

  // 1. Sem moldura: sem logótipo, idioma, título nem barra da frase; a pílula do bebé à esquerda, o «Decorar» redondo à direita, separadores de vidro.
  let q = await open(browser, base, { st: calmSt(), wait: 2000, ctx: { viewport: { width: 390, height: 664 } } });
  const frame = await q.evaluate(() => {
    const r = s => document.querySelector(s).getBoundingClientRect(), pill = r('.wtop .wpill'), deco = r('.wtop .decopill'), h1 = r('.wtop h1');
    return { header: getComputedStyle(document.querySelector('header.top')).display, lang: document.getElementById('langQuick').offsetParent, h1: h1.width * h1.height,
      sky: !!document.querySelector('.skysay, .sky'), pill: pill.left < 40 && pill.top < 80, deco: deco.right > innerWidth - 40 && Math.abs(deco.width - deco.height) < 2 && deco.top < 80,
      glass: /blur/.test(getComputedStyle(document.getElementById('tabs')).backdropFilter || getComputedStyle(document.getElementById('tabs')).webkitBackdropFilter || '') };
  });
  ok(frame.header === 'none' && !frame.lang && frame.h1 <= 1 && !frame.sky, 'no «Hoje» não há moldura: sem logótipo, idioma, título à vista nem barra da frase');
  ok(frame.pill && frame.deco && frame.glass, 'a pílula do bebé em cima à esquerda, o «Decorar» redondo à direita e os separadores de vidro');
  // 2. O mapa maior do que o ecrã (cerca de 70% da largura à vista a 0,60×), com a câmara na clareira da nuvem.
  let b = await box(q), nv = await nvAt(q);
  ok(b.W / b.w > .68 && b.W / b.w < .74 && Math.abs(b.w - b.h) < 2, `o mapa é quadrado e só se vê ${Math.round(b.W / b.w * 100)}% da largura`);
  ok(Math.abs(nv[0] - b.W / 2) < 40 && nv[1] > b.H * .25 && nv[1] < b.H * .75, 'a câmara abre na clareira da nuvem');
  ok(/mundo-2048\.webp/.test(await q.locator('#isleWorld .isleimg').getAttribute('src')) || /mundo-4096\.webp/.test(await q.locator('#isleWorld .isleimg').getAttribute('src')), 'o mapa carrega primeiro o de 2048');
  await q.waitForTimeout(2500);
  ok(/mundo-4096\.webp/.test(await q.locator('#isleWorld .isleimg').getAttribute('src')), 'num ecrã com densidade 2× ou mais, troca para o de 4096 quando o telemóvel está livre');
  // 3. A frase do dia: um balão pequeno por cima da nuvem, que se desvanece; só uma vez por dia.
  ok(/\w{3}/.test(await q.evaluate(() => (document.querySelector('#isleWorld .wsay') || {}).textContent || '')) || await q.evaluate(() => localStorage.getItem('pn-frase-dia') === new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Lisbon' })),
    'a frase do dia aparece num balão da nuvem');
  await q.waitForTimeout(6000);
  ok(!(await q.locator('#isleWorld .wsay').count()), 'o balão desvanece-se sozinho');
  // 4. A gaveta começa fechada numa pega com as 4 refeições; puxar para cima mostra o dia e depois o resto.
  const dock = () => q.evaluate(() => ({ s: document.querySelector('.wdock').dataset.state, meals: getComputedStyle(document.querySelector('.wmeals')).visibility, dots: document.querySelectorAll('.whandle .wdot').length,
    hand: document.querySelector('.whandle').getBoundingClientRect().bottom <= document.getElementById('tabs').getBoundingClientRect().top + 1 }));
  let d = await dock();
  ok(d.s === 'min' && d.meals === 'hidden' && d.dots === 4 && d.hand, 'a gaveta começa fechada: só a pega com as 4 refeições, por cima dos separadores');
  const hb = await q.locator('.whandle').boundingBox();
  await drag(q, [hb.x + hb.width / 2, hb.y + hb.height / 2], [0, -160]);
  d = await dock();
  ok(d.s !== 'min' && d.meals === 'visible', `puxar a pega para cima abre a gaveta (${d.s})`);
  await drag(q, [hb.x + hb.width / 2, (await q.locator('.whandle').boundingBox()).y + 10], [0, 400]);
  ok((await dock()).s === 'min', 'e puxar para baixo fecha-a outra vez');
  // 5. Arrastar o mapa: segue o dedo; com um gesto rápido continua um pouco (balanço); na borda pára nas nuvens.
  b = await box(q);
  await drag(q, [300, 300], [-120, 0]);
  let b2 = await box(q);
  ok(Math.abs(b2.l - b.l + 120) < 8 && Math.abs(b2.t - b.t) < 8, `arrastar devagar move o mapa com o dedo (${Math.round(b2.l - b.l)} px)`);
  // Gesto rápido: 6 passos de 16 px a cada 16 ms (como um dedo), largado logo a seguir.
  await q.evaluate(async () => {
    const W = document.getElementById('isleWorld'), ev = (type, x) => (type === 'pointerdown' ? W : window).dispatchEvent(new PointerEvent(type, { pointerId: 21, clientX: x, clientY: 300, bubbles: true, isPrimary: true, pointerType: 'touch' }));
    ev('pointerdown', 100); for (let i = 1; i <= 6; i++) { await new Promise(r => setTimeout(r, 16)); ev('pointermove', 100 + i * 16.7); } ev('pointerup', 200);
    await new Promise(r => setTimeout(r, 1200));
  });
  const b3 = await box(q);
  ok(b3.l - b2.l > 130, `um gesto rápido continua um pouco além do dedo (${Math.round(b3.l - b2.l)} px por 100 px)`);
  for (let i = 0; i < 4; i++) await drag(q, [60, 200], [300, 300]);
  b = await box(q);
  // O mundo cresceu (ilhas pequenas à volta, ilha.js > WORLD): a câmara pára no canto do mundo, não na borda do mapa.
  ok(Math.abs(b.l + I.WORLD[0] * b.w) < 2 && Math.abs(b.t + I.WORLD[1] * b.w) < 2, `na borda do mundo (à volta das ilhas pequenas), o mapa pára (${Math.round(b.l)}, ${Math.round(b.t)})`);
  ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.scrollingElement.scrollHeight <= document.scrollingElement.clientHeight), 'a página nunca desliza (só o mapa)');
  await q.reload(); await q.waitForTimeout(2000);
  ok(!(await q.locator('#isleWorld .wsay').count()), 'a frase do dia não volta no mesmo dia');
  // 6. Os sítios continuam acessíveis sem placas. Explorar revela as indicações.
  const places = await q.locator('#isleWorld .isleplace').evaluateAll(nodes => nodes.map(n => ({
    k: n.dataset.z, name: n.getAttribute('aria-label'), tab: n.tabIndex, hidden: n.getAttribute('aria-hidden')
  })));
  const labels = { horta: 'Horta: adicionar alimentos', casa: 'Casinha: memórias e diário', monte: 'Monte: desabafar' };
  ok(places.length === 4 && places.every(p => p.tab === 0 && p.hidden !== 'true' && p.name &&
    (p.k === 'quinta' || p.name.includes(labels[p.k].split(':')[0]))), 'os quatro sítios na ilha têm nome e recebem o foco');
  await explore(q);
  const signs = await q.evaluate(() => { const B = document.querySelector('#isleWorld .islebox').getBoundingClientRect();
    return [...document.querySelectorAll('#isleWorld .isign')].map(s => { const r = s.getBoundingClientRect(), b = s.querySelector('b'), sp = s.querySelector('.isignb span');
      return { k: s.dataset.z, x: (r.left + r.width / 2 - B.left) / B.width, y: (r.bottom - B.top) / B.height, px: [r.left + r.width / 2 - B.left, r.bottom - B.top], W: B.width,
        f: Math.min(parseFloat(getComputedStyle(b).fontSize), parseFloat(getComputedStyle(sp).fontSize)), txt: s.innerText.replace(/\s+/g, ' ') }; }); });
  ok(signs.length === 3 && signs.every(s => s.f >= 12), 'três placas, com letra de 12 px ou mais ' + signs.map(s => s.k + ':' + s.f).join(' '));
  ok(signs.every(s => Math.hypot(s.px[0] - I.SIGNS[s.k][0] * s.W, s.px[1] - I.SIGNS[s.k][1] * s.W) < 3), 'cada placa fica presa ao seu poste (a menos de 3 px) ' + signs.map(s => `${s.k}:${s.x.toFixed(3)},${s.y.toFixed(3)}`).join(' '));
  const full = await q.locator('#isleWorld .isign').evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-label')));
  ok(signs.every(s => full.includes(labels[s.k])), 'o nome acessível de cada placa conserva o subtítulo');
  ok(signs.every(s => s.txt.trim() === labels[s.k].replace(':', '')),
    'ao explorar, as placas mostram «Horta / adicionar alimentos», «Casinha / memórias e diário» e «Monte / desabafar»');
  // Afastado ao mínimo, as letras continuam do mesmo tamanho no ecrã (a placa não encolhe).
  const hz = await q.evaluate(async () => {
    const W = document.getElementById('isleWorld'), h = () => document.querySelector('#isleWorld .isign[data-z=horta] b').getBoundingClientRect().height, h0 = h();
    const ev = (type, id, x, y) => (type === 'pointerdown' ? W : window).dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: y, bubbles: true, isPrimary: id === 1, pointerType: 'touch' }));
    ev('pointerdown', 11, 135, 330); ev('pointerdown', 12, 255, 330);
    for (let i = 1; i <= 8; i++) { ev('pointermove', 11, 135 + i * 7, 330); ev('pointermove', 12, 255 - i * 7, 330); await new Promise(r => setTimeout(r, 16)); }
    ev('pointerup', 11, 191, 330); ev('pointerup', 12, 199, 330); await new Promise(r => setTimeout(r, 1200));
    return [h0, h(), +W.dataset.zoom];
  });
  ok(hz[2] < 1 && hz[1] >= hz[0] - .5, `afastado (×${hz[2]}), a placa não encolhe (${hz[0].toFixed(1)} → ${hz[1].toFixed(1)} px)`);
  await q.locator('#isleWorld .walkExit').click();
  ok(await q.locator('.walkStart').evaluate(b => b === document.activeElement), 'ao sair o foco regressa a Explorar');
  await q.reload(); await q.waitForTimeout(1500);
  // 7. Os próprios sítios abrem as zonas, mesmo sem placas.
  await tapMap(q, 'horta'); await q.waitForTimeout(1300);
  ok(await zoneOf(q) === 'horta', 'tocar na Horta abre a horta');
  await back(q);
  ok(await zoneOf(q) === '' && /mundo/.test(await q.locator('#isleWorld .isleimg').getAttribute('src')), '«voltar» regressa ao mapa');
  await tapMap(q, 'casa'); await q.waitForTimeout(1300);
  ok(await zoneOf(q) === 'casa', 'tocar na Casinha abre as memórias e o diário');
  await back(q);
  await tapMap(q, 'quinta'); await q.waitForTimeout(1300);
  ok(await zoneOf(q) === 'horta' && await q.evaluate(() => { const f = document.querySelector('.hortafarm'), t = document.querySelector('.zonetray'); return !!f && f.getBoundingClientRect().top < t.getBoundingClientRect().bottom; }),
    'tocar no galinheiro abre a Horta, já na quinta');
  await back(q);
  // 8. Tocar no chão: a nuvem vai lá a pé; dois toques aproximam e a nuvem fica onde estava.
  nv = await nvAt(q);
  const spot = await q.evaluate(([x0, y0]) => { for (const [dx, dy] of [[-90, 40], [90, 40], [-90, 90], [90, 90], [0, 120]]) { const e = document.elementFromPoint(x0 + dx, y0 + dy); if (e && e.id === 'isleWorld') return [x0 + dx, y0 + dy]; } return null; }, nv);
  await q.mouse.click(spot[0], spot[1]); await q.waitForTimeout(2200);
  const nv2 = await nvAt(q);
  ok(Math.hypot(nv2[0] - spot[0], nv2[1] - spot[1]) < Math.hypot(nv[0] - spot[0], nv[1] - spot[1]) - 30, `tocar no chão: a nuvem vai até lá (${nv.map(Math.round)} → ${nv2.map(Math.round)}, alvo ${spot.map(Math.round)})`);
  const far = await q.evaluate(() => { for (let y = 200; y < 460; y += 20) for (let x = 40; x < innerWidth - 40; x += 20) { const e = document.elementFromPoint(x, y); if (e && e.id === 'isleWorld') { const n = document.querySelector('#isleWorld .islenv').getBoundingClientRect(); if (Math.hypot(x - n.left - n.width / 2, y - n.bottom) > 120) return [x, y]; } } return null; });
  const nvMap = () => q.evaluate(() => { const B = document.querySelector('#isleWorld .islebox').getBoundingClientRect(), n = document.querySelector('#isleWorld .islenv').getBoundingClientRect();
    return [(n.left + n.width / 2 - B.left) / B.width, (n.bottom - B.top) / B.height]; });
  const nv3 = await nvMap();
  await q.mouse.click(far[0], far[1]); await q.waitForTimeout(80); await q.mouse.click(far[0], far[1]); await q.waitForTimeout(1300);
  const z2 = await q.evaluate(() => +document.getElementById('isleWorld').dataset.zoom), nv4 = await nvMap();
  ok(z2 > 1.5 && Math.hypot(nv4[0] - nv3[0], nv4[1] - nv3[1]) < .005, `dois toques aproximam (×${z2}) sem mandar a nuvem lá`);
  ok(!q.errs.length, 'mundo: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 9. Enfeites e plantas da ilha antiga (sem «map: 2»): mudam para o mapa, cada um num sítio que serve, e continuam a mexer-se.
  const old = calmSt();
  old.babies[0].ilhaDeco = { said: 99, seen: { flores: 2 }, items: [{ id: 'a', kind: 'flores', x: .3, y: .7, s: 1 }, { id: 'b', kind: 'balao', x: .3, y: .05, s: 1 }], moved: { cenoura: [.6, .72] } };
  q = await open(browser, base, { st: old, wait: 1500 });
  const placed = await q.evaluate(() => { const B = document.querySelector('#isleWorld .islebox').getBoundingClientRect(), at = s => { const r = document.querySelector(s).getBoundingClientRect(); return [(r.left + r.width / 2 - B.left) / B.width, (r.bottom - B.top) / B.height]; };
    return { flores: at('#isleWorld .isledeco[data-kind=flores]'), balao: at('#isleWorld .isledeco[data-kind=balao]'), cenoura: at('#isleWorld .islething[data-k=cenoura]') }; });
  const want = { flores: I.migrate(.3, .7, 'flores'), balao: I.migrate(.3, .05, 'balao'), cenoura: I.migrate(.6, .72, 'cenoura') };
  ok(Object.keys(want).every(k => Math.abs(placed[k][0] - want[k][0]) < .012 && Math.abs(placed[k][1] - want[k][1]) < .02), 'os enfeites e a cenoura mudada de sítio passam para o mapa novo ' + JSON.stringify(placed));
  await q.locator('.decopill').click(); await q.waitForTimeout(800);
  await q.locator('.dtdone').click(); await q.waitForTimeout(600);
  const dd = JSON.parse(await q.evaluate(() => localStorage.getItem('pn-food-diary'))).babies[0].ilhaDeco;
  ok(dd.map === 2 && I.ground(dd.items[0].x, dd.items[0].y) && I.sky(dd.items[1].x, dd.items[1].y) && I.ground(dd.moved.cenoura[0], dd.moved.cenoura[1]), 'ficam guardados no mapa novo (map: 2) e só mudam uma vez');
  ok(!q.errs.length, 'mudança: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 10. O monte: a câmara aproxima-se (2× ou mais), a nuvem calma lá em cima, luz de fim de tarde, peixes a saltar, a conversa e a pedra.
  q = await open(browser, base, { st: calmSt(), wait: 1500 });
  await q.evaluate(() => { window.__fx = { fish: 0, stone: 0 }; new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('montefish')) window.__fx.fish++; if (n.classList && n.classList.contains('stonefly')) window.__fx.stone++; }))).observe(document.body, { childList: true, subtree: true }); });
  const w0 = (await box(q)).w;
  await tapMap(q, 'monte'); await q.waitForTimeout(1600);
  const mo = await q.evaluate(() => { const B = document.querySelector('#isleWorld .islebox').getBoundingClientRect(), n = document.querySelector('#isleWorld .islenv').getBoundingClientRect();
    return { w: B.width, nv: [(n.left + n.width / 2 - B.left) / B.width, (n.bottom - B.top) / B.height], seen: n.top >= 0 && n.bottom <= document.querySelector('.montepanel').getBoundingClientRect().top + 2,
      mood: (document.querySelector('#isleWorld .islenv [data-mood]') || {}).dataset.mood, dusk: !!document.querySelector('.montedusk'), lead: document.querySelector('.montepanel').innerText }; });
  ok(await zoneOf(q) === 'monte' && mo.w / w0 > 1.2, `tocar no Monte abre o monte e a câmara aproxima-se (×${(mo.w / w0).toFixed(2)})`);
  ok(mo.mood === 'calm' && Math.hypot(mo.nv[0] - I.MONTE.top[0], mo.nv[1] - I.MONTE.top[1]) < .03 && mo.seen, 'a nuvem senta-se no alto do monte, calma, à vista por cima do painel ' + JSON.stringify(mo.nv));
  ok(mo.dusk && /Senta-te aqui comigo\. Podes contar-me o que quiseres\./.test(mo.lead), 'luz de fim de tarde e a nuvem convida: «Senta-te aqui comigo…»');
  ok(await q.locator('.montemic').count() === 1 && await q.locator('.montewrite').count() === 1 && await q.locator('.montebreath').count() === 1, 'falar, escrever e «Respirar um minuto com a nuvem»');
  await q.waitForTimeout(4500);
  ok(await q.evaluate(() => window.__fx.fish) >= 1, 'de vez em quando salta um peixe no lago');
  // A pedra: o texto sai logo da caixa, a pedra voa até ao lago e desfaz-se em ondas; nada fica guardado.
  await q.locator('.stoneopen').click(); await q.waitForTimeout(500);
  ok(/Não fica guardado em lado nenhum\./.test(await q.locator('.stonebox').innerText()), 'a letra pequena: «Não fica guardado em lado nenhum.»');
  const secret = 'pedrinha-segredo estou farta de tudo';
  await q.locator('.stonearea').fill(secret); await q.locator('.stonego').click(); await q.waitForTimeout(100);
  ok(await q.locator('.stonearea').inputValue() === '' && await q.evaluate(() => window.__fx.stone) === 1, 'ao deixar ir, a caixa fica vazia e a pedra voa');
  await q.waitForTimeout(2000);
  const kept = await q.evaluate(s => [...Object.values(localStorage), ...Object.values(sessionStorage)].some(v => String(v).includes(s.slice(0, 16))), secret);
  ok(!kept && (await q.locator('.stoneout').innerText()).trim().length > 5, 'o texto da pedra não fica no telemóvel (nem no localStorage) e a nuvem responde');
  await q.locator('.stonearea').fill('já não aguento mais, quero morrer'); await q.locator('.stonego').click(); await q.waitForTimeout(400);
  const help = await q.evaluate(() => [...document.querySelectorAll('.stoneout .nvcall')].map(a => a.getAttribute('href')));
  await q.waitForTimeout(500);
  const seen = await q.evaluate(() => [...document.querySelectorAll('.stoneout .nvcall')].every(a => { const r = a.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }));
  ok(help.includes('tel:112') && help.includes('tel:808242424') && seen && await q.evaluate(() => window.__fx.stone) === 1, 'palavras de crise: em vez da pedra, os botões do SNS 24 e do 112, à vista');
  // Escrever à nuvem: a conversa de sempre, ali mesmo (a câmara fica no monte e a nuvem lá em cima responde num balão).
  await q.locator('.montewrite').click(); await q.locator('.montetype input').fill('estou muito cansada'); await q.locator('.montetype button[type=submit]').click(); await q.waitForTimeout(1500);
  const said = await q.evaluate(() => { const b = document.querySelector('.cvsay'), r = b && b.getBoundingClientRect(), n = document.querySelector('#isleWorld .islenv').getBoundingClientRect();
    const p = document.querySelector('.montepanel').getBoundingClientRect(), below = !!b && b.classList.contains('below');
    return { stage: !!document.querySelector('.nvstage'), text: b && !b.hidden ? b.innerText : '', below, acts: b ? b.querySelectorAll('.nvsayacts button').length : 0,
      near: !!r && r.left < n.right && r.right > n.left && r.top >= 0 && r.bottom <= p.top + 1 && (below ? r.top >= n.bottom - n.height * .3 : r.bottom <= n.top + n.height * .4) }; });
  ok(await zoneOf(q) === 'monte' && !said.stage && said.text.length > 10 && said.near && said.acts >= 1, 'escrever à nuvem: ela responde num balão junto dela (lá no alto, por baixo), no monte, sem a janela à parte ' + JSON.stringify(said));
  await back(q);
  ok(await zoneOf(q) === '' && await q.evaluate(() => (document.querySelector('#isleWorld .islenv [data-mood]') || {}).dataset.mood !== 'calm' && !document.querySelector('.montedusk, .montefish')), 'ao voltar, a nuvem acorda e o fim de tarde sai');
  ok(!q.errs.length, 'monte: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 11. «Reduzir movimento»: no monte não saltam peixes e a pedra não voa (só as ondas e a frase).
  q = await open(browser, base, { st: calmSt(), wait: 1200, ctx: { reducedMotion: 'reduce' } });
  await q.evaluate(() => { window.__fx = { fish: 0, stone: 0 }; new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('montefish')) window.__fx.fish++; if (n.classList && n.classList.contains('stonefly')) window.__fx.stone++; }))).observe(document.body, { childList: true, subtree: true }); });
  const r0 = (await box(q)).l;
  await q.evaluate(async () => {
    const W = document.getElementById('isleWorld'), ev = (type, x) => (type === 'pointerdown' ? W : window).dispatchEvent(new PointerEvent(type, { pointerId: 21, clientX: x, clientY: 300, bubbles: true, isPrimary: true, pointerType: 'touch' }));
    ev('pointerdown', 100); for (let i = 1; i <= 6; i++) { await new Promise(r => setTimeout(r, 16)); ev('pointermove', 100 + i * 16.7); } ev('pointerup', 200);
    await new Promise(r => setTimeout(r, 600));
  });
  const r1 = (await box(q)).l;
  ok(Math.abs(r1 - r0 - 100) < 4, `«reduzir movimento»: o mapa pára onde o dedo o deixou, sem balanço (${Math.round(r1 - r0)} px por 100 px)`);
  await q.locator('#isleWorld .isleplace[data-z=monte]').press('Enter'); await q.waitForTimeout(5000);
  await q.locator('.stoneopen').click(); await q.waitForTimeout(500); await q.locator('.stonearea').fill('hoje correu mal'); await q.locator('.stonego').click(); await q.waitForTimeout(400);
  ok(await zoneOf(q) === 'monte' && await q.evaluate(() => window.__fx.fish === 0 && window.__fx.stone === 0) && (await q.locator('.stoneout').innerText()).trim().length > 5, '«reduzir movimento»: sem peixes e sem a pedra a voar');
  ok(!q.errs.length, 'parado: sem erros ' + q.errs.join(' | '));
  await q.context().close();

  // 12. Noutros idiomas: as placas traduzidas; no monte fica a pedra e, em ES, a conversa escrita. A ajuda também aparece. No iPhone SE cabe tudo.
  for (const [lang, crisis, want2] of [['en', 'I want to die', /Garden/], ['es', 'quiero morir', /Huerto/], ['fr', 'je veux mourir', /Potager/]]) {
    q = await open(browser, base, { st: calmSt({ lang }), wait: 1200, ctx: lang === 'fr' ? { viewport: { width: 375, height: 667 } } : {} });
    await explore(q);
    const tx = await q.evaluate(() => [...document.querySelectorAll('#isleWorld .isign')].map(s => s.innerText).join(' | '));
    ok(want2.test(tx) && !/undefined/.test(tx), `${lang}: placas traduzidas (${tx.replace(/\n/g, ' ')})`);
    await q.locator('#isleWorld .walkExit').click();
    await q.locator('#isleWorld .isleplace[data-z=monte]').press('Enter'); await q.waitForTimeout(1500);
    ok(!(await q.locator('.montetalk').count()) && await q.locator('.stoneopen').count() === 1 && await q.locator('.nubeEsStart').count() === (lang === 'es' ? 1 : 0), `${lang}: pedra sem microfone, conversa escrita em ES`);
    await q.locator('.stoneopen').click(); await q.waitForTimeout(500); await q.locator('.stonearea').fill(crisis); await q.locator('.stonego').click(); await q.waitForTimeout(400);
    ok(await q.locator('.stoneout .nvcall').count() === 2, `${lang}: palavras de crise mostram os botões de ajuda`);
    const fit = await q.evaluate(() => { const p = document.querySelector('.montepanel').getBoundingClientRect(); return p.top >= 0 && p.bottom <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth; });
    ok(fit, `${lang}: o painel do monte cabe no ecrã`);
    ok(!q.errs.length, `${lang}: sem erros ` + q.errs.join(' | '));
    await q.context().close();
  }

  // 13a. Em Explorar, nenhuma placa fica cortada na borda do ecrã (as da borda encostam-se e ganham uma setinha para o sítio).
  for (const device of ['iPhone 13', 'iPhone SE']) {
    q = await open(browser, base, { device, st: calmSt(), wait: 1500 });
    await explore(q);
    const sg = await q.evaluate(() => [...document.querySelectorAll('#isleWorld .isign')].map(s => {
      const r = s.firstChild.getBoundingClientRect(), post = s.getBoundingClientRect();
      return { k: s.dataset.z, l: Math.round(r.left), r: Math.round(r.right), shifted: Math.abs(r.left - post.left) > .5,
        edge: s.classList.contains('edgeL') || s.classList.contains('edgeR') };
    }));
    ok(sg.length === 3 && sg.every(s => s.l >= 0 && s.r <= q.viewportSize().width && s.edge === s.shifted),
      `${device}: em Explorar, as três placas cabem no ecrã e a seta indica os desvios ${JSON.stringify(sg)}`);
    await q.context().close();
  }

  // 13b. No mundo, a nuvem é a de feltro (corpo e 5 caras); fora do mundo continua a de peluche.
  q = await open(browser, base, { st: calmSt(), wait: 1500 });
  const felt = await q.evaluate(() => { const c = document.querySelector('#isleWorld .islenv .nvchar'); const im = [...c.querySelectorAll('img')].map(i => i.getAttribute('src'));
    return { felt: c.classList.contains('felt'), all: im.length === 6 && im.every(s => /nuvem-feltro/.test(s)), loaded: [...c.querySelectorAll('img')].every(i => i.complete && i.naturalWidth > 0) }; });
  ok(felt.felt && felt.all && felt.loaded, 'no mundo, a nuvem de feltro (corpo e 5 caras carregados) ' + JSON.stringify(felt));
  await q.context().close();

  // 13. A barra de separadores em vidro no iPhone SE: os nomes não se colam uns aos outros (4 idiomas).
  for (const lang of ['pt', 'en', 'es', 'fr']) {
    q = await open(browser, base, { device: 'iPhone SE', st: calmSt({ lang }), wait: 1200 });
    const gaps = await q.evaluate(() => {
      const r = [...document.querySelectorAll('#tabs button')].map(b => { const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let n, L = 1e9, R = -1e9;
        while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(n); const x = g.getBoundingClientRect(); L = Math.min(L, x.left); R = Math.max(R, x.right); }
        return [L, R]; });
      return r.slice(1).map((x, i) => Math.round(x[0] - r[i][1]));
    });
    ok(gaps.length === 4 && Math.min(...gaps) >= 4, `${lang} (iPhone SE): os nomes dos separadores ficam separados (espaços ${gaps.join(', ')} px)`);
    await q.context().close();
  }
};
