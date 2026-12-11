// A ilha da nuvem: a que objeto da horta pertence cada alimento, e onde fica cada coisa na ilha e no céu.
// Só dados e contas simples (sem ecrã): os desenhos e a folha estão em app.js (openIsle).
window.DiaryIsle = (() => {
  // 24 objetos da horta (img/ilha/horta-<id>.webp). O primeiro alimento de um grupo faz nascer o objeto; os seguintes não o repetem.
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

  // Tamanho natural de cada imagem (largura, altura), para pôr cada coisa de pé na relva sem esperar que a imagem chegue.
  const DIM = { 'arco-iris': [192, 138], balao: [95, 192], 'estrela-cadente': [192, 171], estrela: [96, 96], lua: [186, 192], papagaio: [95, 192],
    passarinho: [192, 179], sol: [192, 181], abacate: [173, 192], abobora: [192, 189], arroz: [192, 147], azeite: [137, 192], banana: [161, 192],
    'batata-doce': [192, 112], brocolos: [168, 192], cenoura: [66, 192], courgette: [192, 88], ervilhas: [192, 143], espiga: [107, 192],
    espinafres: [158, 192], frango: [102, 192], iogurte: [175, 192], laranja: [178, 192], maca: [166, 192], melancia: [192, 116], morango: [143, 192],
    ovo: [146, 192], pao: [192, 156], peixe: [192, 123], pera: [126, 192], pessego: [183, 192], tomate: [192, 179], ilha: [845, 426],
    'balao-ar': [102, 192], baloico: [186, 192], casinha: [175, 192], moinho: [130, 192] };

  // A relva é uma elipse por cima da ilha (em frações da imagem da ilha): centro (CX, CY), raios (RX, RY).
  // Cada lugar é [u, v, tamanho]: u de -1 (esquerda) a 1 (direita), v de -1 (fundo) a 1 (frente); tamanho em fração da largura da ilha.
  const LAWN = { cx: .5, cy: .27, rx: .43, ry: .245 };
  const NUVEM = [0, -.12, .26];
  // Marcos na ilha (aos 10, 25, 75 e 100 alimentos). O balão de ar quente não pousa: fica a pairar no céu, ao lado da ilha (SKY_SPOT).
  const ISLE_MARCOS = { 10: 'casinha', 25: 'baloico', 75: 'moinho', 100: 'balao-ar' };
  const MARCO_SPOT = { casinha: [-.72, -.36, .17], baloico: [.7, -.42, .16], moinho: [-.38, -.8, .17] };
  // Lugares da horta pela ordem em que se enchem: primeiro à frente da nuvem, um de cada lado, e depois para as pontas e para o fundo.
  // Assim, com 2 ou 3 objetos a ilha já parece um canteiro arrumado, e com 24 fica cheia sem tapar a nuvem.
  const SLOTS = [[-.4, .38, .1], [.42, .4, .1], [-.16, .66, .1], [.18, .64, .1], [-.64, .14, .1], [.64, .14, .1], [.01, .84, .1],
    [-.46, .7, .095], [.47, .72, .095], [-.84, .18, .095], [.84, .2, .095], [-.66, .46, .095], [.68, .48, .095], [.42, -.72, .085],
    [-.24, .9, .09], [.27, .9, .09], [-.5, -.08, .09], [.5, -.12, .09], [.16, -.84, .08], [-.8, .56, .085], [.82, .58, .085],
    [.9, -.12, .085], [-.06, -.9, .08], [.6, -.8, .08]];
  // Céu: [x, y, largura] em % da cena (centro da coisa). Marcos no céu: 10 balão, 25 passarinho, 50 arco-íris, 75 papagaio, 100 estrela cadente.
  const SKY_MARCOS = { 10: 'balao', 25: 'passarinho', 50: 'arco-iris', 75: 'papagaio', 100: 'estrela-cadente' };
  const SKY_SPOT = { sol: [13, 12, 16], lua: [13, 12, 14], balao: [86, 15, 10], passarinho: [37, 28, 10], 'arco-iris': [60, 11, 20],
    papagaio: [87, 37, 9], 'estrela-cadente': [37, 8, 12], 'balao-ar': [12, 35, 9] };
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
  // Posição de cada estrela: sempre a mesma para a mesma estrela, espalhada pelo céu, longe do sol/lua, dos marcos e da ilha.
  const starSpots = n => {
    const out = [], busy = Object.entries(SKY_SPOT).map(([k, [x, y, w]]) => [x, y, w, w * DIM[k][1] / DIM[k][0]]);
    const rnd = (i, k) => { const x = Math.sin((i + 1) * k) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0, k = 0; out.length < Math.min(n, STARS) && k < 8000; k++) {
      const x = 4 + rnd(k, 12.9898) * 92, y = 3 + rnd(k, 78.233) * 44;
      if (busy.some(([bx, by, w, h]) => Math.abs(bx - x) < w / 2 + 2.5 && Math.abs(by - y) < h / 2 + 2.5)) continue;
      if (out.some(p => Math.hypot(p.x - x, p.y - y) < 6)) continue;
      out.push({ x, y, s: 2.6 + rnd(k, 39.425) * 1.8, d: +(rnd(k, 5.13) * 4).toFixed(1) }); i++;
    }
    return out;
  };
  return { GROUPS, BY_CAT, group, DIM, LAWN, NUVEM, ISLE_MARCOS, MARCO_SPOT, SLOTS, SKY_MARCOS, SKY_SPOT, STARS, grow, starSpots };
})();
