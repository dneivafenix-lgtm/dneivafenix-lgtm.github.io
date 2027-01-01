// A ilha da nuvem: a que objeto da horta pertence cada alimento, e onde fica cada coisa na ilha e no céu.
// Só dados e contas simples (sem ecrã): os desenhos e a folha estão em app.js (openIsle).
window.DiaryIsle = (() => {
  // 24 grupos de alimentos, cada um com um objeto na ilha (imagem em ART, lugar em HOME). O primeiro alimento de um grupo faz nascer o objeto; os seguintes não o repetem.
  const GROUPS = {
    cenoura: ['carrot'],
    abobora: ['pumpkin'],
    'batata-doce': ['sweetpotato', 'potato', 'turnip', 'beetroot'],
    brocolos: ['broccoli', 'cauliflower', 'cabbage'],
    courgette: ['courgette', 'cucumber', 'leek', 'onion', 'garlic', 'aubergine', 'asparagus', 'fennel', 'mushroom'],
    ervilhas: ['peas', 'greenbeans', 'lentils', 'chickpeas', 'beans', 'blackbeans', 'tofu'],
    tomate: ['tomato', 'pepper'],
    espinafres: ['spinach', 'parsley', 'coriander', 'mint', 'basil', 'oregano', 'thyme', 'rosemary'],
    maca: ['apple'],
    pera: ['pear'],
    banana: ['banana'],
    abacate: ['avocado'],
    morango: ['strawberry', 'blueberry', 'raspberry', 'blackberry', 'cherry', 'grapes', 'fig'],
    laranja: ['orange', 'tangerine', 'kiwi', 'mango', 'papaya', 'pineapple', 'coconut', 'persimmon'],
    pessego: ['peach', 'plum', 'apricot'],
    melancia: ['watermelon', 'melon'],
    pao: ['bread', 'ryebread'],
    espiga: ['oats', 'pasta', 'couscous', 'barley', 'bulgur', 'quinoa', 'buckwheat', 'millet'],
    arroz: ['rice', 'corn', 'polenta'],
    ovo: ['egg'],
    peixe: ['whitefish', 'salmon', 'shrimp', 'sardine', 'cod', 'tuna'],
    frango: ['chicken', 'turkey', 'beef', 'pork', 'lamb', 'rabbit'],
    iogurte: ['yogurt', 'cheese', 'butter', 'freshcheese', 'ricotta', 'kefir'],
    azeite: ['oliveoil', 'peanut', 'almond', 'walnut', 'sesame', 'honey', 'cinnamon', 'cumin', 'ginger']
  };
  // Um alimento que ainda não esteja no mapa (alimento novo em foods.js) cai pela categoria; o resto vai para o azeite.
  const BY_CAT = { veg: 'courgette', fruit: 'laranja', grain: 'espiga', protein: 'frango', dairy: 'iogurte', herb: 'espinafres', other: 'azeite' };
  const OF = new Map(Object.entries(GROUPS).flatMap(([g, ids]) => ids.map(id => [id, g])));
  const group = (id, cat) => OF.get(id) || BY_CAT[cat] || 'azeite';

  // A imagem de cada grupo (img/ilha/<nome>.webp): 10 plantas com o seu montinho de terra, árvores em tufos de relva e coisas da quinta.
  const ART = { cenoura: 'planta-cenoura', abobora: 'planta-abobora', 'batata-doce': 'planta-batata', brocolos: 'planta-brocolos', courgette: 'planta-courgette',
    ervilhas: 'planta-ervilhas', tomate: 'planta-tomate', espinafres: 'planta-espinafres', morango: 'planta-morango', melancia: 'planta-melancia',
    maca: 'arvore-maca', pera: 'arvore-pera', banana: 'planta-banana', abacate: 'arvore-abacate', laranja: 'arvore-laranja', pessego: 'arvore-pessego',
    azeite: 'arvore-oliveira', pao: 'cesto-pao', espiga: 'planta-trigo', arroz: 'planta-milho', ovo: 'ninho-ovos', peixe: 'peixe-salto', frango: 'galinheiro',
    iogurte: 'bilha-leite' };
  // As 10 plantas da horta (canteiro com cerca, à esquerda): é aqui que a nuvem vai cuidar e que pousa a joaninha.
  const GARDEN = ['cenoura', 'abobora', 'batata-doce', 'brocolos', 'courgette', 'ervilhas', 'tomate', 'espinafres', 'morango', 'melancia'];

  // Tamanho natural de cada imagem (largura, altura) de img/ilha/ e img/ceu/, para pôr cada coisa de pé sem esperar que a imagem chegue.
  const DIM = { 'arvore-abacate': [180, 240], 'arvore-laranja': [165, 240], 'arvore-maca': [169, 240], 'arvore-oliveira': [171, 240], 'arvore-pera': [173, 240],
    'arvore-pessego': [175, 240], 'bilha-leite': [173, 240], borboleta: [240, 211], casinha: [231, 240], 'cesto-pao': [240, 231], cesto: [202, 240],
    coelhinho: [135, 240], 'floco-neve': [240, 200], flores: [240, 191], galinheiro: [240, 238], joaninha: [240, 202],
    'marco-balao-ar': [102, 192], 'marco-baloico': [186, 192], 'moinho-corpo': [145, 240], 'moinho-pas': [237, 240], 'ninho-ovos': [240, 200],
    'nuvem-chuva': [236, 240], 'peixe-salto': [201, 240], 'planta-abobora': [240, 220], 'planta-banana': [193, 240], 'planta-batata': [199, 240],
    'planta-brocolos': [232, 240], 'planta-cenoura': [209, 240], 'planta-courgette': [240, 229], 'planta-ervilhas': [136, 240], 'planta-espinafres': [240, 234],
    'planta-melancia': [240, 202], 'planta-milho': [156, 240], 'planta-morango': [240, 237], 'planta-tomate': [149, 240], 'planta-trigo': [162, 240],
    presente: [220, 240], regador: [240, 191], 'arco-iris': [192, 138], balao: [95, 192], 'estrela-cadente': [192, 171], estrela: [96, 96], lua: [186, 192],
    papagaio: [95, 192], passarinho: [192, 179], sol: [192, 181] };
  const SKY_FILES = ['arco-iris', 'balao', 'estrela-cadente', 'estrela', 'lua', 'papagaio', 'passarinho', 'sol']; // estas estão em img/ceu/
  const file = k => `img/${SKY_FILES.includes(k) ? 'ceu' : 'ilha'}/${k}.webp`;

  // O mundo (img/ilha/mundo/mundo-2048.webp, quadrado; a 4096 entra quando o telemóvel tem ecrã de alta definição): uma ilha de feltro
  // vista de cima, com a horta (cerca e cinco regos), a casinha, a clareira redonda da nuvem, o pomar e o galinheiro, o monte e o lago.
  const MAP = { size: 2048, src: 'img/ilha/mundo/mundo-2048.webp', big: 'img/ilha/mundo/mundo-4096.webp', mini: 'img/ilha/mundo/mundo-mini.webp' };
  // Lugares no mundo: [x, y, largura] em frações do mapa. (x, y) é o pé da coisa (o meio da base, onde toca no chão); a largura é em
  // fração da largura do mapa. Cada grupo tem a sua casa fixa, medida no desenho: as 10 plantas nos cinco regos da horta (duas por rego,
  // desencontradas), as árvores de fruta no pomar (à volta das três árvores do desenho) e na relva da esquerda, o ninho e o galinheiro
  // dentro da cerca das galinhas, a bilha, o pão, o trigo e o milho na relva à volta, e o peixe no lago.
  const HOME = {
    ervilhas: [.18, .279, .04], tomate: [.28, .254, .04], cenoura: [.23, .291, .044], courgette: [.33, .266, .046],
    brocolos: [.2, .324, .046], 'batata-doce': [.3, .299, .044], espinafres: [.245, .337, .046], morango: [.345, .312, .044],
    abobora: [.265, .36, .05], melancia: [.365, .335, .048],
    maca: [.262, .56, .062], pera: [.34, .585, .06], laranja: [.418, .655, .055], abacate: [.245, .815, .062], pessego: [.335, .79, .058],
    azeite: [.07, .335, .06], banana: [.06, .475, .05],
    ovo: [.305, .712, .04], frango: [.352, .672, .05], iogurte: [.39, .745, .03], pao: [.065, .765, .045],
    espiga: [.432, .372, .035], arroz: [.448, .3, .032], peixe: [.77, .84, .05]
  };
  // A nuvem mora na clareira redonda do meio.
  const NUVEM = [.5, .56, .15];
  // Marcos na ilha (aos 25, 75 e 100 alimentos). A casinha já faz parte do desenho (é o Diário). O balão de ar quente não pousa: fica a
  // pairar sobre as nuvens da borda (SKY_SPOT).
  const ISLE_MARCOS = { 25: 'baloico', 75: 'moinho', 100: 'balao-ar' };
  const MARCO_ART = { casinha: 'casinha', baloico: 'marco-baloico', moinho: 'moinho-corpo', 'balao-ar': 'marco-balao-ar' };
  // O baloiço pendurado na árvore ao lado da casinha; o moinho na relva à direita da casinha.
  const MARCO_SPOT = { baloico: [.545, .25, .05], moinho: [.955, .45, .04] };
  // As pás do moinho: largura em relação à torre e o ponto da torre onde rodam (o botão lá em cima); o centro das pás na imagem delas.
  const PAS = { w: 1.55, at: [.5, .265], c: [.495, .48] };
  // Vida na ilha (só enfeites, sem toque): o regador ao lado da nuvem, tufos de flores (1 a 3, conforme a ilha cresce), o cesto da
  // colheita junto à cerca (12+ grupos), o presente à porta da casinha no dia de um marco, o coelhinho que espreita do monte (8+; x, linha
  // do monte, largura), a nuvem de chuva por cima da horta (1 dia em cada 4), a joaninha numa planta (5+) e a borboleta (3+).
  const LIFE = { regador: [.6, .565, .035], flores: [[.43, .415, .035], [.625, .645, .035], [.335, .905, .035]], cesto: [.2, .455, .035],
    presente: [.655, .372, .025], coelhinho: [.9, .585, .03], chuva: [.27, .2, .1], joaninha: .022, borboleta: .03 };
  const LIFE_FROM = { borboleta: 3, joaninha: 5, coelhinho: 8, cesto: 12, flores: [0, 8, 16] };
  // Céu: [x, y, largura] em % do mapa (centro da coisa): por cima das nuvens de algodão da borda e do céu creme dos cantos.
  // Marcos no céu: 10 balão, 25 passarinho, 50 arco-íris, 75 papagaio, 100 estrela cadente.
  const SKY_MARCOS = { 10: 'balao', 25: 'passarinho', 50: 'arco-iris', 75: 'papagaio', 100: 'estrela-cadente' };
  const SKY_SPOT = { sol: [8, 6, 8], lua: [8, 6, 7], balao: [94, 24, 5], passarinho: [22, 10, 5], 'arco-iris': [80, 5, 11],
    papagaio: [4, 56, 4], 'estrela-cadente': [42, 4, 7], 'balao-ar': [96, 55, 4.5] };
  const STARS = 50; // no máximo, para o céu não ficar cheio de pontinhos

  // Grupos na ordem em que nasceram (pela data do primeiro alimento de cada um). `log` = registos {food, date}.
  const grow = (log, foodsById) => {
    const first = new Map();
    for (const e of [...log].sort((a, b) => a.date.localeCompare(b.date))) {
      const f = foodsById.get(e.food); if (!f) continue;
      const g = group(f.id, f.cat), seen = first.get(g);
      if (!seen) first.set(g, [f.id]); else if (!seen.includes(f.id)) seen.push(f.id);
    }
    return first; // Map: grupo -> ids dos alimentos provados desse grupo (pela ordem)
  };
  // Posição de cada estrela: sempre a mesma para a mesma estrela, espalhada pelas nuvens da borda e pelo céu dos cantos (fora da terra),
  // longe do sol/lua, dos marcos do céu e do letreiro com o nome.
  const starSpots = n => {
    const out = [], busy = Object.entries(SKY_SPOT).map(([k, [x, y, w]]) => [x, y, w, w * DIM[MARCO_ART[k] || k][1] / DIM[MARCO_ART[k] || k][0]]).concat([[SIGN[0], SIGN[1] - 2.4, SIGN[2] * .8, 4.4]]);
    const rnd = (i, k) => { const x = Math.sin((i + 1) * k) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0, k = 0; out.length < Math.min(n, STARS) && k < 30000; k++) {
      const x = 3 + rnd(k, 12.9898) * 94, y = 3 + rnd(k, 78.233) * 94;
      if (inPoly(x / 100, y / 100, GROUND) || [[2, 0], [-2, 0], [0, 2], [0, -2]].some(([a, b]) => inPoly((x + a) / 100, (y + b) / 100, GROUND))) continue; // só fora da terra
      if (busy.some(([bx, by, w, h]) => Math.abs(bx - x) < w / 2 + 2.5 && Math.abs(by - y) < h / 2 + 2.5)) continue;
      if (out.some(p => Math.hypot(p.x - x, p.y - y) < 4.6)) continue;
      out.push({ x, y, s: 1.6 + rnd(k, 39.425) * 1.2, d: +(rnd(k, 5.13) * 4).toFixed(1) }); i++;
    }
    return out;
  };

  // ---------- Decorar a ilha ----------
  // A mãe põe a ilha a seu gosto: enfeites que se ganham com o caminho do bebé (nunca se perdem) e que ela põe, mexe, vira,
  // aumenta ou guarda na caixa; os 24 objetos da horta e os marcos também se mudam de sítio (a casa de cada um é só o lugar de
  // origem), mas nunca saem da ilha. Lugares em frações da imagem da ilha, com (x, y) no pé da coisa (y negativo = no céu, por cima da ilha).
  // Cada enfeite: imagem, largura (fração da ilha), onde pode ficar (zone) e como se ganha: `by` (o que conta) e `at` (a partir de
  // quanto chega cada cópia; o número de cópias é quantos valores de `at` já se alcançaram).
  //   ground = relva, terra ou caminho (sem água nem a clareira da nuvem) · sky = céu por cima da ilha · air = a flutuar (céu ou por
  //   cima da ilha) · tree = numa árvore (encaixa no ramo mais perto).
  const DECO = {
    flores: { img: 'flores', w: .056, zone: 'ground', by: 'foods', at: [0, 0, 5, 10, 15, 20], tint: true },
    cesto: { img: 'cesto', w: .05, zone: 'ground', by: 'foods', at: [5] },
    regador: { img: 'regador', w: .052, zone: 'ground', by: 'days', at: [3] },
    joaninha: { img: 'joaninha', w: .032, zone: 'ground', by: 'foods', at: [8] },
    borboleta: { img: 'borboleta', w: .046, zone: 'ground', by: 'foods', at: [12] },
    coelhinho: { img: 'coelhinho', w: .04, zone: 'ground', by: 'streak', at: [7] },
    presente: { img: 'presente', w: .042, zone: 'ground', by: 'foods', at: [10, 25, 50, 75, 100] },
    'nuvem-chuva': { img: 'nuvem-chuva', w: .09, zone: 'air', by: 'refusals', at: [3] },
    balao: { img: 'balao', w: .055, zone: 'sky', by: 'foods', at: [10] },
    passarinho: { img: 'passarinho', w: .048, zone: 'tree', by: 'foods', at: [25] },
    estrela: { img: 'estrela', w: .036, zone: 'sky', by: 'foods', at: [50, 75, 100] },
    papagaio: { img: 'papagaio', w: .05, zone: 'sky', by: 'foods', at: [75] }
  };
  const DECO_S = [.78, 1, 1.32]; // pequeno, normal, grande
  const DECO_MAX = Object.values(DECO).reduce((n, d) => n + d.at.length, 0);
  const NAME_MAX = 24;
  // Quantas cópias de cada enfeite a mãe já ganhou. `st` = { foods, days, streak, refusals } (foods = alimentos diferentes, o máximo de sempre).
  const earned = st => Object.fromEntries(Object.entries(DECO).map(([k, d]) => [k, d.at.filter(v => (+st[d.by] || 0) >= v).length]));
  // O que falta para a próxima cópia: { by, at } (ou null, se já tem todas).
  const nextEarn = (k, st) => { const d = DECO[k], have = earned(st)[k]; return have < d.at.length ? { by: d.by, at: d.at[have] } : null; };
  // Contas do diário para as regras: alimentos diferentes, dias com registos, a maior sequência de dias seguidos e as recusas.
  const stats = (log, foods) => {
    const days = [...new Set(log.map(e => e.date))].sort();
    let streak = 0, run = 0, prev = null;
    for (const d of days) { const t = Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)); run = prev !== null && t - prev === 864e5 ? run + 1 : 1; prev = t; if (run > streak) streak = run; }
    return { foods: Math.max(foods || 0, new Set(log.map(e => e.food)).size), days: days.length, streak, refusals: log.filter(e => e.like === -1).length };
  };
  // A terra do mapa (relva, horta e caminhos): o contorno por dentro das nuvens de algodão da borda, medido sobre o mapa.
  const GROUND = [[.08, .27], [.12, .22], [.2, .2], [.3, .17], [.38, .155], [.45, .15], [.5, .14], [.53, .12], [.57, .09], [.62, .09], [.66, .12], [.75, .11],
    [.85, .12], [.87, .2], [.9, .27], [.96, .32], [.99, .38], [.99, .46], [.93, .48], [.91, .53], [.92, .6], [.98, .62], [.99, .72], [.97, .8], [.9, .83],
    [.82, .86], [.74, .88], [.68, .93], [.6, .97], [.45, .97], [.33, .93], [.28, .88], [.2, .85], [.13, .83], [.05, .79], [.02, .72], [.02, .63], [.09, .61],
    [.1, .52], [.04, .48], [0, .42], [.02, .33]];
  const WATER = [[.705, .79, .185, .085]]; // o lago (elipses: x, y, raio x, raio y)
  const CLEARING = [.5, .505, .14, .095]; // a clareira da nuvem: fica livre
  const HOUSES = [[.75, .23, .12, .13], [.255, .64, .05, .05]]; // a casinha e o galinheiro do desenho (nada se põe em cima dos telhados)
  const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const inEll = (x, y, [cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const water = (x, y) => WATER.some(e => inEll(x, y, e));
  const ground = (x, y) => inPoly(x, y, GROUND) && !water(x, y) && !inEll(x, y, CLEARING) && !HOUSES.some(e => inEll(x, y, e));
  // Onde a nuvem pode ir a pé quando a mãe toca no chão: a terra toda (também a clareira), menos o lago e os telhados.
  const walkable = (x, y) => inPoly(x, y, GROUND) && !water(x, y) && !HOUSES.some(e => inEll(x, y, e));
  // O letreiro com o nome da ilha, no caminho de cima, entre a horta e a casinha (em % do mapa: centro x, fundo y, largura máxima).
  const SIGN = [50, 12.5, 30];
  const sky = (x, y) => x > .03 && x < .97 && y > .02 && y < .98 && !inPoly(x, y, GROUND);
  const air = (x, y) => x > .04 && x < .96 && y > .03 && y < .96 && !inEll(x, y, CLEARING);
  // Ramos onde pousa o passarinho (e onde pendura o baloiço): as árvores do desenho e as árvores de fruta que já nasceram.
  const PERCH = [[.6, .072], [.17, .508], [.095, .6], [.165, .69]]; // a árvore da casinha e as três do pomar
  const SWING = [[.545, .25]]; // o ramo da árvore da casinha
  const isTree = k => /^arvore-/.test(k);
  const perches = (kind, trees = []) => {
    if (kind === 'baloico') return SWING.concat(trees.map(([x, y, w]) => [x + w * .62, y + .012]));
    return PERCH.concat(trees.map(([x, y, w, k]) => { const [iw, ih] = DIM[k] || [1, 1.4]; return [x + w * .08, y - w * ih / iw * .86]; }));
  };
  const SNAP = .07;
  // Encaixa (x, y) no ramo mais perto; null se não houver nenhum perto.
  const snapTree = (x, y, kind, trees) => { let best = null, d0 = SNAP; for (const p of perches(kind, trees)) { const d = Math.hypot(p[0] - x, (p[1] - y) * .8); if (d < d0) { d0 = d; best = p; } } return best; };
  // Pode ficar aqui? (o peixe só na água; o resto pela zona do enfeite.) Devolve o sítio onde fica (o ramo, numa árvore) ou null.
  const ZONE = { peixe: 'water', baloico: 'tree' };
  const zoneOf = k => DECO[k] ? DECO[k].zone : ZONE[k] || 'ground';
  const fits = (zone, x, y, kind, trees) => {
    if (zone === 'tree') return snapTree(x, y, kind, trees);
    const ok = zone === 'sky' ? sky(x, y) : zone === 'air' ? air(x, y) : zone === 'water' ? water(x, y) && inPoly(x, y, GROUND) : ground(x, y);
    return ok ? [x, y] : null;
  };
  // Um sítio livre para um enfeite novo: o primeiro lugar da zona longe das outras coisas (busy = [[x, y], …]), a começar pelo meio da frente.
  const freeSpot = (zone, busy, kind, trees) => {
    if (zone === 'tree') return perches(kind, trees).find(p => !busy.some(b => Math.hypot(b[0] - p[0], b[1] - p[1]) < .03)) || null;
    const pts = [], [cx, cy] = zone === 'sky' ? [.5, .07] : zone === 'air' ? [.42, .62] : zone === 'water' ? [.7, .8] : [.45, .66];
    for (let y = .03; y < .97; y += .02) for (let x = .03; x < .97; x += .02) if (fits(zone, x, y, kind, trees)) pts.push([+x.toFixed(3), +y.toFixed(3)]);
    pts.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy));
    for (const gap of [.06, .04, .025]) { const p = pts.find(q => !busy.some(b => Math.hypot(b[0] - q[0], b[1] - q[1]) < gap)); if (p) return p; }
    return pts[0] || null;
  };
  // As cores das flores (só nesta imagem): natural, lilás, pêssego e amarelo-manteiga.
  const TINTS = ['', 'hue-rotate(-42deg) saturate(1.08)', 'hue-rotate(22deg) saturate(1.12)', 'hue-rotate(48deg) saturate(.9) brightness(1.04)'];
    // Um dia em cada quatro (sempre o mesmo para a mesma data) passa uma nuvem de chuva por cima da horta.
  const rainy = day => { let h = 7; for (const c of String(day)) h = (h * 31 + c.charCodeAt(0)) % 9973; return h % 4 === 0; };
  // Neve de 1 de dezembro a 28 de fevereiro.
  const snowy = d => { const m = d.getMonth() + 1; return m === 12 || m === 1 || (m === 2 && d.getDate() <= 28); };
  // A ilha antiga (ilha.webp, vista de frente) -> o mapa: cada enfeite e cada coisa mudada de sítio vai para o sítio parecido do mapa
  // (a horta para a horta, o lago para o lago, a clareira para a clareira, o monte para o monte, o céu para as nuvens da borda), pelo
  // ponto de referência mais perto; se aí não puder ficar, vai para o sítio mais perto que sirva (null = não há: volta para a caixa/casa).
  const OLD = [[[.29, .55], [.27, .3]], [[.497, .44], [.5, .5]], [[.75, .56], [.7, .79]], [[.24, .375], [.7, .43]], [[.735, .38], [.56, .27]],
    [[.6, .2], [.85, .62]], [[.8, .7], [.3, .7]], [[.5, .74], [.42, .88]], [[.1, .5], [.06, .4]], [[.66, .455], [.62, .66]], [[.4, .27], [.45, .25]]];
  const migrate = (x, y, kind, trees = []) => {
    const zone = zoneOf(kind);
    let p;
    if (y < .15 && zone !== 'water') p = [.06 + x * .88, .07]; // do céu da ilha antiga para as nuvens de cima
    else { const [[ox, oy], [nx, ny]] = OLD.reduce((a, b) => Math.hypot(b[0][0] - x, b[0][1] - y) < Math.hypot(a[0][0] - x, a[0][1] - y) ? b : a); p = [nx + (x - ox) * .7, ny + (y - oy) * .7]; }
    p = [Math.max(.03, Math.min(.97, p[0])), Math.max(.03, Math.min(.97, p[1]))];
    const hit = fits(zone, p[0], p[1], kind, trees); if (hit) return [+hit[0].toFixed(3), +hit[1].toFixed(3)];
    let best = null, d0 = Infinity;
    for (let yy = .03; yy < .97; yy += .01) for (let xx = .03; xx < .97; xx += .01) {
      const d = Math.hypot(xx - p[0], yy - p[1]); if (d >= d0 || d > .25) continue;
      const f = fits(zone, xx, yy, kind, trees); if (f) { best = f; d0 = d; }
    }
    return best ? [+best[0].toFixed(3), +best[1].toFixed(3)] : null;
  };
  // ---------- As zonas da ilha ----------
  // Cada momento do dia acontece num sítio do mapa. `frame` = o recorte que a câmara mostra (x0, y0, x1, y1, em frações do mapa) ou
  // `center` + `zoom` (aproximação em relação ao tamanho normal do mapa); `nuvem` = para onde vai a nuvem ([x, y] do pé e a escala).
  // PLACES = onde se toca no próprio sítio (x0, y0, x1, y1); SIGNS = o topo do poste de cada tabuleta do desenho (o pé da placa de madeira).
  const ZONES = {
    horta: { frame: [.1, .2, .44, .44], nuvem: [.4, .46, 1] },
    quinta: { frame: [.02, .5, .46, .86], nuvem: [.43, .76, 1] },
    casa: { frame: [.665, .255, .735, .345], nuvem: [.735, .372, .7] },
    monte: { frame: [.6, .53, .93, .84], nuvem: [.85, .605, .6] },
    // A conversa com a nuvem: a câmara vai até ela, na clareira (o pé em NUVEM), e põe-na na parte de cima do ecrã, por cima do painel
    // (`talk`: o pé a 97 % da altura livre, a ocupar 36 % dela, com aproximação entre 0,7× e 1,7×; ver zoneCam em app.js).
    conversa: { talk: { at: .97, h: .36, min: .7, max: 1.7 }, nuvem: [NUVEM[0], NUVEM[1], 1] }
  };
  const PLACES = { horta: [.09, .19, .47, .45], casa: [.63, .1, .87, .37], quinta: [.19, .6, .39, .77], monte: [.5, .68, .9, .88] };
  const SIGNS = { horta: [.288, .447], casa: [.708, .447], monte: [.53, .672] };
  // O monte: o cimo (onde a nuvem se senta) e os sítios do lago onde os peixes saltam e onde cai a pedra.
  const MONTE = { top: [.85, .605], fish: [[.62, .75], [.66, .775], [.7, .765], [.74, .78], [.6, .77]], stone: [.68, .745] };
  // A horta grande (img/ilha/zonas/horta-grande.webp, 1170×2080): um canteiro comprido com 10 montinhos em 5 filas de 2, cada um com uma
  // placa à frente, e um caminho de relva à direita. Frações da imagem, medidas na imagem: o centro de cada montinho (x de cada coluna por
  // fila, y da fila) e a largura dele; o centro e a largura de cada placa (altura comum); o cimo da cerca; o meio do caminho (por altura).
  // Em cima, as plantas altas (há mais espaço até à cerca); cada planta nunca passa da placa da fila de cima.
  const HORTA = {
    size: [1170, 2080], fence: .075, signH: .036,
    rows: [{ y: .196, xs: [.359, .598], w: .19, sy: .222, sx: [.349, .608], sw: .128 },
      { y: .319, xs: [.35, .607], w: .2, sy: .345, sx: [.34, .616], sw: .134 },
      { y: .444, xs: [.342, .615], w: .21, sy: .482, sx: [.334, .624], sw: .141 },
      { y: .587, xs: [.337, .624], w: .22, sy: .636, sx: [.324, .631], sw: .15 },
      { y: .744, xs: [.328, .632], w: .235, sy: .804, sx: [.315, .642], sw: .161 }],
    path: [[0, .83], [.1, .845], [.2, .875], [.3, .905], [.5, .915], [.7, .935], [1, .95]],
    order: ['ervilhas', 'tomate', 'cenoura', 'batata-doce', 'brocolos', 'espinafres', 'courgette', 'abobora', 'morango', 'melancia']
  };
  // ---------- O arquipélago ----------
  // À volta da ilha grande flutuam quatro ilhas, ligadas a ela por pontes de nuvem que saem dos caminhos de creme.
  // A cozinha fica à esquerda, o mercadinho à direita, a árvore dos marcos em cima e o pomar em baixo. Tudo em frações
  // do lado do mapa (podem ser negativas ou passar de 1: ficam fora do quadrado do mapa). Ilha: [x, y, largura] com (x, y) no meio da
  // imagem. Ponte: as duas pontas, de `a` a `b` (na horizontal ou na vertical; a espessura sai da proporção da própria imagem, por isso
  // basta trocar os ficheiros das pontes). ART = tamanho natural de cada imagem (só para a primeira pintura, antes de a imagem chegar).
  // O pomar usa as proporções da composição de peças de feltro.
  const ISLES_ART = { 'ilha-cozinha': [1200, 1118], 'ilha-arvore': [1200, 1187], 'ilha-mercado': [1200, 978], 'ilha-pomar': [1200, 1000], 'ponte-h': [1000, 359], 'ponte-v': [300, 765] };
  const ISLANDS = {
    cozinha: { img: 'ilha-cozinha', at: [-.42, .5, .55] },
    arvore: { img: 'ilha-arvore', at: [.5, -.42, .55] },
    mercado: { img: 'ilha-mercado', at: [1.42, .5, .55] },
    pomar: { img: 'ilha-pomar', at: [.42, 1.37, .76] }
  };
  // `deck` = a parte da espessura da imagem que assenta no caminho (na ponte em arco, os pés ficam entre 60 e 90 % da altura).
  const BRIDGES = { cozinha: { img: 'ponte-h', a: [-.24, .52], b: [.07, .52], deck: .75 }, arvore: { img: 'ponte-v', a: [.5, -.22], b: [.5, .17], deck: .5 },
    mercado: { img: 'ponte-h', a: [.93, .5], b: [1.21, .5], deck: .75 },
    pomar: { img: 'ponte-v', a: [.42, .88], b: [.42, 1.27] } };
  // Passeio. As coordenadas são sempre os pés da Nuvem, na escala do mapa grande.
  const DOORS = { horta: [.29, .405], casa: [.71, .39], quinta: [.34, .70], monte: [.545, .69],
    cozinha: [-.42, .58], arvore: [.5, -.33], mercado: [1.42, .56], pomar: [.42, 1.43] };
  const PLAZAS = [[-.42, .58, .205, .063], [.5, -.33, .18, .07], [1.42, .56, .208, .064], [...DOORS.pomar, .25, .115]];
  // A madeira das pontes horizontais sobe ligeiramente a meio. Os acessos prolongam o tabuleiro até à relva.
  const decks = Object.entries(BRIDGES).map(([k, { a, b }]) => {
    const axis = a[0] === b[0] ? 1 : 0, lo = a[axis] - .07, hi = b[axis] + .07;
    const line = v => {
      if (axis) return a[0];
      // Desce do tabuleiro até à praça da ilha.
      const ramp = k === 'cozinha' ? a[0] - v : v - b[0];
      if (ramp > 0) return a[1] + Math.min(.055, ramp * .8);
      const t = Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0])));
      return a[1] - .041 * Math.sin(Math.PI * t);
    };
    return { axis, lo, hi, line };
  });
  const footing = (x, y) => walkable(x, y) || PLAZAS.some(e => inEll(x, y, e)) ||
    decks.some(({ axis, lo, hi, line }) => {
      const v = axis ? y : x;
      return v >= lo && v <= hi && Math.abs((axis ? x : y) - line(v)) <= .023;
    });
  const stride = (from, dx, dy) => {
    const p = [from[0] + dx, from[1] + dy], axis = Math.abs(dx) >= Math.abs(dy) ? 0 : 1;
    // Na entrada basta apontar na direção da ponte. Pode parar ou voltar para trás a qualquer momento.
    for (const d of decks) {
      if (axis !== d.axis || p[axis] < d.lo - .06 || p[axis] > d.hi + .06) continue;
      const offset = d.line(p[axis]) - p[1 - axis], step = axis ? dy : dx;
      if (Math.abs(offset) > .09 || (p[axis] < d.lo && step < 0) || (p[axis] > d.hi && step > 0)) continue;
      const q = p.slice();
      q[1 - axis] += Math.sign(offset) * Math.min(Math.abs(offset), 1.65 * Math.abs(step));
      if (footing(...q)) return q;
    }
    if (footing(...p)) return p;
    if (footing(p[0], from[1])) return [p[0], from[1]];
    if (footing(from[0], p[1])) return [from[0], p[1]];
    return from;
  };
  const span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const clearPath = (a, b) => {
    const n = Math.ceil(span(a, b) / .001);
    for (let i = 1; i < n; i++) if (!footing(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false;
    return true;
  };
  // Só ao escolher um destino. Uma grelha em memória encontra a saída mesmo junto ao lago ou a uma casa.
  // Alisa o caminho enquanto houver chão contínuo entre dois pontos.
  let grid;
  const route = (from, to) => {
    if (!footing(...to) || !footing(...from)) return [];
    if (clearPath(from, to)) return [to];
    // A grelha inclui a praça do pomar, depois da ponte sul.
    const cols = 117, rows = 104, point = i => [(i % cols - 33) / 50, (Math.floor(i / cols) - 25) / 50];
    if (!grid) grid = Array.from({ length: cols * rows }, (_, i) => point(i)).map(p => footing(...p) ? p : null);
    const queue = [], prev = new Int16Array(grid.length).fill(-1);
    grid.forEach((p, i) => {
      if (p && span(from, p) < .029 && clearPath(from, p)) { queue.push(i); prev[i] = -2; }
    });
    for (let j = 0; j < queue.length; j++) {
      const i = queue[j], p = grid[i];
      if (span(p, to) < .029 && clearPath(p, to)) {
        const path = [to];
        for (let k = i; k >= 0; k = prev[k]) {
          if (path.length > 1 && clearPath(grid[k], path[1])) path.shift();
          path.unshift(grid[k]);
        }
        if (path.length > 1 && clearPath(from, path[1])) path.shift();
        return path;
      }
      for (const inc of [1, -1, cols, -cols, cols + 1, cols - 1, 1 - cols, -1 - cols]) {
        const k = i + inc;
        if (prev[k] === -1 && grid[k] && clearPath(p, grid[k])) { prev[k] = i; queue.push(k); }
      }
    }
    return [];
  };
  const isleFile = k => `img/ilha/ilhas/${k}.webp`;
  // O recorte de cada ilha (x0, y0, x1, y1), pela largura e pela proporção da imagem.
  const isleBox = k => { const { img, at: [x, y, w] } = ISLANDS[k], [iw, ih] = ISLES_ART[img], h = w * ih / iw; return [x - w / 2, y - h / 2, x + w / 2, y + h / 2]; };
  // Até onde a câmara pode ir (x0, y0, x1, y1), com um pouco de céu em redor do arquipélago.
  const WORLD = [-.8, -.8, 1.8, 1.8];
  Object.assign(ZONES, {
    cozinha: { frame: isleBox('cozinha'), nuvem: [NUVEM[0], NUVEM[1], 1] },
    arvore: { frame: isleBox('arvore'), nuvem: [NUVEM[0], NUVEM[1], 1] },
    mercado: { frame: isleBox('mercado'), nuvem: [NUVEM[0], NUVEM[1], 1] },
    pomar: { frame: isleBox('pomar'), nuvem: [...DOORS.pomar, .86] }
  });
  // As placas das ilhas pequenas (o pé da placa, na relva de cada ilha, perto da ponte).
  Object.assign(SIGNS, { cozinha: [-.33, .55], arvore: [.4, -.33], mercado: [1.54, .56], pomar: [.59, 1.47] });
  // Dentro de cada ilha. A cozinha (cozinha-grande.webp) e o mercadinho (mercado-grande.webp) são largos como a casinha; a árvore
  // (arvore-grande.webp) é alta como a horta. Frações de cada imagem, medidas nela.
  //   cozinha: o pé da nuvem (em cima do tapete) e a altura dela (fração da altura do quarto); look = onde a câmara abre.
  //   mercado: o meio de cada um dos 6 cestos (x) e a boca deles (y), a largura de um cesto e o recorte da frente (de rim a fundo);
  //   o quadro de ardósia (x0, y0, x1, y1); cut = os artigos que já têm foto recortada, sem o fundo branco (img/loja/<artigo>.webp);
  //   um artigo novo sem recorte aparece com a foto da loja, de cantos suaves.
  //   arvore: onde fica pendurada cada bola dos marcos (o ponto do ramo) e o comprimento do fio; o banco do baloiço (para a nuvem).
  const ROOMS = {
    cozinha: { size: [2400, 1350], img: 'cozinha-grande', look: .47, nv: [.6, .885, .27] },
    mercado: { size: [2400, 1350], img: 'mercado-grande', look: .5, baskets: [.269, .362, .454, .548, .64, .731], rim: .592, bottom: .685, bw: .084,
      cut: ['babete-com-bolsinho', 'copinho-de-aprendizagem', 'copo-de-treino-com-palhinha', 'molde-para-congelar-comida', 'pack-de-2-colheres-de-silicone',
        'potinho-para-snacks', 'prato-de-silicone-com-ventosa', 'tigela-com-ventosa-mushie'] },
    arvore: { size: [1170, 2080], img: 'arvore-grande', hang: { 10: [.71, .612], 25: [.15, .628], 50: [.79, .527], 75: [.21, .535], 100: [.69, .418] }, cord: .035,
      swing: [.311, .783] }
  };
  // Espaços interiores. Coordenadas relativas à ilustração, referidas aos pés da Nuvem.
  // Os pontos de cada faixa dão o avanço, o limite ao fundo e o limite à frente.
  // Na horta o avanço é vertical. No monte as coordenadas pertencem ao recorte da zona.
  const FLOORS = {
    cozinha: { size: ROOMS.cozinha.size, src: isleFile(ROOMS.cozinha.img), start: [.407, .924], height: .198,
      strip: [[.075, .88, .96], [.19, .875, .96], [.28, .908, .96], [.37, .862, .96], [.47, .842, .96], [.55, .81, .96], [.605, .778, .96], [.83, .8, .96], [.925, .849, .96]] },
    casa: { size: [2400, 1350], src: 'img/ilha/zonas/casinha-grande.webp', start: [.37, .895], height: .188,
      strip: [[.075, .876, .96], [.194, .901, .96], [.305, .858, .96], [.394, .811, .96], [.485, .765, .96], [.638, .775, .96], [.72, .82, .96], [.76, .895, .96], [.925, .902, .96]] },
    mercado: { size: ROOMS.mercado.size, src: isleFile(ROOMS.mercado.img), start: [.485, .949], height: .171,
      strip: [[.126, .933, .969], [.224, .908, .969], [.769, .908, .969], [.87, .938, .969]] },
    arvore: { size: ROOMS.arvore.size, src: isleFile(ROOMS.arvore.img), start: [.51, .947], height: .124,
      strip: [[.108, .904, .956], [.22, .869, .971], [.33, .899, .971], [.5, .928, .97], [.67, .928, .97], [.79, .889, .963], [.905, .92, .955]] },
    horta: { size: HORTA.size, src: 'img/ilha/zonas/horta-grande.webp', start: [.914, .482], height: .094, vertical: true,
      strip: HORTA.path.slice(1).map(([y, x]) => [Math.max(.19, Math.min(.95, y)), x - .043, x + .036]) },
    quinta: { size: [900, 328], src: 'img/ilha/zonas/quinta.webp', start: [.285, .922], height: .32,
      strip: [[.1, .874, .933], [.24, .873, .943], [.4, .856, .945], [.57, .851, .95], [.685, .906, .955], [.833, .887, .951], [.905, .888, .929]] },
    monte: { size: [33, 31], src: MAP.src, start: [.596, .304], height: .199,
      strip: [[.095, .18, .509], [.226, .176, .48], [.39, .186, .455], [.535, .174, .465], [.672, .16, .455], [.756, .167, .41], [.876, .232, .35]] }
  };
  const floorPoint = (floor, [x, y]) => {
    const { strip, vertical } = floor, a = vertical ? y : x, b = vertical ? x : y;
    const u = Math.max(strip[0][0], Math.min(strip[strip.length - 1][0], a));
    let i = 1;
    while (i < strip.length - 1 && strip[i][0] < u) i++;
    const [u0, l0, h0] = strip[i - 1], [u1, l1, h1] = strip[i], f = (u - u0) / (u1 - u0);
    const v = Math.max(l0 + (l1 - l0) * f, Math.min(h0 + (h1 - h0) * f, b));
    return vertical ? [v, u] : [u, v];
  };
  // Horta e pomar em passeio. O centro da Nuvem segue os mesmos caminhos que o desenho.
  // Só as contas internas usam as unidades da ilustração. Os controlos e a câmara usam frações.
  const GARDEN_WALK = (() => {
    const size = [880, 1156];
    const cols = Array.from({ length: 5 }, (_, i) => 152 + i * 144);
    const rows = Array.from({ length: 7 }, (_, i) => 77 + i * 166);
    const lines = [cols, rows], lo = [43, rows[0]], hi = [837, rows[rows.length - 1]];
    const paths = [
      ...cols.map(x => [[x, lo[1]], [x, hi[1]]]),
      ...rows.map(y => [[lo[0], y], [hi[0], y]])
    ];
    const relative = p => [p[0] / size[0], p[1] / size[1]];
    const clamp = (i, n) => Math.min(hi[i], Math.max(lo[i], n));
    const nearest = (i, n) => lines[i].reduce((a, b) => Math.abs(b - n) < Math.abs(a - n) ? b : a);
    // O toque num intervalo entre placas escolhe a faixa mais próxima. Arredondar só o
    // erro de conversão, para que um cruzamento continue a pertencer às duas direções.
    const snap = p => {
      const x = clamp(0, p[0] * size[0]), y = clamp(1, p[1] * size[1]);
      const u = nearest(0, x), v = nearest(1, y), dx = Math.abs(u - x), dy = Math.abs(v - y);
      if (Math.max(dx, dy) < 1e-6) return [u, v];
      return dx < dy ? [u, y] : [x, v];
    };
    const point = p => relative(snap(p));

    // Duas faixas perpendiculares cruzam-se sempre. Entre paralelas escolhemos a
    // transversal de menor desvio. Cada troço fica num caminho, sem cortar canteiros.
    const route = (from, to) => {
      const a = snap(from), b = snap(to), steps = [];
      const add = p => {
        const q = steps[steps.length - 1] || a;
        if (p[0] !== q[0] || p[1] !== q[1]) steps.push(p);
      };
      const vertical = p => cols.includes(p[0]), horizontal = p => rows.includes(p[1]);
      const via = i => {
        const cost = v => Math.abs(v - a[i]) + Math.abs(v - b[i]);
        return lines[i].reduce((u, v) => cost(v) < cost(u) ? v : u);
      };
      if (vertical(a) && horizontal(b)) add([a[0], b[1]]);
      else if (horizontal(a) && vertical(b)) add([b[0], a[1]]);
      else if (vertical(a) && a[0] !== b[0]) {
        const y = via(1); add([a[0], y]); add([b[0], y]);
      } else if (horizontal(a) && a[1] !== b[1]) {
        const x = via(0); add([x, a[1]]); add([x, b[1]]);
      }
      add(b);
      return steps.map(relative);
    };

    // A direção pedida pode mudar um pouco antes ou depois do cruzamento. Em vez
    // de saltar de faixa, completar a curva à velocidade do dedo ou das teclas.
    const move = (from, delta) => {
      const p = snap(from), d = [delta[0] * size[0], delta[1] * size[1]];
      const amount = Math.hypot(...d);
      if (!amount) return relative(p);
      let axis = Math.abs(d[0]) >= Math.abs(d[1]) ? 0 : 1;
      if (Math.abs(d[1 - axis]) < amount * .15) d[1 - axis] = 0;
      // Nas pontas sem saída, acabar primeiro a parte vertical de uma diagonal.
      // Assim o pedido não alterna entre o fim da faixa e o último cruzamento.
      if (d[1] && !cols.some(x => (x - p[0]) * d[0] > 0)) axis = 1;
      const blocked = i => clamp(i, p[i] + d[i]) === p[i];
      if (blocked(axis)) {
        if (blocked(1 - axis)) return relative(p);
        axis = 1 - axis;
      }
      const cross = 1 - axis, offset = nearest(cross, p[cross]) - p[cross];
      if (offset) {
        // A meio de um canteiro, seguir até à transversal mais próxima. Numa
        // diagonal bem marcada podemos pedir a seguinte, se houver outra à frente.
        const further = lines[cross].some(n => (n - p[cross]) * d[cross] > 0);
        const ahead = Math.abs(offset) > 32 && Math.abs(d[cross]) > amount * .3 && further;
        p[cross] += ahead ? Math.sign(d[cross]) * amount : Math.sign(offset) * Math.min(amount, Math.abs(offset));
      } else p[axis] = clamp(axis, p[axis] + Math.sign(d[axis]) * amount);
      return relative(p);
    };
    return { size, paths, point, route, move };
  })();
  // As outras coisas da ilha (pomar, quinta, lago) ficam na bandeja da horta, pela ordem da ilha: fruta, cereais, proteínas e o resto.
  const FARM = ['maca', 'pera', 'banana', 'abacate', 'laranja', 'pessego', 'pao', 'espiga', 'arroz', 'ovo', 'peixe', 'frango', 'iogurte', 'azeite'];
  return { GROUPS, BY_CAT, group, ART, GARDEN, DIM, file, MAP, HOME, NUVEM, ISLE_MARCOS, MARCO_ART, MARCO_SPOT, PAS, LIFE, LIFE_FROM, SKY_MARCOS, SKY_SPOT, STARS,
    grow, starSpots, rainy, snowy, DECO, DECO_S, DECO_MAX, NAME_MAX, earned, nextEarn, stats, GROUND, WATER, CLEARING, HOUSES, ground, water, walkable, sky, air, SIGN,
    PERCH, SWING, perches, snapTree, isTree, zoneOf, fits, freeSpot, migrate, TINTS, ZONES, PLACES, SIGNS, MONTE, HORTA, FARM,
    ISLES_ART, ISLANDS, BRIDGES, DOORS, route, footing, span, stride, isleFile, isleBox, WORLD, ROOMS, FLOORS, floorPoint, GARDEN_WALK };
})();
