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
    coelhinho: [135, 240], 'floco-neve': [240, 200], flores: [240, 191], galinheiro: [240, 238], ilha: [1200, 807], joaninha: [240, 202],
    'marco-balao-ar': [102, 192], 'marco-baloico': [186, 192], 'moinho-corpo': [145, 240], 'moinho-pas': [237, 240], 'ninho-ovos': [240, 200],
    'nuvem-chuva': [236, 240], 'peixe-salto': [201, 240], 'planta-abobora': [240, 220], 'planta-banana': [193, 240], 'planta-batata': [199, 240],
    'planta-brocolos': [232, 240], 'planta-cenoura': [209, 240], 'planta-courgette': [240, 229], 'planta-ervilhas': [136, 240], 'planta-espinafres': [240, 234],
    'planta-melancia': [240, 202], 'planta-milho': [156, 240], 'planta-morango': [240, 237], 'planta-tomate': [149, 240], 'planta-trigo': [162, 240],
    presente: [220, 240], regador: [240, 191], 'arco-iris': [192, 138], balao: [95, 192], 'estrela-cadente': [192, 171], estrela: [96, 96], lua: [186, 192],
    papagaio: [95, 192], passarinho: [192, 179], sol: [192, 181] };
  const SKY_FILES = ['arco-iris', 'balao', 'estrela-cadente', 'estrela', 'lua', 'papagaio', 'passarinho', 'sol']; // estas estão em img/ceu/
  const file = k => `img/${SKY_FILES.includes(k) ? 'ceu' : 'ilha'}/${k}.webp`;

  // Lugares no mundo: [x, y, largura] em frações da imagem da ilha (ilha.webp). (x, y) é o pé da coisa (o meio da base, onde toca no chão);
  // a largura é em fração da largura da ilha. Cada grupo tem a sua casa fixa, que faz sentido no mundo: as plantas nos regos da horta
  // (desencontradas, para não se taparem), as árvores no monte e na relva do fundo e dos lados (sem tapar a clareira nem a árvore grande),
  // o peixe no lago, o galinheiro e o ninho juntos à direita, à frente; o pão, o trigo, o milho e a bilha na relva da frente e da direita.
  const HOME = {
    morango: [.167, .527, .064], cenoura: [.216, .508, .064], tomate: [.2645, .527, .064], ervilhas: [.3065, .509, .06],
    espinafres: [.222, .585, .066], brocolos: [.348, .528, .064], 'batata-doce': [.2495, .614, .064], courgette: [.2985, .59, .066],
    abobora: [.354, .603, .068], melancia: [.403, .579, .064],
    laranja: [.32, .33, .085], maca: [.55, .26, .09], pera: [.655, .265, .088], abacate: [.66, .455, .085], pessego: [.88, .4, .08],
    azeite: [.085, .59, .08], banana: [.63, .71, .07],
    peixe: [.73, .57, .06], frango: [.8, .7, .09], ovo: [.7, .735, .055], iogurte: [.885, .555, .045], pao: [.55, .745, .06],
    espiga: [.19, .71, .055], arroz: [.355, .74, .05]
  };
  // A nuvem mora na clareira redonda do meio.
  const NUVEM = [.497, .475, .15];
  // Marcos na ilha (aos 10, 25, 75 e 100 alimentos). O balão de ar quente não pousa: fica a pairar no céu, ao lado da ilha (SKY_SPOT).
  const ISLE_MARCOS = { 10: 'casinha', 25: 'baloico', 75: 'moinho', 100: 'balao-ar' };
  const MARCO_ART = { casinha: 'casinha', baloico: 'marco-baloico', moinho: 'moinho-corpo', 'balao-ar': 'marco-balao-ar' };
  // A casinha na relva atrás da horta, o baloiço pendurado no ramo da árvore grande, o moinho na ponta do fundo à esquerda.
  const MARCO_SPOT = { casinha: [.24, .375, .11], baloico: [.735, .38, .07], moinho: [.145, .4, .055] };
  // As pás do moinho: largura em relação à torre e o ponto da torre onde rodam (o botão lá em cima); o centro das pás na imagem delas.
  const PAS = { w: 1.55, at: [.5, .265], c: [.495, .48] };
  // Vida na ilha (só enfeites, sem toque): o regador ao lado da nuvem, tufos de flores (1 a 3, conforme a ilha cresce), o cesto da
  // colheita junto à cerca (12+ grupos), o presente à porta da casinha no dia de um marco, o coelhinho que espreita do monte (8+; x, linha
  // do monte, largura), a nuvem de chuva por cima da horta (1 dia em cada 4), a joaninha numa planta (5+) e a borboleta (3+).
  const LIFE = { regador: [.59, .475, .042], flores: [[.385, .455, .042], [.535, .665, .042], [.115, .675, .04]], cesto: [.445, .62, .042],
    presente: [.222, .392, .028], coelhinho: [.607, .161, .032], chuva: [.29, .44, .1], joaninha: .026, borboleta: .038 };
  const LIFE_FROM = { borboleta: 3, joaninha: 5, coelhinho: 8, cesto: 12, flores: [0, 8, 16] };
  // Céu: [x, y, largura] em % da cena (centro da coisa). Marcos no céu: 10 balão, 25 passarinho, 50 arco-íris, 75 papagaio, 100 estrela cadente.
  const SKY_MARCOS = { 10: 'balao', 25: 'passarinho', 50: 'arco-iris', 75: 'papagaio', 100: 'estrela-cadente' };
  const SKY_SPOT = { sol: [13, 12, 16], lua: [13, 12, 14], balao: [86, 15, 10], passarinho: [24, 27, 10], 'arco-iris': [60, 11, 20],
    papagaio: [75, 24, 7], 'estrela-cadente': [37, 8, 12], 'balao-ar': [12, 35, 9] };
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
  // O recorte de cima da ilha cheia (árvores, casinha e moinho incluídos), em % da cena: [x, y], de 2 em 2 pontos por segmentos.
  const SKYLINE = [[0, 60], [7, 54], [11, 43], [21, 43], [29, 40], [37, 40], [40, 34], [45, 30], [58, 30], [62, 36], [69, 35], [87, 35], [90, 46], [94, 53], [100, 60]];
  const skyline = x => { for (let i = 1; i < SKYLINE.length; i++) { const [x0, y0] = SKYLINE[i - 1], [x1, y1] = SKYLINE[i]; if (x <= x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return 60; };
  // Posição de cada estrela: sempre a mesma para a mesma estrela, espalhada pelo céu, longe do sol/lua, dos marcos e da ilha.
  const starSpots = n => {
    const out = [], busy = Object.entries(SKY_SPOT).map(([k, [x, y, w]]) => [x, y, w, w * DIM[MARCO_ART[k] || k][1] / DIM[MARCO_ART[k] || k][0]]).concat([[SIGN[0], SIGN[1] - 2.4, SIGN[2] * .8, 4.4]]); // e o letreiro com o nome
    const rnd = (i, k) => { const x = Math.sin((i + 1) * k) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0, k = 0; out.length < Math.min(n, STARS) && k < 30000; k++) {
      const x = 4 + rnd(k, 12.9898) * 92, y = 3 + rnd(k, 78.233) * 44;
      if (y > skyline(x) - 3) continue; // por trás da ilha não se via
      if (busy.some(([bx, by, w, h]) => Math.abs(bx - x) < w / 2 + 2.5 && Math.abs(by - y) < h / 2 + 2.5)) continue;
      if (out.some(p => Math.hypot(p.x - x, p.y - y) < 4.6)) continue;
      out.push({ x, y, s: 2.6 + rnd(k, 39.425) * 1.8, d: +(rnd(k, 5.13) * 4).toFixed(1) }); i++;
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
  // O chão da ilha (relva, horta e caminho): o contorno de cima da ilha, medido sobre ilha.webp.
  const GROUND = [[.075, .47], [.1, .42], [.125, .345], [.175, .318], [.225, .285], [.3, .253], [.35, .235], [.4, .215], [.45, .19], [.5, .17], [.56, .16], [.6, .155],
    [.65, .16], [.7, .19], [.75, .235], [.8, .265], [.85, .285], [.88, .32], [.905, .4], [.93, .47], [.94, .55], [.92, .6], [.9, .632], [.867, .678], [.833, .712],
    [.767, .725], [.733, .762], [.7, .78], [.6, .8], [.55, .797], [.5, .79], [.45, .79], [.4, .786], [.367, .77], [.333, .774], [.3, .782], [.267, .768],
    [.233, .742], [.2, .712], [.167, .71], [.133, .677], [.095, .64], [.068, .58], [.068, .5]];
  const WATER = [[.765, .545, .1, .088], [.66, .585, .065, .05]]; // o lago (elipses: x, y, raio x, raio y)
  const CLEARING = [.497, .422, .13, .078]; // a clareira da nuvem: fica livre
  const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const inEll = (x, y, [cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const water = (x, y) => WATER.some(e => inEll(x, y, e));
  const ground = (x, y) => inPoly(x, y, GROUND) && !water(x, y) && !inEll(x, y, CLEARING);
  // A linha de cima do chão (para o céu acabar por cima da ilha).
  const groundTop = x => { let best = 1; for (let i = 0; i < GROUND.length; i++) { const [x0, y0] = GROUND[i], [x1, y1] = GROUND[(i + 1) % GROUND.length]; if ((x0 - x) * (x1 - x) <= 0 && x0 !== x1) best = Math.min(best, y0 + (y1 - y0) * (x - x0) / (x1 - x0)); } return best; };
  const SKY_TOP = -.36; // mais acima fica por trás do topo do «Hoje»
  // O letreiro com o nome da ilha, por cima do meio da ilha (em % da cena: centro x, fundo y, largura máxima): o céu fica livre ali.
  const SIGN = [50, 30, 40];
  const sky = (x, y) => x > .04 && x < .96 && y > SKY_TOP && y < groundTop(x) - .03;
  const air = (x, y) => x > .04 && x < .96 && y > SKY_TOP && y < .72 && !inEll(x, y, CLEARING);
  // Ramos onde pousa o passarinho (e onde pendura o baloiço): as árvores do desenho e as árvores de fruta que já nasceram.
  const PERCH = [[.8, .088], [.447, .098], [.512, .03]];
  const SWING = [[.735, .38]]; // o ramo da árvore grande
  const isTree = k => /^arvore-/.test(k);
  const perches = (kind, trees = []) => {
    if (kind === 'baloico') return SWING.concat(trees.map(([x, y, w]) => [x + w * .62, y + .012]));
    return PERCH.concat(trees.map(([x, y, w, k]) => { const [iw, ih] = DIM[k] || [1, 1.4]; return [x + w * .08, y - w * ih / iw * (1200 / 807) * .86]; }));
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
    const pts = [], [cx, cy] = zone === 'sky' ? [.5, -.18] : zone === 'air' ? [.36, .2] : [.5, .62];
    for (let y = -.34; y < .8; y += .025) for (let x = .06; x < .95; x += .025) if (fits(zone, x, y, kind, trees)) pts.push([+x.toFixed(3), +y.toFixed(3)]);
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
  // ---------- As zonas da ilha (protótipo) ----------
  // Cada momento do dia acontece num sítio da ilha. `frame` = o recorte que a câmara mostra (x0, y0, x1, y1, em frações da imagem da ilha);
  // `nuvem` = para onde vai a nuvem ([x, y] do pé e a escala). A casinha pode ter sido mudada de sítio (Decorar): o recorte e a nuvem
  // contam-se a partir do sítio dela (`at`, somado ao lugar da casinha). BED = a terra da horta dentro da cerca (toca-se para ir à horta).
  const ZONES = {
    horta: { frame: [.11, .37, .5, .65], nuvem: [.475, .625, .5] },
    casa: { at: 'casinha', frame: [-.075, -.2, .075, .025], nuvem: [.055, .02, .45] }
  };
  const BED = [.16, .44, .44, .66];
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
  // As outras coisas da ilha (pomar, quinta, lago) ficam na bandeja da horta, pela ordem da ilha: fruta, cereais, proteínas e o resto.
  const FARM = ['maca', 'pera', 'banana', 'abacate', 'laranja', 'pessego', 'pao', 'espiga', 'arroz', 'ovo', 'peixe', 'frango', 'iogurte', 'azeite'];
  return { GROUPS, BY_CAT, group, ART, GARDEN, DIM, file, HOME, NUVEM, ISLE_MARCOS, MARCO_ART, MARCO_SPOT, PAS, LIFE, LIFE_FROM, SKY_MARCOS, SKY_SPOT, STARS,
    grow, starSpots, rainy, snowy, DECO, DECO_S, DECO_MAX, NAME_MAX, earned, nextEarn, stats, GROUND, WATER, CLEARING, ground, water, sky, air, groundTop, SKY_TOP, SIGN,
    PERCH, SWING, perches, snapTree, isTree, zoneOf, fits, freeSpot, TINTS, ZONES, BED, HORTA, FARM };
})();
