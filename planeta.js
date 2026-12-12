// Esboço «entrar na ilha»: a ilha como um planeta pequenino só da nuvem (o truque do Tolan, em 2D, com os desenhos que já temos).
// A nuvem fica parada no cimo; arrastar para o lado roda o planeta por baixo dela e as coisas chegam de trás da curva.
// Página à parte: não mexe em app.js, style.css nem sw.js. Parâmetros de teste: ?noite=1, ?dia=1, ?r=1.6 (raio), ?a=90 (ângulo inicial).
(() => {
  const Q = new URLSearchParams(location.search);
  const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const h = new Date().getHours();
  const NIGHT = Q.has('noite') ? true : Q.has('dia') ? false : h >= 22 || h < 6;
  const $ = id => document.getElementById(id);
  const root = $('pt'), strip = $('ptStrip'), planet = $('ptPlanet'), ground = $('ptGround'), orbit = $('ptOrbit'),
    nv = $('ptNv'), rim = $('ptRim'), walk = $('ptWalk'), hint = $('ptHint'), label = $('ptLabel'), astro = $('ptAstro'), cloudsBox = $('ptClouds');
  root.classList.toggle('night', NIGHT);
  if (NIGHT) nv.classList.add('sleep');

  // Tamanho natural das imagens (largura, altura), para pôr tudo de pé antes de as imagens chegarem.
  const DIM = { 'arvore-abacate': [180, 240], 'arvore-laranja': [165, 240], 'arvore-maca': [169, 240], 'arvore-oliveira': [171, 240], 'arvore-pera': [173, 240],
    'arvore-pessego': [175, 240], 'bilha-leite': [173, 240], borboleta: [240, 211], casinha: [231, 240], 'cesto-pao': [240, 231], cesto: [202, 240],
    coelhinho: [135, 240], flores: [240, 191], galinheiro: [240, 238], joaninha: [240, 202], 'marco-baloico': [186, 192], 'moinho-corpo': [145, 240],
    'moinho-pas': [237, 240], 'ninho-ovos': [240, 200], 'peixe-salto': [201, 240], 'planta-abobora': [240, 220], 'planta-banana': [193, 240],
    'planta-batata': [199, 240], 'planta-brocolos': [232, 240], 'planta-cenoura': [209, 240], 'planta-courgette': [240, 229], 'planta-ervilhas': [136, 240],
    'planta-espinafres': [240, 234], 'planta-melancia': [240, 202], 'planta-milho': [156, 240], 'planta-morango': [240, 237], 'planta-tomate': [149, 240],
    'planta-trigo': [162, 240], presente: [220, 240], regador: [240, 191], 'lago-feltro': [334, 176], lua: [186, 192], sol: [192, 181], estrela: [96, 96] };

  // A ilha do bebé de exemplo (18 grupos de alimentos já provados) e a vida à volta, a dar a volta inteira ao planeta.
  // a = ângulo em graus (0 = no cimo, debaixo da nuvem; positivo = para a direita); w = largura em frações da unidade do ecrã.
  // lift = a flutuar por cima do chão (fração da unidade). Os nomes dos grupos são os da app (i18n.js > isleGroups).
  const ITEMS = [
    { a: -12, img: 'flores', w: .12, name: 'Flores' },
    { a: 12, img: 'regador', w: .11, name: 'O regador' },
    { a: 27, img: 'casinha', w: .32, name: 'A casinha' },
    { a: 10, img: 'borboleta', w: .09, lift: .36, fly: 1, name: 'A borboleta' },
    { a: 41, img: 'planta-cenoura', w: .16, name: 'Cenoura' },
    { a: 51, img: 'planta-tomate', w: .12, name: 'Tomate e pimento' },
    { a: 65, img: 'arvore-maca', w: .32, name: 'Maçã', swing: 1 },
    { a: 80, img: 'planta-abobora', w: .18, name: 'Abóbora' },
    { a: 92, img: 'planta-brocolos', w: .17, name: 'Brócolos e couves' },
    { a: 108, img: 'galinheiro', w: .3, name: 'Frango e carne' },
    { a: 121, img: 'ninho-ovos', w: .13, name: 'Ovo' },
    { a: 131, img: 'coelhinho', w: .09, name: 'O coelhinho' },
    { a: 145, img: 'arvore-pera', w: .32, name: 'Pera' },
    { a: 160, img: 'planta-morango', w: .16, name: 'Morango e frutos vermelhos' },
    { a: 171, img: 'bilha-leite', w: .1, name: 'Iogurte e lacticínios' },
    { a: 182, img: 'cesto-pao', w: .14, name: 'Pão' },
    { a: 197, img: 'moinho-corpo', w: .2, name: 'O moinho', pas: 1 },
    { a: 213, img: 'planta-banana', w: .19, name: 'Banana' },
    { a: 229, img: 'arvore-laranja', w: .31, name: 'Citrinos e tropicais' },
    { a: 243, img: 'cesto', w: .12, name: 'O cesto da colheita' },
    { a: 255, img: 'peixe-salto', w: .16, name: 'Peixe e marisco' },
    { a: 267, img: 'planta-batata', w: .16, name: 'Batatas e raízes' },
    { a: 278, img: 'planta-trigo', w: .13, name: 'Aveia, massa e cereais' },
    { a: 292, img: 'arvore-abacate', w: .32, name: 'Abacate' },
    { a: 306, img: 'presente', w: .1, name: 'Um presente' },
    { a: 316, img: 'planta-espinafres', w: .17, name: 'Espinafres e ervas' },
    { a: 333, img: 'arvore-pessego', w: .3, name: 'Pêssego e fruta de caroço' },
    { a: 346, img: 'planta-courgette', w: .16, name: 'Curgete e outros legumes' }
  ];
  // Coisas na face do planeta, à frente do horizonte (rodam com a relva): o lago, flores e a joaninha.
  // r = distância ao centro em frações do raio.
  const DECALS = [
    { a: 6, r: .9, img: 'joaninha', w: .055, name: 'A joaninha' },
    { a: -24, r: .82, img: 'flores', w: .1, name: 'Flores' },
    { a: 30, r: .8, img: 'flores', w: .09, name: 'Flores' },
    { a: -6, r: .66, img: 'flores', w: .08, name: 'Flores' },
    { a: 75, r: .82, img: 'flores', w: .1, name: 'Flores' },
    { a: 135, r: .8, img: 'flores', w: .1, name: 'Flores' },
    { a: 186, r: .78, img: 'flores', w: .09, name: 'Flores' },
    { a: 255, r: .74, img: 'lago-feltro', w: .52, name: 'O lago', sink: .5 },
    { a: 300, r: .82, img: 'flores', w: .1, name: 'Flores' },
    { a: 338, r: .72, img: 'flores', w: .09, name: 'Flores' }
  ];
  const src = k => `img/${['lua', 'sol', 'estrela'].includes(k) ? 'ceu' : 'ilha'}/${k}.webp`;
  const SINK = .09; // a base de feltro de cada coisa assenta no chão (a parte de baixo da imagem fica enterrada)
  const PAS = { w: 1.55, at: [.5, .265], c: [.495, .48] }; // as pás do moinho (como na app)

  // Geometria: o planeta ocupa os 45% de baixo do ecrã; a nuvem no cimo, grande; o raio é um múltiplo da largura.
  const RK = Math.max(.5, Math.min(4, +Q.get('r') || 1));
  let W, H, U, R, TOP, CX, CY, TW, theta = (+Q.get('a') || 0) * Math.PI / 180;
  const spokes = [];
  const make = (tag, cls, attrs = {}) => { const e = document.createElement(tag); if (cls) e.className = cls; Object.assign(e, attrs); return e; };
  const pic = (k, cls) => { const [iw, ih] = DIM[k]; return make('img', cls || '', { src: src(k), alt: '', width: iw, height: ih, draggable: false, decoding: 'async' }); };

  const itemEl = (it, w) => {
    const [iw, ih] = DIM[it.img], hgt = w * ih / iw;
    const b = make('button', 'pt-it' + (it.fly ? ' pt-fly' : ''), { type: 'button' });
    b.dataset.name = it.name; b.setAttribute('aria-label', it.name);
    b.style.width = w + 'px'; b.style.height = hgt + 'px'; b.style.left = -w / 2 + 'px';
    b.append(pic(it.img));
    if (it.pas) { // as pás rodam à volta do botão lá em cima da torre
      const pw = w * PAS.w, ph = pw * DIM['moinho-pas'][1] / DIM['moinho-pas'][0], p = pic('moinho-pas', 'pt-pas');
      Object.assign(p.style, { width: pw + 'px', left: w * PAS.at[0] - pw * PAS.c[0] + 'px', top: hgt * PAS.at[1] - ph * PAS.c[1] + 'px', transformOrigin: `${PAS.c[0] * 100}% ${PAS.c[1] * 100}%` });
      b.append(p);
    }
    if (it.swing) { // o baloiço pendurado num ramo do lado direito da copa
      const sw = w * .5, s = pic('marco-baloico', 'pt-swing');
      Object.assign(s.style, { width: sw + 'px', left: w * .62 + 'px', top: hgt * .36 + 'px' });
      b.append(s);
    }
    return { b, hgt };
  };

  // A borda de feltro: medidas do círculo dentro de cada imagem (centro x, cimo do círculo e raio, em píxeis da imagem), e o passo entre cópias.
  const RIM = { dia: { w: 2000, h: 528, cx: 999.2, top: 42.7, r: 1652.3, step: 60, n: 2 }, noite: { w: 2000, h: 398, cx: 999.6, top: 82.1, r: 2255.2, step: 42, n: 3 } };
  const TUFT = [1718, 108]; // a tira de tufos (largura, altura) — é contínua, por isso as peças encaixam umas nas outras
  const buildRim = () => {
    rim.textContent = '';
    const g = RIM[NIGHT ? 'noite' : 'dia'], k = R / g.r;
    for (let i = -g.n; i <= g.n; i++) {
      const im = make('img', '', { src: `img/ilha/planeta/borda-${NIGHT ? 'noite' : 'dia'}.webp`, alt: '', width: g.w, height: g.h, draggable: false, decoding: 'async' });
      Object.assign(im.style, { width: g.w * k + 'px', transform: `rotate(${i * g.step}deg) translate(${-g.cx * k}px,${-(g.top + g.r) * k}px)` });
      rim.append(im);
    }
    const tile = Math.round(U * .72);
    ground.style.backgroundSize = `${tile}px ${tile}px`;
  };
  const tufts = () => {
    const th = U * .085, sw = TUFT[0] * th / TUFT[1], n = Math.ceil(2 * Math.PI * R / (U * .28)), pw = 2 * Math.PI * R / n;
    for (let i = 0; i < n; i++) {
      const t = make('div', 'pt-tuft');
      Object.assign(t.style, { width: pw + 1 + 'px', height: th + 'px', left: -pw / 2 + 'px', bottom: R - th * .3 + 'px', backgroundSize: `${sw}px ${th}px`, backgroundPosition: `${-(i * pw) % sw}px 0` });
      const s = make('div', 'pt-spoke'); s.style.transform = `rotate(${i * 360 / n}deg)`; s.append(t);
      orbit.append(s); spokes.push({ s, a: i * 2 * Math.PI / n, vis: true });
    }
  };

  const build = () => {
    orbit.textContent = ''; ground.textContent = ''; spokes.length = 0;
    tufts();
    for (const it of ITEMS) {
      const w = it.w * U, { b, hgt } = itemEl(it, w);
      b.style.bottom = R - hgt * SINK + (it.lift || 0) * U + 'px';
      const s = make('div', 'pt-spoke'); s.style.transform = `rotate(${it.a}deg)`; s.append(b);
      orbit.append(s); spokes.push({ s, a: it.a * Math.PI / 180, vis: true });
    }
    // As coisas da face: no referencial do disco (o centro do disco é (R, R)).
    for (const d of DECALS) {
      const w = d.w * U, { b, hgt } = itemEl(d, w);
      b.style.bottom = d.r * R - hgt * (d.sink || SINK) + 'px';
      const s = make('div', 'pt-spoke'); Object.assign(s.style, { left: R + 'px', top: R + 'px', transform: `rotate(${d.a}deg)` }); s.append(b);
      ground.append(s);
    }
  };

  // Céu: tiras da fotografia de nuvens (direita, espelho, direita, espelho…) e estrelas presas às tiras, para o céu também rodar, mais devagar.
  const STAR_N = 16;
  const rnd = (i, k) => { const x = Math.sin((i + 1) * k) * 43758.5453; return x - Math.floor(x); };
  const buildSky = () => {
    strip.textContent = '';
    TW = Math.round(H * 700 / 938);
    const n = 2 * Math.ceil((W + 2 * TW) / (2 * TW)) + 2;
    for (let i = 0; i < n; i++) { const t = make('div', 'pt-tile' + (i % 2 ? ' m' : '')); t.style.left = i * TW + 'px'; t.style.width = TW + 1 + 'px'; strip.append(t); }
    strip.style.width = n * TW + 'px';
    if (NIGHT) for (let k = 0, got = 0; got < STAR_N && k < 400; k++) {
      const x = rnd(k, 12.9898) * 2 * TW, y = H * (.05 + rnd(k, 78.233) * .36), s = 12 + rnd(k, 39.425) * 10;
      if (y < 70 && x % (2 * TW) < 120) continue; // longe do botão «Voltar»
      for (let rep = 0; rep * 2 * TW < n * TW; rep++) {
        const st = pic('estrela', 'pt-star'); Object.assign(st.style, { left: x + rep * 2 * TW + 'px', top: y + 'px', width: s + 'px', animationDelay: (-rnd(k, 5.13) * 4).toFixed(2) + 's' });
        strip.append(st);
      }
      got++;
    }
    const a = NIGHT ? 'lua' : 'sol', aw = U * (NIGHT ? .19 : .21);
    astro.src = src(a); Object.assign(astro.style, { width: aw + 'px', left: W * .74 - aw / 2 + 'px', top: H * .1 + 'px' });
  };

  // Nuvens ao longe: andam a um terço da velocidade da relva (parallax) e dão a volta ao ecrã.
  // Ficam por cima da nuvem (até ~30% da altura), para a silhueta dela nunca se confundir com uma nuvem de lã.
  const CLOUDS = [{ y: .13, w: .22, o: .7, x: .05, p: .14, n: 1 }, { y: .2, w: .3, o: .85, x: .62, p: .2, n: 2 }, { y: .27, w: .26, o: .9, x: .28, p: .26, n: 3 }, { y: .24, w: .2, o: .8, x: 1.05, p: .3, n: 4 }];
  const CLOUD_DIM = { 1: [520, 335], 2: [520, 325], 3: [520, 323], 4: [520, 316] };
  const clouds = [];
  const buildClouds = () => {
    cloudsBox.textContent = ''; clouds.length = 0;
    for (const [i, c] of CLOUDS.entries()) {
      const e = make('div', 'pt-cloud'), w = c.w * U * 1.2, [cw, ch] = CLOUD_DIM[c.n];
      const nvTop = TOP - U * .34 * 629 / 663 * .96, ht = w * ch / cw; // nunca encostada à cabeça da nuvem
      Object.assign(e.style, { width: w + 'px', height: ht + 'px', top: Math.max(H * .08, Math.min(H * c.y, nvTop - ht - H * .04)) + 'px', opacity: c.o });
      const inner = make('img', '', { src: `img/ilha/planeta/nuvem-feltro-${c.n}.webp`, alt: '', width: cw, height: ch, draggable: false, decoding: 'async' });
      inner.style.animationDelay = -i * 9 + 's'; e.append(inner);
      cloudsBox.append(e); clouds.push({ e, w, x: c.x * W, p: c.p });
    }
  };

  const layout = () => {
    W = innerWidth; H = innerHeight;
    U = Math.min(W, H * .6); // unidade das coisas: a largura num telemóvel; num iPad não deixa tudo gigante
    R = RK * U;
    TOP = H * .55; CX = W / 2; CY = TOP + R;
    Object.assign(planet.style, { left: CX - R + 'px', top: TOP + 'px', width: 2 * R + 'px', height: 2 * R + 'px' });
    Object.assign(orbit.style, { left: CX + 'px', top: CY + 'px' });
    Object.assign(rim.style, { left: CX + 'px', top: CY + 'px' });
    const nw = U * .34, nh = nw * 629 / 663;
    Object.assign(nv.style, { width: nw + 'px', left: CX - nw / 2 + 'px', top: TOP - nh * .96 + 'px' });
    build(); buildRim(); buildSky(); buildClouds();
    draw();
  };

  // Desenho: um só ângulo (theta) mexe a relva, as coisas, o céu e as nuvens; e o andar da nuvem.
  let walkP = 0, walkAmp = 0, lean = 0;
  const mod = (a, m) => ((a % m) + m) % m;
  const draw = () => {
    const deg = theta * 180 / Math.PI, rot = `rotate(${deg.toFixed(3)}deg)`;
    ground.style.transform = rot; orbit.style.transform = rot;
    const surf = theta * R; // quanto a relva andou, em píxeis no horizonte
    strip.style.transform = `translate3d(${(-2 * TW + mod(surf * .12, 2 * TW)).toFixed(1)}px,0,0)`;
    for (const c of clouds) { const span = W + 2 * c.w, x = mod(c.x + surf * c.p + c.w, span) - c.w; c.e.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; }
    // Só as coisas perto do cimo ficam visíveis (as de trás do planeta escondem-se: assim também se poupa trabalho).
    for (const sp of spokes) { const a = Math.abs(mod(sp.a + theta + Math.PI, 2 * Math.PI) - Math.PI), vis = a < 1.25; if (vis !== sp.vis) { sp.vis = vis; sp.s.style.visibility = vis ? '' : 'hidden'; } }
    const bob = Math.abs(Math.sin(walkP)) * walkAmp;
    walk.style.transform = walkAmp > .01 || Math.abs(lean) > .01 ? `translate3d(0,${(-bob * U * .025).toFixed(2)}px,0) rotate(${(lean + Math.sin(walkP * 2) * walkAmp * 1.5).toFixed(2)}deg)` : '';
  };

  // Arrastar: o ângulo segue o dedo (1:1 no horizonte); ao largar, continua com inércia e atrito suave.
  let drag = null, vel = 0, raf = 0, last = 0;
  const loop = t => {
    raf = 0;
    const dt = Math.min(48, last ? t - last : 16); last = t;
    if (!drag && vel) {
      theta += vel * dt;
      vel *= Math.exp(-dt / 420);
      if (Math.abs(vel) < 2e-6) vel = 0;
    }
    const moving = drag ? Math.abs(drag.v) > 1e-5 : Math.abs(vel) > 1e-5;
    const speed = Math.abs(drag ? drag.v : vel) * R; // px por ms
    if (!CALM) {
      walkAmp += ((moving ? Math.min(1, speed * 2.2 + .35) : 0) - walkAmp) * Math.min(1, dt / 120);
      lean += ((moving ? -Math.sign(drag ? drag.v : vel) * Math.min(6, speed * 9) : 0) - lean) * Math.min(1, dt / 160);
      walkP += speed * dt / (U * .06);
    }
    draw();
    if (drag || vel || walkAmp > .01 || Math.abs(lean) > .01) raf = requestAnimationFrame(loop);
    else { walkAmp = 0; lean = 0; draw(); last = 0; }
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  root.addEventListener('pointerdown', e => {
    if (e.target.closest('.pt-back') || drag) return;
    drag = { id: e.pointerId, x0: e.clientX, x: e.clientX, t: performance.now(), v: 0, moved: 0, target: e.target.closest('[data-name]') };
    vel = 0; root.setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const now = performance.now(), dx = e.clientX - drag.x, dt = Math.max(1, now - drag.t);
    drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.x0));
    if (drag.moved < 6) return;
    if (!root.classList.contains('drag')) { root.classList.add('drag'); hideLabel(); seenHint(); }
    theta += dx / R;
    drag.v = drag.v * .6 + (dx / R / dt) * .4; drag.x = e.clientX; drag.t = now;
    kick();
  });
  const end = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; root.classList.remove('drag');
    if (d.moved < 6) { if (d.target) tap(d.target); return; }
    // Se o dedo parou antes de largar, não há inércia.
    vel = CALM || performance.now() - d.t > 90 ? 0 : Math.max(-.004, Math.min(.004, d.v));
    kick();
  };
  root.addEventListener('pointerup', end);
  root.addEventListener('pointercancel', end);
  // Teclado: setas rodam o planeta um bocadinho.
  addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    vel = 0; theta += (e.key === 'ArrowLeft' ? 1 : -1) * (U * .3) / R; seenHint(); hideLabel(); draw();
  });

  // Tocar numa coisa: um saltinho e o nome por cima. Tocar na nuvem: fica contente (ou acorda, à noite).
  let labelT = 0, nvT = 0;
  const hideLabel = () => { label.classList.remove('on'); clearTimeout(labelT); };
  const tap = el => {
    if (el === nv) {
      nv.classList.remove('sleep'); nv.classList.remove('happy'); void nv.offsetWidth; nv.classList.add('happy');
      clearTimeout(nvT); nvT = setTimeout(() => { nv.classList.remove('happy'); if (NIGHT) nvT = setTimeout(() => nv.classList.add('sleep'), 3000); }, 2200);
    } else { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
    const r = el.getBoundingClientRect();
    label.textContent = el === nv && NIGHT ? 'A nuvem (estava a dormir)' : el.dataset.name;
    const x = Math.max(16 + label.offsetWidth / 2, Math.min(W - 16 - label.offsetWidth / 2, r.left + r.width / 2));
    label.style.setProperty('--lx', x + 'px'); label.style.setProperty('--ly', Math.max(60, r.top - 8) + 'px');
    label.classList.add('on'); clearTimeout(labelT); labelT = setTimeout(hideLabel, 2200);
  };
  for (const ev of ['animationend']) root.addEventListener(ev, e => { if (e.target.classList.contains('pop') && e.animationName === 'ptpop') e.target.classList.remove('pop'); });
  nv.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(nv); } });
  root.addEventListener('click', e => { const b = e.target.closest('.pt-it'); if (b && e.detail === 0) tap(b); }); // teclado (Enter/Espaço)

  // Dica da primeira vez: some ao primeiro arrastar ou ao fim de 6 s.
  const KEY = 'pn-planeta-dica';
  let hintT = 0;
  const seenHint = () => { hint.classList.remove('on'); clearTimeout(hintT); try { localStorage.setItem(KEY, '1'); } catch {} };
  let seen = false; try { seen = localStorage.getItem(KEY) === '1'; } catch {}
  if (!seen || Q.has('dica')) { setTimeout(() => hint.classList.add('on'), 600); hintT = setTimeout(() => hint.classList.remove('on'), 6600); }

  let rz = 0;
  addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(layout); });
  layout();
})();
