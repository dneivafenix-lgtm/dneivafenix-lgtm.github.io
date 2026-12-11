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
  const SKY_SPOT = { sol: [13, 12, 16], lua: [13, 12, 14], balao: [86, 15, 10], passarinho: [37, 28, 10], 'arco-iris': [60, 11, 20],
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
    const out = [], busy = Object.entries(SKY_SPOT).map(([k, [x, y, w]]) => [x, y, w, w * DIM[MARCO_ART[k] || k][1] / DIM[MARCO_ART[k] || k][0]]);
    const rnd = (i, k) => { const x = Math.sin((i + 1) * k) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0, k = 0; out.length < Math.min(n, STARS) && k < 8000; k++) {
      const x = 4 + rnd(k, 12.9898) * 92, y = 3 + rnd(k, 78.233) * 44;
      if (y > skyline(x) - 3) continue; // por trás da ilha não se via
      if (busy.some(([bx, by, w, h]) => Math.abs(bx - x) < w / 2 + 2.5 && Math.abs(by - y) < h / 2 + 2.5)) continue;
      if (out.some(p => Math.hypot(p.x - x, p.y - y) < 4.6)) continue;
      out.push({ x, y, s: 2.6 + rnd(k, 39.425) * 1.8, d: +(rnd(k, 5.13) * 4).toFixed(1) }); i++;
    }
    return out;
  };
    // Um dia em cada quatro (sempre o mesmo para a mesma data) passa uma nuvem de chuva por cima da horta.
  const rainy = day => { let h = 7; for (const c of String(day)) h = (h * 31 + c.charCodeAt(0)) % 9973; return h % 4 === 0; };
  // Neve de 1 de dezembro a 28 de fevereiro.
  const snowy = d => { const m = d.getMonth() + 1; return m === 12 || m === 1 || (m === 2 && d.getDate() <= 28); };
  return { GROUPS, BY_CAT, group, ART, GARDEN, DIM, file, HOME, NUVEM, ISLE_MARCOS, MARCO_ART, MARCO_SPOT, PAS, LIFE, LIFE_FROM, SKY_MARCOS, SKY_SPOT, STARS,
    grow, starSpots, rainy, snowy };
})();
