// O arquipélago: quatro ilhas à volta da ilha grande (a cozinha à esquerda, a árvore dos marcos em cima, o mercadinho à direita e o pomar em baixo),
// ligadas por pontes de nuvem. Ficam fora do quadrado do mapa, as imagens só se pedem quando a câmara chega perto, a câmara vai até elas
// (arrastar e afastar com dois dedos), tocar numa ilha ou na placa abre a sua cena (a cozinha com as receitas, a árvore com os marcos
// pendurados, o mercadinho com as sugestões da loja nos cestos, sem preços) e «‹ Ilha» ou Esc voltam ao mundo. 4 idiomas, iPhone 13 e SE,
// «reduzir movimento».
const fs = require('fs');
const path = require('path');
const { ROOT, open, state, sheet, ok } = require('./lib');

// Largura e altura de uma imagem .webp (VP8, VP8L ou VP8X), lidas do cabeçalho.
const webpSize = f => {
  const b = fs.readFileSync(f), kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
};

module.exports = async ({ browser, base }) => {
  // ---------- Sem browser ----------
  global.window = {};
  for (const f of ['foods.js', 'ilha.js', 'i18n.js']) new Function('window', fs.readFileSync(path.join(ROOT, f), 'utf8'))(global.window);
  const { DiaryIsle: I, DiaryI18n: L } = global.window;
  delete global.window;
  const rooms = ['cozinha', 'arvore', 'mercado'], K = [...rooms, 'pomar'];
  ok(K.every(k => I.ISLANDS[k] && I.BRIDGES[k] && I.ZONES[k] && I.SIGNS[k]) &&
    rooms.every(k => I.ROOMS[k]) && I.GARDEN_WALK, 'há quatro ilhas exteriores, cada uma com ponte, zona, placa e cena');
  const out = ([x0, y0, x1, y1]) => x1 < 0 || x0 > 1 || y1 < 0 || y0 > 1;
  ok(K.every(k => out(I.isleBox(k))), 'as ilhas ficam fora do quadrado do mapa ' + K.map(k => k + ':' + I.isleBox(k).map(v => v.toFixed(2))).join(' '));
  const inBox = ([x, y], [x0, y0, x1, y1], m = 0) => x >= x0 - m && x <= x1 + m && y >= y0 - m && y <= y1 + m;
  ok(K.every(k => { const { a, b } = I.BRIDGES[k], ends = [a, b]; return ends.some(p => inBox(p, [0, 0, 1, 1])) && ends.some(p => inBox(p, I.isleBox(k))); }),
    'cada ponte vai da borda do mapa até à sua ilha');
  ok(K.every(k => { const [x0, y0, x1, y1] = I.WORLD, b = I.isleBox(k); return b[0] >= x0 && b[2] <= x1 && b[1] >= y0 && b[3] <= y1; }) &&
    I.isleBox('pomar')[1] > 1 && inBox(I.DOORS.pomar, I.isleBox('pomar')), 'a câmara chega às quatro ilhas inteiras, incluindo a entrada a sul');
  // O Pomar é uma composição de várias peças de feltro. A sua proporção e as peças são verificadas no ecrã.
  const art = Object.entries(I.ISLES_ART).filter(([k]) => k !== 'ilha-pomar').map(([k, d]) => [k, d, webpSize(path.join(ROOT, I.isleFile(k)))]);
  ok(art.every(([, d, s]) => d[0] === s[0] && d[1] === s[1]), 'ISLES_ART bate com o tamanho de cada imagem ' + art.map(([k, d, s]) => `${k}:${d}/${s}`).join(' '));
  ok(rooms.every(k => fs.existsSync(path.join(ROOT, I.isleFile(I.ROOMS[k].img)))) && rooms.every(k => { const [w, h] = webpSize(path.join(ROOT, I.isleFile(I.ROOMS[k].img))); return w === I.ROOMS[k].size[0] && h === I.ROOMS[k].size[1]; }),
    'as cenas grandes existem e têm o tamanho de ROOMS');
  ok(!/ilhas\//.test(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8')), 'as imagens das ilhas não se pré-carregam no sw.js (vão para a cache quando se veem)');
  const names = { pt: ['Cozinha', 'Árvore dos marcos', 'Mercadinho', 'Pomar'], en: ['Kitchen', 'Milestone tree', 'Little market', 'Orchard'], es: ['Cocina', 'Árbol de los hitos', 'Mercadillo', 'Frutales'], fr: ['Cuisine', 'Arbre des étapes', 'Petit marché', 'Verger'] };
  ok(Object.entries(names).every(([l, n]) => K.every((k, i) => L[l].signs[k][0] === n[i] && L[l].signs[k][1])), 'os nomes das placas nos 4 idiomas');

  // ---------- No browser ----------
  const FOODS = ['carrot', 'pumpkin', 'sweetpotato', 'broccoli', 'banana', 'apple', 'pear', 'avocado', 'oats', 'egg', 'rice', 'courgette', 'peas', 'yogurt', 'chicken',
    'tomato', 'spinach', 'strawberry', 'orange', 'peach', 'bread', 'whitefish', 'oliveoil', 'lentils', 'beef', 'kiwi', 'mango'];
  const day = i => new Date(Date.now() - (40 - i) * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Europe/Lisbon' });
  const st = (extra = {}) => {
    const s = state(extra, 0);
    s.babies[0].log = FOODS.map((f, i) => ({ id: 'i' + i, food: f, date: day(i), like: 1, reaction: false, checked: true, note: '', meal: 'lunch', recipe: null }));
    Object.assign(s.babies[0], { marcos: [10, 25], ilhaVista: { g: 99, n: 999 }, sky: FOODS.length });
    return s;
  };
  const at = h => `(() => { const T = new Date(); T.setHours(${h}, 10, 0, 0); const T0 = T.getTime(), D0 = Date.now(), RD = Date; window.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [T0 + (RD.now() - D0)])); } static now() { return T0 + (RD.now() - D0); } }; })();`;
  const drag = (q, dx, dy) => q.evaluate(async ([dx, dy]) => {
    const box = document.getElementById('isleWorld'), x0 = innerWidth / 2, y0 = innerHeight * .4;
    const ev = (type, x, y) => (type === 'pointerdown' ? box : window).dispatchEvent(new PointerEvent(type, { pointerId: 7, clientX: x, clientY: y, bubbles: true, isPrimary: true, pointerType: 'touch' }));
    ev('pointerdown', x0, y0); for (let i = 1; i <= 12; i++) { ev('pointermove', x0 + dx * i / 12, y0 + dy * i / 12); await new Promise(r => setTimeout(r, 16)); }
    await new Promise(r => setTimeout(r, 150)); ev('pointerup', x0 + dx, y0 + dy); await new Promise(r => setTimeout(r, 900));
  }, [dx, dy]);
  const pinch = (q, from, to) => q.evaluate(async ([from, to]) => {
    const box = document.getElementById('isleWorld'), cx = innerWidth / 2, cy = innerHeight * .45;
    const ev = (type, id, x, y) => (type === 'pointerdown' ? box : window).dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: y, bubbles: true, isPrimary: id === 1, pointerType: 'touch' }));
    ev('pointerdown', 1, cx - from, cy); ev('pointerdown', 2, cx + from, cy);
    for (let i = 1; i <= 10; i++) { const d = from + (to - from) * i / 10; ev('pointermove', 1, cx - d, cy); ev('pointermove', 2, cx + d, cy); await new Promise(r => setTimeout(r, 16)); }
    ev('pointerup', 1, cx - to, cy); ev('pointerup', 2, cx + to, cy); await new Promise(r => setTimeout(r, 1200));
    return +box.dataset.zoom;
  }, [from, to]);
  const isle = (q, k) => q.evaluate(k => {
    const b = document.querySelector(`#isleWorld .isleisle[data-i=${k}]`), r = b.getBoundingClientRect(), M = document.querySelector('#isleWorld .islebox').getBoundingClientRect(), im = b.querySelector('img');
    const g = document.querySelector(`#isleWorld .islebridge[data-i=${k}]`).getBoundingClientRect();
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, src: im.getAttribute('src') || '', loaded: im.complete && im.naturalWidth > 0,
      map: [(r.left - M.left) / M.width, (r.top - M.top) / M.height, (r.right - M.left) / M.width, (r.bottom - M.top) / M.height],
      bridge: [(g.left - M.left) / M.width, (g.top - M.top) / M.height, (g.right - M.left) / M.width, (g.bottom - M.top) / M.height], W: innerWidth, H: innerHeight };
  }, k);
  const onScreen = v => v.cx > 0 && v.cx < v.W && v.cy > 0 && v.cy < v.H;
  const zoneOf = q => q.evaluate(() => {
    const zone = document.body.dataset.zone;
    return zone === 'horta' && document.querySelector('.inside[data-place=pomar][data-garden=pomar]') ? 'pomar' : zone || '';
  });
  const back = async q => { await q.locator('.zback').click(); await q.waitForTimeout(1300); };
  const explore = async q => {
    await q.locator('.walkStart').click();
    await q.waitForSelector('body.exploring #isleWorld .isignx .isignb');
    await q.waitForTimeout(900); // aproximação à clareira
  };
  const clearMap = q => q.evaluate(() => {
    const signs = [...document.querySelectorAll('#isleWorld :is(.isign,.isignx,.islesign)')];
    return signs.length === 8 && signs.every(s => getComputedStyle(s).visibility === 'hidden');
  });
  // A bússola aparece em Explorar, com uma seta para cada ilha, sem tapar outros comandos.
  const compass = q => q.evaluate(() => {
    const R = e => e.getBoundingClientRect(), hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    const top = R(document.querySelector('.wtop')), bar = [...document.querySelectorAll('.wtop .wpill, .wtop button, #isleWorld .walkBar > *')].filter(s => s.offsetWidth).map(R);
    const main = [...document.querySelectorAll('#isleWorld .isign:not(.under)')].map(s => R(s.firstChild));
    const cloud = R(document.querySelector('#isleWorld .islenv'));
    return [...document.querySelectorAll('#isleWorld .isignx')].map(s => {
      const r = R(s.firstChild), b = s.firstChild, arrow = ['::before', '::after'].map(p => getComputedStyle(b, p)).find(c => /‹|›|⌄|↓/.test(c.content) || /^(?:45|225|-135)deg$/.test(c.rotate));
      return { k: s.dataset.z, c: s.className, arrow: !!arrow, l: r.left, r: r.right, t: r.top, b: r.bottom, cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2,
        safe: getComputedStyle(b).visibility === 'visible' && r.left >= 0 && r.right <= innerWidth && r.top >= top.bottom && r.bottom <= innerHeight &&
          !bar.some(x => hit(r, x)) && !main.some(x => hit(r, x)) && (s.dataset.z !== 'pomar' || !hit(r, cloud)),
        sub: getComputedStyle(b.querySelector('span')).display === 'none', W: innerWidth };
    });
  });
  const compassOk = c => {
    const g = Object.fromEntries(c.map(s => [s.k, s]));
    return c.length === 4 && c.every(s => s.safe && s.arrow && s.sub && /\bcmp\b/.test(s.c)) &&
      /edgeL/.test(g.cozinha.c) && /edgeR/.test(g.mercado.c) && /edgeT/.test(g.arvore.c) && /edgeB/.test(g.pomar.c) &&
      g.cozinha.l < 20 && g.mercado.r > g.mercado.W - 20 && g.arvore.cy < Math.min(g.cozinha.cy, g.mercado.cy) &&
      g.pomar.cy > Math.max(g.cozinha.cy, g.mercado.cy) && c.every(s => s === g.pomar || s.b <= g.pomar.t || s.l >= g.pomar.r || s.r <= g.pomar.l);
  };
  const cpTxt = c => JSON.stringify(c.map(s => [s.k, s.c.replace('isignx ', ''), Math.round(s.l), Math.round(s.t), Math.round(s.r), Math.round(s.b), s.safe]));

  for (const device of ['iPhone 13', 'iPhone SE']) {
    // 1. Ao abrir: a câmara na clareira a 0,60×, com a Árvore e o Pomar próximos.
    const asked = [];
    let q = await open(browser, base, { device, st: st(), init: at(11), wait: 0 });
    q.on('request', r => { if (/img\/ilha\/ilhas\//.test(r.url())) asked.push(r.url()); });
    await q.waitForTimeout(2200);
    const home = await q.evaluate(() => { const M = document.querySelector('#isleWorld .islebox').getBoundingClientRect(), n = document.querySelector('#isleWorld .islenv').getBoundingClientRect();
      return { l: M.left, w: M.width, nx: n.left + n.width / 2, W: innerWidth, zoom: +document.getElementById('isleWorld').dataset.zoom }; });
    ok(home.zoom === .6 && Math.abs(home.l - (home.W / 2 - .5 * home.w)) < 2 && Math.abs(home.nx - home.W / 2) < 4, `${device}: ao abrir, a câmara na clareira (×${home.zoom})`);
    ok(asked.every(url => /ilha-arvore|ponte-v/.test(url)) && await q.evaluate(() =>
      [...document.querySelectorAll('#isleWorld .isleout img')].every(i =>
        ['arvore','pomar'].includes(i.closest('[data-i]').dataset.i) ? i.getAttribute('src') && !i.dataset.src :
          !i.getAttribute('src') && i.dataset.src && i.loading === 'lazy')),
      `${device}: ao abrir, chegam as ilhas de cima e de baixo e as pontes verticais. As laterais aguardam ${asked.join(' ')}`);
    ok(await clearMap(q), `${device}: a primeira vista não tem placas nem o letreiro do nome`);
    await explore(q);
    const cp = await compass(q);
    ok(compassOk(cp), `${device}: em Explorar as quatro setas cabem no ecrã e deixam os comandos livres ${cpTxt(cp)}`);
    ok(await q.evaluate(() => document.getAnimations().filter(a => a.animationName === 'signnudge').length === 4), `${device}: as quatro setas indicam a direção da ilha (animação de translate)`);
    await q.locator('#isleWorld .isignx[data-z=cozinha] .isignb').tap();
    await q.waitForSelector('body[data-zone=cozinha] .zui.on', { state: 'attached', timeout: 14000 });
    await q.locator('.zback').waitFor();
    await q.waitForTimeout(1000);
    ok(await zoneOf(q) === 'cozinha', `${device}: a Nuvem percorre a ponte até à Cozinha ao tocar na placa`);
    await back(q);
    await q.locator('#isleWorld .walkExit').click();
    await q.waitForTimeout(900);
    ok(await clearMap(q), `${device}: sair de Explorar deixa novamente a ilha sem placas`);
    const pos = {}; for (const k of K) pos[k] = await isle(q, k);
    ok(K.every(k => out(pos[k].map)) && pos.cozinha.map[2] < 0 && pos.mercado.map[0] > 1 && pos.arvore.map[3] < 0 && pos.pomar.map[1] > 1,
      `${device}: a cozinha à esquerda, o mercadinho à direita, a árvore em cima e o Pomar em baixo, fora do mapa`);
    ok(K.every(k => { const b = pos[k].bridge; return k === 'pomar' ? b[1] < 1 && b[3] > 1 : k === 'arvore' ? b[1] < 0 && b[3] > 0 : k === 'cozinha' ? b[0] < 0 && b[2] > 0 : b[0] < 1 && b[2] > 1; }), `${device}: as quatro pontes pousam na borda do mapa`);
    // 2. Arrastar chega a cada ilha (e aí a imagem chega); tocar na ilha ou na placa abre a cena; «‹ Ilha» volta.
    for (const k of K) {
      // A 0,60× o centro da ilha pode já estar visível com a placa ainda fora do ecrã.
      for (let i = 0; i < 5; i++) {
        const v = await isle(q, k);
        if (Math.abs(v.W / 2 - v.cx) < 70 && Math.abs(v.H * .4 - v.cy) < 70) break;
        await drag(q, Math.max(-300, Math.min(300, v.W / 2 - v.cx)), Math.max(-300, Math.min(300, v.H * .4 - v.cy)));
      }
      await q.waitForTimeout(600);
      const v = await isle(q, k);
      ok(onScreen(v) && (k === 'pomar' ? /img\/ilha\//.test(v.src) : /ilhas\/ilha-/.test(v.src)) && v.loaded, `${device}: arrastar o mapa chega à ilha «${k}» e a imagem dela chega`);
      if (k === 'pomar') {
        const parts = await q.locator('.isleisle[data-i=pomar] img').evaluateAll(nodes => nodes.map(n => n.complete && n.naturalWidth > 0));
        ok(parts.length > 1 && parts.every(Boolean) && v.map.every((edge, i) => Math.abs(edge - I.isleBox(k)[i]) < .01),
          `${device}: o Pomar tem as peças carregadas e o tamanho previsto no mapa`);
      }
      const target = q.locator(`#isleWorld .isleisle[data-i=${k}]`);
      ok(await clearMap(q) && (await target.getAttribute('aria-label'))?.includes(L.pt.signs[k][0]),
        `${device}: ao arrastar até «${k}», a ilha conserva o nome acessível sem mostrar a placa`);
      await target.tap();
      await q.waitForTimeout(1300);
      const z = await q.evaluate(() => { const s = document.querySelector('.zui.on'); return { on: !!s, text: [...document.querySelectorAll('.zui')].map(n => n.innerText).join(' '), wide: document.documentElement.scrollWidth - innerWidth, hid: document.getElementById('isleWorld').classList.contains('zhid') }; });
      ok(await zoneOf(q) === k && z.on && z.hid && !/undefined|NaN/.test(z.text) && z.wide <= 0, `${device}: tocar na ilha abre «${k}» (o mundo fica por baixo), sem deslizar para o lado`);
      if (k === 'cozinha') {
        const c = await q.evaluate(() => ({ rows: document.querySelectorAll('.casa .roomcard .recipe').length, felt: !!document.querySelector('.casa .roomnv .nvchar.felt'), img: document.querySelector('.casa .casaroomimg').getAttribute('src') }));
        ok(c.rows > 0 && c.felt && /cozinha-grande/.test(c.img), `${device}: a cozinha mostra as receitas da fase (${c.rows}) e a nuvem de feltro no quarto`);
        const cam = () => q.evaluate(() => document.querySelector('.casa .casapan').style.transform);
        const c0 = await cam(), vb = await q.locator('.casa .roomview').boundingBox();
        await q.mouse.move(vb.x + vb.width - 40, vb.y + vb.height / 2); await q.mouse.down();
        for (let i = 1; i <= 6; i++) { await q.mouse.move(vb.x + vb.width - 40 - i * 30, vb.y + vb.height / 2 + 1); await q.waitForTimeout(16); }
        await q.mouse.up(); await q.waitForTimeout(500);
        ok(c0 !== await cam(), `${device}: o quarto da cozinha arrasta-se para o lado`);
        await q.locator('.casa .roomcard .recipe').first().click(); await q.waitForTimeout(500);
        ok((await sheet(q)).length > 20, `${device}: tocar numa receita abre a receita (ou o Premium)`);
        await q.keyboard.press('Escape'); await q.waitForTimeout(400);
      }
      if (k === 'mercado') {
        const m = await q.evaluate(() => ({ goods: [...document.querySelectorAll('.casa .mgood')].map(a => ({ href: a.href, r: a.getBoundingClientRect().toJSON() })), text: document.querySelector('.casa').innerText,
          rows: document.querySelectorAll('.casa .mrow').length }));
        ok(m.goods.length > 0 && m.goods.length <= 6 && m.goods.every(g => /petitnuvem\.com\/products\/[^?#]+$/.test(g.href)) && m.rows === m.goods.length,
          `${device}: as sugestões da loja estão nos cestos (${m.goods.length} de 6), sem etiquetas da campanha`);
        ok(!/€|\d+[,.]\d\d/.test(m.text), `${device}: o mercadinho não mostra preços`);
        await q.waitForTimeout(400);
        const cut = await q.evaluate(() => [...document.querySelectorAll('.casa .mgood img')].map(i => ({ cut: i.closest('.mgood').classList.contains('cut'), src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 })));
        ok(cut.length && cut.every(c => c.cut && /^img\/loja\/[a-z0-9-]+\.webp$/.test(c.src) && c.ok), `${device}: nos cestos, os artigos aparecem recortados (sem o fundo branco da foto)`);
      }
      if (k === 'arvore') {
        const a = await q.evaluate(() => [...document.querySelectorAll('.arvball')].map(b => { const r = b.querySelector('.arvorb').getBoundingClientRect(); return { m: +b.dataset.m, c: b.className, w: r.width, x: r.left, r: r.right }; }));
        ok(a.length === 5 && a.filter(b => /got/.test(b.c)).map(b => b.m).join() === '10,25' && a.find(b => b.m === 50).c.includes('next') && a.every(b => b.w >= 44 && b.x >= -2 && b.r <= home.W + 2),
          `${device}: os marcos pendurados nos ramos (10 e 25 ganhos, 50 o próximo), bolas de 44 px ou mais dentro do ecrã ` + JSON.stringify(a.map(b => [b.m, Math.round(b.x), Math.round(b.w)])));
        await q.locator('.arvball[data-m="25"]').dispatchEvent('click'); await q.waitForTimeout(1200);
        ok(/25 alimentos provados/.test(await sheet(q)), `${device}: tocar num marco ganho abre o certificado`);
        await q.keyboard.press('Escape'); await q.waitForTimeout(500);
        await q.locator('.arvball[data-m="50"]').dispatchEvent('click'); await q.waitForTimeout(400);
        ok(/Faltam 23 alimentos/.test(await q.evaluate(() => (document.querySelector('.wpop') || {}).innerText || '')), `${device}: num marco por ganhar, diz quanto falta`);
      }
      if (k === 'mercado') { await q.keyboard.press('Escape'); await q.waitForTimeout(1300); } else await back(q);
      ok(await zoneOf(q) === '' && !(await q.evaluate(() => document.getElementById('isleWorld').classList.contains('zhid'))), `${device}: ${k === 'mercado' ? 'Esc' : '«‹ Ilha»'} volta ao mundo`);
    }
    // 3. Dois dedos afastam até se verem as quatro ilhas e as placas correspondentes.
    await explore(q);
    const z = await pinch(q, 150, 5), z2 = await pinch(q, 150, 5);
    const far = {}; for (const k of K) far[k] = await isle(q, k);
    const sg = await q.evaluate(() => ({ main: [...document.querySelectorAll('#isleWorld .isign')].every(s => getComputedStyle(s).opacity === '0'),
      isles: [...document.querySelectorAll('#isleWorld .isignx')].map(s => { const r = s.firstChild.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; }) }));
    ok(z2 < .3 && z2 >= .15 && K.every(k => onScreen(far[k])) && sg.main && sg.isles.every(([l, r]) => l >= 0 && r <= home.W),
      `${device}: afastado (×${z} → ×${z2}), vê-se o arquipélago todo; só ficam as placas das ilhas, inteiras ${JSON.stringify(sg.isles)}`);
    ok(!q.errs.length, `${device}: sem erros ` + q.errs.join(' | '));
    await q.context().close();
  }

  // 4. Noutros idiomas: as placas traduzidas, o mercadinho sem sugestões (a loja é só em português) e as cenas sem «undefined».
  for (const lang of ['en', 'es', 'fr']) {
    const q = await open(browser, base, { st: st({ lang }), init: at(11) });
    const tx = await q.evaluate(() => [...document.querySelectorAll('#isleWorld .isignx b')].map(b => b.textContent));
    ok(tx.join() === names[lang].join(), `${lang}: as placas das ilhas ${tx.join(', ')}`);
    for (const device of ['iPhone 13', 'iPhone SE']) {
      const p = device === 'iPhone 13' ? q : await open(browser, base, { device, st: st({ lang }), init: at(11) });
      await explore(p);
      const c = await compass(p);
      ok(compassOk(c), `${lang}, ${device}: as placas das ilhas à borda, com seta, inteiras e sem tapar nada ${cpTxt(c)}`);
      if (p !== q) await p.context().close();
      else await q.locator('#isleWorld .walkExit').click();
    }
    for (const k of K) {
      await q.locator(`#isleWorld .isleisle[data-i=${k}]`).press('Enter'); await q.waitForTimeout(1200);
      const t = await q.evaluate(() => [...document.querySelectorAll('.zui')].map(n => n.innerText).join(' '));
      ok(await zoneOf(q) === k && !/undefined|NaN/.test(t) && (k !== 'mercado' || !(await q.locator('.mgood').count())), `${lang}: «${k}» abre traduzida${k === 'mercado' ? ', sem sugestões da loja' : ''}`);
      await back(q);
    }
    ok(!q.errs.length, `${lang}: sem erros ` + q.errs.join(' | '));
    await q.context().close();
  }

  // 5. À noite as ilhas escurecem como o mapa; com «reduzir movimento» não balançam e as zonas abrem sem viagem.
  let q = await open(browser, base, { st: st(), init: at(23) });
  ok(await q.evaluate(() => /brightness/.test(getComputedStyle(document.querySelector('#isleWorld .isleisle img')).filter) && document.getElementById('isleWorld').classList.contains('night')), 'de noite, as ilhas escurecem');
  await q.context().close();
  q = await open(browser, base, { st: st(), init: at(11) });
  ok(await q.evaluate(() => document.querySelector('#isleWorld .isleisle img').getAnimations().length === 1), 'com movimento, as ilhas balançam devagar (uma animação de transform)');
  await q.context().close();
  q = await open(browser, base, { st: st(), init: at(11), ctx: { reducedMotion: 'reduce' } });
  ok(await q.evaluate(() => [...document.querySelectorAll('#isleWorld .isleout img')].every(i => !i.getAnimations().length) && !document.getAnimations().some(a => a.animationName === 'signnudge')),
    '«reduzir movimento»: as ilhas e as setas das placas ficam quietas');
  await q.locator('#isleWorld .isleisle[data-i=arvore]').press('Enter'); await q.waitForTimeout(300);
  ok(await zoneOf(q) === 'arvore' && await q.evaluate(() => document.body.dataset.zoneTrip === '0' && !document.querySelector('.arvscroll').getAnimations({ subtree: true }).length), '«reduzir movimento»: a árvore abre sem viagem e os marcos não balançam');
  ok(!q.errs.length, '«reduzir movimento»: sem erros ' + q.errs.join(' | '));
  await q.context().close();
};
