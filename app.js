(() => {
  const CFG = window.DiaryConfig, I18N = window.DiaryI18n, F = window.DiaryFoods, R = window.DiaryRecipes;
  const KEY = 'pn-food-diary';
  const $ = id => document.getElementById(id);

  // ---------- state ----------
  const detectLang = () => {
    const prefs = navigator.languages || [navigator.language || ''];
    for (const p of prefs) { const c = p.slice(0, 2).toLowerCase(); if (CFG.languages.includes(c)) return c; }
    return CFG.fallbackLanguage;
  };
  const DATE = /^\d{4}-\d{2}-\d{2}$/;
  const cleanLog = arr => (Array.isArray(arr) ? arr : []).filter(e => e && F.byId.has(e.food) && DATE.test(e.date)).map(e => ({
    id: String(e.id || Math.random().toString(36).slice(2)), food: e.food, date: e.date,
    like: [1, 0, -1].includes(e.like) ? e.like : null, reaction: !!e.reaction, checked: !!e.checked, note: String(e.note || '').slice(0, 300),
    meal: MEALS.includes(e.meal) ? e.meal : '', recipe: Number.isInteger(e.recipe) && R && R.list[e.recipe] ? e.recipe : null
  }));
  // Plano: dia -> números das receitas.
  const cleanPlan = p => {
    const out = {};
    if (p && typeof p === 'object') for (const [d, ids] of Object.entries(p)) {
      if (!DATE.test(d) || !Array.isArray(ids)) continue;
      const ok = [...new Set(ids)].filter(n => Number.isInteger(n) && R && R.list[n]).slice(0, 8);
      if (ok.length) out[d] = ok;
    }
    return out;
  };
  // Notas do dia: dia -> texto.
  const cleanNotes = n => {
    const out = {};
    if (n && typeof n === 'object') for (const [d, txt] of Object.entries(n)) if (DATE.test(d) && typeof txt === 'string' && txt.trim()) out[d] = txt.slice(0, 500);
    return out;
  };
  // Diário dos pais. O áudio de cada entrada fica à parte, no IndexedDB, com a mesma chave.
  const MEALS = ['breakfast', 'lunch', 'snack', 'dinner'];
  const METHODS = ['blw', 'spoon', 'both', 'unsure'];
  const GOALS = ['safe', 'allergens', 'meals', 'what', 'browse'];
  const MOODS = ['joy', 'proud', 'tender', 'laugh', 'tired', 'worry'];
  const cleanJournal = arr => (Array.isArray(arr) ? arr : []).filter(e => e && DATE.test(e.date)).slice(0, 500).map(e => ({
    id: String(e.id || 'j' + Math.random().toString(36).slice(2)), date: e.date, title: String(e.title || '').slice(0, 80),
    text: String(e.text || '').slice(0, 4000), audio: !!e.audio, secs: Math.max(0, Math.min(3600, Math.round(+e.secs || 0))),
    mood: MOODS.includes(e.mood) ? e.mood : '', photo: !!e.photo, at: /^\d\d:\d\d$/.test(e.at) ? e.at : '', book: e.book === 'parents' ? 'parents' : 'baby'
  }));
  // A ilha decorada pela mãe (ilha.js > DECO): o nome da ilha, os enfeites postos (sítio em frações do mapa, tamanho 0-2, virado, cor),
  // os objetos e marcos mudados de sítio, o que ela já viu na caixa (seen) e quantos enfeites a nuvem já anunciou (said).
  // `map: 2` = os sítios já são do mapa grande; os de antes (frações da ilha antiga, vista de frente) passam uma vez para o sítio
  // parecido do mapa (ilha.js > migrate); o que não tiver sítio volta para a caixa (enfeites) ou para casa (objetos da horta e marcos).
  const cleanDeco = d => {
    const I = window.DiaryIsle, o = d && typeof d === 'object' ? d : {}, num = (v, a, b) => Math.max(a, Math.min(b, Math.round((+v || 0) * 1000) / 1000));
    const old = o.map !== 2 && I, count = {};
    const items = (Array.isArray(o.items) ? o.items : []).filter(x => x && I && I.DECO[x.kind] && Number.isFinite(+x.x) && Number.isFinite(+x.y))
      .map(x => { if (!old) return x; const p = I.migrate(+x.x, +x.y, x.kind); return p ? { ...x, x: p[0], y: p[1] } : null; }).filter(Boolean)
      .filter(x => (count[x.kind] = (count[x.kind] || 0) + 1) <= I.DECO[x.kind].at.length).slice(0, I ? I.DECO_MAX : 0)
      .map(x => ({ id: String(x.id || 'd' + Math.random().toString(36).slice(2, 8)).slice(0, 16), kind: x.kind, x: num(x.x, 0, 1), y: num(x.y, 0, 1),
        s: [0, 1, 2].includes(x.s) ? x.s : 1, flip: !!x.flip, tint: I.DECO[x.kind].tint && [1, 2, 3].includes(x.tint) ? x.tint : 0 }));
    const homes = I ? { ...I.HOME, ...I.MARCO_SPOT } : {};
    const moved = Object.fromEntries(Object.entries(o.moved && typeof o.moved === 'object' ? o.moved : {})
      .filter(([k, v]) => k in homes && Array.isArray(v) && Number.isFinite(+v[0]) && Number.isFinite(+v[1]))
      .map(([k, v]) => [k, old ? I.migrate(+v[0], +v[1], k) : [+v[0], +v[1]]]).filter(([, v]) => v).map(([k, v]) => [k, [num(v[0], 0, 1), num(v[1], 0, 1)]]));
    const seen = Object.fromEntries(Object.entries(o.seen && typeof o.seen === 'object' ? o.seen : {}).filter(([k]) => I && I.DECO[k]).map(([k, v]) => [k, Math.max(0, Math.min(9, Math.round(+v || 0)))]));
    return { map: 2, name: String(o.name || '').replace(/\s+/g, ' ').trim().slice(0, I ? I.NAME_MAX : 24), items, moved, seen, said: Math.max(0, Math.min(99, Math.round(+o.said || 0))) };
  };
  const cleanBaby = b => ({
    id: String(b.id || ''), name: String(b.name || '').slice(0, 40), birth: DATE.test(b.birth) ? b.birth : '', log: cleanLog(b.log), plan: cleanPlan(b.plan), notes: cleanNotes(b.notes), journal: cleanJournal(b.journal),
    jmoods: Object.fromEntries(Object.entries(b.jmoods && typeof b.jmoods === 'object' ? b.jmoods : {}).filter(([d, m]) => /^\d{4}-\d\d-\d\d(\|p)?$/.test(d) && MOODS.includes(m))),
    method: METHODS.includes(b.method) ? b.method : '', premature: !!b.premature, eczema: !!b.eczema, diet: ['veg', 'vegan'].includes(b.diet) ? b.diet : '',
    avoid: (Array.isArray(b.avoid) ? b.avoid : []).filter(a => F.allergens.includes(a)),
    marcos: Array.isArray(b.marcos) ? b.marcos.filter(m => CFG.milestones.includes(m)) : null,
    sky: Math.max(0, Math.min(999, Math.round(+b.sky || 0))),
    // A ilha da nuvem: grupos já nascidos (pela ordem) e o que a mãe já viu (para o que é novo brotar uma vez).
    ilha: [...new Set(Array.isArray(b.ilha) ? b.ilha : [])].filter(g => window.DiaryIsle && g in window.DiaryIsle.GROUPS),
    ilhaVista: { g: Math.max(0, Math.round(+b.ilhaVista?.g || 0)), n: Math.max(0, Math.round(+b.ilhaVista?.n || 0)) },
    ilhaDeco: cleanDeco(b.ilhaDeco),
    prizes: (Array.isArray(b.prizes) ? b.prizes : []).filter(m => CFG.milestones.includes(m)),
    bought: { week: DATE.test(b.bought?.week) ? b.bought.week : '', lines: (Array.isArray(b.bought?.lines) ? b.bought.lines : []).filter(x => typeof x === 'string').slice(0, 300) }
  });
  // O bebé ativo fica acessível em state.baby e os seus registos em state.log (não são gravados em duplicado).
  const withCurrent = st => {
    const cur = () => st.babies.find(b => b.id === st.current) || st.babies[0];
    Object.defineProperty(st, 'baby', { get: cur, enumerable: false });
    Object.defineProperty(st, 'log', { get: () => cur().log, set: v => { cur().log = v; }, enumerable: false });
    return st;
  };
  const clean = raw => {
    const s = raw && typeof raw === 'object' ? raw : {};
    // Versões antigas guardavam um só bebé em s.baby e s.log.
    const source = Array.isArray(s.babies) && s.babies.length ? s.babies : [{ name: s.baby?.name, birth: s.baby?.birth, log: s.log }];
    const seen = new Set();
    const babies = source.slice(0, 6).map((b, i) => {
      const x = cleanBaby(b && typeof b === 'object' ? b : {});
      if (!x.id || seen.has(x.id)) x.id = 'b' + i + Math.random().toString(36).slice(2, 6);
      seen.add(x.id); return x;
    });
    return withCurrent({
      lang: CFG.languages.includes(s.lang) ? s.lang : detectLang(),
      onboarded: !!s.onboarded,
      goals: (Array.isArray(s.goals) ? s.goals : []).filter(g => GOALS.includes(g)), started: typeof s.started === 'boolean' ? s.started : null, hideStart: !!s.hideStart,
      since: DATE.test(s.since) ? s.since : '', inviteAt: Math.max(0, +s.inviteAt || 0),
      backupAt: Math.max(0, +s.backupAt || 0), backupAsk: Math.max(0, +s.backupAsk || 0), installAsk: Math.max(0, +s.installAsk || 0), installN: Math.max(0, Math.min(9, +s.installN || 0)), syncAsk: Math.max(0, +s.syncAsk || 0), shopHide: Math.max(0, +s.shopHide || 0),
      dots: { today: DATE.test(s.dots?.today) ? s.dots.today : '', meals: (Array.isArray(s.dots?.meals) ? s.dots.meals : []).filter(m => MEALS.includes(m)), progress: DATE.test(s.dots?.progress) ? s.dots.progress : '', settings: DATE.test(s.dots?.settings) ? s.dots.settings : '', stage: typeof s.dots?.stage === 'string' ? s.dots.stage.slice(0, 40) : '' },
      nuvemVoice: !!s.nuvemVoice,
      favFoods: [...new Set(Array.isArray(s.favFoods) ? s.favFoods : [])].filter(id => F.byId.has(id)),
      favRecipes: [...new Set(Array.isArray(s.favRecipes) ? s.favRecipes : [])].filter(n => Number.isInteger(n) && R && R.list[n]),
      babies, current: seen.has(s.current) ? s.current : babies[0].id
    });
  };
  const load = () => { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return clean(null); } };
  let state = load();
  // Se o dispositivo não deixar guardar (armazenamento cheio ou bloqueado), avisa em vez de falhar em silêncio.
  let saveWarned = false;
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); saveWarned = false; if (save.after) save.after(); if (save.sync) save.sync(); }
    catch { if (!saveWarned) { saveWarned = true; try { toast(t().saveFail); } catch { /* ainda sem interface */ } } }
  };
  // Pede ao browser para não apagar os registos quando precisar de espaço (não mostra nada à pessoa na maioria dos browsers).
  if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => {});
  // Instalação no ecrã principal: o Android/Chrome oferece um pedido próprio; no iPhone só há instruções.
  let installEvt = null;
  const isStandalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (tab === 'settings') render(); });
  window.addEventListener('appinstalled', () => { installEvt = null; if (tab === 'settings') render(); });

  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const todayIso = () => iso(new Date());
  let calFilter = 'all'; // all | new | reaction | note
  let calWide = false; // ecrã Hoje: false = só a semana do dia escolhido; true = o mês inteiro
  let calMonth = null; // mês aberto no calendário (AAAA-MM); null = o mês do dia escolhido
  let tab = 'today', day = todayIso(), query = '', rquery = '', rstage = null, rseg = 'list', planOffset = 0;
  // Receitas: originais em português; os outros idiomas vêm dos ficheiros recipes.<idioma>.js.
  const RX = window.DiaryRecipesI18n || {};
  const hasRecipes = () => !!R && (R.lang === state.lang || Array.isArray(RX[state.lang]));
  const rx = r => R.lang === state.lang ? r : Object.assign({}, r, RX[state.lang][r.id]);

  const t = () => I18N[state.lang];
  const fname = food => F.name(food, state.lang);
  const fmtDate = (s, opts) => new Intl.DateTimeFormat(state.lang, opts).format(parse(s));
  const countFor = id => state.log.filter(e => e.food === id).length;
  const ageMonths = () => {
    if (!state.baby.birth) return null;
    const b = parse(state.baby.birth), n = new Date();
    let m = (n.getFullYear() - b.getFullYear()) * 12 + n.getMonth() - b.getMonth();
    if (n.getDate() < b.getDate()) m--;
    return m >= 0 ? m : null;
  };

  // Perfil do bebé: alergias confirmadas e alimentação da família.
  const MEAT = ['chicken', 'turkey', 'beef', 'pork', 'lamb', 'rabbit'];
  const avoided = food => !!food.allergen && state.baby.avoid.includes(food.allergen);
  const dietOut = food => {
    const d = state.baby.diet;
    if (!d) return false;
    if (MEAT.includes(food.id) || food.allergen === 'fish' || food.allergen === 'shellfish') return true;
    return d === 'vegan' && (food.allergen === 'milk' || food.allergen === 'egg' || food.id === 'honey');
  };
  // Plano guiado. A REVER POR PROFISSIONAL DE SAÚDE: o ritmo vem de config.js > plan.
  // Os alimentos seguem a ordem de foods.js, alternando categorias; em cada semana entra, no máximo, um grupo de alergénio novo.
  const PLAN = Object.assign({ perWeek: 5, allergensFromWeek: 2, freeWeeks: 2 }, CFG.plan);
  const buildPath = () => {
    const pool = F.foods.filter(x => !avoided(x) && !dietOut(x));
    const main = pool.filter(x => !x.min12), q = {};
    for (const c of F.categories) q[c] = main.filter(x => x.cat === c);
    // Alimentos a puxar para o início da sua categoria (config.js > plan.early).
    for (const id of [...(PLAN.early || [])].reverse()) { const x = F.byId.get(id), l = x && q[x.cat], i = l ? l.indexOf(x) : -1; if (i > 1) { l.splice(i, 1); l.splice(1, 0, x); } }
    const pattern = ['veg', 'fruit', 'protein', 'grain', 'veg', 'fruit', 'dairy', 'herb', 'other'];
    const weeks = [], opened = new Set();
    let pi = 0, left = main.length;
    while (left) {
      const wk = [], allowAlg = weeks.length + 1 >= PLAN.allergensFromWeek;
      let newAlg = false, misses = 0;
      while (wk.length < PLAN.perWeek && left && misses < pattern.length) {
        const list = q[pattern[pi++ % pattern.length]];
        const i = list.findIndex(x => !x.allergen || (allowAlg && (opened.has(x.allergen) || !newAlg)));
        if (i < 0) { misses++; continue; }
        const x = list.splice(i, 1)[0];
        if (x.allergen && !opened.has(x.allergen)) { opened.add(x.allergen); newAlg = true; }
        wk.push(x); left--; misses = 0;
      }
      if (!wk.length) { for (const c of F.categories) wk.push(...q[c].splice(0)); left = 0; }
      weeks.push(wk);
    }
    const tried = new Set(state.log.map(e => e.food));
    const cur = weeks.findIndex(w => w.some(x => !tried.has(x.id)));
    return { weeks, late: pool.filter(x => x.min12), tried, cur, total: pool.length, done: pool.filter(x => tried.has(x.id)).length, excluded: F.foods.length - pool.length };
  };

  // ---------- tiny DOM helper (text is always set via textContent) ----------
  const el = (tag, props, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (k in n && k !== 'list') n[k] = v;
      else n.setAttribute(k, v);
    }
    for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) n.append(kid);
    return n;
  };
  // Ícones de traço (conteúdo estático, nunca texto do utilizador).
  const ICONS = {
    repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    today: '<path d="M4 10l8-6 8 6v10H4z"/>',
    foods: '<path d="M5 12l4 4 10-10"/>',
    progress: '<path d="M5 20V11M12 20V4M19 20v-6"/>',
    settings: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    more: '<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    photo: '<rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/>',
    journal: '<path d="M6 4h10a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2z"/><path d="M6 17a2 2 0 0 1 2-2h10M10 8h4"/>',
    note: '<path d="M6 4h9l3 3v13H6z"/><path d="M9 10h6M9 14h6"/>',
    check: '<path d="M5 12l4 4 10-10"/>',
    edit: '<path d="M4 20h4l11-11-4-4L4 16z"/><path d="M13 7l4 4"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    recipes: '<path d="M4 13h16a8 8 0 0 1-16 0z"/><path d="M15 9l5-5"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>'
  };
  ICONS.share = '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.4M8.3 13.2l7.4 4.4"/>';
  const icon = (name, size = 22) => {
    const n = el('span', { class: 'ico', 'aria-hidden': 'true' });
    n.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
    return n;
  };
  const toast = msg => { const b = $('toast'); b.textContent = msg; b.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => b.classList.remove('show'), 2200); };

  // ---------- sheet (dialog) ----------
  const sheet = $('sheet');
  // Fechar a folha: desce (220 ms, curva das gavetas do iPhone) e só depois fecha. Se outra folha abrir entretanto, a descida pára.
  const CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let sheetOut = null;
  const sheetShown = () => sheet.open && !sheetOut; // a folha a descer já conta como fechada
  const openSheet = (...kids) => {
    if (sheetOut) { const a = sheetOut; sheetOut = null; a.cancel(); sheet.style.transition = ''; sheet.style.transform = ''; }
    $('sheetBody').replaceChildren(...kids.flat(Infinity).filter(k => k != null && k !== false)); if (!sheet.open) sheet.showModal(); $('sheetBody').scrollTop = 0;
  };
  // Folhas do «Hoje» (calendário, dia, «Para ti hoje», mais): refazem-se quando o ecrã se redesenha, para não ficarem com dados antigos.
  let todaySheets = null, liveKey = '', liveMark = null, todayAdd = null;
  const openLive = k => {
    const kids = todaySheets && todaySheets[k] && todaySheets[k](); if (!kids) return;
    liveKey = k; liveMark = el('span', { hidden: true }); openSheet(liveMark, kids);
  };
  const liveSync = keep => {
    if (!liveMark || !liveMark.isConnected || !sheetShown()) { liveMark = null; return; }
    const kids = keep && todaySheets && todaySheets[liveKey] ? todaySheets[liveKey]() : null;
    if (!kids) { liveMark = null; closeSheet(); return; }
    const top = $('sheetBody').scrollTop; liveMark = el('span', { hidden: true });
    $('sheetBody').replaceChildren(liveMark, ...kids.flat(Infinity).filter(k => k != null && k !== false)); $('sheetBody').scrollTop = top;
  };
  const closeSheet = () => {
    if (!sheet.open || sheetOut) return;
    if (CALM || !sheet.animate) { sheet.close(); return; }
    const from = sheet.style.transform || 'translateY(0)';
    sheet.style.transition = 'none';
    const a = sheetOut = sheet.animate([{ transform: from }, { transform: 'translateY(100%)' }], { duration: 220, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'forwards' });
    try { sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-out', pseudoElement: '::backdrop', fill: 'forwards' }); } catch { /* sem animação do fundo */ }
    a.finished.then(() => { if (sheetOut !== a) return; sheetOut = null; sheet.close(); sheet.getAnimations({ subtree: true }).forEach(x => x.cancel()); sheet.style.transition = ''; sheet.style.transform = ''; }).catch(() => {});
  };
  sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
  sheet.addEventListener('cancel', e => { e.preventDefault(); closeSheet(); }); // tecla Esc: desce como o ✕
  // Fechar a folha arrastando para baixo: a partir da pega, ou de qualquer ponto quando o conteúdo está no topo.
  (() => {
    const body = $('sheetBody');
    let y0 = 0, x0 = 0, ok = false, drag = false, dy = 0, vy = 0, lastY = 0, lastT = 0;
    const reset = () => { sheet.style.transition = ''; sheet.style.transform = ''; };
    body.addEventListener('touchstart', e => {
      if (e.touches.length !== 1) { ok = false; return; }
      const tch = e.touches[0];
      y0 = lastY = tch.clientY; x0 = tch.clientX; dy = 0; vy = 0; lastT = performance.now(); drag = false;
      ok = body.scrollTop <= 0 || tch.clientY - body.getBoundingClientRect().top < 36;
    }, { passive: true });
    body.addEventListener('touchmove', e => {
      if (!ok) return;
      const tch = e.touches[0], mx = tch.clientX - x0;
      dy = tch.clientY - y0;
      if (!drag) {
        if (dy < 0 || Math.abs(mx) > Math.abs(dy)) { ok = false; return; }
        if (dy < 10) return;
        drag = true; sheet.style.transition = 'none';
      }
      e.preventDefault();
      const now = performance.now(); if (now > lastT) vy = (tch.clientY - lastY) / (now - lastT); lastY = tch.clientY; lastT = now;
      sheet.style.transform = `translateY(${Math.max(0, dy)}px)`;
    }, { passive: false });
    const end = () => {
      if (!drag) return;
      drag = false; ok = false;
      // Fecha se puxou bastante ou se foi um gesto rápido para baixo (velocidade em px/ms no fim do gesto).
      if (dy > 110 || (dy > 24 && vy > 0.5)) closeSheet();
      else { sheet.style.transition = 'transform .25s cubic-bezier(.32,.72,0,1)'; sheet.style.transform = ''; setTimeout(reset, 260); }
    };
    body.addEventListener('touchend', end);
    body.addEventListener('touchcancel', end);
    sheet.addEventListener('close', reset);
  })();
  const sheetHead = (emoji, title) => el('div', { class: 'sheethead' },
    el('h2', {}, title),
    el('button', { class: 'x', 'aria-label': t().close, onclick: closeSheet }, '✕'));

  // Ecrã vazio: a nuvem, pequena, ao lado da mensagem.
  const emptyNote = text => { const n = nuvemArt(); n.dataset.mood = 'care'; return el('div', { class: 'nvempty' }, el('span', { class: 'nvemptyart', 'aria-hidden': 'true' }, n), el('p', { class: 'muted' }, text)); };
  const likeLabel = v => v === 1 ? t().liked : v === 0 ? t().neutral : v === -1 ? t().disliked : '';

  const foodInfo = food => [
    food.allergen && el('p', { class: 'info' }, t().infoAllergen(t().allergenName[food.allergen])),
    food.min12 && el('p', { class: 'info' }, t().infoMin12),
    food.choke && el('p', { class: 'info' }, t().infoChoke)
  ];

  // Favoritos: alimentos (por id) e receitas (por número).
  const favBtn = (key, id) => {
    const on = () => state[key].includes(id);
    const b = el('button', { class: 'ghost favbtn', 'aria-pressed': String(on()), onclick: () => {
      state[key] = on() ? state[key].filter(x => x !== id) : [...state[key], id];
      save(); b.setAttribute('aria-pressed', String(on())); label.textContent = on() ? t().favOn : t().favAdd; render();
    } }, icon('heart', 18));
    const label = el('span', {}, on() ? t().favOn : t().favAdd);
    b.append(label);
    return b;
  };
  // Refeição sugerida pela hora do dia (só para poupar um toque).
  const mealNow = () => { const h = new Date().getHours(); return h < 11 ? 'breakfast' : h < 15 ? 'lunch' : h < 18 ? 'snack' : 'dinner'; };
  // Registo de um alimento: novo, ou edição de um registo existente (entry).
  const openLogForm = (food, date, meal, entry) => {
    let like = entry ? entry.like : null, m = entry ? entry.meal : (meal || mealNow());
    const likes = el('div', { class: 'likes', role: 'group', 'aria-label': t().howWasIt }, [1, 0, -1].map(v =>
      el('button', { type: 'button', 'aria-pressed': String(like === v), onclick: e => {
        like = like === v ? null : v;
        [...likes.children].forEach(b => b.setAttribute('aria-pressed', 'false'));
        if (like !== null) e.currentTarget.setAttribute('aria-pressed', 'true');
      } }, likeLabel(v))));
    const meals = el('div', { class: 'chips', role: 'group', 'aria-label': t().mealLabel, style: 'margin-top:8px' }, MEALS.map(v =>
      el('button', { type: 'button', class: 'chip', 'aria-pressed': String(m === v), onclick: e => {
        m = m === v ? '' : v;
        [...meals.children].forEach(b => b.setAttribute('aria-pressed', 'false'));
        if (m) e.currentTarget.setAttribute('aria-pressed', 'true');
      } }, t().meals[v])));
    const reaction = el('input', { type: 'checkbox', checked: !!(entry && entry.reaction) });
    const note = el('textarea', { rows: 2, maxLength: 300, value: entry ? entry.note : '' });
    openSheet(
      sheetHead('', fname(food)),
      el('p', { class: 'muted' }, fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long' })),
      !entry && foodInfo(food),
      el('h3', { class: 'sub' }, t().mealLabel), meals,
      el('h3', { class: 'sub' }, t().howWasIt), likes,
      el('label', { class: 'check' }, reaction, t().suspectReaction),
      el('label', { class: 'field' }, t().note, note),
      el('div', { class: 'btnrow' },
        el('button', { class: 'ghost', onclick: closeSheet }, t().cancel),
        el('button', { class: 'primary', onclick: () => {
          if (entry) Object.assign(entry, { like, meal: m, reaction: reaction.checked, checked: entry.checked || reaction.checked, note: note.value.trim() });
          else state.log.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), food: food.id, date, like, reaction: reaction.checked, checked: reaction.checked, note: note.value.trim(), meal: m });
          save(); closeSheet(); render();
        } }, t().save)));
  };

  // Como servir por idade: textos em serve.<idioma>.js.
  const SERVE = window.DiaryServe || {};
  const SERVE_STAGES = [6, 9, 12];
  const INFO = window.DiaryFoodInfo || {}, SERVE_PHOTOS = window.DiaryServePhotos || {};
  const foodFacts = food => {
    const info = (INFO[state.lang] || {})[food.id];
    return el('div', { class: 'facts' },
      el('span', { class: 'badge' }, t().fromAge(food.min12 ? 12 : 6)),
      food.allergen && el('span', { class: 'badge warn' }, t().badgeAllergen(t().allergenName[food.allergen])),
      info ? el('span', { class: 'badge choke-' + info.choke[0] }, t().chokeLevel[info.choke[0]]) : (food.choke && el('span', { class: 'badge warn' }, t().badgeChoke)),
      info && el('p', { class: 'chokeline' }, info.choke[1]));
  };
  const foodExtras = food => {
    const info = (INFO[state.lang] || {})[food.id];
    return info ? [
      el('h3', { class: 'sub' }, t().nutriTitle), el('div', { class: 'badges' }, info.nutri.map(x => el('span', { class: 'badge nutri' }, x))),
      el('h3', { class: 'sub' }, t().tipTitle), el('p', { class: 'tipline' }, info.tip)] : null;
  };
  // Sugestões da loja: só nos idiomas e nos sítios definidos em config.js > shop.
  const SHOP = CFG.shop || {};
  const shopOn = () => !!SHOP.enabled && (SHOP.languages || []).includes(state.lang);
  const shopUrl = (h, camp) => SHOP.base + h + (SHOP.utm ? `?${SHOP.utm}&utm_campaign=${camp || 'app'}` : '');
  const shopLink = h => el('a', { class: 'shoplink', href: shopUrl(h), target: '_blank', rel: 'noopener' }, el('span', {}, (SHOP.names || {})[h] || h), el('span', { 'aria-hidden': 'true' }, '›'));
  // Cartão «Para esta fase» no Hoje: 3 artigos da fase do bebé, que rodam de semana para semana. «Agora não» esconde-o 14 dias.
  const phaseKey = () => { const a = ageMonths(); return a === null || a < 7 ? 6 : a < 9 ? 7 : 9; };
  const phaseCard = () => {
    if (!shopOn() || !SHOP.phases || Date.now() - state.shopHide < 14 * 864e5) return null;
    const k = phaseKey(), list = (SHOP.phases[k] || []).filter(h => SHOP.images && SHOP.images[h]);
    if (!list.length) return null;
    const week = Math.floor(Date.now() / (7 * 864e5)), pick = Array.from({ length: Math.min(3, list.length) }, (_, i) => list[(week + i) % list.length]);
    return el('div', { class: 'card phase' },
      el('p', { class: 'eyebrow' }, t().shopTitle), el('h2', {}, t().phaseTitle[k]),
      el('div', { class: 'ptiles' }, pick.map(h => el('a', { class: 'ptile', href: shopUrl(h, 'fase-' + k), target: '_blank', rel: 'noopener' },
        el('img', { src: SHOP.imageBase + SHOP.images[h] + '&width=300', alt: '', width: 300, height: 300, loading: 'lazy' }),
        el('span', {}, (SHOP.names || {})[h] || h)))),
      el('div', { class: 'phasefoot' }, el('p', { class: 'fine' }, t().shopSugNote),
        el('button', { class: 'linkish', onclick: () => { state.shopHide = Date.now(); save(); render(); } }, t().notNow)));
  };
  // Livro de receitas: loja na língua da app (/en/, /es/ quando existem) e com UTM para medir as vendas que vêm da app.
  const bookUrl = () => {
    const u = new URL(R.book.url);
    if (state.lang !== 'pt') u.pathname = `/${state.lang}${u.pathname}`;
    return u.href + (SHOP.utm ? `?${SHOP.utm}&utm_campaign=livro-receitas` : '');
  };
  const shopBlock = handles => shopOn() && handles && handles.length ? el('div', { class: 'shopbox' },
    el('p', { class: 'eyebrow' }, t().shopTitle), handles.map(shopLink), el('p', { class: 'fine' }, t().shopSugNote)) : null;
  const serveSection = food => {
    const lines = (SERVE[state.lang] || {})[food.id];
    if (!lines) return null;
    const age = ageMonths(), now = age === null ? -1 : age >= 12 ? 2 : age >= 9 ? 1 : 0;
    return [el('h3', { class: 'sub' }, t().serveTitle),
      el('div', { class: 'serve' }, lines.map((txt, i) => el('div', { class: 'srow' + (i === now ? ' now' : '') },
        el('span', { class: 'sage' }, t().stage(SERVE_STAGES[i]), i === now && el('b', {}, t().serveNow)),
        SERVE_PHOTOS[`${food.id}-${SERVE_STAGES[i]}`] && el('img', { class: 'sphoto', src: SERVE_PHOTOS[`${food.id}-${SERVE_STAGES[i]}`], alt: '', loading: 'lazy', width: 640, height: 640 }),
        el('p', {}, txt)))),
      el('p', { class: 'fine', style: 'margin-top:8px' }, t().serveNote),
      shopOn() && SHOP.serve && SHOP.serve[SERVE_STAGES[Math.max(0, now)]] ? el('p', { class: 'shopline' }, t().shopServe + ' ', shopLink(SHOP.serve[SERVE_STAGES[Math.max(0, now)]])) : null];
  };
  const openFoodDetail = food => {
    const hist = state.log.filter(e => e.food === food.id).sort((a, b) => b.date.localeCompare(a.date));
    const withFood = hasRecipes() ? R.list.filter(r => r.foods.includes(food.id)) : [];
    openSheet(
      FOOD_PHOTOS[food.id] && foodArt(food, 'hero'),
      sheetHead('', fname(food)),
      el('p', { class: 'muted' }, `${t().cat[food.cat]} · ${hist.length ? t().triedTimes(hist.length) : t().notTried}`),
      avoided(food) && el('p', { class: 'info warnbox' }, t().avoidWarn(t().allergenName[food.allergen])),
      !avoided(food) && dietOut(food) && el('p', { class: 'info' }, t().dietNote),
      foodFacts(food),
      el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: () => openLogForm(food, todayIso()) }, t().logThis), favBtn('favFoods', food.id)),
      serveSection(food),
      food.allergen && [el('p', { class: 'info' }, t().infoAllergen(t().allergenName[food.allergen])), el('p', { class: 'fine', style: 'margin-top:6px' }, t().allergenKeep),
        el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: () => { closeSheet(); tab = 'allergens'; render(); window.scrollTo(0, 0); } }, t().algTitle))],
      foodExtras(food),
      hist.length ? [el('h3', { class: 'sub' }, t().history), el('div', { class: 'card' }, hist.map(e => entryRow(e, true)))] : null,
      withFood.length ? [el('h3', { class: 'sub' }, t().recipesWith), el('div', { class: 'rlist' }, withFood.map(recipeRow))] : null);
  };

  // Escolher a refeição e, depois, os alimentos (vários de uma vez).
  const openMealPick = date => openSheet(sheetHead('', t().mealPick), el('p', { class: 'muted' }, fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long' })),
    el('div', { class: 'addopts' }, MEALS.map(m => el('button', { class: 'addopt', onclick: () => openPicker(date, m) }, icon('recipes', 22),
      el('span', {}, el('b', {}, t().meals[m]), el('span', { class: 'muted' }, mealLine(date, m) || t().mealEmpty))))));
  const mealLine = (date, m) => state.log.filter(e => e.date === date && e.meal === m).map(e => fname(F.byId.get(e.food))).join(', ');
  // Junta alimentos a uma refeição, sem repetir os que já lá estão. Devolve quantos entraram.
  const addFoods = (date, meal, ids, recipe) => {
    const have = new Set(state.log.filter(e => e.date === date && e.meal === meal).map(e => e.food)), stamp = Date.now().toString(36);
    const fresh = [...new Set(ids)].filter(id => !have.has(id));
    fresh.forEach((id, i) => state.log.push({ id: stamp + i + Math.random().toString(36).slice(2, 6), food: id, date, like: null, reaction: false, checked: false, note: '', meal, recipe: recipe ?? null }));
    save(); return fresh.length;
  };
  let pickMode = 'foods', pickCat = '';
  // Alimentos dados nos últimos 14 dias (até ao dia escolhido), do mais recente para o mais antigo.
  const recentFoods = date => {
    const from = iso(new Date(parse(date).getTime() - 14 * 864e5)), seen = new Set();
    state.log.filter(e => e.date <= date && e.date >= from).sort((a, b) => b.date.localeCompare(a.date)).forEach(e => seen.add(e.food));
    return [...seen].filter(id => F.byId.has(id)).slice(0, 12);
  };
  // Atalhos de um toque numa refeição vazia: repetir o que comeu na véspera, ou confirmar a receita planeada.
  const quickMeal = (date, m) => {
    const prev = iso(new Date(parse(date).getTime() - 864e5));
    const before = state.log.filter(e => e.date === prev && e.meal === m);
    const done = new Set(state.log.filter(e => e.date === date && e.recipe !== null).map(e => e.recipe));
    const plan = hasRecipes() ? planFor(date).find(r => r.meals.includes(m) && !done.has(r.id) && r.foods.length) : null;
    const out = [];
    if (plan) out.push(el('button', { class: 'quick', onclick: () => { const n = addFoods(date, m, plan.foods, plan.id); render(); toast(t().mealAdded(n, t().meals[m])); } },
      icon('check', 16), el('span', {}, el('b', {}, t().planDone), ' · ', rx(plan).t)));
    if (before.length) out.push(el('button', { class: 'quick', onclick: () => {
      let n = 0; const byRecipe = new Map();
      before.forEach(e => { const k = e.recipe === null ? 'x' : e.recipe; byRecipe.set(k, [...(byRecipe.get(k) || []), e.food]); });
      for (const [k, ids] of byRecipe) n += addFoods(date, m, ids, k === 'x' ? undefined : k);
      render(); toast(t().mealAdded(n, t().meals[m]));
    } }, icon('repeat', 16), el('span', {}, el('b', {}, t().sameYesterday), ' · ', [...new Set(before.map(e => fname(F.byId.get(e.food))))].join(', '))));
    return out.length ? el('div', { class: 'quicks' }, out) : null;
  };
  // Uma linha da lista de alimentos (foto, nome, coração, «novo», alergénio e o visto): marca e desmarca no conjunto `picked`.
  const pickRow = (x, picked) => el('button', { class: 'pickrow', role: 'checkbox', 'aria-checked': String(picked.has(x.id)),
    'aria-label': `${fname(x)}${x.allergen ? ', ' + t().allergenBadge : ''}${avoided(x) ? ', ' + t().avoidMark : ''}`,
    onclick: e => { picked.has(x.id) ? picked.delete(x.id) : picked.add(x.id); e.currentTarget.setAttribute('aria-checked', String(picked.has(x.id))); } },
    foodArt(x, 'pthumb'),
    el('span', { class: 'pname' }, fname(x), state.favFoods.includes(x.id) && el('span', { class: 'pfav', 'aria-hidden': 'true' }, icon('heart', 14)), countFor(x.id) ? null : el('span', { class: 'newtag' }, t().newTag)),
    x.allergen && el('span', { class: 'palg' }, el('i', {}), t().allergenShort),
    el('span', { class: 'pbox', 'aria-hidden': 'true' }, icon('check', 16)));
  const openPicker = (date, meal) => {
    if (!meal) return openMealPick(date);
    if (!hasRecipes()) pickMode = 'foods';
    const picked = new Set(), rpicked = new Set(), list = el('div', {});
    let q = '', allRecipes = false;
    const total = () => new Set([...picked, ...[...rpicked].flatMap(n => R.list[n].foods)]).size;
    const addBtn = el('button', { class: 'primary', disabled: true, onclick: () => {
      let n = 0;
      for (const r of rpicked) n += addFoods(date, meal, R.list[r].foods, r);
      n += addFoods(date, meal, [...picked]);
      closeSheet(); render(); toast(t().mealAdded(n, t().meals[meal]));
    } }, t().addN(0));
    const sync = () => { addBtn.disabled = !total(); addBtn.textContent = t().addN(total()); };
    const fill = () => {
      const ql = q.toLowerCase();
      if (pickMode === 'recipes') {
        // Sem pesquisa, só as receitas próprias desta refeição; a pesquisa e "ver todas" mostram as restantes.
        const all = eligible().filter(r => r.foods.length), fit = all.filter(r => r.meals.includes(meal));
        const narrowed = !ql && !allRecipes && fit.length > 0 && fit.length < all.length;
        const items = ql ? all.filter(r => rx(r).t.toLowerCase().includes(ql)) : narrowed ? fit : all;
        list.className = 'rlist'; cats.hidden = true;
        list.replaceChildren(...(items.length ? items.map(r => el('button', { class: 'recipe rpick', 'aria-pressed': String(rpicked.has(r.id)),
          onclick: e => { rpicked.has(r.id) ? rpicked.delete(r.id) : rpicked.add(r.id); e.currentTarget.setAttribute('aria-pressed', String(rpicked.has(r.id))); sync(); } },
          recipeArt(r, 'thumb'), el('span', { class: 'rtxt' }, el('span', { class: 'rname' }, rx(r).t), el('span', { class: 'muted' }, r.foods.map(id => fname(F.byId.get(id))).join(', '))),
          el('span', { class: 'obtick', 'aria-hidden': 'true' }, icon('check', 16)))) : [el('p', { class: 'muted' }, t().recipesEmpty)]),
          ...(narrowed ? [el('button', { class: 'linkish', style: 'align-self:center', onclick: () => { allRecipes = true; fill(); } }, t().recipesShowAll)] : []));
        return;
      }
      const fav = x => state.favFoods.includes(x.id) ? 0 : 1;
      // Sem pesquisa, mostra só a categoria escolhida; a pesquisa procura em todas.
      const items = ql ? F.foods.filter(x => fname(x).toLowerCase().includes(ql)).sort((x, y) => fav(x) - fav(y))
        : pickCat === 'recent' ? recent.map(id => F.byId.get(id)) : pickCat === 'fav' ? F.foods.filter(x => !fav(x)) : F.foods.filter(x => x.cat === pickCat);
      cats.hidden = !!ql;
      list.className = 'picklist';
      list.replaceChildren(...(items.length ? items.map(x => pickRow(x, picked)) : [emptyNote(t().noResults)]));
      list.onclick = e => { if (e.target.closest && e.target.closest('.pickrow')) sync(); };
    };
    const input = el('input', { class: 'search', type: 'search', 'aria-label': t().search, oninput: e => { q = e.target.value; fill(); } });
    const recent = recentFoods(date);
    const catIds = [...(recent.length ? ['recent'] : []), ...(state.favFoods.length ? ['fav'] : []), ...F.categories];
    if (recent.length) pickCat = 'recent'; else if (!catIds.includes(pickCat)) pickCat = catIds[0];
    const cats = el('div', { class: 'chips catstrip', role: 'group', 'aria-label': t().byCategory }, catIds.map(c => el('button', { class: 'chip', 'aria-pressed': String(pickCat === c), onclick: () => {
      pickCat = c; [...cats.children].forEach((b, i) => b.setAttribute('aria-pressed', String(catIds[i] === c))); fill();
      // Se a lista já estava deslocada, volta ao início da nova categoria.
      const gap = list.getBoundingClientRect().top - cats.getBoundingClientRect().bottom; if (gap < 0) document.getElementById('sheetBody').scrollTop += gap;
    } }, c === 'recent' ? t().recentFoods : c === 'fav' ? t().favs : t().cat[c])));
    const hint = el('p', { class: 'muted' });
    const modes = hasRecipes() ? el('div', { class: 'chips seg two', role: 'group', style: 'margin-top:12px' }, [['foods', t().tabFoods], ['recipes', t().tabRecipes]].map(([id, label]) =>
      el('button', { class: 'chip', 'aria-pressed': String(pickMode === id), onclick: () => { pickMode = id; setMode(); } }, label))) : null;
    const setMode = () => {
      if (modes) [...modes.children].forEach((b, i) => b.setAttribute('aria-pressed', String((i ? 'recipes' : 'foods') === pickMode)));
      hint.textContent = pickMode === 'recipes' ? t().pickRecipesHint : t().pickFoodsHint;
      input.placeholder = pickMode === 'recipes' ? t().searchRecipes : t().search;
      input.value = q = ''; fill(); cats.hidden = pickMode === 'recipes';
    };
    setMode();
    openSheet(sheetHead('', t().meals[meal]), modes, hint, input, cats, list, el('div', { class: 'pickbar' }, addBtn));
  };
  // Registar uma receita inteira numa refeição de hoje.
  const openRecipeLog = r => openSheet(sheetHead('', t().mealPick), el('p', { class: 'muted' }, rx(r).t),
    el('div', { class: 'addopts' }, MEALS.map(m => el('button', { class: 'addopt', onclick: () => { const n = addFoods(todayIso(), m, r.foods, r.id); closeSheet(); render(); toast(t().mealAdded(n, t().meals[m])); } },
      icon('recipes', 22), el('span', {}, el('b', {}, t().meals[m]), el('span', { class: 'muted' }, mealLine(todayIso(), m) || t().mealEmpty))))));

  // ---------- pieces ----------
  // Imagem do alimento: a foto, se existir; senão um quadrado com a inicial.
  const FOOD_PHOTOS = window.DiaryFoodPhotos || {};
  const foodArt = (food, cls) => {
    const box = el('span', { class: 'art ' + cls, 'aria-hidden': 'true' });
    if (FOOD_PHOTOS[food.id]) box.append(el('img', { src: FOOD_PHOTOS[food.id], alt: '', loading: 'lazy', width: 640, height: 640 }));
    else box.append(el('span', { class: 'initial' }, fname(food).charAt(0)));
    return box;
  };
  // Cartão com foto, para o ecrã Alimentos.
  const foodTile = food => {
    const n = countFor(food.id);
    return el('button', { class: 'tile' + (n ? ' tried' : ''), onclick: () => openFoodDetail(food),
      'aria-label': `${fname(food)}${food.allergen ? ', ' + t().allergenBadge : ''}${avoided(food) ? ', ' + t().avoidMark : ''}, ${n ? t().triedTimes(n) : t().notTried}` },
      foodArt(food, 'tileart'),
      avoided(food) && el('span', { class: 'avoidmark', 'aria-hidden': 'true' }, '!'),
      n ? el('span', { class: 'tick', 'aria-hidden': 'true' }, icon('check', 14), n > 1 ? String(n) : null) : null,
      el('span', { class: 'tname' }, food.allergen && el('span', { class: 'dot', title: t().allergenBadge }), fname(food)));
  };
  const foodCard = (food, onclick) => {
    const n = countFor(food.id);
    return el('button', { class: 'food' + (n ? ' tried' : ''), onclick,
      'aria-label': `${fname(food)}${food.allergen ? ', ' + t().allergenBadge : ''}, ${n ? t().triedTimes(n) : t().notTried}` },
      food.allergen && el('span', { class: 'dot', title: t().allergenBadge }),
      fname(food),
      n > 1 ? el('span', { class: 'count' }, String(n)) : null);
  };

  const entryRow = (e, showDate) => {
    const food = F.byId.get(e.food);
    return el('div', { class: 'entry' },
      !showDate && foodArt(food, 'ethumb'),
      el('div', { class: 'body' },
        el('div', { class: 'name' }, showDate ? fmtDate(e.date, { day: 'numeric', month: 'short', year: 'numeric' }) : fname(food)),
        e.like !== null && el('div', { class: 'muted' }, likeLabel(e.like)),
        !showDate && e.recipe != null && hasRecipes() && el('div', { class: 'fromrecipe' }, t().fromRecipe(rx(R.list[e.recipe]).t)),
        e.note && el('div', { class: 'note' }, e.note),
        e.reaction && el('span', { class: 'flag' }, t().reactionFlag)),
      !showDate && el('button', { class: 'del', 'aria-label': `${t().edit}: ${fname(food)}`, onclick: () => openLogForm(food, e.date, e.meal, e) }, icon('edit', 20)),
      el('button', { class: 'del', 'aria-label': `${t().remove}: ${fname(food)}`, onclick: () => {
        state.log = state.log.filter(x => x.id !== e.id); save();
        if (sheetShown()) openFoodDetail(food);
        render();
      } }, icon('trash', 20)));
  };

  // ---------- subscrição ----------
  // Quem pagou só pode ser confirmado por um servidor. Até existir, entitled fica a false e,
  // com enforce desligado em config.js, tudo está desbloqueado (modo de teste).
  const SUB = Object.assign({ enabled: false, enforce: false }, CFG.subscription);
  let entitled = false;

  // ---------- conta (conta de cliente da loja Shopify) ----------
  // Início de sessão OAuth com PKCE, sem segredo. A app guarda os tokens neste dispositivo e lê as encomendas
  // da própria pessoa para saber se comprou o Premium. A verificação é feita no dispositivo: serve para
  // reconhecer quem comprou, não é uma barreira contra quem altere os dados do browser.
  // ---------- origem da visita (utm) ----------
  // Guarda utm_source / utm_medium / utm_campaign da visita que trouxe a pessoa (só no telemóvel, «pn-utm»).
  // Fica a primeira origem; uma origem nova só a substitui passados 30 dias. Quando a pessoa entra com a conta,
  // a app grava-a na ficha de cliente da loja (metafields petit_app.*), para contar contas por campanha sem pixel.
  const UTM_KEY = 'pn-utm';
  const utmClean = v => String(v || '').replace(/[^\w .\-|+:]/g, '').trim().slice(0, 100);
  let utm = (() => { try { return JSON.parse(localStorage.getItem(UTM_KEY)) || null; } catch { return null; } })();
  (() => {
    const q = new URLSearchParams(location.search), s = utmClean(q.get('utm_source'));
    if (!s) return;
    if (utm && utm.d && Date.now() - new Date(utm.d).getTime() < 30 * 864e5) return;
    utm = { s, m: utmClean(q.get('utm_medium')), c: utmClean(q.get('utm_campaign')), d: new Date().toISOString().slice(0, 10) };
    try { localStorage.setItem(UTM_KEY, JSON.stringify(utm)); } catch { /* sem armazenamento */ }
  })();

  // ---------- medição dos anúncios (pixel da Meta) ----------
  // Nada é carregado nem enviado antes de a pessoa aceitar no aviso («pn-consent» = yes/no). Pode mudar nas Definições.
  // Os dados do diário nunca vão para o pixel: só três acontecimentos (visita, conta criada, Premium aberto).
  const PIX = Object.assign({ enabled: false, id: '' }, CFG.pixel);
  const CONSENT_KEY = 'pn-consent';
  const consent = () => { try { return localStorage.getItem(CONSENT_KEY) || ''; } catch { return ''; } };
  const pixOn = () => !!PIX.enabled && !!PIX.id && consent() === 'yes';
  let pixLoaded = false;
  const pixLoad = () => {
    if (pixLoaded || !pixOn()) return;
    pixLoaded = true;
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', PIX.id);
    window.fbq('track', 'PageView');
  };
  const pixTrack = (ev, data) => { if (!pixOn()) return; pixLoad(); try { window.fbq('track', ev, data || {}); } catch { /* sem pixel */ } };
  const setConsent = v => {
    try { localStorage.setItem(CONSENT_KEY, v); } catch { /* sem armazenamento */ }
    if (v === 'yes') pixLoad();
    else if (pixLoaded) location.reload(); // retirar o consentimento: recarrega sem o pixel
  };
  // Primeiros passos de uso (sem dados pessoais nem do diário): «Lead» quando o perfil do bebé fica criado pela
  // primeira vez (fim do arranque) e «PrimeiroRegisto» (evento personalizado) com o primeiro alimento ou refeição.
  // Cada um só uma vez por telemóvel («pn-pix-first»). Quem já usava a app antes desta versão fica marcado sem enviar nada.
  const FIRST_KEY = 'pn-pix-first';
  const firsts = (() => { try { return JSON.parse(localStorage.getItem(FIRST_KEY)) || {}; } catch { return {}; } })();
  const hasLog = () => (state.babies || []).some(b => b && b.log && b.log.length);
  const firstMark = k => { firsts[k] = 1; try { localStorage.setItem(FIRST_KEY, JSON.stringify(firsts)); } catch { /* sem armazenamento */ } };
  if (!firsts.lead && state.onboarded) firstMark('lead');
  if (!firsts.reg && hasLog()) firstMark('reg');
  const pixCustom = ev => { if (!pixOn()) return; pixLoad(); try { window.fbq('trackCustom', ev); } catch { /* sem pixel */ } };
  save.after = () => {
    if (!firsts.lead && state.onboarded) { firstMark('lead'); pixTrack('Lead', { content_name: 'perfil-bebe' }); }
    if (!firsts.reg && state.onboarded && hasLog()) { firstMark('reg'); pixCustom('PrimeiroRegisto'); }
  };
  const consentBar = () => {
    const old = $('consent');
    if (!PIX.enabled || !PIX.id || consent()) { if (old) old.remove(); document.body.classList.remove('consent-open'); return; }
    if (old) return;
    const bar = el('div', { id: 'consent', class: 'consent', role: 'region', 'aria-label': t().consentTitle },
      el('p', {}, el('strong', {}, t().consentTitle), ' ', t().consentText, ' ',
        el('button', { class: 'linkish', onclick: () => openLegal('privacy') }, t().consentMore)),
      el('div', { class: 'consentbtns' },
        el('button', { class: 'ghost', onclick: () => { setConsent('no'); consentBar(); } }, t().consentNo),
        el('button', { class: 'ghost', onclick: () => { setConsent('yes'); consentBar(); } }, t().consentYes)));
    document.body.append(bar);
    document.body.classList.add('consent-open');
  };
  const consentCard = () => PIX.enabled && PIX.id ? el('div', { class: 'card' }, el('h2', {}, t().consentTitle),
    el('p', { class: 'muted' }, t().consentText),
    el('label', { class: 'check' }, el('input', { type: 'checkbox', checked: consent() === 'yes', onchange: e => { setConsent(e.target.checked ? 'yes' : 'no'); toast(e.target.checked ? t().consentOn : t().consentOff); } }), t().consentLabel)) : null;

  const ACC = Object.assign({ enabled: false }, CFG.account);
  const ACC_KEY = 'pn-account', OAUTH_KEY = 'pn-oauth';
  let acc = (() => { try { return JSON.parse(localStorage.getItem(ACC_KEY)) || {}; } catch { return {}; } })();
  const accSave = () => { try { localStorage.setItem(ACC_KEY, JSON.stringify(acc)); } catch { /* sem armazenamento */ } };
  const accOn = () => !!ACC.enabled && !!ACC.clientId && !!window.crypto && !!crypto.subtle;
  const signedIn = () => !!acc.refresh || (!!acc.access && acc.expires > Date.now());
  const syncEntitled = () => { entitled = !!acc.until && acc.until > Date.now(); };
  syncEntitled();
  const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const rand = n => b64url(crypto.getRandomValues(new Uint8Array(n)));
  // opts.news: a pessoa marcou a caixa das dicas por email. opts.ob: passo das boas-vindas a que voltar.
  const accSignIn = async (opts = {}) => {
    const verifier = rand(32), state = rand(16), nonce = rand(16);
    const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    // localStorage e não sessionStorage: no iPhone, a app instalada pode voltar do início de sessão noutro contexto.
    localStorage.setItem(OAUTH_KEY, JSON.stringify({ verifier, state, nonce, at: Date.now(), news: !!opts.news, ob: Number.isInteger(opts.ob) ? opts.ob : null }));
    const u = new URL(ACC.authorize);
    for (const [k, v] of Object.entries({ client_id: ACC.clientId, response_type: 'code', redirect_uri: ACC.redirect, scope: ACC.scope, state, nonce, code_challenge: challenge, code_challenge_method: 'S256' })) u.searchParams.set(k, v);
    location.href = u.toString();
  };
  const accToken = async params => {
    const res = await fetch(ACC.token, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(Object.assign({ client_id: ACC.clientId }, params)) });
    if (!res.ok) { const e = new Error('token'); e.status = res.status; throw e; }
    const j = await res.json();
    acc.access = j.access_token; acc.expires = Date.now() + (j.expires_in || 3600) * 1000 - 60000;
    if (j.refresh_token) acc.refresh = j.refresh_token;
    if (j.id_token) acc.idToken = j.id_token;
    accSave();
  };
  const accForget = () => { acc = {}; accSave(); syncEntitled(); };
  const accAccess = async () => {
    if (acc.access && acc.expires > Date.now()) return acc.access;
    if (!acc.refresh) throw new Error('signed-out');
    try { await accToken({ grant_type: 'refresh_token', refresh_token: acc.refresh }); }
    catch (e) { if (e.status === 400 || e.status === 401) accForget(); throw e; } // sessão revogada ou expirada
    return acc.access;
  };
  const accGraphql = async (query, variables) => {
    if (!acc.api) { acc.api = ACC.graphql || (await (await fetch(ACC.shop + '/.well-known/customer-account-api')).json()).graphql_api; accSave(); }
    const res = await fetch(acc.api, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: await accAccess() }, body: JSON.stringify(variables ? { query, variables } : { query }) });
    if (!res.ok) { const e = new Error('api'); e.status = res.status; throw e; }
    const j = await res.json();
    if (j.errors || !j.data) throw new Error('graphql');
    return j.data;
  };
  // Dicas e novidades por email: o consentimento fica gravado na conta de cliente da loja.
  // Precisa da permissão de escrita de clientes na Customer Account API; sem ela, o pedido fica pendente e é repetido.
  const accNews = async on => {
    const m = on ? 'customerEmailMarketingSubscribe' : 'customerEmailMarketingUnsubscribe';
    const d = await accGraphql(`mutation { ${m} { emailAddress { marketingState } userErrors { code message } } }`);
    const errs = ((d[m] || {}).userErrors || []).filter(e => !/ALREADY/.test(e.code || ''));
    if (errs.length) throw new Error('news');
    acc.news = on; acc.newsWanted = false; accSave();
  };
  // Lê as encomendas e calcula até quando o Premium está ativo: a compra mais recente do artigo, mais os dias de config.
  const accRefresh = async () => {
    const PS = [].concat(ACC.premium || []), q = fields => `query { customer { emailAddress { emailAddress ${fields ? 'marketingState' : ''} } orders(first: 50, reverse: true) { nodes { processedAt ${fields} lineItems(first: 50) { nodes { title ${fields ? 'productId' : ''} } } } } } }`;
    let data;
    try { data = await accGraphql(q('financialStatus cancelledAt')); }
    catch (e) { if (e.message !== 'graphql') throw e; data = await accGraphql(q('')); } // campos que a versão da API não conheça
    const c = data.customer || {};
    let until = 0;
    for (const o of (c.orders && c.orders.nodes) || []) {
      if (o.cancelledAt || ['REFUNDED', 'VOIDED'].includes(o.financialStatus)) continue;
      // Artigo Premium comprado nesta encomenda (o de mais dias, se houver vários).
      const days = Math.max(0, ...((o.lineItems && o.lineItems.nodes) || []).map(l => {
        const P = PS.find(P => l.productId ? l.productId === P.productId : !!P.title && l.title === P.title);
        return P ? P.days || 365 : 0;
      }));
      if (days) until = Math.max(until, new Date(o.processedAt).getTime() + days * 864e5);
    }
    acc.email = (c.emailAddress && c.emailAddress.emailAddress) || acc.email || '';
    acc.until = until; acc.checked = Date.now();
    if (c.emailAddress && c.emailAddress.marketingState) acc.news = c.emailAddress.marketingState === 'SUBSCRIBED';
    accSave(); syncEntitled();
    if (acc.newsWanted && !acc.news) await accNews(true).catch(() => { /* fica pendente */ });
  };
  // Grava na ficha de cliente da loja a origem da visita guardada no telemóvel (só se a ficha ainda não tiver origem).
  // Precisa dos metafields petit_app.utm_* com acesso de escrita para contas de cliente (criados no admin a 8/12).
  const accUtm = async () => {
    if (!utm || !utm.s || acc.utmSent) return;
    const d = await accGraphql('query { customer { id metafield(namespace: "petit_app", key: "utm_source") { value } } }');
    const c = d.customer || {};
    if (!c.id) return;
    if (!(c.metafield && c.metafield.value)) {
      const f = (key, type, value) => value ? `{ ownerId: ${JSON.stringify(c.id)}, namespace: "petit_app", key: "${key}", type: "${type}", value: ${JSON.stringify(value)} }` : '';
      const list = [f('utm_source', 'single_line_text_field', utm.s), f('utm_medium', 'single_line_text_field', utm.m), f('utm_campaign', 'single_line_text_field', utm.c), f('utm_date', 'date', utm.d)].filter(Boolean).join(', ');
      const r = await accGraphql(`mutation { metafieldsSet(metafields: [${list}]) { userErrors { code message } } }`);
      if (((r.metafieldsSet || {}).userErrors || []).length) throw new Error('utm');
    }
    acc.utmSent = true; accSave();
  };
  // ---------- diário guardado na conta ----------
  // Cópia do diário na ficha de cliente da loja (metafield petit_app.diario, json, até 128 KB), para o recuperar noutro telemóvel.
  // Só com o «sim» da mãe (acc.sync: undefined = ainda não respondeu, true, false), porque leva as reações anotadas (dados de saúde).
  // Vai comprimida (gzip + base64) quando o browser sabe comprimir. As fotos e as gravações do Diário do bebé ficam só no telemóvel.
  const DEV_KEY = 'pn-device', SYNC_MAX = 120000, SYNC_WAIT = 4000;
  const devId = (() => { let d = ''; try { d = localStorage.getItem(DEV_KEY) || ''; if (!d) { d = Math.random().toString(36).slice(2, 10); localStorage.setItem(DEV_KEY, d); } } catch { /* sem armazenamento */ } return d; })();
  // Campos deste telemóvel (lembretes, pontos): não vão na cópia e não mudam ao recuperar.
  const SYNC_SKIP = ['inviteAt', 'backupAt', 'backupAsk', 'installAsk', 'installN', 'syncAsk', 'shopHide', 'dots'];
  const syncOn = () => accOn() && signedIn() && acc.sync === true;
  const syncBody = () => { const o = {}; for (const [k, v] of Object.entries(state)) if (!SYNC_SKIP.includes(k)) o[k] = v; return JSON.stringify(o); };
  const syncHash = txt => { let h = 0; for (let i = 0; i < txt.length; i++) h = (h * 31 + txt.charCodeAt(i)) | 0; return String(h); };
  const toB64 = u => { let x = ''; for (let i = 0; i < u.length; i += 0x8000) x += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(x); };
  const gzipB64 = async txt => toB64(new Uint8Array(await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()));
  const gunzipB64 = b => new Response(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  const syncRecords = o => (o.babies || []).reduce((n, b) => n + ((b && b.log) || []).length + ((b && b.journal) || []).length, 0);
  let syncTimer = 0;
  const accCid = async () => acc.cid || (acc.cid = ((await accGraphql('query { customer { id } }')).customer || {}).id, accSave(), acc.cid);
  const accPush = async force => {
    if (!syncOn() || !acc.syncReady || !state.onboarded) return;
    const body = syncBody(), h = syncHash(body);
    if (!force && h === acc.syncHash) return;
    const p = { v: 1, at: Date.now(), dev: devId, n: syncRecords(state) };
    if (window.CompressionStream) p.z = await gzipB64(body); else p.d = JSON.parse(body);
    const value = JSON.stringify(p);
    if (new Blob([value]).size > SYNC_MAX) { acc.syncBig = true; accSave(); return; }
    const r = await accGraphql('mutation ($m: [MetafieldsSetInput!]!) { metafieldsSet(metafields: $m) { userErrors { code message } } }',
      { m: [{ ownerId: await accCid(), namespace: 'petit_app', key: 'diario', type: 'json', value }] });
    if (((r.metafieldsSet || {}).userErrors || []).length) throw new Error('sync');
    Object.assign(acc, { syncHash: h, syncAt: p.at, syncBig: false }); accSave();
    if (tab === 'settings' && !sheetShown()) render();
  };
  const syncSoon = () => { if (!syncOn() || !acc.syncReady) return; clearTimeout(syncTimer); syncTimer = setTimeout(() => { syncTimer = 0; accPush().catch(() => { /* fica para a próxima */ }); }, SYNC_WAIT); };
  save.sync = syncSoon;
  // Ao sair da app, guarda logo o que estiver pendente.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && syncTimer) { clearTimeout(syncTimer); syncTimer = 0; accPush().catch(() => {}); } });
  const syncStart = force => { acc.sync = true; acc.syncReady = true; accSave(); return accPush(force); };
  const syncOff = async () => {
    acc.sync = false; acc.syncReady = false; accSave();
    const r = await accGraphql('mutation ($m: [MetafieldIdentifierInput!]!) { metafieldsDelete(metafields: $m) { userErrors { code message } } }',
      { m: [{ ownerId: await accCid(), namespace: 'petit_app', key: 'diario' }] });
    if (((r.metafieldsDelete || {}).userErrors || []).length) throw new Error('sync');
    Object.assign(acc, { syncAt: 0, syncHash: '' }); accSave();
  };
  // Troca o diário deste telemóvel pelo da conta (os campos deste telemóvel ficam).
  const syncRestore = async (remote, p) => {
    const keep = {}; for (const k of SYNC_SKIP) keep[k] = state[k];
    const next = clean(Object.assign({}, remote, keep));
    // As fotos e gravações não vêm na cópia: só ficam marcadas as que este telemóvel já tiver.
    for (const b of next.babies) for (const e of b.journal) {
      if (e.audio && !(await audioStore.get(e.id).catch(() => null))) e.audio = false;
      if (e.photo && !(await audioStore.get(e.id + ':photo').catch(() => null))) e.photo = false;
    }
    firstMark('lead'); firstMark('reg'); // quem recupera o diário não é uma mãe nova para o pixel
    state = next; save();
    Object.assign(acc, { sync: true, syncReady: true, syncAt: p.at, syncHash: syncHash(syncBody()) }); accSave();
    tab = 'today'; render(); window.scrollTo(0, 0); toast(t().syncRestored(syncRecords(state)));
  };
  const syncAskWhich = (remote, p) => {
    const here = syncRecords(state), when = longDay(p.at);
    const later = () => { acc.syncLater = Date.now(); accSave(); closeSheet(); };
    if (!here) return openSheet(sheetHead('', t().syncFoundTitle), el('p', { class: 'muted' }, t().syncFoundLead(when, p.n || syncRecords(remote))),
      el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: () => { closeSheet(); syncRestore(remote, p); } }, t().syncFoundBtn)),
      el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: later }, t().accLater)));
    openSheet(sheetHead('', t().syncWhichTitle), el('p', { class: 'muted' }, t().syncWhichLead(when, p.n || syncRecords(remote), here)),
      el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: () => { closeSheet(); syncRestore(remote, p); } }, t().syncUseAccount)),
      el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: () => { closeSheet(); syncStart(true).then(() => toast(t().syncSaved)).catch(() => toast(t().accOffline)); } }, t().syncKeepHere)),
      el('p', { class: 'fine', style: 'margin-top:8px' }, t().syncWhichFine));
  };
  const syncAskConsent = () => (acc.syncLater = Date.now(), accSave(), openSheet(sheetHead('', t().syncAskTitle), el('p', { class: 'muted' }, t().syncAskLead), el('p', { class: 'fine', style: 'margin-top:8px' }, t().syncAskFine),
    el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: () => { closeSheet(); syncStart().then(() => toast(t().syncSaved)).catch(() => toast(t().accOffline)); } }, t().syncAskYes)),
    el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: () => { acc.sync = false; accSave(); closeSheet(); toast(t().syncNo); } }, t().accLater))));
  // Depois de entrar e sempre que a app abre com conta: vê se a conta tem um diário vindo de outro telemóvel.
  const accSyncCheck = async afterSignIn => {
    if (!accOn() || !signedIn() || acc.sync === false || navigator.onLine === false) return;
    if (!afterSignIn && (sheetShown() || (acc.sync !== true && acc.syncLater && Date.now() - acc.syncLater < 864e5))) return;
    const d = await accGraphql('query { customer { id metafield(namespace: "petit_app", key: "diario") { value } } }');
    if (!afterSignIn && sheetShown()) return;
    const c = d.customer || {};
    if (c.id && c.id !== acc.cid) { acc.cid = c.id; accSave(); }
    let p = null;
    try { p = JSON.parse((c.metafield && c.metafield.value) || 'null'); } catch { /* cópia ilegível: fica como se não houvesse */ }
    if (p && p.dev !== devId && !(acc.syncAt && p.at <= acc.syncAt)) {
      const remote = p.z ? JSON.parse(await gunzipB64(p.z)) : p.d;
      if (remote && Array.isArray(remote.babies) && remote.onboarded) return syncAskWhich(remote, p);
    }
    if (acc.sync === true) return syncStart();
    if (state.onboarded) syncAskConsent();
  };
  const accSignOut = () => {
    const hint = acc.idToken;
    accForget();
    if (ACC.logout && hint) { const u = new URL(ACC.logout); u.searchParams.set('id_token_hint', hint); u.searchParams.set('post_logout_redirect_uri', ACC.redirect); location.href = u.toString(); }
    else render();
  };
  // Ao abrir: termina um início de sessão que venha no endereço, ou volta a confirmar a conta de vez em quando.
  const accInit = async () => {
    if (!accOn()) return;
    const q = new URLSearchParams(location.search), code = q.get('code'), back = q.get('state'); // «back» e não «state», que é o estado da app
    if (code || q.get('error')) {
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem(OAUTH_KEY)); } catch { /* ignorar */ }
      localStorage.removeItem(OAUTH_KEY);
      history.replaceState(null, '', location.pathname);
      const inWelcome = !state.onboarded && saved && Number.isInteger(saved.ob);
      if (!code || !saved || saved.state !== back) { if (inWelcome) { obStep = saved.ob - 1; render(); } return toast(t().accFail); }
      try {
        await accToken({ grant_type: 'authorization_code', redirect_uri: ACC.redirect, code, code_verifier: saved.verifier });
        if (saved.news) { acc.newsWanted = true; accSave(); }
        await accRefresh();
        accUtm().catch(() => { /* tenta outra vez na próxima verificação */ });
        pixTrack('CompleteRegistration', { content_name: 'conta-app' });
        if (inWelcome) obStep = saved.ob; else tab = 'settings';
        render(); toast(entitled ? t().accPremiumOn : t().accSignedIn);
        accSyncCheck(true).catch(() => { /* tenta outra vez ao abrir */ });
      } catch { if (inWelcome) obStep = saved.ob - 1; render(); toast(t().accFail); }
      return;
    }
    if (signedIn() && navigator.onLine !== false && (!acc.checked || Date.now() - acc.checked > 12 * 36e5)) {
      try { await accRefresh(); render(); } catch { /* fica com o que estava guardado */ }
      accUtm().catch(() => { /* fica pendente */ });
    }
    if (signedIn() && state.onboarded) accSyncCheck(false).catch(() => { /* sem rede: tenta na próxima vez */ });
    // Convite a quem continuou sem conta: ao fim de 7 dias de uso e, depois, no máximo uma vez por semana.
    if (state.onboarded && !sheetShown() && inviteDue() && state.since && (parse(todayIso()) - parse(state.since)) / 864e5 >= 7) openInvite();
  };
  const WEEK = 7 * 864e5;
  const inviteDue = () => accOn() && !signedIn() && Date.now() - (state.inviteAt || 0) >= WEEK;
  const newsBox = (checked, onchange) => [el('label', { class: 'check' }, el('input', { type: 'checkbox', checked: !!checked, onchange }), t().newsLabel), el('p', { class: 'fine', style: 'margin-top:4px' }, t().newsNote)];
  const openInvite = then => {
    let news = false;
    state.inviteAt = Date.now(); save();
    openSheet(sheetHead('', t().accStepTitle), el('p', { class: 'muted' }, t().accStepLead),
      newsBox(false, e => { news = e.target.checked; }),
      el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: () => accSignIn({ news }).catch(() => toast(t().accFail)) }, t().accSignIn)),
      el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: () => { closeSheet(); if (then) then(); } }, t().accLater)));
  };
  let cardNews = false;
  const accountCard = () => {
    if (!accOn()) return null;
    const longDate = ms => new Intl.DateTimeFormat(state.lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ms));
    if (!signedIn()) return el('div', { class: 'card' }, el('h2', {}, t().accTitle), el('p', { class: 'muted' }, t().accLead),
      newsBox(cardNews, e => { cardNews = e.target.checked; }),
      el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: () => accSignIn({ news: cardNews }).catch(() => toast(t().accFail)) }, t().accSignIn)));
    return el('div', { class: 'card' }, el('h2', {}, t().accTitle),
      acc.email && el('p', { class: 'muted' }, t().accAs(acc.email)),
      el('p', { style: 'margin-top:6px;font-weight:600' }, entitled ? t().accPremiumUntil(longDate(acc.until)) : t().accNoPremium),
      el('label', { class: 'check', style: 'margin-top:10px' }, el('input', { type: 'checkbox', checked: acc.sync === true, onchange: e => {
        const on = e.target.checked, box = e.target;
        (on ? syncStart(true) : syncOff()).then(() => { render(); toast(on ? t().syncSaved : t().syncDeleted); }).catch(() => { box.checked = !on; if (on) { acc.sync = undefined; accSave(); } toast(t().accOffline); });
      } }), t().syncLabel),
      el('p', { class: 'fine', style: 'margin-top:4px' }, acc.sync !== true ? t().syncNote : acc.syncBig ? t().syncBig : acc.syncAt ? t().syncLast(longDate(acc.syncAt)) : t().syncNote),
      newsBox(acc.news, e => {
        const on = e.target.checked, box = e.target;
        accNews(on).then(() => toast(on ? t().newsOn : t().newsOff)).catch(() => { box.checked = !on; toast(t().newsFail); });
      }),
      el('div', { class: 'btnrow' },
        el('button', { class: 'ghost', onclick: () => accRefresh().then(() => { render(); toast(t().accChecked); }).catch(() => { render(); toast(t().accOffline); }) }, t().accRefresh),
        el('button', { class: 'ghost', onclick: accSignOut }, t().accSignOut)));
  };
  const isPremium = () => !SUB.enabled || !SUB.enforce || entitled;
  const locked = r => SUB.enabled && r.min > SUB.freeStage;
  const PREM = Object.assign({ parentsJournal: true, journalBook: true, report: true, extraBabies: true, weekPlan: true }, SUB.premium);
  const guideLocked = g => SUB.enabled && Array.isArray(SUB.freeGuides) && !SUB.freeGuides.includes(g.id);
  // Só pede subscrição se a funcionalidade estiver marcada como premium em config.js.
  // Sem conta, tocar numa função Premium mostra o convite (no máximo uma vez por semana); «Agora não» segue para a função.
  const withInvite = run => inviteDue() ? openInvite(run) : run();
  const gate = (key, fn) => (...a) => !PREM[key] ? fn(...a) : isPremium() ? withInvite(() => fn(...a)) : openPaywall();
  const gtag = key => PREM[key] ? ptag() : null;
  const ptag = () => SUB.enabled ? el('span', { class: 'ptag' }, t().premium) : null;
  const money = n => new Intl.NumberFormat(state.lang === 'pt' ? 'pt-PT' : state.lang, { style: 'currency', currency: SUB.currency }).format(n);
  // Preço do plano anual: o de lançamento, enquanto estiver ativo (config.js > subscription.launch), ou o normal.
  const launchOn = () => { const L = SUB.launch || {}; return L.yearly > 0 && L.yearly < SUB.yearly && (!DATE.test(L.until) || todayIso() <= L.until); };
  const yearPrice = () => launchOn() ? SUB.launch.yearly : SUB.yearly;
  const openPaywall = () => {
    pixTrack('ViewContent', { content_name: 'premium', content_category: 'app' });
    const hasMonthly = SUB.monthly > 0, launch = launchOn(), year = yearPrice(), trial = SUB.trialDays > 0;
    const short = SUB.showPrice ? (SUB.short || []).filter(x => x.price > 0 && SUB.checkout && SUB.checkout[x.id]) : [];
    let pick = ((short.find(x => x.best) || {}).id) || 'yearly';
    const saving = hasMonthly ? Math.round((1 - year / (SUB.monthly * 12)) * 100) : 0;
    const opt = (id, name, price, badge) => el('button', { class: 'planopt', 'aria-pressed': String(pick === id), onclick: e => {
      pick = id; [...plans.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
    } }, el('span', {}, el('b', {}, name), el('span', { class: 'muted' }, price)), badge && el('span', { class: 'ptag' }, badge));
    // Dia seguinte ao fim do lançamento: a partir daí vale o preço normal.
    const after = launch && DATE.test(SUB.launch.until) ? (() => { const d = parse(SUB.launch.until); d.setDate(d.getDate() + 1); return fmtDate(iso(d), { day: 'numeric', month: 'long', year: 'numeric' }); })() : '';
    const plans = hasMonthly && SUB.showPrice ? el('div', { class: 'plans', role: 'group', 'aria-label': t().subscription },
      opt('yearly', t().planYearly, launch ? t().launchLine(money(year)) : t().perYear(money(year)), saving > 0 && !launch && t().subSave(saving)),
      opt('monthly', t().planMonthly, t().perMonth(money(SUB.monthly))))
      // Planos curtos de compra única (1 e 3 meses) ao lado do anual; o de destaque vem escolhido.
      : short.length ? el('div', { class: 'plans', role: 'group', 'aria-label': t().subscription },
        short.map(x => opt(x.id, t().planMonths(x.months), x.months > 1 ? t().planEach(money(x.price), money(x.price / x.months)) : money(x.price), x.best && t().planBest)),
        opt('yearly', t().planMonths(12), t().planEach(launch ? t().launchLine(money(year)) : money(year), money(year / 12)))) : null;
    const list = items => el('ul', { class: 'points' }, items.map(x => el('li', {}, icon('check', 16), el('span', {}, x))));
    openSheet(sheetHead('', t().subTitle),
      el('div', { class: 'trialhead' },
        // O valor cobrado é o que aparece em grande. Sem preço riscado e sem percentagem de poupança.
        SUB.showPrice && !short.length && el('p', { class: 'trialbig' }, launch ? t().launchLine(money(year)) : money(year)),
        SUB.showPrice && launch && !short.length && el('p', { class: 'trialsub' }, after ? t().launchFrom(after, money(SUB.yearly)) : t().launchLater(money(SUB.yearly))),
        el('p', { class: 'trialsub' }, short.length ? t().onePay : t().oneYear),
        trial && el('p', { class: 'trialsub strong' }, t().trialHead(SUB.trialDays))),
      el('h3', { class: 'sub' }, t().premiumTitle), list(t().subPoints),
      plans,
      short.length && launch && el('p', { class: 'fine', style: 'margin-top:8px' }, t().planLaunchNote(after ? t().launchFrom(after, money(SUB.yearly)) : t().launchLater(money(SUB.yearly)))),
      el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: () => {
        const url = SUB.checkout && SUB.checkout[pick];
        if (!url) return toast(t().subSoon);
        // Email da conta já preenchido no checkout (para a compra ficar com o mesmo email da app) e origem da venda na Shopify.
        const q = new URLSearchParams({ utm_source: 'app', utm_medium: 'premium', utm_campaign: pick });
        if (signedIn() && acc.email) q.set('checkout[email]', acc.email);
        try { localStorage.setItem(BUY_KEY, String(Date.now())); } catch { /* sem armazenamento: não verifica ao voltar */ }
        location.href = url + (url.includes('?') ? '&' : '?') + q;
      } }, trial ? t().subStart : t().subBuy)),
      el('p', { class: 'renew' }, SUB.autoRenew ? t().renewAuto : t().renewNone),
      accOn() && el('p', { class: 'renew' }, t().accBuyHint),
      accOn() && !signedIn() && el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: () => accSignIn().catch(() => toast(t().accFail)) }, t().accHave)),
      trial && el('p', { class: 'fine', style: 'margin-top:6px;text-align:center' }, t().trialNote(SUB.trialDays)),
      el('h3', { class: 'sub' }, t().freeTitle), list(t().freePoints),
      !SUB.enforce && el('p', { class: 'info' }, t().subTest),
      legalLinks());
  };
  const premium = fn => (...a) => isPremium() ? withInvite(() => fn(...a)) : openPaywall();
  // Depois de carregar em «Comprar»: quando a mãe volta à app (até 2 dias depois), a app verifica a compra sozinha.
  // Com conta: lê as encomendas e avisa quando o Premium fica ativo. Sem conta: pede uma vez para entrar com o email da compra.
  const BUY_KEY = 'pn-buy';
  let buyCheckAt = 0;
  const afterBuy = async () => {
    let at = 0, asked = false;
    try { at = Number(localStorage.getItem(BUY_KEY)) || 0; asked = localStorage.getItem(BUY_KEY + '-asked') === String(at); } catch { return; }
    if (!at || !accOn()) return;
    const forget = () => { try { localStorage.removeItem(BUY_KEY); localStorage.removeItem(BUY_KEY + '-asked'); } catch { /* nada */ } };
    if (Date.now() - at > 2 * 864e5 || (entitled && acc.checked > at)) return forget();
    if (Date.now() - buyCheckAt < 15000 || navigator.onLine === false) return;
    buyCheckAt = Date.now();
    if (signedIn()) {
      try { await accRefresh(); } catch { return; }
      if (entitled) { forget(); render(); openSheet(sheetHead('', t().buyDoneTitle), el('p', { class: 'lead' }, t().accPremiumUntil(new Intl.DateTimeFormat(state.lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(acc.until)))), el('p', { class: 'muted' }, t().buyDoneText), el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: () => sheet.close() }, t().buyDoneBtn))); }
      return;
    }
    if (asked || sheetShown()) return;
    try { localStorage.setItem(BUY_KEY + '-asked', String(at)); } catch { /* nada */ }
    openSheet(sheetHead('', t().buyBackTitle), el('p', { class: 'muted' }, t().buyBackText),
      el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: () => accSignIn().catch(() => toast(t().accFail)) }, t().accHave)),
      el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: () => sheet.close() }, t().buyBackLater)));
  };

  // ---------- receitas ----------
  const recipeMeta = r => [t().stage(r.min), rx(r).tempo, rx(r).por].join(' · ');
  const kcalLine = r => r.kcal ? t().kcal[r.per](r.kcal) : '';
  // Imagem da receita: a foto, se existir; senão uma taça com a cor do ingrediente principal.
  const PHOTOS = window.DiaryRecipePhotos || {};
  const TINT = { carrot: '#f2a65a', pumpkin: '#f0a04b', sweetpotato: '#e8935a', potato: '#e6cf9a', courgette: '#a9c98a', broccoli: '#8fbf7a', cauliflower: '#eee6cf',
    spinach: '#7fb37a', peas: '#9ccc7c', greenbeans: '#93c47d', leek: '#bcd69a', beetroot: '#c4577a', tomato: '#e5695a', mushroom: '#c9b199', cabbage: '#b5d39a',
    banana: '#f3d86b', apple: '#e98b7a', pear: '#cfd87a', avocado: '#a9c77a', mango: '#f5b647', peach: '#f6b08a', plum: '#a977b0', blueberry: '#7f8fd0', strawberry: '#e86a7a',
    rice: '#f1e9d6', oats: '#e3cfa6', pasta: '#f0d79a', bread: '#dfbf8f', chicken: '#edc9a0', turkey: '#e8c4a3', beef: '#b9775f', whitefish: '#cfdde6', salmon: '#f29b82',
    egg: '#f6d977', lentils: '#d98a5a', chickpeas: '#e3c184', beans: '#b98a6a', yogurt: '#f3efe6', cheese: '#f3d88a', freshcheese: '#f5f0e2', coconut: '#efe9df' };
  const recipeArt = (r, cls) => {
    const box = el('span', { class: 'art ' + cls, 'aria-hidden': 'true' });
    if (PHOTOS[r.id]) { box.append(el('img', { src: PHOTOS[r.id], alt: '', loading: 'lazy', width: 800, height: 800 })); return box; }
    const main = r.foods.find(id => TINT[id] && id !== 'oliveoil'), c = TINT[main] || '#e6d9cc';
    box.style.background = `color-mix(in srgb, ${c} 28%, var(--card))`;
    box.innerHTML = `<svg viewBox="0 0 64 64" width="100%" height="100%"><ellipse cx="32" cy="30" rx="20" ry="7" fill="${c}"/><path d="M10 30h44a22 22 0 0 1-44 0z" fill="var(--card)" stroke="var(--edge)" stroke-width="1.5"/><ellipse cx="32" cy="30" rx="19" ry="6" fill="${c}"/><path d="M40 27l12-13" stroke="var(--brand)" stroke-width="3" stroke-linecap="round"/></svg>`;
    return box;
  };
  const openRecipe = r => openSheet(
    recipeArt(r, 'hero'),
    sheetHead('', rx(r).t),
    el('p', { class: 'muted' }, recipeMeta(r)),
    r.kcal && el('p', { class: 'kcal' }, kcalLine(r)),
    r.foods.some(id => avoided(F.byId.get(id))) && el('p', { class: 'info warnbox' }, t().recipeAvoid([...new Set(r.foods.map(id => F.byId.get(id)).filter(avoided).map(x => t().allergenName[x.allergen]))].join(', '))),
    el('div', { class: 'btnrow' }, r.foods.length ? el('button', { class: 'primary', onclick: () => openRecipeLog(r) }, t().logRecipe) : null, el('button', { class: 'ghost', onclick: () => openDayPicker(r) }, t().addToPlan)),
    el('div', { class: 'btnrow' }, favBtn('favRecipes', r.id)),
    el('h3', { class: 'sub' }, t().ingredients), el('ul', { class: 'ing' }, rx(r).ing.map(x => el('li', {}, x))),
    el('h3', { class: 'sub' }, t().howTo), el('ol', { class: 'steps' }, rx(r).passos.map(x => el('li', {}, x))),
    r.foods.length ? [el('h3', { class: 'sub' }, t().recipeFoods), el('p', { class: 'fine' }, t().recipeFoodsHint),
      el('div', { class: 'pills' }, r.foods.map(id => F.byId.get(id)).map(x => foodCard(x, () => openLogForm(x, todayIso()))))] : null,
    el('p', { class: 'fine', style: 'margin-top:16px' }, t().recipeNote),
    r.kcal && el('p', { class: 'fine', style: 'margin-top:8px' }, t().kcalNote));
  const recipeRow = r => el('button', { class: 'recipe', onclick: () => locked(r) && !isPremium() ? openPaywall() : openRecipe(r) },
    recipeArt(r, 'thumb'),
    el('span', { class: 'rtxt' }, locked(r) && ptag(), el('span', { class: 'rname' }, rx(r).t), el('span', { class: 'muted' }, recipeMeta(r)),
      r.kcal && el('span', { class: 'kcal' }, kcalLine(r))));
  // Fase do bebé: a maior fase que já atingiu (6+ por omissão).
  const babyStage = () => { const a = ageMonths(); return a === null ? null : ([...R.stages].reverse().find(m => a >= m) || R.stages[0]); };

  // ---------- vários bebés ----------
  const babyLabel = (b, i) => b.name || `${t().babyDefault} ${i + 1}`;
  const switchBaby = id => { state.current = id; rstage = null; save(); render(); };
  const babySwitch = () => state.babies.length > 1 ? el('div', { class: 'chips', role: 'group', 'aria-label': t().babies }, state.babies.map((b, i) =>
    el('button', { class: 'chip', 'aria-pressed': String(b.id === state.current), onclick: () => switchBaby(b.id) }, babyLabel(b, i)))) : null;
  const openAddBaby = () => {
    const name = el('input', { type: 'text', maxLength: 40, autocomplete: 'off' }), birth = el('input', { type: 'date', max: todayIso() });
    openSheet(sheetHead('', t().addBaby.replace(/^\+\s*/, '')),
      el('label', { class: 'field', style: 'margin-top:14px' }, t().babyName, name), el('label', { class: 'field' }, t().birthDate, birth),
      el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: closeSheet }, t().cancel),
        el('button', { class: 'primary', onclick: () => {
          const b = cleanBaby({ id: 'b' + Date.now().toString(36), name: name.value.trim(), birth: birth.value });
          state.babies.push(b); closeSheet(); switchBaby(b.id);
        } }, t().save)));
  };
  const openRemoveBaby = () => {
    const i = state.babies.indexOf(state.baby);
    openSheet(sheetHead('', t().removeBaby), el('p', { style: 'margin-top:10px' }, t().confirmRemoveBaby(babyLabel(state.baby, i))),
      el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: closeSheet }, t().cancel),
        el('button', { class: 'danger', onclick: () => { state.baby.journal.forEach(dropMedia); state.babies.splice(i, 1); closeSheet(); switchBaby(state.babies[0].id); } }, t().removeBaby)));
  };

  // ---------- plano da semana e lista de compras ----------
  const weekOf = off => {
    const m = parse(todayIso()); m.setDate(m.getDate() - ((m.getDay() + 6) % 7) + off * 7);
    return Array.from({ length: 7 }, (_, i) => { const d = new Date(m); d.setDate(m.getDate() + i); return iso(d); });
  };
  const dayLong = d => fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' });
  const eligible = () => { const a = ageMonths(), max = Math.max(a === null ? 6 : a, 6); return R.list.filter(r => r.min <= max && (isPremium() || !locked(r))); };
  const planFor = d => (state.baby.plan[d] || []).map(id => R.list[id]).filter(Boolean);
  const addToPlan = (d, id) => { const p = state.baby.plan; p[d] = p[d] || []; if (!p[d].includes(id) && p[d].length < 8) p[d].push(id); save(); };
  const removeFromPlan = (d, id) => { const p = state.baby.plan; p[d] = (p[d] || []).filter(x => x !== id); if (!p[d].length) delete p[d]; save(); };
  const openDayPicker = r => {
    const start = parse(todayIso()), days = Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return iso(d); });
    openSheet(sheetHead('', t().chooseDay), el('p', { class: 'muted' }, rx(r).t),
      el('div', { class: 'daylist' }, days.map(d => el('button', { class: 'ghost', onclick: () => { addToPlan(d, r.id); closeSheet(); render(); toast(t().planAdded); } }, dayLong(d)))));
  };
  const openRecipePicker = d => {
    const box = el('div', { class: 'rlist' });
    const fill = q => {
      const items = eligible().filter(r => rx(r).t.toLowerCase().includes(q.toLowerCase()));
      box.replaceChildren(...(items.length ? items.map(r => el('button', { class: 'recipe', onclick: () => { addToPlan(d, r.id); closeSheet(); render(); } },
        recipeArt(r, 'thumb'), el('span', { class: 'rtxt' }, el('span', { class: 'rname' }, rx(r).t), el('span', { class: 'muted' }, recipeMeta(r))))) : [el('p', { class: 'muted' }, t().recipesEmpty)]));
    };
    fill('');
    openSheet(sheetHead('', dayLong(d)), el('input', { class: 'search', type: 'search', placeholder: t().searchRecipes, 'aria-label': t().searchRecipes, oninput: e => fill(e.target.value) }), box);
  };
  const plannedRow = (d, r) => el('div', { class: 'prow' }, recipeRow(r),
    el('button', { class: 'del', 'aria-label': `${t().removeFromPlan}: ${rx(r).t}`, onclick: () => { removeFromPlan(d, r.id); render(); } }, icon('trash', 20)));
  const weekNav = week => el('div', { class: 'week' },
    el('button', { class: 'wnav', 'aria-label': t().prevWeek, disabled: planOffset <= -4, onclick: () => { planOffset--; render(); } }, '‹'),
    el('strong', { class: 'wlabel' }, `${fmtDate(week[0], { day: 'numeric', month: 'short' })} – ${fmtDate(week[6], { day: 'numeric', month: 'short' })}`),
    el('button', { class: 'wnav', 'aria-label': t().nextWeek, disabled: planOffset >= 8, onclick: () => { planOffset++; render(); } }, '›'));

  const viewPlan = () => {
    const week = weekOf(planOffset);
    const suggest = () => {
      const pool = eligible(), used = new Set(week.flatMap(d => state.baby.plan[d] || []));
      let k = Math.floor(parse(week[0]).getTime() / 864e5);
      for (const d of week) {
        if ((state.baby.plan[d] || []).length) continue;
        for (let tries = 0; tries < pool.length; tries++) { const r = pool[k++ % pool.length]; if (!used.has(r.id)) { used.add(r.id); addToPlan(d, r.id); break; } }
      }
      render();
    };
    const clear = () => { for (const d of week) delete state.baby.plan[d]; save(); render(); };
    return [
      weekNav(week),
      el('div', { class: 'btnrow', style: 'margin-top:0' }, el('button', { class: 'primary', onclick: suggest }, t().planSuggest),
        el('button', { class: 'ghost', disabled: !week.some(d => state.baby.plan[d]), onclick: clear }, t().planClear)),
      week.map(d => el('div', { class: 'card pday' + (d === todayIso() ? ' now' : '') },
        el('h2', {}, dayLong(d)),
        planFor(d).length ? planFor(d).map(r => plannedRow(d, r)) : el('p', { class: 'muted' }, t().planEmpty),
        el('button', { class: 'ghost small', onclick: () => openRecipePicker(d) }, t().planAdd))),
      week.some(d => state.baby.plan[d]) ? shopBlock(SHOP.plan) : null
    ];
  };

  const viewShop = () => {
    const week = weekOf(planOffset), counts = new Map();
    for (const d of week) for (const r of planFor(d)) for (const line of rx(r).ing) counts.set(line, (counts.get(line) || 0) + 1);
    const b = state.baby.bought, done = new Set(b.week === week[0] ? b.lines : []);
    const toggle = (line, on) => { on ? done.add(line) : done.delete(line); state.baby.bought = { week: week[0], lines: [...done] }; save(); };
    const lines = [...counts].sort((x, y) => x[0].localeCompare(y[0], state.lang));
    return [
      weekNav(week),
      lines.length ? el('div', { class: 'card' }, el('p', { class: 'muted', style: 'margin-bottom:6px' }, t().shopNote),
        lines.map(([line, n]) => el('label', { class: 'shopline' },
          el('input', { type: 'checkbox', checked: done.has(line), onchange: e => toggle(line, e.target.checked) }),
          el('span', {}, line), n > 1 ? el('b', {}, `×${n}`) : null)))
        : el('div', { class: 'card' }, el('p', { class: 'muted' }, t().shopEmpty))
    ];
  };

  const viewRecipes = () => {
    if (rstage === null) rstage = babyStage() || 0;
    const segs = [['list', t().tabRecipes], ['plan', t().segPlan], ['shop', t().segShop]];
    const head = [
      el('div', { class: 'hello' }, el('h1', {}, t().tabRecipes)),
      el('div', { class: 'chips seg', role: 'group' }, segs.map(([id, label]) =>
        el('button', { class: 'chip', 'aria-pressed': String(rseg === id), onclick: () => { if (id !== 'list' && !isPremium()) return openPaywall(); rseg = id; render(); } }, label)))
    ];
    if (rseg === 'plan') return [...head, viewPlan()];
    if (rseg === 'shop') return [...head, viewShop()];
    const box = el('div', { class: 'rlist' });
    const fill = () => {
      if (rstage === 'fav' && !state.favRecipes.length) rstage = 0;
      const items = R.list.filter(r => (rstage === 'fav' ? state.favRecipes.includes(r.id) : (!rstage || r.min === rstage)) && rx(r).t.toLowerCase().includes(rquery.toLowerCase()));
      box.replaceChildren(...(items.length ? items.map(recipeRow) : [el('p', { class: 'muted' }, t().recipesEmpty)]));
    };
    const opts = [0, ...R.stages, ...(state.favRecipes.length ? ['fav'] : [])];
    const chips = el('div', { class: 'chips' }, opts.map(m => el('button', { class: 'chip', 'aria-pressed': String(rstage === m), onclick: () => {
      rstage = m; [...chips.children].forEach((b, i) => b.setAttribute('aria-pressed', String(opts[i] === m))); fill();
    } }, m === 'fav' ? t().favs : m ? t().stage(m) : t().recipesAll)));
    fill();
    return [
      ...head,
      el('input', { class: 'search', type: 'search', value: rquery, placeholder: t().searchRecipes, 'aria-label': t().searchRecipes, oninput: e => { rquery = e.target.value; fill(); } }),
      chips, box,
      R.book.languages.includes(state.lang) && el('div', { class: 'card book' }, el('h2', {}, t().bookTitle), el('p', {}, t().bookText),
        el('a', { href: bookUrl(), target: '_blank', rel: 'noopener' }, t().bookCta)),
      el('p', { class: 'fine' }, t().recipeNote)
    ];
  };

  // ---------- programa de alergénios ----------
  // A REVER POR PROFISSIONAL DE SAÚDE: os limites vêm de config.js > allergens.
  const ALG = Object.assign({ introducedAfter: 3, remindAfterDays: 7 }, CFG.allergens);
  const allergenStatus = () => F.allergens.map(id => {
    const hits = state.log.filter(e => F.byId.get(e.food).allergen === id).sort((a, b) => a.date.localeCompare(b.date));
    const reacted = hits.some(e => e.reaction), n = hits.length, last = n ? hits[n - 1].date : '';
    const state_ = reacted ? 'reaction' : n === 0 ? 'todo' : n < ALG.introducedAfter ? 'doing' : 'done';
    const days = last ? Math.round((parse(todayIso()) - parse(last)) / 864e5) : 0;
    return { id, n, last, days, state: state_, due: state_ === 'done' && days > ALG.remindAfterDays };
  });
  const goBack = to => el('button', { class: 'ghost noprint', style: 'align-self:flex-start', onclick: () => { tab = to; render(); window.scrollTo(0, 0); } }, '‹ ' + t()[TAB_LABEL[to]]);
  const viewAllergens = () => {
    const list = allergenStatus(), next = list.find(x => x.state === 'doing') || list.find(x => x.state === 'todo');
    return [
      goBack('progress'),
      el('div', { class: 'hello' }, el('h1', {}, t().algTitle), el('p', { class: 'muted', style: 'margin-top:6px' }, t().algIntro)),
      el('div', { class: 'card watch' }, el('p', {}, t().algBefore), el('p', { class: 'fine', style: 'margin-top:8px' }, t().algEmergency)),
      list.map(x => el('div', { class: 'card alg ' + x.state + (x.due ? ' due' : '') },
        el('div', { class: 'alghead' }, el('h2', {}, t().allergenName[x.id]), el('span', { class: 'badge st-' + x.state }, t().algState[x.state])),
        next && next.id === x.id && el('p', { class: 'eyebrow' }, t().algNext),
        el('p', { class: 'algstep' }, x.due ? t().algDue(x.days) : t().algStep[x.state]),
        (x.state === 'doing' || x.state === 'done') && el('div', { class: 'steps3', role: 'img', 'aria-label': t().algCount(Math.min(x.n, ALG.introducedAfter), ALG.introducedAfter) },
          Array.from({ length: ALG.introducedAfter }, (_, i) => el('i', { class: i < x.n ? 'on' : '' })),
          el('span', { class: 'muted' }, t().algCount(Math.min(x.n, ALG.introducedAfter), ALG.introducedAfter) + (x.last ? ' · ' + t().lastOffered(fmtDate(x.last, { day: 'numeric', month: 'short' })) : ''))),
        el('p', { class: 'fine', style: 'margin:10px 0 6px' }, t().algFoods),
        el('div', { class: 'pills' }, F.foods.filter(f => f.allergen === x.id).map(f => foodCard(f, () => openFoodDetail(f)))))),
      el('p', { class: 'fine' }, t().disclaimer)
    ];
  };

  // ---------- diário dos pais ----------
  // Gravações de voz: ficam no IndexedDB deste dispositivo, nunca saem daqui.
  const audioStore = (() => {
    let db;
    const open = () => db || (db = new Promise((res, rej) => {
      const r = indexedDB.open('pn-diary-audio', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('audio');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    }));
    const run = (mode, fn) => open().then(d => new Promise((res, rej) => {
      const tx = d.transaction('audio', mode), rq = fn(tx.objectStore('audio'));
      tx.oncomplete = () => res(rq.result); tx.onerror = tx.onabort = () => rej(tx.error);
    }));
    return { put: (k, v) => run('readwrite', s => s.put(v, k)), get: k => run('readonly', s => s.get(k)), del: k => run('readwrite', s => s.delete(k)), clear: () => run('readwrite', s => s.clear()) };
  })();
  // Ficheiro .zip sem compressão, para a cópia de segurança levar as fotos e as gravações.
  const zip = (() => {
    const T = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
    const crc = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = T[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
    const enc = new TextEncoder(), dec = new TextDecoder();
    const pack = files => {
      const now = new Date(), day = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate(), parts = [], central = [];
      let off = 0;
      for (const f of files) {
        const name = enc.encode(f.name), c = crc(f.data), n = f.data.length;
        const h = new DataView(new ArrayBuffer(30));
        h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(12, day, true);
        h.setUint32(14, c, true); h.setUint32(18, n, true); h.setUint32(22, n, true); h.setUint16(26, name.length, true);
        parts.push(h.buffer, name, f.data);
        const d = new DataView(new ArrayBuffer(46));
        d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x0800, true); d.setUint16(14, day, true);
        d.setUint32(16, c, true); d.setUint32(20, n, true); d.setUint32(24, n, true); d.setUint16(28, name.length, true); d.setUint32(42, off, true);
        central.push(d.buffer, name);
        off += 30 + name.length + n;
      }
      const size = central.reduce((a, x) => a + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
      e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
      return new Blob([...parts, ...central, e.buffer], { type: 'application/zip' });
    };
    const unpack = buf => {
      const v = new DataView(buf), u = new Uint8Array(buf), out = {};
      let i = buf.byteLength - 22;
      while (i >= 0 && v.getUint32(i, true) !== 0x06054b50) i--;
      if (i < 0) throw new Error('zip');
      let p = v.getUint32(i + 16, true);
      for (let k = v.getUint16(i + 10, true); k > 0; k--) {
        if (v.getUint32(p, true) !== 0x02014b50 || v.getUint16(p + 10, true) !== 0) throw new Error('zip');
        const size = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), lo = v.getUint32(p + 42, true);
        const start = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true);
        out[dec.decode(u.subarray(p + 46, p + 46 + nl))] = u.slice(start, start + size);
        p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
      }
      return out;
    };
    return { pack, unpack, text: s => enc.encode(s), str: u => dec.decode(u) };
  })();
  // Cópia de segurança: dados.json mais um ficheiro por cada foto e gravação do diário.
  const exportBackup = async () => {
    const files = [], media = [];
    for (const b of state.babies) for (const e of b.journal) for (const key of [e.audio && e.id, e.photo && e.id + ':photo']) {
      if (!key) continue;
      const blob = await audioStore.get(key).catch(() => null);
      if (!blob) continue;
      const file = `media/${String(media.length + 1).padStart(4, '0')}`;
      media.push({ key, file, type: blob.type || '' });
      files.push({ name: file, data: new Uint8Array(await blob.arrayBuffer()) });
    }
    files.unshift({ name: 'dados.json', data: zip.text(JSON.stringify(Object.assign({}, state, { media }), null, 2)) });
    return zip.pack(files);
  };
  // Guardar a cópia. Nada é enviado para a loja nem para nenhum servidor: a pessoa escolhe onde fica o ficheiro.
  // No telemóvel abre a partilha do sistema (Ficheiros, iCloud, Google Drive); onde não existir, descarrega o .zip.
  const backupSaved = () => { state.backupAt = Date.now(); save(); render(); toast(t().backupDone); };
  const downloadBlob = (blob, name) => {
    const a = el('a', { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const doBackup = async () => {
    toast(t().exportBusy);
    let blob;
    try { blob = await exportBackup(); } catch { return toast(t().exportFail); }
    const name = `petit-nuvem-copia-${todayIso()}.zip`;
    const file = typeof File === 'function' ? new File([blob], name, { type: 'application/zip' }) : null;
    const canShare = !!file && !!navigator.share && !!navigator.canShare && navigator.canShare({ files: [file] });
    if (!canShare) { downloadBlob(blob, name); return backupSaved(); }
    const share = () => navigator.share({ files: [file], title: name }).then(backupSaved).catch(e => {
      if (e && e.name === 'AbortError') return; // a pessoa fechou a partilha: não conta como cópia feita
      downloadBlob(blob, name); backupSaved();
    });
    try { await navigator.share({ files: [file], title: name }); backupSaved(); }
    catch (e) {
      if (e && e.name === 'AbortError') return;
      // Alguns browsers só aceitam a partilha logo a seguir a um toque: com a cópia já pronta, pede-se esse toque.
      if (e && e.name === 'NotAllowedError') return openSheet(sheetHead('', t().backupTitle), el('p', { class: 'muted' }, t().backupReady),
        el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: () => { closeSheet(); share(); } }, t().backupShare)));
      downloadBlob(blob, name); backupSaved();
    }
  };
  // Lembrete: 30 dias depois da última cópia (ou do primeiro registo), no máximo uma vez por semana.
  const firstRecord = () => {
    const d = state.babies.flatMap(b => [...b.log.map(e => e.date), ...b.journal.map(e => e.date), ...Object.keys(b.notes)]).sort()[0];
    return d ? parse(d).getTime() : 0;
  };
  // No iPhone sem a app instalada, o Safari pode apagar os registos de sites que não se abrem há uns dias: aí a cópia é pedida ao fim de 7 dias, não de 30.
  const atRisk = () => isIos() && !isStandalone();
  const backupDue = () => {
    const base = state.backupAt || firstRecord();
    return !!base && Date.now() - base >= (atRisk() ? 7 : 30) * 864e5 && Date.now() - state.backupAsk >= 7 * 864e5;
  };
  // Pedido para instalar no ecrã principal: só sem a app instalada, depois de haver registos para proteger (3 ou mais),
  // no máximo uma vez por semana e 3 vezes no total.
  const recordCount = () => state.babies.reduce((n, b) => n + b.log.length + b.journal.length, 0);
  const installDue = () => !isStandalone() && state.installN < 3 && recordCount() >= 3 && Date.now() - state.installAsk >= 7 * 864e5;
  const installSteps = () => installEvt
    ? el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: () => { const e = installEvt; installEvt = null; closeSheet(); e.prompt(); } }, t().installBtn))
    : isIos()
      ? el('ol', { class: 'installsteps' }, ...t().installIosSteps.map(x => el('li', {}, x)))
      : el('p', { class: 'fine', style: 'margin-top:6px' }, t().installAndroid);
  const installRemind = () => {
    if (!state.onboarded || sheetShown() || !installDue()) return false;
    state.installAsk = Date.now(); state.installN++; save();
    openSheet(sheetHead('', t().installAskTitle), el('p', { class: 'muted' }, isIos() ? t().installAskIos : t().installAskLead),
      installSteps(),
      el('div', { class: 'btnrow' }, el('button', { class: installEvt ? 'ghost' : 'primary', onclick: closeSheet }, t().installAskOk)),
      el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: () => { closeSheet(); doBackup(); } }, t().installAskCopy)));
    return true;
  };
  const backupRemind = () => {
    if (installRemind()) return;
    if (!state.onboarded || sheetShown() || !backupDue()) return;
    state.backupAsk = Date.now(); save();
    openSheet(sheetHead('', t().backupTitle), el('p', { class: 'muted' }, t().backupLead),
      el('p', { class: 'fine', style: 'margin-top:8px' }, state.backupAt ? t().backupLast(longDay(state.backupAt)) : t().backupNever),
      el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: () => { closeSheet(); doBackup(); } }, t().backupNow)),
      accOn() && !signedIn() && el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: () => accSignIn({}).catch(() => toast(t().accFail)) }, t().syncBackupBtn)),
      el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: closeSheet }, t().backupLater)));
  };
  // ---------- pontos de «tens algo por fazer» nos separadores ----------
  // No máximo um ponto por separador. Some quando a pessoa entra no separador e volta no dia seguinte
  // se a tarefa continuar por fazer. O número no ícone da app só muda quando a app é aberta (não há servidor).
  // Hora a partir da qual uma refeição de hoje ainda sem registos conta como «por fazer».
  const MEAL_DUE = { breakfast: [10, 30], lunch: [14, 0], snack: [17, 0], dinner: [21, 0] };
  const mealsLate = () => {
    const now = new Date(), mins = now.getHours() * 60 + now.getMinutes(), today = todayIso();
    return MEALS.filter(m => mins >= MEAL_DUE[m][0] * 60 + MEAL_DUE[m][1] && !state.log.some(e => e.date === today && e.meal === m));
  };
  const backupLate = () => { const base = state.backupAt || firstRecord(); return !!base && Date.now() - base >= 30 * 864e5; };
  const stageKey = () => { const st = hasRecipes() ? babyStage() : null; return st == null ? '' : state.baby.id + ':' + st; };
  const dotReasons = () => {
    const d = state.dots, today = todayIso(), r = {};
    if (!state.onboarded) return r;
    const seenMeals = d.today === today ? d.meals : [];
    if (mealsLate().some(m => !seenMeals.includes(m))) r.today = true;
    if (d.progress !== today && allergenStatus().some(x => x.due)) r.progress = true;
    if (d.settings !== today && (backupLate() || !state.baby.birth || !state.baby.method)) r.settings = true;
    const sk = stageKey();
    if (sk && d.stage !== sk) r.recipes = true;
    return r;
  };
  const dotSeen = id => {
    if (id === 'recipes') state.dots.stage = stageKey();
    else if (id === 'today') { state.dots.meals = state.dots.today === todayIso() ? [...new Set([...state.dots.meals, ...mealsLate()])] : mealsLate(); state.dots.today = todayIso(); }
    else state.dots[id] = todayIso();
    save();
  };
  const appBadge = n => {
    try { if ('setAppBadge' in navigator) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); } catch { /* sem suporte */ }
  };
  const longDay = ms => new Intl.DateTimeFormat(state.lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ms));
  const importBackup = async file => {
    const buf = await file.arrayBuffer(), u = new Uint8Array(buf);
    const isZip = u[0] === 0x50 && u[1] === 0x4b, files = isZip ? zip.unpack(buf) : null;
    const raw = JSON.parse(isZip ? zip.str(files['dados.json'] || new Uint8Array()) : new TextDecoder().decode(u));
    if (!raw || !(Array.isArray(raw.log) || Array.isArray(raw.babies))) throw new Error('bad');
    let n = 0;
    if (isZip) {
      await audioStore.clear();
      for (const m of Array.isArray(raw.media) ? raw.media : []) {
        if (!m || typeof m.key !== 'string' || !files[m.file]) continue;
        await audioStore.put(m.key, new Blob([files[m.file]], { type: String(m.type || '') })); n++;
      }
    }
    state = clean(raw); save();
    return n;
  };
  const JMAX = (CFG.journal && CFG.journal.maxSeconds) || 180;
  const clock = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  const canRecord = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  const player = blob => el('audio', { controls: true, src: URL.createObjectURL(blob), class: 'player' });

  // Fotos e gravações de uma entrada: chave do áudio = id; chave da foto = id + ':photo'.
  const dropMedia = e => { if (e.audio) audioStore.del(e.id).catch(() => {}); if (e.photo) audioStore.del(e.id + ':photo').catch(() => {}); };
  // Reduz a foto no próprio dispositivo antes de a guardar.
  const shrinkPhoto = file => createImageBitmap(file).then(bmp => {
    const k = Math.min(1, 1280 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('blob')), 'image/jpeg', 0.82));
  });
  // Idade do bebé numa data, em meses e dias.
  const ageOn = dateIso => {
    if (!state.baby.birth || dateIso < state.baby.birth) return '';
    const b = parse(state.baby.birth), d = parse(dateIso);
    let m = (d.getFullYear() - b.getFullYear()) * 12 + d.getMonth() - b.getMonth();
    if (d.getDate() < b.getDate()) m--;
    const from = new Date(b.getFullYear(), b.getMonth() + m, b.getDate());
    return t().ageLong(m, Math.round((d - from) / 864e5));
  };

  const bookTitle = b => b === 'parents' ? t().journalParents : state.baby.name ? t().journalOf(state.baby.name) : t().journalBaby;
  const nowHM = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  let jbook = 'baby'; // caderno aberto: o do bebé ou o dos pais
  let jday = null, jq = null; // página aberta no diário e pergunta escolhida (null = a do dia; -1 = sem pergunta)
  const openJournalForm = (entry, onDay) => {
    const e = entry || { id: 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), date: onDay && onDay <= todayIso() ? onDay : todayIso(), title: '', text: '', audio: false, secs: 0, mood: '', photo: false, at: nowHM(), book: jbook };
    const date = el('input', { class: 'jpdate hand', type: 'date', value: e.date, max: todayIso(), 'aria-label': t().date });
    const text = el('textarea', { class: 'jlines', rows: 8, maxLength: 4000, value: e.text, placeholder: t().journalPlaceholder, 'aria-label': t().journalText });
    let blob = null, hasAudio = e.audio, secs = e.secs, rec = null, stream = null, timer = null, started = 0;
    let mood = e.mood, photoBlob = null, hasPhoto = e.photo;

    const moods = el('div', { class: 'chips', role: 'group', 'aria-label': t().moodTitle }, MOODS.map(id =>
      el('button', { class: 'chip', type: 'button', 'aria-pressed': String(mood === id), onclick: ev => {
        mood = mood === id ? '' : id; [...moods.children].forEach(b => b.setAttribute('aria-pressed', 'false'));
        if (mood) ev.currentTarget.setAttribute('aria-pressed', 'true');
      } }, t().moods[id])));
    // Pergunta do dia, escrita na página: roda de dia para dia e pode ser trocada.
    const Q = e.book === 'parents' ? t().questionsParents : t().questions;
    let qi = Math.floor(parse(todayIso()).getTime() / 864e5) % Q.length, qText = entry ? e.title : Q[qi];
    // A linha da pergunta pode ser corrigida ou reescrita.
    const qLine = el('input', { class: 'jq hand jqedit', type: 'text', maxLength: 80, value: qText || '', 'aria-label': t().journalTitleField, placeholder: t().journalTitleField, autocomplete: 'off' });
    const other = !entry ? el('button', { class: 'jother', type: 'button', onclick: () => { qi = (qi + 1) % Q.length; qLine.value = Q[qi]; text.focus(); } }, t().otherQuestion) : null;

    const photoBox = el('div', { class: 'photobox' });
    const pick = el('input', { type: 'file', accept: 'image/*', hidden: true, onchange: ev => {
      const f = ev.target.files[0]; if (!f) return;
      shrinkPhoto(f).then(b => { photoBlob = b; hasPhoto = true; drawPhoto(); }).catch(() => toast(t().photoFail));
    } });
    const drawPhoto = () => {
      if (!hasPhoto) return photoBox.replaceChildren(el('button', { class: 'ghost withtag', type: 'button', onclick: () => pick.click() }, icon('photo', 20), t().addPhoto), el('p', { class: 'fine' }, t().photoHint), pick);
      const img = el('img', { class: 'jphoto', alt: '' });
      if (photoBlob) img.src = URL.createObjectURL(photoBlob); else audioStore.get(e.id + ':photo').then(b => { if (b) img.src = URL.createObjectURL(b); }).catch(() => {});
      photoBox.replaceChildren(img, el('button', { class: 'ghost', type: 'button', onclick: () => { photoBlob = null; hasPhoto = false; drawPhoto(); } }, t().removePhoto), pick);
    };
    drawPhoto();

    const box = el('div', { class: 'recbox' });
    const release = () => { clearInterval(timer); if (stream) { stream.getTracks().forEach(x => x.stop()); musMic(false); } stream = null; };
    const idle = () => box.replaceChildren(...(canRecord()
      ? [el('button', { class: 'ghost withtag', type: 'button', onclick: start }, icon('mic', 20), t().recStart), el('p', { class: 'fine' }, t().recHint(Math.round(JMAX / 60)))]
      : [el('p', { class: 'fine' }, t().recUnsupported)]));
    const done = () => {
      const slot = el('div', { class: 'recdone' });
      if (blob) slot.append(player(blob));
      else { slot.append(el('span', { class: 'muted' }, `${t().voiceNote} · ${clock(secs)}`)); audioStore.get(e.id).then(b => { if (b && !blob && hasAudio) slot.replaceChildren(player(b)); }).catch(() => {}); }
      box.replaceChildren(slot, el('button', { class: 'ghost', type: 'button', onclick: () => { blob = null; hasAudio = false; secs = 0; idle(); } }, t().recDelete));
    };
    function start() {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(s => {
        stream = s; const chunks = [];
        musMic(true); // a música de fundo cala-se enquanto grava, para não ficar na gravação
        rec = new MediaRecorder(s);
        rec.ondataavailable = ev => { if (ev.data && ev.data.size) chunks.push(ev.data); };
        rec.onstop = () => { secs = Math.max(1, Math.round((Date.now() - started) / 1000)); blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }); hasAudio = true; release(); done(); };
        rec.start(); started = Date.now();
        const time = el('b', { class: 'rectime' }, clock(0));
        timer = setInterval(() => { const n = Math.round((Date.now() - started) / 1000); time.textContent = clock(n); if (n >= JMAX && rec.state === 'recording') rec.stop(); }, 500);
        box.replaceChildren(el('div', { class: 'recording', role: 'status' }, el('i', {}), el('span', {}, t().recording), time),
          el('button', { class: 'danger', type: 'button', onclick: () => rec.state === 'recording' && rec.stop() }, t().recStop));
      }).catch(() => toast(t().micDenied));
    }
    hasAudio ? done() : idle();
    sheet.addEventListener('close', () => { if (rec && rec.state === 'recording') { rec.onstop = null; rec.stop(); } release(); }, { once: true });

    const saveEntry = async () => {
      if (rec && rec.state === 'recording') return toast(t().recStop);
      const out = { id: e.id, date: DATE.test(date.value) && date.value <= todayIso() ? date.value : e.date, title: qLine.value.trim().slice(0, 80), text: text.value.trim(),
        audio: hasAudio, secs: hasAudio ? secs : 0, mood, photo: hasPhoto, at: e.at || '', book: e.book || 'baby' };
      if (!out.text && !out.audio && !out.photo) return toast(t().journalNeed);
      try { if (blob) await audioStore.put(e.id, blob); else if (!hasAudio && e.audio) await audioStore.del(e.id); }
      catch { out.audio = false; out.secs = 0; toast(t().audioFail); }
      try { if (photoBlob) await audioStore.put(e.id + ':photo', photoBlob); else if (!hasPhoto && e.photo) await audioStore.del(e.id + ':photo'); }
      catch { out.photo = false; toast(t().photoFail); }
      const list = state.baby.journal, i = list.findIndex(x => x.id === e.id);
      if (i >= 0) list[i] = out; else list.push(out);
      jday = out.date; save(); closeSheet(); render();
    };
    openSheet(sheetHead('', bookTitle(e.book)),
      el('div', { class: 'jpaper jwrite' }, date, qLine, other, text),
      el('p', { class: 'fine', style: 'margin-top:8px' }, t().dictateTip),
      photoBox, box,
      el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: closeSheet }, t().cancel), el('button', { class: 'primary', onclick: saveEntry }, t().save)),
      entry && el('div', { class: 'btnrow' }, el('button', { class: 'danger', onclick: () => deleteJournal(e) }, t().remove)));
  };
  const deleteJournal = e => openSheet(sheetHead('', t().journalTitle), el('p', { style: 'margin-top:10px' }, t().journalDelete),
    el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: closeSheet }, t().cancel),
      el('button', { class: 'danger', onclick: () => { dropMedia(e); state.baby.journal = state.baby.journal.filter(x => x.id !== e.id); save(); closeSheet(); render(); } }, t().remove)));
  // Escrever na página de um dia (só texto): a página do diário e o caderno da casinha (zonas da ilha) guardam daqui.
  const journalAdd = (book, date, title, text) => {
    const e = { book, id: 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), date, title, text, audio: false, secs: 0, mood: '', photo: false, at: date === todayIso() ? nowHM() : '' };
    state.baby.journal.push(e); save(); return e;
  };
  // Diário: um caderno com uma página por dia. Tudo o que se escreve num dia vai para a mesma página.
  const viewJournal = () => {
    const J = state.baby.journal.filter(e => e.book === jbook), today = todayIso(), name = state.baby.name, mkey = d => jbook === 'parents' ? d + '|p' : d;
    const days = [...new Set([...J.map(e => e.date), today, ...(jday ? [jday] : [])])].sort();
    if (!jday || !days.includes(jday)) jday = today;
    const at = days.indexOf(jday), short = d => fmtDate(d, { day: 'numeric', month: 'short' });
    const go = d => { jday = d; jq = null; render(); };
    const moments = J.filter(e => e.date === jday).sort((a, b) => (a.at || '').localeCompare(b.at || '') || a.id.localeCompare(b.id));
    const age = ageOn(jday), foods = [...new Set(state.log.filter(x => x.date === jday).map(x => x.food))].map(id => fname(F.byId.get(id)));
    const written = new Set(J.map(e => e.date)).size;

    const moment = e => {
      const audio = el('div', { class: 'jaudio' }, el('button', { class: 'ghost withtag small', onclick: () => audioStore.get(e.id).then(b => { if (b) { const a = player(b); audio.replaceChildren(a); a.play().catch(() => {}); } else toast(t().audioFail); }).catch(() => toast(t().audioFail)) },
        icon('mic', 18), `${t().listen} · ${clock(e.secs)}`));
      const photo = e.photo ? el('img', { class: 'jphoto', alt: '', hidden: true }) : null;
      if (photo) audioStore.get(e.id + ':photo').then(b => { if (b) { photo.src = URL.createObjectURL(b); photo.hidden = false; } }).catch(() => {});
      return el('section', { class: 'jmoment' },
        el('div', { class: 'jmhead' }, el('span', { class: 'jtime' }, e.at || ''), el('button', { class: 'jedit', 'aria-label': t().edit, onclick: () => openJournalForm(e) }, icon('edit', 16))),
        e.title && el('p', { class: 'jq hand' }, e.title),
        photo && el('div', { class: 'jpolaroid' }, photo),
        e.text && el('p', { class: 'jlines' }, e.text),
        e.audio && audio);
    };

    // Escrever diretamente na página: o texto junta-se ao dia aberto.
    const Q = jbook === 'parents' ? t().questionsParents : t().questions, used = new Set(moments.map(e => e.title));
    const base = Math.floor(parse(today).getTime() / 864e5);
    const qIndex = jq === -1 ? -1 : (jq ?? base) % Q.length;
    const question = qIndex >= 0 && !used.has(Q[qIndex]) ? Q[qIndex] : '';
    const area = el('textarea', { class: 'jlines', rows: 3, maxLength: 4000, placeholder: moments.length ? t().jContinue : t().journalPlaceholder, 'aria-label': t().journalText,
      oninput: () => { area.style.height = 'auto'; area.style.height = area.scrollHeight + 'px'; saveBtn.disabled = !area.value.trim(); } });
    const saveBtn = el('button', { class: 'primary small', disabled: true, onclick: () => {
      const text = area.value.trim(); if (!text) return;
      journalAdd(jbook, jday, question, text);
      jq = null; render(); toast(t().jSaved);
    } }, t().jSavePage);
    const writer = el('div', { class: 'jwriter' },
      question && el('p', { class: 'jq hand' }, question),
      el('div', { class: 'jqlinks' },
        el('button', { class: 'jother', onclick: () => { jq = ((qIndex < 0 ? base : qIndex) + 1) % Q.length; render(); } }, t().otherQuestion),
        question && el('button', { class: 'jother', onclick: () => { jq = -1; render(); } }, t().jNoQuestion)),
      area,
      el('div', { class: 'jtools' }, saveBtn, el('button', { class: 'ghost small withtag', onclick: () => openJournalForm(null, jday) }, icon('photo', 18), t().jMedia)));

    const mood = state.baby.jmoods[mkey(jday)] || '';
    const page = el('article', { class: 'jpaper jpage' },
      el('p', { class: 'jdate hand' }, fmtDate(jday, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })),
      jbook === 'baby' && age && el('p', { class: 'jside' }, t().ageThen(name, age)),
      moments.length ? moments.map(moment) : null,
      jbook === 'baby' && foods.length ? el('p', { class: 'jfoods' }, el('b', {}, t().thatDay + ': '), foods.join(', ')) : null,
      writer,
      el('div', { class: 'jmoodrow' }, el('p', { class: 'jside' }, t().jDayMood),
        el('div', { class: 'chips' }, MOODS.map(id => el('button', { class: 'chip sticker', 'aria-pressed': String(mood === id), onclick: () => {
          if (mood === id) delete state.baby.jmoods[mkey(jday)]; else state.baby.jmoods[mkey(jday)] = id; save(); render();
        } }, t().moods[id])))));
    // Virar a página com o dedo.
    let x0 = 0, y0 = 0;
    page.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    page.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.5 || e.target.closest('textarea')) return;
      const to = days[at + (dx < 0 ? 1 : -1)]; if (to) go(to);
    }, { passive: true });

    const jump = el('input', { type: 'date', class: 'jjump', max: today, value: jday, 'aria-label': t().jGoTo, onchange: e => { if (DATE.test(e.target.value) && e.target.value <= today) go(e.target.value); } });
    return [goBack('today'),
      el('div', { class: 'jcover slim' },
        el('img', { class: 'jart', src: 'img/diario.jpg', alt: '', width: 960, height: 640 }),
        el('p', { class: 'hand' }, bookTitle(jbook)),
        el('p', { class: 'jmeta' }, written ? t().jPagesCount(written) : t().journalFirst)),
      el('div', { class: 'chips seg two', role: 'group', 'aria-label': t().journalTitle }, [['baby', t().journalBaby], ['parents', t().journalParents]].map(([id, label]) =>
        el('button', { class: 'chip', 'aria-pressed': String(jbook === id), onclick: () => { if (id === 'parents' && PREM.parentsJournal && !isPremium()) return openPaywall(); jbook = id; jday = null; jq = null; render(); } }, label, id === 'parents' && gtag('parentsJournal')))),
      el('div', { class: 'jnav' },
        el('button', { class: 'ghost jarrow', disabled: at <= 0, 'aria-label': t().jPrev, onclick: () => go(days[at - 1]) }, '‹'),
        el('span', { class: 'jnavtxt' }, jday === today ? t().jToday : short(jday), el('small', {}, t().jPageOf(at + 1, days.length))),
        el('button', { class: 'ghost jarrow', disabled: at >= days.length - 1, 'aria-label': t().jNext, onclick: () => go(days[at + 1]) }, '›')),
      page,
      el('div', { class: 'jpages' }, el('p', { class: 'eyebrow' }, t().jPages),
        el('div', { class: 'chips', style: 'margin-top:6px' }, [...days].reverse().slice(0, 8).map(d => el('button', { class: 'chip', 'aria-pressed': String(d === jday), onclick: () => go(d) }, d === today ? t().jToday : short(d)))),
        el('label', { class: 'field' }, t().jGoTo, jump)),
      written ? el('div', { class: 'card' }, el('h2', {}, t().jExportTitle), el('p', { class: 'muted' }, t().jExportHint),
        el('div', { class: 'btnrow' }, el('button', { class: 'primary withtag', onclick: gate('journalBook', () => { tab = 'jbook'; render(); window.scrollTo(0, 0); }) }, t().jExportOpen, gtag('journalBook')))) : null
    ];
  };

  // Livro do diário: todas as páginas seguidas, para imprimir ou guardar em PDF.
  const viewJBook = () => {
    const J = state.baby.journal.filter(e => e.book === jbook), name = state.baby.name;
    const days = [...new Set(J.map(e => e.date))].sort();
    const long = d => fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), short = d => fmtDate(d, { day: 'numeric', month: 'long', year: 'numeric' });
    return [
      el('button', { class: 'ghost noprint', style: 'align-self:flex-start', onclick: () => { tab = 'journal'; render(); window.scrollTo(0, 0); } }, '‹ ' + t().journalTitle),
      el('div', { class: 'bookcover' }, el('img', { src: 'img/diario-fundo.jpg', alt: '', width: 1100, height: 733 }),
        el('p', { class: 'hand' }, bookTitle(jbook)),
        days.length ? el('p', { class: 'jmeta' }, days.length > 1 ? `${short(days[0])} – ${short(days[days.length - 1])}` : short(days[0])) : el('p', { class: 'jmeta' }, t().journalFirst)),
      el('div', { class: 'card noprint' }, el('p', { class: 'muted' }, t().jExportNote),
        el('div', { class: 'btnrow' }, el('button', { class: 'primary', disabled: !days.length, onclick: () => window.print() }, t().jExportPrint))),
      days.map(d => {
        const age = jbook === 'baby' ? ageOn(d) : '', mood = state.baby.jmoods[jbook === 'parents' ? d + '|p' : d];
        const foods = jbook === 'baby' ? [...new Set(state.log.filter(x => x.date === d).map(x => x.food))].map(id => fname(F.byId.get(id))) : [];
        return el('article', { class: 'bookday' },
          el('p', { class: 'jdate hand' }, long(d)),
          (age || mood) && el('p', { class: 'jside' }, [age && t().ageThen(name, age), mood && t().moods[mood]].filter(Boolean).join(' · ')),
          J.filter(e => e.date === d).sort((a, b) => (a.at || '').localeCompare(b.at || '') || a.id.localeCompare(b.id)).map(e => {
            const photo = e.photo ? el('img', { class: 'jphoto', alt: '', hidden: true }) : null;
            if (photo) audioStore.get(e.id + ':photo').then(b => { if (b) { photo.src = URL.createObjectURL(b); photo.hidden = false; } }).catch(() => {});
            return el('section', { class: 'bookmoment' },
              e.at && el('span', { class: 'jtime' }, e.at),
              e.title && el('p', { class: 'jq hand' }, e.title),
              photo && el('div', { class: 'jpolaroid' }, photo),
              e.text && el('p', { class: 'booktext hand' }, e.text),
              e.audio && el('p', { class: 'jside' }, `${t().voiceNote} · ${clock(e.secs)}`));
          }),
          foods.length ? el('p', { class: 'jfoods' }, el('b', {}, t().thatDay + ': '), foods.join(', ')) : null);
      })
    ];
  };

  // ---------- guias ----------
  const sourcesText = () => (CFG.content && CFG.content.sources || []).join(', ');
  // Ilustração de cada guia (desenho fixo, sem texto do utilizador).
  const GUIDE_ART = {
    ready: '<path d="M44 50h72a36 36 0 0 1-72 0z" class="f"/><ellipse cx="80" cy="50" rx="36" ry="7" class="a"/><path d="M104 46l22-26" class="l"/><ellipse cx="129" cy="16" rx="6" ry="8" transform="rotate(40 129 16)" class="f"/><path d="M66 34c-4-5 4-8 0-13M80 32c-4-5 4-8 0-13M94 34c-4-5 4-8 0-13" class="l thin"/>',
    gagging: '<circle cx="74" cy="52" r="30" class="f"/><path d="M60 46c3-4 7-4 10 0M79 46c3-4 7-4 10 0" class="l"/><ellipse cx="74" cy="64" rx="7" ry="8" class="a"/><circle cx="116" cy="28" r="17" class="b"/><path d="M116 19v18M107 28h18" class="w"/>',
    textures: '<path d="M18 52h36a18 18 0 0 1-36 0z" class="f"/><ellipse cx="36" cy="52" rx="18" ry="4" class="a"/><rect x="68" y="30" width="11" height="42" rx="5.5" class="a"/><rect x="85" y="34" width="11" height="38" rx="5.5" class="f"/><rect x="116" y="38" width="13" height="13" rx="3" class="a"/><rect x="133" y="38" width="13" height="13" rx="3" class="f"/><rect x="116" y="55" width="13" height="13" rx="3" class="f"/><rect x="133" y="55" width="13" height="13" rx="3" class="a"/><path d="M57 86h46M97 81l6 5-6 5" class="l thin"/>',
    avoid: '<rect x="58" y="34" width="44" height="48" rx="10" class="f"/><rect x="62" y="22" width="36" height="12" rx="4" class="a"/><path d="M68 58c6-8 18-8 24 0-6 8-18 8-24 0z" class="a"/><circle cx="110" cy="66" r="19" class="b"/><path d="M98 78l24-24" class="w"/>',
    refusal: '<circle cx="62" cy="52" r="28" class="f"/><path d="M48 46c3 3 7 3 10 0M66 46c3 3 7 3 10 0" class="l"/><path d="M52 66h20" class="l"/><ellipse cx="108" cy="58" rx="9" ry="6" class="a"/><path d="M116 56l28-12" class="l"/><path d="M92 40l8 6M92 76l8-6" class="l thin"/>',
    water: '<path d="M52 30h56l-7 54H59z" class="f"/><path d="M56 52h48l-4 32H60z" class="b" opacity=".28"/><path d="M92 30l14-18h10" class="l"/><path d="M126 48c5 7 8 11 8 15a8 8 0 0 1-16 0c0-4 3-8 8-15z" class="a"/>',
    routine: '<circle cx="58" cy="50" r="30" class="f"/><path d="M58 32v18l12 8" class="l"/><circle cx="116" cy="62" r="20" class="f"/><circle cx="116" cy="62" r="11" class="a"/><path d="M144 44v36M88 30v10" class="l thin"/>',
    cutting: '<circle cx="54" cy="52" r="26" class="a"/><path d="M54 26v52M28 52h52" class="l"/><rect x="98" y="26" width="12" height="48" rx="6" class="f"/><rect x="116" y="26" width="12" height="48" rx="6" class="a"/><rect x="134" y="26" width="12" height="48" rx="6" class="f"/>',
    storage: '<rect x="30" y="38" width="46" height="42" rx="8" class="f"/><rect x="26" y="28" width="54" height="12" rx="5" class="a"/><path d="M40 56h26M40 66h16" class="l thin"/><path d="M116 30v44M97 41l38 22M97 63l38-22M110 34l6 6 6-6M110 70l6-6 6 6" class="l"/>'
  };
  const guideArt = (g, cls) => {
    const box = el('span', { class: `gart g-${g.id} ${cls || ''}`, 'aria-hidden': 'true' });
    box.innerHTML = `<svg viewBox="0 0 160 100" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">${GUIDE_ART[g.id] || GUIDE_ART.ready}</svg>`;
    return box;
  };
  // Tempo de leitura, a cerca de 200 palavras por minuto.
  const guideMinutes = g => {
    const words = [g.intro, ...g.sections.flatMap(x => [x.h, ...(x.p || []), ...(x.list || [])])].join(' ').split(/\s+/).length;
    return Math.max(1, Math.round(words / 200));
  };
  const guideCard = g => el('button', { class: 'gcard', onclick: () => openGuide(g) }, guideArt(g),
    el('span', { class: 'gtxt' }, guideLocked(g) && ptag(), el('span', { class: 'rname' }, g.title), el('span', { class: 'gmin' }, icon('journal', 14), t().readMin(guideMinutes(g)))));
  const openGuide = g => guideLocked(g) && !isPremium() ? openPaywall() : openSheet(guideArt(g, 'hero'), sheetHead('', g.title), el('p', { class: 'gmin' }, icon('journal', 14), t().readMin(guideMinutes(g))), el('p', { class: 'muted', style: 'margin-top:8px' }, g.intro),
    g.sections.map(sec => [el('h3', { class: 'sub' }, sec.h), (sec.p || []).map(x => el('p', { class: 'gp' }, x)),
      sec.list ? el('ul', { class: 'ing' }, sec.list.map(x => el('li', {}, x))) : null]),
    g.id === 'gagging' && CFG.links && CFG.links.firstAid && CFG.links.firstAid[state.lang]
      ? el('div', { class: 'btnrow' }, el('a', { class: 'ghost linkbtn', href: CFG.links.firstAid[state.lang], rel: 'noopener', target: '_blank' }, t().firstAidLink)) : null,
    shopBlock((SHOP.guides || {})[g.id]),
    el('p', { class: 'fine', style: 'margin-top:16px' }, t().guideSources(sourcesText())),
    el('p', { class: 'fine', style: 'margin-top:6px' }, t().disclaimer));
  const viewGuides = () => {
    const guides = (window.DiaryGuides || {})[state.lang] || [];
    return [goBack('today'),
      el('div', { class: 'hello' }, el('h1', {}, t().guidesTitle), el('p', { class: 'muted', style: 'margin-top:6px' }, t().guidesHint)),
      el('div', { class: 'ggrid' }, guides.map(guideCard)),
      el('p', { class: 'fine' }, t().disclaimer)];
  };

  // ---------- páginas legais ----------
  const openLegal = key => {
    const page = ((window.DiaryLegal || {})[state.lang] || {})[key];
    if (!page) return;
    const L = Object.assign({ controller: CFG.brand.name, contact: '', updated: '' }, CFG.legal);
    const fill = x => x.replace(/\{controller\}/g, L.controller).replace(/\{contact\}/g, L.contact || t().legalNoContact)
      .replace(/\{date\}/g, L.updated ? fmtDate(L.updated, { day: 'numeric', month: 'long', year: 'numeric' }) : '—');
    openSheet(sheetHead('', page.title), el('p', { class: 'badge warn', style: 'display:inline-block;margin-top:8px' }, t().legalDraft),
      page.sections.map(sec => [el('h3', { class: 'sub' }, fill(sec.h)), sec.p.map(x => el('p', { class: 'gp' }, fill(x)))]));
  };
  const legalLinks = () => (window.DiaryLegal || {})[state.lang] ? el('div', { class: 'legallinks' }, [['privacy', 'legalPrivacy'], ['terms', 'legalTerms'], ['medical', 'legalMedical']].map(([k, label]) =>
    el('button', { class: 'linkish', onclick: () => openLegal(k) }, t()[label]))) : null;

  // ---------- views ----------
  // ---------- A nuvem (protótipo, só em português; frases e regras em nuvem.js) ----------
  // Uma personagem que vive na app: flutua num canto, reage ao que acontece e, quando a mãe lhe toca, abre-se em grande
  // para ouvir. A mãe diz como correu a refeição; a nuvem mostra o que percebeu e só guarda depois de a mãe confirmar.
  const NV = window.DiaryNuvem;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  // Escondida enquanto config.js > nuvem.enabled for false; ?nuvem=1 liga-a só neste telemóvel, para testar.
  let nuvemTest = (() => {
    try {
      const q = new URLSearchParams(location.search).get('nuvem');
      if (q === '1') localStorage.setItem('pn-nuvem', '1'); else if (q === '0') localStorage.removeItem('pn-nuvem');
      return localStorage.getItem('pn-nuvem') === '1';
    } catch { return false; }
  })();
  const nuvemOn = () => !!NV && state.lang === 'pt' && (!!(CFG.nuvem && CFG.nuvem.enabled) || nuvemTest);
  // Na app instalada no iPhone o endereço não leva ?nuvem=1: 5 toques no título «Sobre o conteúdo» (Definições) ligam ou desligam o teste.
  let nuvemTaps = 0, nuvemTapAt = 0;
  const nuvemTap = () => {
    const now = Date.now(); nuvemTaps = now - nuvemTapAt < 800 ? nuvemTaps + 1 : 1; nuvemTapAt = now;
    if (nuvemTaps < 5 || !NV || state.lang !== 'pt') return;
    nuvemTaps = 0; nuvemTest = !nuvemTest;
    try { if (nuvemTest) localStorage.setItem('pn-nuvem', '1'); else localStorage.removeItem('pn-nuvem'); } catch { /* sem armazenamento */ }
    toast(nuvemTest ? 'A nuvem: ligada (teste)' : 'A nuvem: desligada');
    nuvemSync();
  };

  // O boneco: a nuvem de peluche feita no Grok (img/nuvem.webp) e as caras de cada estado (img/nuvem-<cara>.webp, recortadas
  // da grelha de expressões e alinhadas com o corpo). Os movimentos e os efeitos à volta (estrelinhas, coração, «zzz»,
  // ondas de ouvir) vêm do CSS, conforme o estado atual (data-mood).
  const NUVEM_FX = `<svg viewBox="0 0 200 190" aria-hidden="true" focusable="false">
    <g class="nvfx sparkles"><path d="M22 40l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><path d="M176 30l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M186 96l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>
    <g class="nvfx zzz"><text x="160" y="30">z</text><text x="174" y="14">z</text><text x="188" y="-2">z</text></g>
    <g class="nvfx heart"><path d="M100 4s-12-7.6-12-17a7 7 0 0 1 12-4.4A7 7 0 0 1 112-13c0 9.4-12 17-12 17z"/></g>
    <g class="nvfx rings"><circle cx="100" cy="98" r="86"/><circle cx="100" cy="98" r="100"/></g>
  </svg>`;
  const NV_CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Clipes animados da nuvem (feitos à mão, 30 fps, com transparência; img/nuvem-anim/<nome>.webp). Só no ecrã grande:
  // descarregam-se quando a mãe abre a nuvem e tocam por cima do boneco montado (que fica escondido enquanto tocam).
  // Todos começam e acabam na pose normal, por isso a troca entre clipe e boneco não salta. Sem clipe, fica o boneco.
  const NV_BASE = { acenar: 2, contente: 2, rir: 1.8, ouvir: 0, falar: 0, carinho: 2.5, adormecer: 2 }; // segundos; 0 = em ciclo
  // Movimentos de reação (feitos no Grok, 15 fps, com mais margem à volta: classe «wide»). São mais pesados, por isso só
  // se descarregam na primeira vez que são precisos (depois ficam na cache do telemóvel). Tocam depois de a nuvem falar.
  const NV_MORE = { abracar: 5, acordar: 6, beijinho: 6, cambalhota: 6, cantar: 6, darvolta: 10, encolher: 6, envergonhada: 6,
    espreitar: 6, nao: 5, palmas: 5, pensar: 5, provar: 6, respirar: 6, sim: 5, surpresa: 5, triste: 5 };
  const NV_ANIM = { ...NV_BASE, ...NV_MORE };
  // Sem clipe animado (a nuvem de feltro do mundo), a reação escolhida para depois de falar fica num gesto do boneco (só transform).
  const NV_JOY_GEST = { palmas: 'hop', sim: 'hop', surpresa: 'hop', acordar: 'hop', rir: 'wiggle', cantar: 'wiggle', provar: 'wiggle', nao: 'wiggle',
    cambalhota: 'spin', darvolta: 'spin', abracar: 'squish', beijinho: 'squish', encolher: 'squish', espreitar: 'peek', envergonhada: 'peek', triste: 'peek' };
  const nvAnimBlobs = {}, nvAnimGet = {};
  let nvAnimLoading = null;
  const nvAnimFetch = n => nvAnimGet[n] || (nvAnimGet[n] = fetch(`img/nuvem-anim/${n}.webp`).then(r => r.ok ? r.blob() : null)
    .then(b => { if (b) nvAnimBlobs[n] = b; else delete nvAnimGet[n]; }).catch(() => { delete nvAnimGet[n]; }));
  const nvAnimLoad = () => nvAnimLoading || (nvAnimLoading = Promise.all(Object.keys(NV_BASE).map(nvAnimFetch)));
  const nvClip = (node, name, then) => {
    const img = node && !NV_CALM && node.querySelector('.nvclip');
    if (!img || !NV_ANIM[name] && !(name in NV_BASE)) return false;
    if (!nvAnimBlobs[name]) {
      // Ainda não descarregado: vai buscá-lo e toca quando chegar, se a nuvem ainda estiver no mesmo momento.
      if (!NV_MORE[name]) return false;
      node.dataset.wait = name;
      nvAnimFetch(name).then(() => { if (node.dataset.wait === name && node.isConnected) nvClip(node, name, then); });
      return false;
    }
    delete node.dataset.wait;
    clearTimeout(node.clipT);
    if (img.dataset.url) URL.revokeObjectURL(img.dataset.url);
    // Um endereço novo de cada vez: assim o clipe recomeça sempre do início (também no iPhone).
    img.dataset.url = URL.createObjectURL(nvAnimBlobs[name]); img.src = img.dataset.url; img.dataset.clip = name;
    img.classList.toggle('wide', !!NV_MORE[name]);
    node.classList.add('clipping');
    node.clipEnd = NV_ANIM[name] ? Date.now() + NV_ANIM[name] * 1000 : 0;
    if (NV_ANIM[name]) node.clipT = setTimeout(() => { nvClipStop(node); if (then) then(); }, NV_ANIM[name] * 1000);
    return true;
  };
  const nvClipStop = node => { if (!node) return; clearTimeout(node.clipT); node.classList.remove('clipping'); const img = node.querySelector('.nvclip'); if (img) delete img.dataset.clip; };
  // Que clipe toca em cada estado (só no ecrã grande).
  const nvClipMood = (node, mood) => {
    if (!node) return;
    if (!node.querySelector('.nvclip')) { // sem clipes (a nuvem de feltro do mundo): a reação fica num gesto, uma vez
      const j = ['happy', 'care', 'idle'].includes(mood) && node.dataset.joy;
      if (j) { delete node.dataset.joy; if (NV_JOY_GEST[j]) nvGesture(node, NV_JOY_GEST[j]); }
      return;
    }
    // Contente: o salto quando se guarda uma refeição; o risinho quando a mãe conta uma coisa boa ou lhe dá um nome.
    // dataset.joy = a reação escolhida para depois de falar (beijinho, palmas, abraço…); toca uma vez e esquece-se.
    const joy = ['happy', 'care', 'idle'].includes(mood) && node.dataset.joy;
    if (joy) delete node.dataset.joy;
    const want = joy || { talk: 'falar', listen: 'ouvir', think: nvAnimBlobs.pensar ? 'pensar' : 'ouvir', happy: 'contente', care: 'carinho', sleep: 'adormecer' }[mood];
    if (mood === 'think' && !nvAnimBlobs.pensar) nvAnimFetch('pensar');
    const cur = node.querySelector('.nvclip').dataset.clip;
    // A ouvir: uma reação ou um salto que ainda está a tocar acaba primeiro (o microfone já está ligado); só depois entra o «ouvir».
    // Cortar a meio fazia a nuvem saltar de pose.
    clearTimeout(node.deferT);
    const left = cur && NV_ANIM[cur] ? (node.clipEnd || 0) - Date.now() : 0;
    if (mood === 'listen' && left > 0) { node.deferT = setTimeout(() => { if (node.dataset.mood === 'listen') nvClipMood(node, 'listen'); }, left + 50); return; }
    if (!want) { if (cur && !NV_ANIM[cur]) nvClipStop(node); return; }
    if (cur === want) return;
    if (!nvClip(node, want) && cur) nvClipStop(node);
  };
  const nuvemArt = cls => {
    const fx = el('span', { class: 'nvfxs' }); fx.innerHTML = NUVEM_FX;
    // Corpo com os olhos fechados (serve de «a dormir» e de pestanejo) e, por cima, só a cara de cada estado.
    // Com «felt»: a mesma nuvem feita de lã de feltro, para viver no mundo de feltro (corpo e caras da mesma grelha).
    const felt = /\bfelt\b/.test(cls || ''), base = felt ? 'img/nuvem-feltro' : 'img/nuvem';
    const face = n => el('img', { class: 'nvface f-' + n, src: `${base}-${n}.webp`, alt: '', width: felt ? 437 : 421, height: felt ? 173 : 195, draggable: false });
    return el('span', { class: 'nvchar ' + (cls || '') }, el('span', { class: 'nvshadow' }),
      el('span', { class: 'nvbody' }, el('span', { class: 'nvgest' }, el('img', { class: 'nvimg', src: base + '.webp', alt: '', width: 663, height: 629, draggable: false }),
        ['open', 'happy', 'listen', 'talk', 'care'].map(face)),
        cls === 'big' ? el('img', { class: 'nvclip', alt: '', draggable: false }) : null), fx);
  };
  const nightNow = () => { const h = new Date().getHours(); return h >= 22 || h < 6; };
  // Cada mudança de cara cancela as anteriores (temporizadores e fim de fala), para não voltar a uma cara antiga.
  const setMood = (node, mood, ms) => {
    if (!node) return;
    node.dataset.mood = mood; delete node.dataset.wait; clearTimeout(node.moodT); clearTimeout(node.talkT); clearInterval(node.ampT); node.gen = (node.gen || 0) + 1;
    nvVoice(node, false);
    // A falar, o corpo todo acompanha a voz: pequenos impulsos irregulares, como sílabas.
    if (mood === 'talk' && !NV_CALM) node.ampT = setInterval(() => node.style.setProperty('--amp', (Math.random() ** 1.6).toFixed(2)), 110);
    else node.style.removeProperty('--amp');
    nvClipMood(node, mood);
    // Volta ao normal (ou a dormir, à noite) depois de ms, mas sem cortar uma reação que ainda está a tocar.
    const rest = () => {
      const img = node.querySelector('.nvclip'), cur = img && img.dataset.clip, left = (node.clipEnd || 0) - Date.now();
      if (cur && NV_MORE[cur] && left > 0) { node.moodT = setTimeout(rest, left + 50); return; }
      node.dataset.mood = nightNow() ? 'sleep' : 'idle'; nvClipMood(node, node.dataset.mood);
    };
    if (ms) node.moodT = setTimeout(rest, ms);
  };
  // Vida da nuvem (como o Tolan): olha para o dedo da mãe, faz pequenos gestos sozinha, achata-se quando lhe tocam,
  // inclina-se quando é arrastada e passeia um bocadinho. Nada disto acontece com «reduzir movimento» ligado no telemóvel.
  const NV_GESTS = ['wiggle', 'hop', 'spin', 'peek', 'squish', 'yawn'];
  const nvGesture = (node, g) => {
    const s = node && !NV_CALM && node.querySelector('.nvgest');
    if (!s) return;
    s.classList.remove(...NV_GESTS.map(x => 'g-' + x)); void s.offsetWidth; s.classList.add('g-' + g);
    clearTimeout(s.gT); s.gT = setTimeout(() => s.classList.remove('g-' + g), 1500);
  };
  // ---------- Movimento vivo: molas ----------
  // Cada nuvem no ecrã tem um pequeno corpo com molas: achatar/esticar (s), inclinação (tilt), posição (px, py), olhar
  // (ex, ey) e voz (amp). Os gestos dão um alvo ou um empurrão e a mola faz o resto, com inércia e assentamento.
  // Um único requestAnimationFrame para todas; só corre enquanto alguma mola se mexe (ou a nuvem fala) e pára sozinho,
  // também quando o separador fica escondido ou a nuvem sai do ecrã. Só mexe em transform e em variáveis de transform.
  // Com «reduzir movimento» nada disto liga.
  const NV_SPR = { s: [300, 13, .0006], tilt: [130, 8, .02], px: [210, 15, .05], py: [150, 12, .05], ex: [200, 25, .01], ey: [200, 25, .01], amp: [420, 34, .004] }; // rigidez, atrito, repouso
  const NV_ENV = window.DiaryNuvemEnv || { step: .05, clips: {} };
  const nvBodies = new Map();
  let nvRaf = 0, nvLastT = 0;
  const nvZero = () => ({ s: 0, tilt: 0, px: 0, py: 0, ex: 0, ey: 0, amp: 0 });
  const nvBody = node => {
    let b = nvBodies.get(node);
    if (!b) { b = { x: nvZero(), v: nvZero(), to: nvZero(), lean: 0, voice: false, mouthT: 0 }; nvBodies.set(node, b); node.classList.add('live'); }
    return b;
  };
  const nvTick = now => {
    nvRaf = 0;
    const dt = Math.min(.032, nvLastT ? (now - nvLastT) / 1000 : .016); nvLastT = now;
    let busy = false;
    for (const [node, b] of nvBodies) {
      if (!node.isConnected) { nvBodies.delete(node); continue; }
      let moving = b.voice;
      if (b.voice) {
        // A voz: o volume da gravação que está a tocar, lido de nuvem-env.js pelo tempo do áudio.
        const id = nvAudio && !nvAudio.paused && (String(nvAudio.src).match(/([^/]+)\.mp3/) || [])[1], env = id && NV_ENV.clips[id];
        const lvl = env ? (+env[Math.floor(nvAudio.currentTime / NV_ENV.step)] || 0) / 9 : 0;
        b.to.amp = lvl;
        if (now > b.mouthT) { node.style.setProperty('--mouth', lvl > .28 ? '1' : '0'); b.mouthT = now + 70; } // a boca não troca mais depressa do que 70 ms
      }
      for (const k in NV_SPR) {
        const [K, C, rest] = NV_SPR[k], to = k === 'tilt' ? b.to.tilt + b.lean : b.to[k];
        b.v[k] += ((to - b.x[k]) * K - b.v[k] * C) * dt; b.x[k] += b.v[k] * dt;
        if (Math.abs(b.v[k]) > rest * 20 || Math.abs(to - b.x[k]) > rest) moving = true; else { b.x[k] = to; b.v[k] = 0; }
      }
      const x = b.x, s = Math.max(-.3, Math.min(.3, x.s)), a = node.classList.contains('clipping') ? x.amp : 0; // no clipe «falar» é o corpo todo que acompanha a voz
      node.style.transform = `translate(${x.px.toFixed(2)}px,${(x.py - a * 3).toFixed(2)}px) rotate(${x.tilt.toFixed(2)}deg) scale(${(1 + s + a * .02).toFixed(4)},${(1 - s - a * .02).toFixed(4)})`;
      node.style.setProperty('--ex', x.ex.toFixed(2) + '%'); node.style.setProperty('--ey', x.ey.toFixed(2) + '%');
      if (b.voice) node.style.setProperty('--amp', x.amp.toFixed(3));
      if (moving) busy = true;
    }
    if (busy && !document.hidden) nvRaf = requestAnimationFrame(nvTick); else nvLastT = 0;
  };
  const nvRun = () => { if (!nvRaf && !NV_CALM && !document.hidden && nvBodies.size) nvRaf = requestAnimationFrame(nvTick); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) nvRun(); });
  // Alvo (to) e empurrão (kick, em velocidade) para as molas de uma nuvem.
  const nvAim = (node, to, kick) => {
    if (!node || NV_CALM) return;
    const b = nvBody(node);
    if (to) Object.assign(b.to, to);
    if (kick) for (const k in kick) b.v[k] += kick[k];
    nvRun();
  };
  // Saltinho com molas: encolhe-se (antecipação), salta e assenta com um achatar pequeno.
  const nvHop = (node, power = 1) => {
    if (!node || NV_CALM) return;
    nvAim(node, { s: .09 });
    setTimeout(() => nvAim(node, { s: 0 }, { py: -560 * power, s: -3.2 }), 110);
    setTimeout(() => nvAim(node, null, { s: 2.4 }), 520);
  };
  // A gravação começou a tocar para esta nuvem: a boca e o corpo passam a seguir o volume (em vez do ritmo ao acaso).
  const nvVoice = (node, on) => {
    if (!node || NV_CALM) return;
    const b = nvBody(node);
    if (on === b.voice) return;
    b.voice = on; node.classList.toggle('env', on);
    if (on) { clearInterval(node.ampT); nvRun(); } else { b.to.amp = 0; node.style.removeProperty('--mouth'); nvRun(); }
  };
  let nvLookT = 0, nvLookRaf = 0;
  const nvLook = (x, y) => {
    document.querySelectorAll('.nvchar').forEach(c => {
      const r = c.getBoundingClientRect(); if (!r.width) return;
      if (x == null) { nvAim(c, { ex: 0, ey: 0 }); return; }
      const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * .45), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
      nvAim(c, { ex: dx / d * k * 4, ey: dy / d * k * 6 });
    });
  };
  const nvLookAt = (x, y, ms) => { nvLook(x, y); clearTimeout(nvLookT); nvLookT = setTimeout(() => nvLook(null), ms); };
  if (!NV_CALM) {
    const follow = e => {
      if (nvLookRaf) return;
      nvLookRaf = requestAnimationFrame(() => { nvLookRaf = 0; nvLookAt(e.clientX, e.clientY, 2200); });
    };
    document.addEventListener('pointerdown', e => {
      follow(e);
      const hit = e.target.closest && e.target.closest('.nvdock, .skynv');
      if (hit) nvAim(hit.querySelector('.nvchar'), null, { s: 3.4 }); // achata-se ao toque e volta com um balanço (a nuvem grande tem os gestos dela)
    }, { passive: true });
    document.addEventListener('pointermove', follow, { passive: true });
    // Ao deslizar a página, olha para onde o ecrã vai.
    let lastY = scrollY, scrollRaf = 0;
    addEventListener('scroll', () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; const dy = scrollY - lastY; lastY = scrollY; if (Math.abs(dy) > 6) nvLookAt(innerWidth / 2, dy > 0 ? innerHeight * 1.4 : -innerHeight * .4, 700); });
    }, { passive: true });
    // Pestanejar com ritmo variado (2,4 a 6,2 s), às vezes duas vezes seguidas, como quem está mesmo a olhar.
    const blink = () => {
      setTimeout(blink, 2400 + Math.random() * 3800);
      if (document.hidden) return;
      const all = document.querySelectorAll('.nvchar'), shut = () => { all.forEach(c => c.classList.add('blink')); setTimeout(() => all.forEach(c => c.classList.remove('blink')), 120); };
      shut(); if (Math.random() < .22) setTimeout(shut, 280);
    };
    setTimeout(blink, 2000);
    // Gestos sozinha, de 9 em 9 a 18 em 18 segundos, só quando está parada (não a falar nem a ouvir).
    const idle = () => {
      setTimeout(idle, 9000 + Math.random() * 9000);
      if (document.hidden) return;
      document.querySelectorAll('.nvchar').forEach(c => {
        if (!c.getBoundingClientRect().width) return;
        const mood = c.dataset.mood || 'idle';
        if (mood === 'sleep') { if (Math.random() < .3) nvGesture(c, 'yawn'); return; }
        if (mood !== 'idle') return;
        const g = ['wiggle', 'hop', 'spin', 'peek', 'look', 'look'][Math.floor(Math.random() * 6)];
        if (g !== 'look') return nvGesture(c, g);
        const r = c.getBoundingClientRect();
        nvLookAt(r.left + r.width / 2 + (Math.random() - .5) * 400, r.top + (Math.random() - .3) * 300, 1600);
      });
    };
    setTimeout(idle, 6000);
  }
  // ---------- Música de fundo ----------
  // Uma música calma (audio/musica/cloud-drift.mp3: em ciclo sem costura, mais baixa na banda da voz), desligada por omissão. Liga-se no
  // «♪» do topo do «Hoje» ou nas Definições e a escolha fica neste telemóvel (pn-musica). A voz vem primeiro: quando a nuvem fala, a
  // música baixa para um quarto; enquanto o microfone ouve, cala-se (para o ditado não a apanhar); a respirar com a nuvem fica a 40 %.
  // O nível faz-se com WebAudio só na música (no iPhone o volume de um <audio> não se muda): <audio> → ganho → saída. A voz da nuvem
  // nunca passa por WebAudio (no iOS pode calar as gravações). Só descarrega quando a mãe a liga (preload none; fora da cache do sw.js).
  // Nível: a música está a cerca de -29 LUFS e a voz a -19; com 0,55 fica uns 15 dB abaixo da voz (de noite, ×0,7).
  const MUSIC = { src: 'audio/musica/cloud-drift.mp3', key: 'pn-musica', level: 0.55, night: 0.7, duck: 0.25, breath: 0.4, fadeIn: 2, fadeOut: 0.6, down: 0.3, up: 1.2 };
  const mus = { on: (() => { try { return localStorage.getItem(MUSIC.key) === '1'; } catch { return false; } })(), el: null, ctx: null, gain: null,
    voice: new Set(), mic: false, breath: false, upT: 0, stopT: 0, volT: 0, nightT: 0 };
  const musNight = () => { const h = new Date().getHours(); return h >= 22 || h < 6; };
  const musPlaying = () => !!mus.el && !mus.el.paused;
  // O nível que a música deve ter agora (0 = calada).
  const musTarget = () => {
    if (!mus.on || document.hidden || mus.mic) return 0;
    const v = MUSIC.level * (musNight() ? MUSIC.night : 1);
    return mus.breath ? v * MUSIC.breath : mus.voice.size ? v * MUSIC.duck : v;
  };
  // Para os testes (atributos inofensivos): off, wait (ligada mas à espera de um toque ou com a app escondida), on, duck, quiet, breath.
  const musMark = () => {
    const b = document.body; if (!b) return;
    b.dataset.musica = !mus.on ? 'off' : !musPlaying() ? 'wait' : mus.mic ? 'quiet' : mus.breath ? 'breath' : mus.voice.size ? 'duck' : 'on';
    b.dataset.musicaLevel = (musPlaying() ? musTarget() : 0).toFixed(2);
  };
  // Leva o nível até target em cerca de secs segundos (curva suave, que parte de onde estiver, mesmo a meio de outra).
  const musRamp = (target, secs) => {
    if (mus.gain) {
      const g = mus.gain.gain, now = mus.ctx.currentTime;
      g.cancelScheduledValues(now); g.setTargetAtTime(target, now, Math.max(0.01, secs / 3));
    } else if (mus.el) { // sem WebAudio: o volume do próprio elemento, aos poucos
      clearInterval(mus.volT);
      const from = mus.el.volume, t0 = performance.now();
      mus.volT = setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / (secs * 1000));
        try { mus.el.volume = Math.max(0, Math.min(1, from + (target - from) * k)); } catch { /* volume só de leitura */ }
        if (k >= 1) clearInterval(mus.volT);
      }, 50);
    }
  };
  const musPlay = () => {
    if (!mus.el) return;
    if (mus.ctx && mus.ctx.state !== 'running') { try { const r = mus.ctx.resume(); if (r && r.catch) r.catch(() => {}); } catch { /* fica para o próximo toque */ } }
    try { const p = mus.el.play(); if (p && p.then) p.then(musMark, musMark); } catch { /* fica para o próximo toque */ }
  };
  // Põe o nível certo para o momento; calada porque foi desligada ou a app ficou escondida, pára de tocar no fim da descida.
  const musUpdate = secs => {
    clearTimeout(mus.stopT);
    if (!mus.el) { musMark(); return; }
    const target = musTarget();
    musRamp(target, secs);
    if (!target && (!mus.on || document.hidden)) mus.stopT = setTimeout(() => { if (!musTarget() && mus.el) { mus.el.pause(); musMark(); } }, secs * 1000 + 80);
    musMark();
  };
  // Criada só na primeira vez que a mãe a liga (é esse toque que deixa o iPhone tocar).
  const musBuild = () => {
    if (mus.el) return;
    const a = mus.el = document.createElement('audio');
    a.id = 'musica'; a.loop = true; a.preload = 'none'; a.hidden = true; a.setAttribute('playsinline', ''); a.setAttribute('aria-hidden', 'true');
    a.src = MUSIC.src;
    a.addEventListener('playing', musMark); a.addEventListener('pause', musMark);
    document.body.appendChild(a);
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      try {
        mus.ctx = new AC(); mus.gain = mus.ctx.createGain(); mus.gain.gain.value = 0;
        mus.ctx.createMediaElementSource(a).connect(mus.gain); mus.gain.connect(mus.ctx.destination);
      } catch { mus.gain = null; }
    }
    if (!mus.gain) try { a.volume = 0; } catch { /* volume só de leitura */ }
  };
  // No iPhone, o que passa por WebAudio cala-se com o botão do silêncio; com a música ligada, a página pede o modo «reprodução»
  // (iOS 17 ou mais recente), como um leitor de música. Ao desligar, volta ao normal.
  const musSession = on => { try { if (navigator.audioSession) navigator.audioSession.type = on ? 'playback' : 'auto'; } catch { /* não há */ } };
  // Começa (ou recomeça) do silêncio e sobe devagar (2 s).
  const musStart = () => {
    musSession(true);
    musBuild();
    if (!musPlaying()) {
      if (mus.gain) { const g = mus.gain.gain, now = mus.ctx.currentTime; g.cancelScheduledValues(now); g.setValueAtTime(0, now); }
      else try { mus.el.volume = 0; } catch { /* volume só de leitura */ }
    }
    clearTimeout(mus.stopT);
    musPlay(); musRamp(musTarget(), MUSIC.fadeIn); musMark();
  };
  const musSet = on => {
    mus.on = !!on;
    try { if (mus.on) localStorage.setItem(MUSIC.key, '1'); else localStorage.removeItem(MUSIC.key); } catch { /* sem armazenamento */ }
    document.querySelectorAll('.musbtn').forEach(b => b.setAttribute('aria-pressed', String(mus.on)));
    document.querySelectorAll('.musswitch input').forEach(i => { i.checked = mus.on; });
    clearInterval(mus.nightT);
    if (mus.on) { musStart(); mus.nightT = setInterval(() => { if (musPlaying()) musUpdate(4); }, 5 * 60e3); } // às 22h baixa um pouco
    else { musUpdate(MUSIC.fadeOut); setTimeout(() => { if (!mus.on) musSession(false); }, MUSIC.fadeOut * 1000 + 200); }
  };
  // Uma voz começou ou acabou (src = o elemento de áudio, ou 'tts'). Entre duas gravações seguidas não chega a subir.
  const musVoice = (src, on) => {
    if (on) { clearTimeout(mus.upT); if (!mus.voice.has(src)) { mus.voice.add(src); musUpdate(MUSIC.down); } return; }
    if (!mus.voice.delete(src)) return;
    clearTimeout(mus.upT); mus.upT = setTimeout(() => { if (!mus.voice.size) musUpdate(MUSIC.up); }, 400);
  };
  const musMic = on => { if (mus.mic === !!on) return; mus.mic = !!on; musUpdate(on ? MUSIC.down : MUSIC.up); };
  const musBreath = on => { if (mus.breath === !!on) return; mus.breath = !!on; musUpdate(on ? MUSIC.down : MUSIC.up); };
  // Qualquer outro áudio que toque (a nuvem, as gravações do Diário) baixa a música enquanto toca.
  const musWatch = m => {
    m.musWatched = true;
    const off = () => musVoice(m, false);
    m.addEventListener('playing', () => musVoice(m, true));
    ['pause', 'ended', 'error', 'emptied'].forEach(ev => m.addEventListener(ev, off));
  };
  ['playing', 'pause', 'ended', 'error'].forEach(ev => document.addEventListener(ev, e => {
    const m = e.target;
    if (m instanceof HTMLMediaElement && m !== mus.el && !m.musWatched) musVoice(m, ev === 'playing');
  }, true));
  // Ligada numa vez anterior: o iPhone só deixa tocar depois de um toque, por isso começa no primeiro toque em qualquer sítio.
  const musKick = e => {
    if (!mus.on || document.hidden || (e.target && e.target.closest && e.target.closest('.musbtn, .musswitch'))) return;
    if (!musPlaying()) musStart(); else if (mus.ctx && mus.ctx.state !== 'running') musPlay();
  };
  ['touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, musKick, true));
  // App escondida: desce depressa e pára; ao voltar, recomeça com a subida suave.
  document.addEventListener('visibilitychange', () => { if (!mus.on || !mus.el) return; if (document.hidden) musUpdate(0.3); else musStart(); });
  window.addEventListener('pagehide', () => { if (mus.el) mus.el.pause(); });
  musMark();
  // O «♪» redondo do topo do «Hoje» e o interruptor das Definições (os dois mostram sempre o mesmo).
  const musBtn = () => el('button', { class: 'musbtn', 'aria-pressed': String(mus.on), 'aria-label': t().musicTitle, title: t().musicTitle, onclick: () => musSet(!mus.on) },
    el('span', { 'aria-hidden': 'true' }, '♪'));
  const musCard = () => el('div', { class: 'card' }, el('h2', {}, t().musicTitle), el('p', { class: 'muted' }, t().musicNote),
    el('label', { class: 'check musswitch' }, el('input', { type: 'checkbox', role: 'switch', checked: mus.on, onchange: e => musSet(e.target.checked) }), t().musicLabel));
  // Toque com sítio, na nuvem grande. Reconhece: festa na cabeça («pat»), festas contínuas de um lado para o outro («pet»:
  // derrete-se), dedo parado na barriga («tickle»: riso), dois toques («double»: saltinho) e deslizar rápido («flick»:
  // cambalhota). Enquanto o dedo está nela, achata-se e segue-o com atraso; ao largar, volta com balanço.
  // Um toque simples continua a ser «falar». O último gesto fica em char.dataset.touch. Devolve eat(): se o toque foi um
  // gesto, o clique que vem a seguir não deve começar a ouvir. Serve a nuvem do palco e a do mundo (na conversa); signal tira
  // os ouvintes quando a conversa fecha (a nuvem do mundo fica, e cada conversa nova junta os seus).
  const nvTouch = (btn, char, { blocked, onGesture, signal }) => {
    let d = null, eaten = false, lastTap = 0, holdT = 0;
    if (NV_CALM) return () => false;
    const on = btn.addEventListener.bind(btn), opt = signal ? { signal } : undefined;
    const zone = y => { const r = char.getBoundingClientRect(), k = (y - r.top) / (r.height || 1); return k < .42 ? 'head' : k > .5 ? 'belly' : 'face'; };
    const did = g => { char.dataset.touch = g; if (d) d.did = g; if (onGesture) onGesture(g); };
    on('pointerdown', e => {
      if (blocked()) return;
      d = { x: e.clientX, y: e.clientY, t: performance.now(), lx: e.clientX, lt: performance.now(), dir: 0, seg: 0, turns: 0, travel: 0, moved: false, zone: zone(e.clientY), did: '' };
      try { btn.setPointerCapture(e.pointerId); } catch { /* sem captura */ }
      nvAim(char, { s: .08 });
      clearTimeout(holdT);
      // Dedo parado na barriga: cócegas.
      if (d.zone === 'belly') holdT = setTimeout(() => {
        if (!d || d.moved || d.did) return;
        did('tickle'); char.dataset.joy = 'rir'; setMood(char, 'happy', 1900);
        [0, 140, 280, 420].forEach((ms, i) => setTimeout(() => nvAim(char, null, { tilt: i % 2 ? -150 : 150, s: 1.6 }), ms));
      }, 380);
    }, opt);
    on('pointermove', e => {
      if (!d) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y, now = performance.now(), step = e.clientX - d.lx;
      if (!d.moved && Math.hypot(dx, dy) < 8) return;
      d.moved = true; clearTimeout(holdT);
      d.travel += Math.abs(step);
      const dir = Math.sign(step);
      if (dir && dir !== d.dir) { if (d.dir && d.seg > 14) d.turns++; d.dir = dir; d.seg = 0; }
      d.seg += Math.abs(step);
      const vx = now > d.lt ? step / (now - d.lt) : 0; d.lx = e.clientX; d.lt = now;
      // Segue o dedo com atraso (a mola) e inclina-se para o lado para onde é puxada.
      const lim = (v, m) => Math.max(-m, Math.min(m, v));
      nvAim(char, { px: lim(dx * .32, 34), py: lim(dy * .32, 26), tilt: lim(vx * 9 + dx * .05, 14) });
      // Vai-e-vem: festas. Derrete-se (mais baixa e larga) e fica com a cara de carinho.
      if (d.did !== 'pet' && d.turns >= 2 && d.travel > 90) { did('pet'); setMood(char, 'care', 2600); }
      if (d.did === 'pet') { nvAim(char, { s: .07 }); clearTimeout(char.moodT); }
    }, opt);
    on('dragstart', e => e.preventDefault(), opt); // (no computador, arrastar com o rato não «pega» na imagem)
    const up = e => {
      if (!d) return;
      clearTimeout(holdT);
      const now = performance.now(), dx = e.clientX - d.x, dy = e.clientY - d.y, dist = Math.hypot(dx, dy), ms = now - d.t;
      if (e.type === 'pointerup' && !d.did) {
        if (d.moved && ms < 380 && dist > 70 && dist / ms > .7) {
          // Deslizar rápido: cambalhota (o clipe, se já estiver no telemóvel; senão, uma voltinha).
          did('flick');
          if (!nvClip(char, 'cambalhota', () => nvClipMood(char, char.dataset.mood))) nvGesture(char, 'spin');
        } else if (d.moved && d.zone === 'head') {
          did('pat'); setMood(char, 'happy', 1500); nvAim(char, null, { s: 2.2 });
        } else if (!d.moved && ms < 380) {
          if (now - lastTap < 340) { did('double'); nvHop(char); lastTap = 0; } else lastTap = now;
        }
      }
      if (d.did === 'pet') setMood(char, 'care', 1800);
      eaten = !!d.did && d.did !== 'double';
      // Largar: volta ao sítio com balanço (a inclinação e a posição oscilam um pouco antes de assentar).
      nvAim(char, { s: 0, px: 0, py: 0, tilt: 0 }, d.did === 'double' ? null : { s: -2.6 });
      d = null;
    };
    on('pointerup', up, opt); on('pointercancel', up, opt);
    return () => { const v = eaten; eaten = false; return v; };
  };
  // O telemóvel: inclinar faz a nuvem inclinar-se (como se pendesse de um fio); abanar deixa-a tonta. Só com a nuvem
  // grande aberta. No iPhone é preciso autorização, pedida uma única vez e só depois de um gesto da mãe (dois toques).
  const MOTION_KEY = 'pn-nuvem-motion';
  const nvMotion = char => {
    if (NV_CALM || !window.DeviceOrientationEvent) return { ask() {}, stop() {} };
    let on = false, dizzyAt = 0;
    const tilt = e => { if (e.gamma == null) return; const b = nvBody(char), lean = Math.max(-12, Math.min(12, -e.gamma * .3)); if (Math.abs(lean - b.lean) > .4) { b.lean = lean; nvRun(); } };
    const shake = e => {
      const a = e.acceleration; if (!a || a.x == null) return;
      const now = Date.now();
      if (Math.hypot(a.x, a.y, a.z) < 17 || now - dizzyAt < 3000) return;
      dizzyAt = now; char.dataset.touch = 'dizzy';
      // Tonta: balança muito e os olhos andam à roda um bocadinho.
      nvAim(char, null, { tilt: 420, s: 2 });
      const r = char.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .45;
      [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => setTimeout(() => { if (char.isConnected) nvLookAt(cx + Math.cos(i * 1.57) * 300, cy + Math.sin(i * 1.57) * 300, 400); }, i * 170));
    };
    const start = () => { if (on) return; on = true; addEventListener('deviceorientation', tilt); addEventListener('devicemotion', shake); };
    const needsAsk = typeof DeviceOrientationEvent.requestPermission === 'function';
    if (!needsAsk || lsGet(MOTION_KEY) === 'granted') start();
    return {
      ask() {
        if (on || !needsAsk || lsGet(MOTION_KEY)) return;
        lsSet(MOTION_KEY, 'asked');
        try { DeviceOrientationEvent.requestPermission().then(r => { lsSet(MOTION_KEY, r); if (r === 'granted') start(); }).catch(() => {}); } catch { /* sem sensores */ }
      },
      stop() { if (on) { removeEventListener('deviceorientation', tilt); removeEventListener('devicemotion', shake); on = false; } const b = nvBodies.get(char); if (b && b.lean) { b.lean = 0; nvRun(); } }
    };
  };
  // Fala: põe o boneco a mexer a boca enquanto fala (com voz, até acabar; sem voz, pelo tamanho da frase).
  // Voz: a do próprio telemóvel. Para soar calma e não a robô, escolhe a melhor voz portuguesa instalada (as
  // «melhoradas» ou «naturais» primeiro), fala devagar, num tom suave, e frase a frase, com uma pausa entre elas.
  const nuvemVoiceOk = () => !!window.speechSynthesis;
  const VOICE_KEY = 'pn-nuvem-voice';
  if (nuvemVoiceOk()) { try { speechSynthesis.getVoices(); } catch { /* as vozes carregam quando o browser quiser */ } }
  const ptVoices = () => {
    const all = speechSynthesis.getVoices(), pt = all.filter(v => /^pt[-_]PT/i.test(v.lang));
    const score = v => {
      const n = (v.name + ' ' + v.voiceURI).toLowerCase();
      return (/premium|natural|neural/.test(n) ? 40 : 0) + (/enhanced|melhorad|siri/.test(n) ? 30 : 0) + (/compact|espeak/.test(n) ? -20 : 0) +
        (/joana|catarina|fernanda|raquel|in[eê]s/.test(n) ? 10 : 0) + (/joaquim|duarte/.test(n) ? -5 : 0);
    };
    return pt.slice().sort((x, y) => score(y) - score(x)); // só vozes de Portugal: nunca uma voz brasileira
  };
  const nuvemVoice = () => { const list = ptVoices(), saved = lsGet(VOICE_KEY); return list.find(v => v.voiceURI === saved) || list[0] || null; };
  // Diz o texto frase a frase. soft = tom de consolo, ainda mais devagar. Chama done quando acaba (ou se falhar).
  const sayAloud = (text, soft, done) => {
    speechSynthesis.cancel();
    musVoice('tts', true); // a voz do telemóvel (só no modo IA de teste) também baixa a música
    const v = nuvemVoice(), parts = (String(text).match(/[^.!?…]+[.!?…]*/g) || [text]).map(x => x.trim()).filter(Boolean);
    let ended = false; const end = () => { if (!ended) { ended = true; musVoice('tts', false); if (done) done(); } };
    parts.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = v ? v.lang : 'pt-PT'; if (v) u.voice = v;
      u.rate = soft ? 0.84 : 0.9; u.pitch = soft ? 0.98 : 1.04; u.volume = 1;
      u.onerror = end; if (i === parts.length - 1) u.onend = end;
      speechSynthesis.speak(u);
    });
  };
  // Voz em fluxo (só nas respostas do modo IA de teste, só vozes de Portugal): diz cada frase assim que fica completa,
  // enquanto o resto da resposta ainda está a chegar. feed(texto até agora, fim?) e, no fim, end(quando acabar de falar).
  const streamTalk = soft => {
    const v = nuvemVoice(), me = { cut: false };
    let said = 0, queued = 0, ended = 0, closed = false, cb = null;
    const fin = () => { if (closed && ended >= queued && cb) { const f = cb; cb = null; musVoice('tts', false); f(); } };
    const push = part => {
      if (me.cut || !part.trim()) return;
      if (!queued) musVoice('tts', true); // como em sayAloud: a voz do telemóvel também baixa a música
      const u = new SpeechSynthesisUtterance(part.trim());
      u.lang = v ? v.lang : 'pt-PT'; if (v) u.voice = v;
      u.rate = soft ? 0.84 : 0.9; u.pitch = soft ? 0.98 : 1.04; u.volume = 1;
      queued++; u.onend = u.onerror = () => { ended++; fin(); };
      speechSynthesis.speak(u);
    };
    me.feed = (full, last) => {
      let rest = full.slice(said), m;
      while ((m = rest.match(/^[\s\S]*?[.!?…]+(?=\s)/))) { push(m[0]); said += m[0].length; rest = full.slice(said); }
      if (last && rest.trim()) { push(rest); said = full.length; }
    };
    me.end = f => { closed = true; cb = f; if (me.cut) { cb = null; musVoice('tts', false); f(); } else fin(); };
    return me;
  };
  // Gravações (audio/nuvem/<id>.mp3): as frases fixas têm voz gravada, mais natural do que a do telemóvel.
  // Um só elemento de áudio para tudo: no iPhone, depois de tocar uma vez num toque da pessoa, pode tocar sozinho.
  let nvAudio = null;
  const hush = () => { if (nvAudio) { nvAudio.onended = nvAudio.onerror = null; nvAudio.pause(); } if (nuvemVoiceOk()) speechSynthesis.cancel(); musVoice('tts', false); };
  // Toca as gravações pela ordem dada; se alguma falhar (ficheiro em falta, sem rede), chama fail.
  const playClips = (ids, done, fail) => {
    if (!nvAudio) { nvAudio = new Audio(); musWatch(nvAudio); } // enquanto a nuvem fala, a música de fundo baixa
    let i = 0;
    const next = () => {
      if (i >= ids.length) { done(); return; }
      nvAudio.onended = () => { i++; next(); };
      nvAudio.onerror = () => { nvAudio.onended = nvAudio.onerror = null; fail(); };
      nvAudio.src = `audio/nuvem/${ids[i]}.mp3`;
      const pr = nvAudio.play(); if (pr && pr.catch) pr.catch(() => { if (nvAudio.onerror) nvAudio.onerror(); });
    };
    next();
  };
  // clips: gravações a tocar em vez de ler o texto (quando o texto junta frases fixas). Sem isso, procura a gravação da frase.
  const speak = (node, text, after, clips, then, live) => {
    if (NV_MORE[node.dataset.joy] && node.querySelector('.nvclip')) nvAnimFetch(node.dataset.joy); // a reação descarrega enquanto ela fala (só no palco)
    setMood(node, 'talk');
    node.dataset.tone = after === 'care' ? 'care' : ''; // a consolar fala com a cara meiga, sem o sorriso aberto
    const gen = node.gen, done = () => { if (node.gen === gen) { setMood(node, after || 'idle', after && after !== 'idle' ? 2600 : 0); if (then) then(); } };
    const quiet = () => { node.talkT = setTimeout(done, Math.min(4200, 600 + text.length * 35)); };
    if (!state.nuvemVoice) { quiet(); return; }
    if (live) { live.end(done); return; } // resposta da IA que já está a ser dita frase a frase
    // Uma só voz: a nuvem fala só com as gravações dela (voz Zara). Se a gravação falhar, tenta outra vez e, se voltar
    // a falhar, fica só o balão (sem passar para a voz do telemóvel). A voz do telemóvel (só de Portugal) fica apenas
    // para as respostas do modo IA de teste, que não têm gravação.
    const tts = () => { try { if (nuvemVoiceOk() && nuvemTest && aiOn() && ptVoices().length) { sayAloud(text, after === 'care', done); return; } } catch { /* sem voz */ } quiet(); };
    hush();
    const ids = clips || (NV.clip(text) ? [NV.clip(text)] : null);
    if (ids && ids.length) {
      let tries = 0;
      nvVoice(node, true);
      const go = () => { try { playClips(ids, done, () => { if (node.gen !== gen) return; if (++tries < 2) setTimeout(() => { if (node.gen === gen) go(); }, 250); else { nvVoice(node, false); quiet(); } }); } catch { nvVoice(node, false); quiet(); } };
      go(); return;
    }
    tts();
  };

  // ---------- Modo IA da nuvem (só em teste) ----------
  // Com uma chave da API do Claude guardada neste telemóvel, a nuvem responde com o Claude (instruções em nuvem.js > AI).
  // A chave fica só no localStorage de quem a colou: nunca vai para o repositório. Por isso este modo só existe com o
  // teste ligado; para todas as mães é preciso um servidor que guarde a chave.
  const AI_KEY = 'pn-nuvem-key', AI_MEM = 'pn-nuvem-mem', AI_CHAT = 'pn-nuvem-chat';
  const lsGet = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
  const lsList = k => { try { const v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : []; } catch { return []; } };
  const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch { /* sem armazenamento */ } };
  // Memória da nuvem, só neste telemóvel (pn-nuvem-me): o nome que a mãe lhe deu (name), o dia em que se conheceram (met),
  // os dias em que falaram (days), como a mãe estava em cada dia (moods), o dia da última lembrança (told), as recusas de
  // que a mãe lhe pediu para esquecer (hush, ids de registos) e se a nuvem se pode lembrar dela (off = não). Serve para a
  // nuvem se lembrar de um dia para o outro («Ontem estavas cansada…»). Sem IA nem servidor. A mãe vê, corrige e apaga
  // tudo isto em «O caderno da nuvem» (openCaderno).
  const ME_KEY = 'pn-nuvem-me';
  const nvMe = () => { try { const v = JSON.parse(localStorage.getItem(ME_KEY)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
  const nvMeSave = m => {
    const keep = iso((d => (d.setDate(d.getDate() - 30), d))(parse(todayIso())));
    m.days = [...new Set(m.days || [])].filter(d => d >= keep).sort();
    m.moods = Object.fromEntries(Object.entries(m.moods || {}).filter(([d]) => d >= keep));
    if (m.hush) m.hush = [...new Set(m.hush)].slice(-60);
    lsSet(ME_KEY, m);
  };
  const nvName = () => { const n = String(nvMe().name || '').trim(); return n || ''; };
  // «A nuvem pode lembrar-se de mim» (no caderno). Desligado: não guarda nada de novo e não fala de outros dias.
  const nvRemembers = () => !nvMe().off;
  // Dias seguidos (até hoje) em que a mãe abriu a nuvem.
  const nvStreak = m => { let n = 0; const d = parse(todayIso()); while ((m.days || []).includes(iso(d))) { n++; d.setDate(d.getDate() - 1); } return n; };
  const NV_FEEL = { tired: 'cansada', work: 'com muito trabalho', sad: 'em baixo', lonely: 'a sentir-te sozinha', guilt: 'a sentir culpa', anxious: 'ansiosa' };
  // Uma lembrança por dia, a primeira que se aplicar: como a mãe estava nos últimos dias, um alimento que o bebé recusou, ou os dias seguidos.
  const nvRecall = () => {
    const m = nvMe(), today = todayIso();
    if (m.off || m.told === today) return null;
    const ago = n => iso((d => (d.setDate(d.getDate() - n), d))(parse(today)));
    const when = n => n === 1 ? 'Ontem' : n === 2 ? 'Anteontem' : 'No outro dia';
    for (const n of [1, 2, 3]) {
      const mood = (m.moods || {})[ago(n)];
      if (NV_FEEL[mood] || mood === 'proud' || (mood === 'ok' && NV.clip(NV.PHRASES.recall.ok))) return { text: NV.PHRASES.recall[mood] }; // «estavas bem» só quando tiver gravação
    }
    const baby = state.baby.name || 'o bebé';
    const recent = state.log.filter(e => e.date >= ago(3) && e.date < today).sort((a, b) => b.date.localeCompare(a.date));
    const hush = new Set(m.hush || []); // recusas que a mãe pediu para esquecer (no caderno): ficam no diário, a nuvem não fala delas
    const no = recent.find(e => e.like === -1 && !hush.has(e.id) && !state.log.some(x => x.food === e.food && x.date > e.date && x.like === 1));
    if (no && F.byId.has(no.food)) {
      const n = Math.round((parse(today) - parse(no.date)) / 864e5);
      return { text: NV.PHRASES.recall.refusal, note: `${fname(F.byId.get(no.food))} · ${when(n).toLowerCase()} · ${baby}` };
    }
    const streak = nvStreak({ days: [...(m.days || []), today] }); // hoje conta, porque está a falar com ela agora
    if ([3, 7, 14, 21, 30].includes(streak)) return { text: NV.PHRASES.streak(streak) };
    return null;
  };
  // Reencontro: a nuvem nota quando a mãe volta depois de três ou mais dias sem falar com ela.
  const nvReencontro = () => {
    const m = nvMe(), today = todayIso();
    if (m.off || m.told === today) return null;
    const past = (m.days || []).filter(d => d < today).sort();
    const last = past[past.length - 1];
    if (!last) return null;
    const gap = Math.round((parse(today) - parse(last)) / 864e5);
    return gap >= 3 ? { text: NV.pick(NV.PHRASES.reencontro) } : null;
  };
  const nvMark = (mood) => {
    const m = nvMe(), today = todayIso();
    if (m.off) return;
    if (!m.met) m.met = today;
    m.days = [...(m.days || []), today];
    if (mood) { m.moods = m.moods || {}; if (mood === 'help' || !m.moods[today] || NV_FEEL[mood]) m.moods[today] = mood; }
    nvMeSave(m);
  };
  // «Chama-te Algodão», «o teu nome é…», «vou-te chamar…»
  const NAME_RE = /(?:chama-te|chamas-te|o teu nome (?:é|e|vai ser|passa a ser)|vou-te chamar|vou chamar-te|vou te chamar)\s+([\p{L}][\p{L}' -]{0,20})/iu;
  const cleanName = v => String(v || '').replace(/[^\p{L}' -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 20).replace(/^\p{Ll}/u, c => c.toUpperCase());
  const aiOn = () => nuvemTest && !!NV && !!NV.AI && !!lsGet(AI_KEY);
  const AI_TIMES = 'pn-nuvem-times';
  const aiForget = () => { lsSet(AI_MEM, null); lsSet(AI_CHAT, null); lsSet(AI_TIMES, null); };
  // Memória da nuvem com IA (como a do Tolan), só neste telemóvel (pn-nuvem-mem):
  // profile = o que é estável (quem ajuda, o trabalho, a fase, o que o bebé gosta e recusa, como a mãe costuma estar);
  // notes = notas soltas das conversas, com data e como a mãe estava; tidied = último dia em que foi arrumada.
  // A versão antiga era uma lista de frases: passa a notas de hoje.
  const memGet = () => {
    let v = null; try { v = JSON.parse(localStorage.getItem(AI_MEM)); } catch { v = null; }
    const blank = { v: 2, profile: {}, notes: [], tidied: '' };
    if (Array.isArray(v)) {
      const m = { ...blank, notes: v.filter(x => typeof x === 'string' && x.trim()).map(x => ({ d: todayIso(), t: x.trim().slice(0, 140), mood: '' })) };
      lsSet(AI_MEM, m); return m;
    }
    if (!v || v.v !== 2) return blank;
    const profile = {};
    for (const [k] of NV.AI.profileKeys) if (typeof (v.profile || {})[k] === 'string' && v.profile[k].trim()) profile[k] = v.profile[k].trim().slice(0, 200);
    const notes = (Array.isArray(v.notes) ? v.notes : []).filter(n => n && typeof n.t === 'string' && n.t.trim())
      .map(n => ({ d: DATE.test(n.d) ? n.d : todayIso(), t: n.t.trim().slice(0, 140), mood: typeof n.mood === 'string' ? n.mood.slice(0, 20) : '' }));
    return { v: 2, profile, notes, tidied: DATE.test(v.tidied) ? v.tidied : '' };
  };
  // Guarda sem repetidos e sem notas com mais de 90 dias (no máximo 40, as mais recentes).
  const memSave = m => {
    const old = iso(new Date(Date.now() - 90 * 864e5)), seen = new Set();
    m.notes = m.notes.filter(n => n.d >= old).reverse().filter(n => { const k = NV.norm(n.t); if (seen.has(k)) return false; seen.add(k); return true; }).reverse().slice(-40);
    lsSet(AI_MEM, m);
  };
  // O perfil estável, como texto (vai em cache: muda pouco, por isso não se paga outra vez em cada mensagem).
  const profileText = m => {
    const rows = NV.AI.profileKeys.map(([k, label]) => m.profile[k] ? `- ${label}: ${m.profile[k]}` : '').filter(Boolean);
    return ['Perfil (o que já sabes e é estável):',
      `- A nuvem chama-se: ${nvName() || 'a nuvem (a mãe ainda não te deu nome)'}`,
      `- O bebé: ${state.baby.name || 'sem nome indicado'}`, ...rows].join('\n');
  };
  // Notas que vêm a propósito: as que partilham palavras com o que a mãe disse (ou com o assunto que o leitor de tom
  // viu) e as mais recentes. Assim a nuvem lembra-se do que importa sem receber a memória toda.
  const relevantNotes = (m, text, about) => {
    const stem = w => w.slice(0, 5), words = new Set((NV.norm(text + ' ' + (about || []).join(' ')).match(/[a-z]{4,}/g) || []).map(stem));
    const now = Date.parse(todayIso());
    return m.notes.map(n => {
      const hit = (NV.norm(n.t).match(/[a-z]{4,}/g) || []).filter(w => words.has(stem(w))).length;
      const days = Math.max(0, (now - Date.parse(n.d)) / 864e5 || 0);
      return { n, s: hit * 3 + Math.max(0, 2 - days / 2) };
    }).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 6).map(x => x.n);
  };
  // Primeira semana da mãe na app: aí a nuvem responde sempre com o modelo grande (é quando se ganha ou perde a mãe).
  const firstWeek = () => !state.since || (parse(todayIso()) - parse(state.since)) / 864e5 < 7;
  // O que a nuvem recebe em cada mensagem (refeito a cada vez): o dia, o bebé, o que já está registado hoje, o tom,
  // as notas que vêm a propósito e, para os alimentos de que a pessoa fala, o texto «como servir» da própria app.
  const nuvemContext = (text, route, mem) => {
    const today = todayIso(), age = ageMonths(), tried = new Set(state.log.map(e => e.food)).size;
    const meals = MEALS.map(m => `${t().meals[m]}: ${mealLine(today, m) || 'nada registado'}`).join('; ');
    const serve = (window.DiaryServe || {}).pt || {}, notes = nvRemembers() ? relevantNotes(mem || memGet(), text, route && route.about) : []; // memória desligada no caderno: nada
    const band = age === null ? null : age < 9 ? 0 : age < 12 ? 1 : 2, ages = ['dos 6 aos 8 meses', 'dos 9 aos 11 meses', 'a partir de 1 ano'];
    const fromApp = NV.parse(text, F.foods).items.slice(0, 4).map(x => {
      const sv = serve[x.id], f = fname(F.byId.get(x.id));
      if (!Array.isArray(sv)) return '';
      return band === null ? `${f}, como servir conforme a idade: ${sv.map((v, i) => `${ages[i]}: ${v}`).join(' ')}` : `${f}, como servir nesta idade: ${sv[band]}`;
    }).filter(Boolean);
    const tone = route ? `Tom: ${route.tone}${route.firstWeek ? ' · primeira semana da mãe na app' : ''}.` : '';
    return [
      `Estado (${fmtDate(today, { weekday: 'long', day: 'numeric', month: 'long' })}, ${new Date().toTimeString().slice(0, 5)})`,
      `Bebé: ${age !== null ? age + ' meses' : 'idade não indicada'}. Já provou ${tried} alimentos diferentes.`,
      `Hoje: ${meals}.`,
      tone,
      notes.length && `Notas (data · como a mãe estava):\n${notes.map(n => `${n.d}${n.mood ? ' · ' + n.mood : ''}: ${n.t}`).join('\n')}`,
      fromApp.length && `Da app (só como servir, nunca quando começar):\n${fromApp.join('\n')}`,
      `\nA pessoa diz: ${text}`,
      NV.AI.refuseRe.test(NV.norm(text)) ? NV.AI.remindRefuse : NV.AI.remind
    ].filter(Boolean).join('\n');
  };
  // Pedido à API do Claude (direto do browser: só aceitável porque a chave é de quem testa).
  const aiFetch = (body, signal, beta) => fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', signal,
    headers: Object.assign({ 'content-type': 'application/json', 'x-api-key': lsGet(AI_KEY), 'anthropic-version': '2026-10-21',
      'anthropic-dangerous-direct-browser-access': 'true' }, beta ? { 'anthropic-beta': 'server-side-fallback-2026-07-01' } : {}),
    body: JSON.stringify(body)
  });
  // Pedido curto com resposta em JSON (leitor de tom e arrumação da memória), no modelo rápido e sem pensar.
  const aiJson = async (model, system, schema, content, ms, maxTokens) => {
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), ms);
    try {
      const res = await aiFetch({ model, max_tokens: maxTokens || 400, ...(/haiku/.test(model) ? { thinking: { type: 'disabled' } } : {}), system,
        output_config: { effort: 'low', format: { type: 'json_schema', schema } }, messages: [{ role: 'user', content }] }, ctrl.signal);
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || data.stop_reason === 'refusal' || data.stop_reason === 'max_tokens') throw new Error('json');
      return JSON.parse((data.content || []).filter(b => b.type === 'text').map(b => b.text).join(''));
    } finally { clearTimeout(timer); }
  };
  // Leitor de tom (como o do Tolan): decide o modelo pelo que está em jogo, não pelo custo. Um pedido de ajuda ou um
  // desabafo apanhado pelas regras da própria app vai logo para o modelo grande, sem esperar pelo leitor.
  const nuvemRoute = async (text, r, before) => {
    const fw = firstWeek(), t0 = Date.now();
    if (r.mood === 'help') return { tone: 'crise', about: [], firstWeek: fw, by: 'app', ms: 0 };
    if (NV.CARE.includes(r.mood)) return { tone: 'emocional', about: [], firstWeek: fw, by: 'app', ms: 0 };
    try {
      const c = CFG.nuvem || {};
      const out = await aiJson(c.routerModel || 'claude-haiku-5-5', NV.AI.router, NV.AI.routerSchema,
        (before ? `A nuvem tinha dito: «${before.slice(0, 200)}»\n` : '') + `A mãe diz: ${text}`, 2500, 200);
      if (!NV.AI.tones.includes(out.tone)) throw new Error('tone');
      return { tone: out.tone, about: (Array.isArray(out.about) ? out.about : []).map(String).slice(0, 4), firstWeek: fw, by: 'ia', ms: Date.now() - t0 };
    } catch { return { tone: r.items.length || r.journal ? 'registo' : 'leve', about: [], firstWeek: fw, by: 'falhou', ms: Date.now() - t0 }; }
  };
  const routeModel = route => {
    const c = CFG.nuvem || {}, deep = c.deep || ['emocional', 'crise', 'duvida', 'primeira-semana'];
    // Uma recusa contada pela mãe também vai para o modelo grande: é frustração, não só um registo.
    return deep.includes(route.tone) || route.refuse || (route.firstWeek && deep.includes('primeira-semana')) ? (c.model || 'claude-opus-5-5') : (c.fastModel || c.model || 'claude-haiku-5-5');
  };
  // Arrumação diária (na primeira vez que a nuvem abre em cada dia), com o modelo rápido: junta, resolve
  // contradições, deita fora o ruído e passa para o perfil o que já está confirmado. Se falhar, tenta amanhã.
  const nvTidy = async () => {
    if (!nvRemembers()) return;
    const m = memGet(), today = todayIso();
    if (m.tidied === today) return;
    m.tidied = today; memSave(m);
    if (!m.notes.length) return;
    try {
      const out = await aiJson((CFG.nuvem || {}).routerModel || 'claude-haiku-5-5', NV.AI.tidy, NV.AI.tidySchema(),
        `Hoje é ${today}.\nPerfil: ${JSON.stringify(m.profile)}\nNotas: ${JSON.stringify(m.notes)}`, 30000, 3000);
      if (!out || typeof out.profile !== 'object' || !Array.isArray(out.notes)) return;
      const fresh = memGet(); // entretanto pode ter chegado uma nota nova: fica
      const kept = out.notes.filter(n => n && typeof n.t === 'string' && n.t.trim()).slice(0, 20)
        .map(n => ({ d: DATE.test(n.d) ? n.d : today, t: n.t.trim().slice(0, 140), mood: String(n.mood || '').slice(0, 20) }));
      const added = fresh.notes.filter(n => !m.notes.some(o => o.t === n.t));
      const profile = {};
      for (const [k] of NV.AI.profileKeys) if (typeof out.profile[k] === 'string' && out.profile[k].trim()) profile[k] = out.profile[k].trim().slice(0, 200);
      memSave({ v: 2, profile, notes: [...kept, ...added].sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0), tidied: today });
    } catch { /* fica como estava; amanhã tenta outra vez */ }
  };
  // Tempos de cada resposta (os últimos 30, neste telemóvel): fim da fala → pedido → 1.ª palavra → 1.ª frase → fim.
  const nvTimes = () => lsList(AI_TIMES);
  const secs = ms => ms == null ? '–' : (ms / 1000).toFixed(1).replace('.', ',') + ' s';
  const timesLine = x => `⏱ pedido ${secs(x.req)} · 1.ª palavra ${secs(x.first)} · 1.ª frase ${secs(x.sent)} · fim ${secs(x.end)} · ${x.model.replace('claude-', '')} (${x.tone}${x.by === 'app' ? ', pela app' : ''})${x.cache ? ' · cache ' + x.cache : ''}`;
  // Pede a resposta ao Claude em fluxo: o texto chega aos bocadinhos (onText recebe o que já se pode mostrar) e, no
  // fim, vêm os dados depois do separador. Devolve { say, mood, log, journal, remember, times }; se falhar, lança um
  // erro com .status e .detail.
  const nuvemAsk = async (text, { route, t0 = Date.now(), onText } = {}) => {
    // Com a memória desligada no caderno, a nuvem não usa nem guarda conversas, notas ou perfil.
    const history = (nvRemembers() ? lsList(AI_CHAT) : []).filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string');
    const mem = nvRemembers() ? memGet() : { v: 2, profile: {}, notes: [], tidied: '' }, model = routeModel(route || { tone: 'leve' }), big = !/haiku/.test(model);
    const body = {
      model, max_tokens: 4000, stream: true,
      // As instruções fixas e o perfil estável vão em cache: só se pagam por inteiro quando mudam.
      system: [{ type: 'text', text: NV.AI.system(F.foods), cache_control: { type: 'ephemeral' } },
        { type: 'text', text: profileText(mem), cache_control: { type: 'ephemeral' } }],
      output_config: { effort: 'low' }, // respostas curtas e rápidas
      messages: [...history, { role: 'user', content: nuvemContext(text, route, mem) }]
    };
    if (big) body.fallbacks = 'default'; // se um filtro de segurança recusar, a API tenta sozinha noutro modelo
    else body.thinking = { type: 'disabled' }; // no modelo rápido, sem pensar: a primeira palavra chega mais cedo
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 45000);
    const tm = { at: Date.now(), tone: route ? route.tone : '', by: route ? route.by : '', model, route: route ? route.ms : 0 };
    try {
      tm.req = Date.now() - t0;
      let res = await aiFetch(body, ctrl.signal, big);
      if (!res.ok) {
        let data = await res.json().catch(() => null);
        const msg = () => (data && data.error && data.error.message) || '';
        if (res.status === 400 && big && /fallback|beta/i.test(msg())) { // conta sem a opção de recurso: repete sem ela
          const plain = Object.assign({}, body); delete plain.fallbacks;
          res = await aiFetch(plain, ctrl.signal, false);
          if (!res.ok) data = await res.json().catch(() => null);
        }
        if (!res.ok) throw Object.assign(new Error('api'), { status: res.status, detail: msg() });
      }
      // Lê o fluxo (server-sent events) aos bocadinhos.
      const reader = res.body.getReader(), dec = new TextDecoder();
      let buf = '', raw = '', stop = '', usage = {}, shown = '';
      const onEvent = ev => {
        if (ev.type === 'message_start') usage = Object.assign({}, ev.message && ev.message.usage);
        else if (ev.type === 'content_block_delta' && ev.delta && ev.delta.type === 'text_delta') {
          if (tm.first == null) tm.first = Date.now() - t0;
          raw += ev.delta.text;
          const p = NV.AI.split(raw), vis = p.say;
          if (tm.sent == null && (/[.!?…]\s/.test(vis) || (p.done && /[.!?…]/.test(vis)))) tm.sent = Date.now() - t0;
          if (vis !== shown) { shown = vis; if (onText) onText(vis); }
        } else if (ev.type === 'message_delta') { if (ev.delta && ev.delta.stop_reason) stop = ev.delta.stop_reason; if (ev.usage) Object.assign(usage, ev.usage); }
        else if (ev.type === 'error') throw Object.assign(new Error('stream'), { status: 529, detail: (ev.error && ev.error.message) || '' });
      };
      for (;;) {
        const { value, done } = await reader.read();
        if (value) buf += dec.decode(value, { stream: true });
        let i;
        while ((i = buf.indexOf('\n\n')) >= 0) {
          const chunk = buf.slice(0, i); buf = buf.slice(i + 2);
          const data = chunk.split('\n').filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('');
          if (data) { let ev = null; try { ev = JSON.parse(data); } catch { ev = null; } if (ev) onEvent(ev); }
        }
        if (done) break;
      }
      tm.end = Date.now() - t0;
      if (stop === 'refusal' || stop === 'max_tokens') throw Object.assign(new Error('stop'), { status: 0, detail: stop });
      const part = NV.AI.split(raw), meta = part.meta || {}, say = part.say.trim();
      if (!say) throw Object.assign(new Error('shape'), { status: 0, detail: '' });
      if (tm.sent == null) tm.sent = tm.end;
      Object.assign(tm, { cache: usage.cache_read_input_tokens || 0, write: usage.cache_creation_input_tokens || 0, input: usage.input_tokens || 0, output: usage.output_tokens || 0 });
      lsSet(AI_TIMES, [...nvTimes(), tm].slice(-30));
      // Guarda as últimas trocas (só as palavras da pessoa e o que a nuvem disse) e as notas novas, com data e tom.
      if (nvRemembers()) lsSet(AI_CHAT, [...history, { role: 'user', content: text }, { role: 'assistant', content: say }].slice(-12));
      const add = (Array.isArray(meta.remember) ? meta.remember : []).map(x => String(x).trim().slice(0, 140)).filter(Boolean);
      // Notas quase iguais a outra de hoje (o modelo rápido às vezes repete o que já guardou) não entram.
      const same = (a, b) => { a = NV.norm(a).replace(/[^a-z0-9 ]/g, ''); b = NV.norm(b).replace(/[^a-z0-9 ]/g, ''); return a === b || a.includes(b) || b.includes(a); };
      if (add.length && nvRemembers()) { const m = memGet(), today = todayIso(); for (const t of add) if (!m.notes.some(n => n.d === today && same(n.t, t))) m.notes.push({ d: today, t, mood: route ? route.tone : '' }); memSave(m); }
      return { say, shown, mood: meta.mood, log: meta.log || null, journal: meta.journal || null, remember: add, times: tm };
    } finally { clearTimeout(timer); }
  };

  // A nuvem solta: fica num canto em todos os ecrãs, arrasta-se com o dedo e salta quando se regista uma refeição.
  let dock = null, peekNode = null, lastLogCount = -1, lastKinds = 0;
  const dockPos = () => { try { return JSON.parse(localStorage.getItem('pn-nuvem-pos')) || {}; } catch { return {}; } };
  const placeDock = () => {
    const p = dockPos(), side = p.side === 'r' ? 'r' : 'l', y = Math.max(0, +p.y || 0);
    dock.style.left = side === 'l' ? '12px' : ''; dock.style.right = side === 'r' ? '12px' : '';
    dock.style.setProperty('--nvy', y + 'px'); dock.dataset.side = side;
  };
  const makeDock = () => {
    dock = el('button', { class: 'nvdock', 'aria-label': 'Falar com a nuvem' }, nuvemArt());
    let sx = 0, sy = 0, moved = false, start = null;
    dock.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; moved = false; start = dock.getBoundingClientRect(); dock.setPointerCapture(e.pointerId); });
    dock.addEventListener('pointermove', e => {
      if (!start) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 8) return;
      moved = true; dock.classList.add('drag'); hidePeek(); nvRest();
      const vx = e.clientX - (dock.lastX ?? e.clientX); dock.lastX = e.clientX;
      const now = performance.now(); if (dock.lastT && now > dock.lastT) dock.vx = vx / (now - dock.lastT); dock.lastT = now;
      if (NV_CALM) dock.firstChild.style.setProperty('--tilt', Math.max(-16, Math.min(16, vx * 1.6)).toFixed(1) + 'deg');
      else nvAim(dock.firstChild, { tilt: Math.max(-20, Math.min(20, vx * 2)), s: -.04 }); // inclina-se para onde vai, um nadinha esticada
      dock.style.right = ''; dock.style.left = Math.min(innerWidth - start.width, Math.max(0, start.left + dx)) + 'px';
      dock.style.top = Math.min(innerHeight - start.height, Math.max(60, start.top + dy)) + 'px'; dock.style.bottom = 'auto';
    });
    const end = e => {
      if (!start) return;
      const r = dock.getBoundingClientRect(); start = null; dock.classList.remove('drag'); dock.lastX = null; dock.firstChild.style.removeProperty('--tilt');
      nvAim(dock.firstChild, { tilt: 0, s: 0 }, moved ? { tilt: (dock.vx || 0) * 90, s: 2.6 } : null); // largada: balança e assenta
      dock.style.top = ''; dock.style.bottom = '';
      if (moved) {
        const tabsH = ($('tabs').getBoundingClientRect().height || 0);
        const y = Math.max(0, innerHeight - r.bottom - tabsH - 12);
        // O lado: onde ela ficaria se continuasse com a velocidade do dedo mais 200 ms (um empurrão leva-a para esse lado).
        const aim = r.left + r.width / 2 + (dock.vx || 0) * 200;
        dock.vx = 0; dock.lastT = 0;
        try { localStorage.setItem('pn-nuvem-pos', JSON.stringify({ side: aim < innerWidth / 2 ? 'l' : 'r', y: Math.round(y) })); } catch { /* fica onde estava */ }
        placeDock();
        // Desliza de onde a largaram até ao canto (em vez de saltar), com a curva forte de saída.
        const n = dock.getBoundingClientRect();
        if (!NV_CALM && dock.animate) dock.animate([{ translate: `${r.left - n.left}px ${r.top - n.top}px` }, { translate: '0 0' }], { duration: 380, easing: 'cubic-bezier(.23,1,.32,1)' });
      } else if (e.type === 'pointerup') nvOpen({ go: true }); // leva ao «Hoje» e a conversa abre no mundo
    };
    dock.addEventListener('pointerup', end); dock.addEventListener('pointercancel', end);
    dock.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nvOpen({ go: true }); } });
    document.body.append(dock); placeDock();
    if (!NV_CALM) setTimeout(wander, 30000);
  };
  // Passear: de vez em quando a nuvem dá uns saltinhos até um sítio perto e, passado um bocado, volta ao seu canto.
  const nvRest = () => { if (dock) { dock.style.removeProperty('--wx'); dock.style.removeProperty('--wy'); } };
  const wander = () => {
    if (!dock || !dock.isConnected) return;
    setTimeout(wander, 40000 + Math.random() * 40000);
    if (document.hidden || peekNode || sheetShown() || document.querySelector('.nvstage') || (dock.firstChild.dataset.mood || 'idle') !== 'idle') return;
    const dir = dock.dataset.side === 'r' ? -1 : 1;
    dock.style.setProperty('--wx', Math.round(dir * (12 + Math.random() * 28)) + 'px');
    dock.style.setProperty('--wy', Math.round(-10 - Math.random() * 50) + 'px');
    nvGesture(dock.firstChild, 'hop');
    setTimeout(() => { if (dock) { nvRest(); nvGesture(dock.firstChild, 'hop'); } }, 7000 + Math.random() * 6000);
  };
  const hidePeek = () => { if (peekNode) { peekNode.remove(); peekNode = null; } };
  // ---------- A ilha da nuvem ----------
  // Um pequeno mundo em peluche que cresce com o que o bebé prova (ideia do planeta do Tolan). Cada grupo de alimentos
  // (mapa em ilha.js) faz nascer um objeto na horta; cada alimento novo acende uma estrela; os marcos trazem à ilha uma casinha,
  // um baloiço, um moinho e um balão de ar quente, e ao céu um balão, um passarinho, um arco-íris, um papagaio e uma estrela cadente.
  // Nunca murcha: o que nasceu fica (state.baby.ilha guarda os grupos pela ordem em que nasceram e state.baby.sky o máximo de
  // alimentos diferentes), mesmo que um registo seja apagado depois. Sem tarefas, sem energia, sem dias seguidos.
  // As imagens só se descarregam quando a mãe abre a ilha (no «Hoje» só a miniatura); depois ficam na cache, como as outras fotos.
  const ISLE = window.DiaryIsle;
  const skyCount = () => {
    const n = new Set(state.log.map(e => e.food)).size;
    if (n > (state.baby.sky || 0)) state.baby.sky = n; // fica guardado no próximo save()
    return state.baby.sky || 0;
  };
  const isleGrow = () => {
    const foods = ISLE.grow(state.log, F.byId), b = state.baby;
    for (const g of foods.keys()) if (!b.ilha.includes(g)) b.ilha.push(g);
    return { order: b.ilha, foods, n: skyCount() };
  };
  // A ilha decorada (Decorar a ilha): os dados do bebé ativo, o sítio de cada objeto (o que a mãe mudou ou a casa dele) e o nome da ilha.
  const isleDeco = () => state.baby.ilhaDeco || (state.baby.ilhaDeco = cleanDeco(null));
  const isleAt = k => { const h = ISLE.HOME[k] || ISLE.MARCO_SPOT[k], m = isleDeco().moved[k]; return m ? [m[0], m[1], h[2]] : h; };
  const isleName = () => isleDeco().name || state.baby.name || '';
  const isleTitle = () => isleName() ? t().isleOf(isleName()) : t().isleTitle;
  const upFirst = s => s.charAt(0).toUpperCase() + s.slice(1);
  // A ilha viva (como o planeta do Tolan): quase tudo é CSS (a ilha flutua, nuvens passam, a horta balança ao vento, o baloiço,
  // o papagaio, o balão e o passarinho mexem-se, as estrelas cintilam a ritmos diferentes, o sol roda devagar). Este ciclo só faz
  // o que precisa de JS: a entrada da ilha, a nuvem que acena e às vezes vai até uma planta, as rajadas de vento, as estrelas
  // cadentes à noite e o parallax ao inclinar o telemóvel (só se o telemóvel já der a orientação; aqui não se pede autorização).
  // Um só requestAnimationFrame por cena. A da folha pára quando a folha fecha; a do «Hoje» (ilha em linha) fica em pausa (também
  // o CSS) enquanto há uma folha ou a conversa aberta, quando sai do ecrã ou o separador fica escondido, e pára quando o «Hoje» sai.
  // Só transform e opacity. Com «reduzir movimento» nada disto liga.
  let isleStop = null, isleRainDay = '';
  // Cada coisa fica de pé no seu sítio: [x, y, largura] (ilha.js, em frações da imagem da ilha; (x, y) é o pé) -> posição em % da ilha.
  // As de trás ficam por trás das da frente (z-index pela altura do pé); --wd é o atraso do vento (uma onda da esquerda para a direita).
  const ISLE_AR = 1; // o mapa é quadrado
  const pc = v => (v * 100).toFixed(2) + '%';
  const islePlace = ([iw, ih], [x, y, w], z) =>
    `left:${pc(x - w / 2)};top:${pc(y - w * ih / iw * ISLE_AR * .96)};width:${pc(w)};z-index:${z || Math.round(y * 100) + 50};--wd:${(x * 2.4).toFixed(2)}`;
  const isleImg = (k, extra) => el('img', { src: ISLE.file(k), alt: '', loading: 'lazy', decoding: 'async', draggable: false, ...extra });
  const isleLive = (root, scene, { art, nv, horta, night, intro, inline, life, order }) => {
    if (CALM || !scene.animate) return null;
    const near = scene.querySelector('.islenear'), far = scene.querySelector('.islefar'), box = scene.querySelector('.islebox');
    // No mundo do «Hoje», o mapa é o chão: não há parallax (as estrelas e o sol ficam presos às nuvens da borda).
    const layers = inline ? [] : [...root.querySelectorAll('.islelayer')].map(x => [x, +x.dataset.depth]);
    if (intro) {
      near.animate(inline ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: 'translateY(16%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: 90, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      setTimeout(() => { if (night || !nv.isConnected || document.body.classList.contains('zoning')) return; nvGesture(art, 'wiggle'); setMood(art, 'happy', 1500); }, 560); // a nuvem acena (não a meio de uma conversa)
    }
    const rnd = (a, b) => a + Math.random() * (b - a), t0 = performance.now();
    const today = todayIso(), G = order.length, FROM = ISLE.LIFE_FROM;
    const due = { gust: t0 + rnd(3500, 6500), wander: night ? Infinity : t0 + rnd(5000, 8000), shoot: night ? t0 + rnd(1800, 4000) : Infinity, calm: 0,
      fly: night || G < FROM.borboleta || isleDeco().items.some(x => x.kind === 'borboleta') ? Infinity : t0 + rnd(2500, 5000), // a borboleta posta pela mãe descansa peek: life.peek ? t0 + rnd(5000, 9000) : Infinity,
      rain: ISLE.rainy(today) && !(inline && isleRainDay === today) ? t0 + 2400 : Infinity };
    let raf = 0, px = 0, py = 0, tx = 0, ty = 0, base = null, walking = false, seen = true;
    const clamp = v => Math.max(-1, Math.min(1, v));
    const orient = e => { if (e.gamma == null) return; if (!base) base = [e.gamma, e.beta]; tx = clamp((e.gamma - base[0]) / 18); ty = clamp((e.beta - base[1]) / 18); };
    // A nuvem vai até uma planta da horta, inclina-se para ela (como quem cuida da horta) e volta; o regador dá uma inclinadela.
    const wander = () => {
      const pick = horta.filter(h => ISLE.GARDEN.includes(h.dataset.k));
      if (!pick.length || walking || art.dataset.mood !== 'idle' || document.body.classList.contains('zoning') || (inline && worldS && worldS.walk)) return; // foi a pé para outro sítio: fica lá
      const h = pick[Math.floor(Math.random() * pick.length)], W = box.clientWidth, H = box.clientHeight, N = ISLE.NUVEM, [hx, hy, hw] = h.at;
      const side = Math.sign(hx - N[0]) || 1, gap = (N[2] * .42 + hw * .3) * W, far = inline ? .1 : .3; // no mapa grande, só uns passos na direção da horta
      const dx = Math.max(-far * W, Math.min(far * W, (hx - N[0]) * W - side * gap)), dy = Math.max(-far * H, Math.min(far * H, (hy - N[1]) * H * .8));
      const at = (f, r, lift = 0) => `translate(${(dx * f).toFixed(1)}px,${(dy * f - lift).toFixed(1)}px) rotate(${r}deg)`;
      const z = nv.style.zIndex; if (hy > N[1]) nv.style.zIndex = +h.style.zIndex - 1;
      walking = true;
      const a = nv.animate([{ transform: 'none' }, { transform: at(.33, side * 3, 5), offset: .08 }, { transform: at(.66, side * 2, 0), offset: .15 }, { transform: at(1, side * 2, 4), offset: .22 },
        { transform: at(1, side * 8), offset: .32 }, { transform: at(1, side * 8), offset: .58 }, { transform: at(1, 0), offset: .66 },
        { transform: at(.5, -side * 3, 5), offset: .8 }, { transform: 'none' }], { duration: 8200, easing: 'ease-in-out' });
      setTimeout(() => {
        if (!nv.isConnected || document.body.classList.contains('zoning')) return; setMood(art, 'care', 2000);
        h.firstChild.animate([{ transform: 'none' }, { transform: `rotate(${-side * 6}deg)`, offset: .3 }, { transform: `rotate(${side * 3}deg)`, offset: .6 }, { transform: 'none' }], { duration: 1100, easing: 'ease-in-out' });
        life.regador.firstChild.animate([{ transform: 'none' }, { transform: 'rotate(-18deg)', offset: .3 }, { transform: 'rotate(-14deg)', offset: .7 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' });
      }, 8200 * .34);
      a.finished.catch(() => {}).then(() => { walking = false; nv.style.zIndex = z; });
    };
    // Estrela cadente pequena, à noite.
    const shoot = () => {
      const s = el('span', { class: 'isleshoot', 'aria-hidden': 'true', style: `left:${rnd(40, 88).toFixed(1)}%;top:${rnd(4, 26).toFixed(1)}%` }, el('img', { src: 'img/ceu/estrela.webp', alt: '' }));
      far.append(s);
      s.animate([{ transform: 'translate(0,0) rotate(-24deg)', opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .7 }, { transform: 'translate(-150px,66px) rotate(-24deg)', opacity: 0 }],
        { duration: 1300, easing: 'cubic-bezier(.4,0,.8,.6)' }).finished.catch(() => {}).then(() => s.remove());
    };
    // A borboleta atravessa a ilha de vez em quando, a esvoaçar (as asas batem em CSS).
    const fly = () => {
      const W = box.clientWidth, H = box.clientHeight, dir = Math.random() < .5 ? 1 : -1, w = ISLE.LIFE.borboleta, span = (1 + w * 2) * W * dir, drift = rnd(-.12, .12) * H;
      const b = el('span', { class: 'islelife isleflyer', 'aria-hidden': 'true', style: `left:${dir > 0 ? pc(-w) : '100%'};top:${rnd(14, 42).toFixed(1)}%;width:${pc(w)};z-index:400` }, isleImg('borboleta'));
      box.append(b);
      const k = [...Array(9)].map((_, i) => { const f = i / 8; return { transform: `translate(${(span * f).toFixed(1)}px,${(Math.sin(f * Math.PI * 3) * H * .06 + drift * f).toFixed(1)}px) rotate(${(Math.cos(f * Math.PI * 3) * 8).toFixed(1)}deg)`, opacity: i && i < 8 ? 1 : 0 }; });
      b.animate(k, { duration: rnd(9000, 12000), easing: 'linear' }).finished.catch(() => {}).then(() => b.remove());
    };
    // O coelhinho espreita por trás do monte e volta a esconder-se.
    const peek = () => {
      const img = life.peek.firstChild;
      img.animate([{ transform: 'translateY(101%)' }, { transform: 'translateY(40%)', offset: .18 }, { transform: 'translateY(40%) rotate(-5deg)', offset: .4 }, { transform: 'translateY(38%) rotate(4deg)', offset: .62 },
        { transform: 'translateY(40%)', offset: .8 }, { transform: 'translateY(101%)' }], { duration: 4800, easing: 'ease-in-out' });
    };
    // Num dia de chuva, uma nuvenzinha passa por cima da horta, fica um bocadinho (as gotas baloiçam) e vai-se embora.
    const rain = () => {
      const W = box.clientWidth, c = el('span', { class: 'islelife islerain', 'aria-hidden': 'true', style: islePlace(ISLE.DIM['nuvem-chuva'], ISLE.LIFE.chuva, 500) }, isleImg('nuvem-chuva'));
      box.append(c); if (inline) isleRainDay = today;
      c.animate([{ transform: `translateX(${(-.45 * W).toFixed(0)}px)`, opacity: 0 }, { transform: 'none', opacity: 1, offset: .22 }, { transform: 'translateX(6px)', opacity: 1, offset: .74 },
        { transform: `translateX(${(.5 * W).toFixed(0)}px)`, opacity: 0 }], { duration: 11000, easing: 'ease-in-out' }).finished.catch(() => {}).then(() => c.remove());
    };
    // A da folha corre enquanto a folha está aberta; a do «Hoje» só quando está à vista e nada está por cima.
    const active = () => !document.hidden && (inline ? seen && !sheetShown() && !document.querySelector('.nvstage[open]') : true);
    const set = st => { scene.dataset.loop = st; root.classList.toggle('paused', st === 'paused'); };
    const tick = now => {
      if (!scene.isConnected || (!inline && !sheetShown())) return stop();
      if (!active()) { raf = 0; set('paused'); return; }
      if (now > due.gust) { scene.classList.add('gust'); due.calm = now + 4600; due.gust = now + rnd(11000, 19000); }
      if (due.calm && now > due.calm) { scene.classList.remove('gust'); due.calm = 0; }
      if (now > due.wander) { wander(); due.wander = now + rnd(14000, 22000); }
      if (now > due.shoot) { shoot(); due.shoot = now + rnd(6000, 13000); }
      if (now > due.fly) { fly(); due.fly = now + rnd(14000, 26000); }
      if (now > due.peek) { peek(); due.peek = now + rnd(20000, 40000); }
      if (now > due.rain) { rain(); due.rain = Infinity; }
      if (inline) worldZoomTick();
      px += (tx - px) * .08; py += (ty - py) * .08;
      // Parallax: só escreve enquanto as camadas ainda não chegaram ao sítio (com o telemóvel parado, não faz nada).
      if (Math.abs(tx - px) + Math.abs(ty - py) > .001) for (const [x, d] of layers) x.style.transform = `translate3d(${(px * d).toFixed(2)}px,${(py * d * .6).toFixed(2)}px,0)`;
      raf = requestAnimationFrame(tick);
    };
    // Volta a correr quando deixa de haver motivo para a pausa (folha ou conversa fechada, de volta ao ecrã, separador visível).
    const wake = () => {
      if (!scene.isConnected) return stop();
      if (raf || !active()) return;
      const now = performance.now(); for (const k of ['gust', 'wander', 'shoot', 'fly', 'peek', 'rain']) if (due[k] < now) due[k] = now + rnd(2500, 6000);
      set('on'); raf = requestAnimationFrame(tick);
    };
    const io = inline && 'IntersectionObserver' in window ? new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) wake(); }) : null;
    if (io) io.observe(root);
    const stop = () => {
      cancelAnimationFrame(raf); raf = 0; set('off');
      removeEventListener('deviceorientation', orient); document.removeEventListener('visibilitychange', wake); document.removeEventListener('close', wake, true);
      if (io) io.disconnect();
      if (isleStop === stop) isleStop = null;
    };
    addEventListener('deviceorientation', orient); document.addEventListener('visibilitychange', wake);
    if (inline) document.addEventListener('close', wake, true); // folhas e conversa são <dialog>: «close» chega aqui na captura
    set('on'); raf = requestAnimationFrame(tick);
    // No mundo do «Hoje», arrastar o dedo pelo céu vazio também inclina as camadas (o mesmo parallax do telemóvel; ao largar, volta ao sítio).
    stop.tilt = (x, y) => { tx = clamp(x); ty = clamp(y); };
    return stop;
  };
  // Dias em que se chegou a um marco (pela ordem dos registos): nesse dia há um presente à porta da casinha.
  const marcoDays = () => {
    const seen = new Set(), days = [];
    for (const e of [...state.log].sort((a, b) => a.date.localeCompare(b.date))) if (!seen.has(e.food)) { seen.add(e.food); if (CFG.milestones.includes(seen.size)) days.push(e.date); }
    return days;
  };
  // Um enfeite posto pela mãe: de pé no seu sítio (o pé em (x, y)), à frente ou atrás das outras coisas pela altura do pé;
  // os do céu ficam atrás de tudo, a nuvenzinha de chuva à frente e o passarinho por cima da árvore. A cor só nas flores.
  const decoZ = it => { const z = ISLE.DECO[it.kind].zone; return z === 'sky' ? 6 : z === 'air' ? 460 : z === 'tree' ? 330 : Math.round(it.y * 100) + 52; };
  const decoShadow = 'drop-shadow(0 2px 2px rgba(70,51,43,.14))';
  const decoNode = it => {
    const d = ISLE.DECO[it.kind], img = isleImg(d.img);
    if (it.tint) img.style.filter = ISLE.TINTS[it.tint] + ' ' + decoShadow;
    return el('span', { class: 'isledeco' + (it.flip ? ' flip' : ''), 'data-id': it.id, 'data-kind': it.kind, 'data-zone': d.zone, 'aria-hidden': 'true',
      style: islePlace(ISLE.DIM[d.img], [it.x, it.y, d.w * ISLE.DECO_S[it.s]], decoZ(it)) }, img);
  };
  const ISLE_FIRM = ['ovo', 'frango', 'iogurte', 'pao']; // não balançam ao vento (o ninho, o galinheiro, a bilha e o cesto)
  // A cena da ilha (céu, ilha, horta, marcos, nuvem), a mesma na folha e no «Hoje». Na folha cada coisa é um botão que diz o que é;
  // no «Hoje» (inline) são só imagens e a cena toda abre a folha (só a nuvem, em português, é que abre a conversa).
  const isleScene = ({ inline, world, was, tell, onNuvem }) => {
    const { order, foods, n } = isleGrow(), night = nightNow(), D = ISLE.DIM, G = order.length, L = ISLE.LIFE, FROM = ISLE.LIFE_FROM;
    const thing = (cls, k, pos, label, say, fresh, key, extra) => {
      const img = isleImg(k);
      if (inline) return el('span', { class: cls, style: pos, 'data-k': key, 'aria-hidden': 'true' }, img, extra);
      const b = el('button', { class: cls + (fresh ? ' fresh' : ''), style: pos, 'aria-label': label, 'data-k': key, onclick: () => say(b) }, img, extra);
      return b;
    };
    const marcoSay = (name, m) => node => tell(upFirst(t().isleA[name]), t().isleAt(m), node);
    // Horta: um objeto por grupo, sempre na casa desse grupo (ilha.js > HOME), pela ordem em que nasceram.
    const horta = order.filter(g => ISLE.HOME[g]).map(g => {
      const ids = foods.get(g) || [], names = ids.map(id => fname(F.byId.get(id))), k = ISLE.ART[g];
      const line = ids.length ? t().isleTried(ids.length) + ': ' + names.slice(0, 4).join(', ') + (names.length > 4 ? '…' : '') : '';
      const x = thing('islething' + (ISLE_FIRM.includes(g) ? ' firm' : ''), k, islePlace(D[k], isleAt(g)), t().isleGroups[g], node => tell(t().isleGroups[g], line, node), order.indexOf(g) >= was.g, g);
      x.at = isleAt(g); return x;
    });
    // Marcos na ilha. O moinho tem as pás à parte, para rodarem devagar à volta do botão lá de cima.
    const P = ISLE.PAS, [tw, th] = D['moinho-corpo'], [pw, ph] = D['moinho-pas'], pasH = P.w * tw * ph / pw / th;
    const pas = () => isleImg('moinho-pas', { className: 'islepas', style: `width:${pc(P.w)};left:${pc(P.at[0] - P.w * P.c[0])};top:${pc(P.at[1] - pasH * P.c[1])};transform-origin:${pc(P.c[0])} ${pc(P.c[1])}` });
    const marcos = Object.entries(ISLE.ISLE_MARCOS).filter(([m, name]) => n >= +m && ISLE.MARCO_SPOT[name]).map(([m, name]) =>
      thing('islething marco', ISLE.MARCO_ART[name], islePlace(D[ISLE.MARCO_ART[name]], isleAt(name)), upFirst(t().isleA[name]), marcoSay(name, +m), +m > was.n, name, name === 'moinho' ? pas() : null));
    // A nuvem mora na clareira redonda do meio (em todos os idiomas; a conversa com ela é só em português).
    const art = nuvemArt(world ? 'felt' : ''); art.dataset.mood = night ? 'sleep' : 'idle';
    const nvPos = islePlace([663, 629], ISLE.NUVEM);
    const nv = onNuvem ? el('button', { class: 'islenv', style: nvPos, 'aria-label': inline || (world && nuvemOn()) ? 'Falar com a nuvem' : t().isleNuvemLabel, onclick: e => onNuvem(e) }, art)
      : el('span', { class: 'islenv', style: nvPos, 'aria-hidden': 'true' }, art);
    // Vida (só enfeites): o regador ao lado da nuvem, flores, o cesto da colheita, o presente no dia de um marco, a joaninha numa planta da horta
    // e o coelhinho atrás do monte (este só aparece a mexer: com «reduzir movimento» nem se cria).
    const deco = (k, at, cls = '', z) => el('span', { class: 'islelife ' + cls, 'data-k': k, style: islePlace(D[k], at, z), 'aria-hidden': 'true' }, isleImg(k));
    const regador = deco('regador', L.regador);
    const bed = G >= FROM.joaninha && horta.find(h => ISLE.GARDEN.includes(h.dataset.k));
    let bug = null;
    const bugAt = () => { const [x, y, w] = bed.at, [iw, ih] = D[ISLE.ART[bed.dataset.k]]; return islePlace(D.joaninha, [x + w * .16, y - w * ih / iw * ISLE_AR * .52, L.joaninha], Math.round(y * 100) + 51); };
    if (bed) { bug = deco('joaninha', [0, 0, 0], 'bug'); bug.style.cssText = bugAt(); }
    let peek = null;
    if (!CALM && !night && G >= FROM.coelhinho) {
      const [x, y, w] = L.coelhinho, [iw, ih] = D.coelhinho, h = w * ih / iw * ISLE_AR;
      peek = el('span', { class: 'islelife islepeek', 'aria-hidden': 'true', style: `left:${pc(x - w / 2)};top:${pc(y - h)};width:${pc(w)};height:${pc(h)};z-index:${Math.round(y * 100) + 50}` }, isleImg('coelhinho'));
    }
    const life = [regador, L.flores.filter((_, i) => G >= FROM.flores[i]).map(at => deco('flores', at, 'flor')), G >= FROM.cesto ? deco('cesto', L.cesto) : null,
      n >= 10 && marcoDays().includes(todayIso()) ? deco('presente', L.presente, 'gift') : null, bug, peek];
    // Neve (de 1 de dezembro a 28 de fevereiro): uns poucos flocos a cair devagar à frente da ilha.
    const snow = !CALM && ISLE.snowy(new Date()) ? el('div', { class: 'islesnow', 'aria-hidden': 'true' }, [...Array(7)].map((_, i) =>
      el('span', { class: 'isleflake', style: `left:${(6 + i * 13.4 + (i % 2) * 3).toFixed(1)}%;width:${(3.4 + (i * 5 % 3) * .7).toFixed(1)}%;animation-duration:${16 + (i * 7 % 6) * 2}s;animation-delay:-${(i * 3.7 % 18).toFixed(1)}s` },
        isleImg('floco-neve', { style: `animation-delay:-${(i * .9).toFixed(1)}s` })))) : null;
    // Céu: o sol (ou a lua, das 22h às 6h), uma estrela por alimento novo e os marcos do céu.
    const skyPos = (name, [x, y, w]) => { const [iw, ih] = D[ISLE.MARCO_ART[name] || name]; return `left:${x - w / 2}%;top:${(y - w * ih / iw / 2).toFixed(2)}%;width:${w}%`; };
    const sun = night ? 'lua' : 'sol';
    const stars = ISLE.starSpots(n).map((p, i) => el('img', { class: 'islestar' + (i >= was.n ? ' fresh' : ''), src: 'img/ceu/estrela.webp', alt: '', loading: 'lazy', decoding: 'async',
      style: `left:${p.x.toFixed(1)}%;top:${p.y.toFixed(1)}%;width:${p.s.toFixed(1)}%;animation-duration:${(3.2 + (i * 7 % 5) * .75).toFixed(2)}s;animation-delay:-${p.d}s` }));
    const skyThings = [...Object.entries(ISLE.SKY_MARCOS), ['100', 'balao-ar']].filter(([m]) => n >= +m).map(([m, name]) =>
      thing('islesky' + (['balao', 'papagaio', 'balao-ar'].includes(name) ? ' float' : ''), ISLE.MARCO_ART[name] || name,
        skyPos(name, ISLE.SKY_SPOT[name]), upFirst(t().isleA[name]), marcoSay(name, +m), +m > was.n, name));
    // No mundo: tocar no próprio sítio (a horta, a casinha, o galinheiro e o pomar, o monte e o lago) abre a zona; o galinheiro e o pomar
    // abrem a horta lá em baixo, na quinta. Por cima de cada tabuleta do desenho, uma placa de madeira com o nome do sítio e o que lá se faz.
    const go = k => () => k === 'pomar' ? zoneOpen('horta', { farm: true }) : zoneOpen(k);
    const places = world ? Object.entries(ISLE.PLACES).map(([k, [x0, y0, x1, y1]]) => el('button', { class: 'isleplace', 'data-z': k, tabindex: -1, 'aria-hidden': 'true', onclick: go(k),
      style: `left:${pc(x0)};top:${pc(y0)};width:${pc(x1 - x0)};height:${pc(y1 - y0)}` })) : null;
    const board = (cls, k, [x, y]) => el('button', { class: cls, 'data-z': k, 'aria-label': t().signs[k].join(': '), onclick: go(k),
      style: `left:${pc(x)};top:${pc(y)}` }, el('span', { class: 'isignb' }, el('b', {}, t().signs[k][0]), el('span', {}, t().signs[k][1])));
    const boards = world ? Object.entries(ISLE.SIGNS).filter(([k]) => !ISLE.ISLANDS[k]).map(([k, p]) => board('isign', k, p)) : null;
    // À volta da ilha grande (só no mundo): as pontes de nuvem, as três ilhas pequenas (cada uma abre a sua zona) e as placas delas.
    // Por cima do mapa (as pontas das pontes pousam na borda dele). As imagens só se pedem quando a câmara chega perto (isleNear).
    const outer = world ? (() => {
      const A = ISLE.ISLES_ART, img = (k, cls) => el('img', { class: cls, 'data-src': ISLE.isleFile(k), alt: '', width: A[k][0], height: A[k][1], loading: 'lazy', decoding: 'async', draggable: false });
      const bridges = Object.entries(ISLE.BRIDGES).map(([k, { img: im, a, b, deck = .5 }]) => {
        const hor = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]), d = (-deck * 100).toFixed(1) + '%';
        return el('span', { class: 'islebridge ' + (hor ? 'h' : 'v'), 'data-i': k, 'aria-hidden': 'true',
          style: hor ? `left:${pc(Math.min(a[0], b[0]))};top:${pc((a[1] + b[1]) / 2)};width:${pc(Math.abs(b[0] - a[0]))};translate:0 ${d}`
            : `left:${pc((a[0] + b[0]) / 2)};top:${pc(Math.min(a[1], b[1]))};height:${pc(Math.abs(b[1] - a[1]))};translate:${d} 0` }, img(im, 'islebridgeimg'));
      });
      const isles = Object.entries(ISLE.ISLANDS).map(([k, { img: im, at: [x, y, w] }], i) => el('button', { class: 'isleisle', 'data-i': k, tabindex: -1, 'aria-hidden': 'true', onclick: go(k),
        style: `left:${pc(x - w / 2)};top:${pc(y)};width:${pc(w)};--bd:-${(i * 2.7).toFixed(1)}s` }, img(im, 'isleisleimg')));
      return el('div', { class: 'isleout' }, isles, bridges, Object.keys(ISLE.ISLANDS).map(k => board('isignx', k, ISLE.SIGNS[k])));
    })() : null;
    // Duas camadas, para o parallax ao inclinar o telemóvel (só na folha): o mapa e, por cima, o céu da borda (estrelas, sol ou lua, marcos do céu).
    const scene = el('div', { class: 'isle' + (night ? ' night' : '') },
      el('div', { class: 'islelayer islefar', 'data-depth': 6 },
        el('div', { class: 'islestars', 'aria-hidden': 'true' }, stars),
        el('img', { class: 'islesun ' + sun, src: `img/ceu/${sun}.webp`, alt: '', loading: 'lazy', decoding: 'async', style: skyPos(sun, ISLE.SKY_SPOT[sun]) }),
        skyThings),
      el('div', { class: 'islelayer islenear', 'data-depth': 11 }, el('i', { class: 'isleshade', 'aria-hidden': 'true' }),
        el('div', { class: 'islebox' }, el('img', { class: 'isleimg', src: mapBig ? ISLE.MAP.big : ISLE.MAP.src, alt: '', decoding: 'async', draggable: false }),
          world ? places : null, horta, marcos, life, nv,
          isleDeco().items.map(decoNode), world ? boards : null), outer),
      snow);
    // O letreiro com o nome da ilha (no mundo do «Hoje»), por cima do meio da ilha.
    const sign = world ? el('p', { class: 'islesign', style: `left:${ISLE.SIGN[0]}%;top:${ISLE.SIGN[1]}%;max-width:${ISLE.SIGN[2]}%` }, isleTitle()) : null;
    if (sign) scene.querySelector('.islefar').append(sign);
    // Volta a pôr cada coisa no sítio guardado (depois de a mãe mudar alguma coisa ao decorar).
    const place = () => {
      for (const h of scene.querySelectorAll('.islething')) {
        const k = h.dataset.k, img = ISLE.HOME[k] ? ISLE.ART[k] : ISLE.MARCO_ART[k]; if (!img) continue;
        h.at = isleAt(k); h.style.cssText = islePlace(D[img], h.at);
      }
      if (bug) bug.style.cssText = bugAt();
      const box = scene.querySelector('.islebox');
      box.querySelectorAll('.isledeco').forEach(x => x.remove());
      box.append(...isleDeco().items.map(decoNode));
      if (sign) sign.textContent = isleTitle();
    };
    return { scene, art, nv, horta, night, order, foods, n, life: { regador, peek }, place, sign };
  };
  // Ao tocar numa coisa da ilha: um saltinho de mola (achata, estica e assenta). Diz se animou (com «reduzir movimento», não).
  const isleHop = tgt => {
    if (!tgt || CALM || !tgt.animate) return false;
    tgt.animate([{ transform: 'none' }, { transform: 'scale(1.14,.84)', offset: .18 }, { transform: 'translateY(-12%) scale(.93,1.09)', offset: .45 },
      { transform: 'scale(1.04,.96)', offset: .74 }, { transform: 'none' }], { duration: 540, easing: 'ease-out' });
    return true;
  };
  // O que nasceu desde a última visita brota, com uma mola suave (só transform e opacity; nada com «reduzir movimento»).
  const isleSprout = scene => {
    if (CALM || !scene.animate) return;
    [...scene.querySelectorAll('button.fresh')].forEach((x, i) => x.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.14)', opacity: 1, offset: .55 }, { transform: 'scale(.96)', offset: .8 }, { transform: 'none', opacity: 1 }],
      { duration: 720, delay: 420 + Math.min(i * 140, 1600), easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'backwards' }));
    scene.querySelectorAll('.islestar.fresh').forEach((x, i) => x.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none' }],
      { duration: 600, delay: 300 + Math.min(i * 40, 1400), easing: 'ease-out', fill: 'backwards' }));
  };
  const openIsle = () => {
    const b = state.baby, was = { ...b.ilhaVista };
    const cap = el('p', { class: 'islecap', 'aria-live': 'polite' });
    // Ao tocar: primeiro um saltinho de mola (achata, estica e assenta), depois a legenda.
    let S = null;
    const tell = (title, line, node) => {
      const say = () => {
        cap.replaceChildren(el('b', {}, title), line ? el('span', {}, line) : null);
        S.scene.querySelectorAll('.on').forEach(x => x.classList.remove('on')); if (node) node.classList.add('on');
      };
      if (isleHop(node && (node === S.nv ? S.art : node.firstChild))) setTimeout(say, 140); else say();
    };
    S = isleScene({ was, tell, onNuvem: () => { tell(t().isleNuvemLabel, t().isleNuvem, S.nv); if (!S.night) setMood(S.art, 'happy', 1600); } });
    const { scene, order, n } = S;
    b.ilhaVista = { g: order.length, n }; save();
    const fresh = [...scene.querySelectorAll('button.fresh')];
    isleSprout(scene);
    if (isleStop) isleStop();
    isleStop = isleLive(scene, scene, { ...S, intro: true });
    if (fresh.length && was.g + was.n) tell(t().isleNew(fresh.length), '');
    else cap.append(el('span', {}, t().isleTap));
    const next = CFG.milestones.find(m => m > n), coming = next ? [ISLE.ISLE_MARCOS[next], ISLE.SKY_MARCOS[next]].filter(Boolean).map(x => t().isleA[x]) : [];
    openSheet(sheetHead('', isleTitle()), scene, cap,
      el('p', { class: 'muted islelead' }, t().isleLead(order.length, n)),
      next ? el('p', { class: 'info' }, t().isleNext(next, coming)) : null,
      el('div', { class: 'btnrow' }, el('button', { class: 'ghost isledeco-go', onclick: () => decoEnter() }, '✎ ', t().decoTitle)));
  };
  // ---------- O mundo no «Hoje» (imersão total) ----------
  // O «Hoje» é o mapa da ilha a encher o ecrã: um mundo maior do que o ecrã (num telemóvel vê-se cerca de 42 % da largura do mapa),
  // que a mãe arrasta em qualquer direção (com balanço ao largar, preso pelas nuvens de algodão da borda) e aproxima um pouco com dois
  // dedos. A câmara abre na clareira, onde a nuvem mora; tocar no chão leva-a lá a pé (um bocadinho de cada vez, só transform).
  // Sem moldura: nem logótipo, nem idioma, nem título, nem barra da frase (a frase do dia é um balão pequeno da nuvem, uma vez por dia,
  // que se desvanece). A flutuar por cima: o nome e a idade do bebé (à esquerda; com dois bebés, toca-se para trocar) e o «Decorar»
  // redondo (à direita); em baixo, os separadores em vidro e a gaveta fechada numa pega com as 4 refeições (puxa-se para cima para o
  // dia e as refeições, e mais para «Para ti hoje» e os três botões), com o «+» redondo que leva à horta. As tabuletas do desenho têm uma
  // placa de madeira com o nome do sítio; tocar nela (ou no próprio sítio) abre a zona. Um só ciclo (isleLive), em pausa quando o mundo
  // não está à vista; só transform e opacity. Com «reduzir movimento» o arrastar não tem balanço e a gaveta salta logo para o sítio.
  let worldStop = null, worldOn = false, worldLog = -1, worldKinds = -1, WL = null, WL0 = null, wsState = null, wpop = null, worldS = null, decoMode = null, mapBig = false;
  const WS = ['min', 'mid', 'max']; // a gaveta: só a pega (com as 4 refeições) · com o dia e as refeições · aberta
  const wsSaved = () => { try { const s = sessionStorage.getItem('pn-gaveta'); return WS.includes(s) ? s : 'min'; } catch { return 'min'; } };
  // A margem de cima: o fundo do cabeçalho (fora do «Hoje») ou a zona segura do ecrã (o «Hoje» não tem cabeçalho).
  let safeProbe = null;
  const safeTop = () => {
    if (!safeProbe || !safeProbe.isConnected) { safeProbe = el('i', { 'aria-hidden': 'true', style: 'position:fixed;top:0;left:0;width:0;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none' }); document.body.append(safeProbe); }
    return safeProbe.offsetHeight;
  };
  const headB = () => { const h = document.querySelector('header.top'), b = h && h.offsetHeight ? h.getBoundingClientRect().bottom : 0; return Math.max(b, safeTop() + 8); };
  // O balão de uma coisa da ilha: perto dela (por cima ou, sem espaço, por baixo). Fecha ao tocar fora, com Esc ou ao mexer na gaveta.
  const wpopClose = () => { if (wpop) { wpop.remove(); wpop = null; } document.querySelectorAll('#isleWorld .isle .on').forEach(x => x.classList.remove('on')); };
  document.addEventListener('pointerdown', e => { if (wpop && !wpop.contains(e.target) && !(e.target.closest && e.target.closest('#isleWorld .isle button'))) wpopClose(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && wpop) wpopClose(); });
  const wpopOpen = (node, title, lines, act) => {
    wpopClose();
    if (!node.isConnected) return;
    const pop = wpop = el('div', { class: 'wpop', role: 'status' }, el('b', {}, title), lines.filter(Boolean).map(l => el('span', {}, l)),
      act ? el('button', { class: 'linkish wpopgo', onclick: () => { wpopClose(); act[1](); } }, act[0]) : null);
    document.body.append(pop);
    const r = node.getBoundingClientRect(), W = document.documentElement.clientWidth, pw = pop.offsetWidth, ph = pop.offsetHeight;
    const top0 = document.querySelector('.wtop'), head = Math.max(headB(), top0 && !document.body.classList.contains('zoning') ? top0.getBoundingClientRect().bottom : 0), cx = r.left + r.width / 2;
    const left = Math.max(12, Math.min(W - pw - 12, cx - pw / 2));
    let top = r.top - ph - 12; const below = top < head + 6;
    if (below) top = r.bottom + 12;
    if (below) pop.classList.add('below');
    pop.style.cssText = `left:${Math.round(left)}px;top:${Math.round(top)}px;--ax:${Math.round(Math.max(18, Math.min(pw - 18, cx - left)))}px`;
    node.classList.add('on');
    if (!CALM && pop.animate) pop.animate([{ transform: 'scale(.82)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: 'cubic-bezier(.3,1.35,.5,1)' });
  };
  // O dia em que nasceu cada grupo (o primeiro alimento provado desse grupo).
  const isleFirst = () => {
    const m = new Map();
    for (const e of [...state.log].sort((a, b) => a.date.localeCompare(b.date))) { const f = F.byId.get(e.food); if (f) { const g = ISLE.group(f.id, f.cat); if (!m.has(g)) m.set(g, e.date); } }
    return m;
  };
  // A gaveta: muda de estado com uma mola (só transform). Com «reduzir movimento», ou ao desenhar, salta logo para o sítio.
  const wsGo = (s, quick) => {
    const dock = document.querySelector('.wdock'); if (!dock || !WL) return;
    const sh = dock.firstChild;
    if (s !== wsState) wpopClose();
    wsState = s; try { sessionStorage.setItem('pn-gaveta', s); } catch { /* fica só até redesenhar */ }
    sh.classList.toggle('instant', !!quick);
    sh.style.transform = `translateY(${WL.off[s]}px)`;
    const h = sh.querySelector('.whandle');
    h.setAttribute('aria-expanded', String(s === 'max')); h.setAttribute('aria-label', s === 'max' ? t().sheetLess : t().sheetMore);
    sh.querySelector('.whead').inert = s === 'min'; sh.querySelector('.wmeals').inert = s === 'min'; sh.querySelector('.wmore').inert = s !== 'max';
    dock.dataset.state = s;
    if (quick) { void sh.offsetWidth; sh.classList.remove('instant'); }
    const box = $('isleWorld'); if (box && WL0 && !zone) signFit(box); // a bússola das ilhas fica acima da gaveta
  };
  // A gaveta é feita em viewToday (os conteúdos) e aqui ganha a pega (com as 4 refeições) e o arrastar: pela pega, pela linha do dia ou
  // pelas refeições (a parte aberta desliza por dentro, só na vertical). Ao largar, vai para o estado mais perto, contando com a velocidade.
  const worldSheet = (head, meals, more, dots, add) => {
    let moved = false, id = null, y0 = 0, o0 = 0, ly = 0, lt = 0, vy = 0, cur = 0;
    const handle = el('button', { class: 'whandle', 'aria-controls': 'wmore', 'aria-expanded': 'false', 'aria-label': t().sheetMore,
      onclick: () => wsGo(wsState === 'max' ? 'mid' : 'max'),
      onkeydown: e => { const i = WS.indexOf(wsState), to = e.key === 'ArrowUp' ? i + 1 : e.key === 'ArrowDown' ? i - 1 : -9; if (WS[to]) { e.preventDefault(); wsGo(WS[to]); } } },
      el('i', { class: 'wgrip', 'aria-hidden': 'true' }), dots);
    more.id = 'wmore';
    const sh = el('div', { class: 'wsheet' }, add, handle, head, meals, more);
    // O dedo sai logo da gaveta ao puxar para cima: o arrastar segue-o na janela toda (sem captura, para os toques nos botões continuarem a ser toques).
    const move = e => {
      if (e.pointerId !== id) return;
      const dy = e.clientY - y0;
      if (!moved) { if (Math.abs(dy) < 7) return; moved = true; sh.classList.add('drag'); wpopClose(); }
      const o = o0 + dy, hi = WL.off.min;
      cur = o < 0 ? o * .25 : o > hi ? hi + (o - hi) * .25 : o; // elástico nas pontas
      sh.style.transform = `translateY(${cur.toFixed(1)}px)`;
      if (e.timeStamp > lt) { vy = (e.clientY - ly) / (e.timeStamp - lt); ly = e.clientY; lt = e.timeStamp; }
    };
    const end = e => {
      if (e.pointerId !== id) return; id = null;
      removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
      if (!moved) return;
      sh.classList.remove('drag');
      const to = cur + vy * 160;
      wsGo(WS.reduce((a, s) => Math.abs(WL.off[s] - to) < Math.abs(WL.off[a] - to) ? s : a, wsState));
      setTimeout(() => { moved = false; }, 0);
    };
    sh.addEventListener('pointerdown', e => {
      moved = false;
      if (!WL || e.button > 0 || e.target.closest('.wmore') || e.target.closest('.wadd') || id !== null) return;
      id = e.pointerId; y0 = ly = e.clientY; lt = e.timeStamp; vy = 0; o0 = cur = WL.off[wsState];
      addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
    });
    sh.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); } }, true); // um arrastar não é um toque
    return el('div', { class: 'wdock' }, sh);
  };
  // O tamanho do mapa (quadrado, em px do ecrã com a câmara a 1×): maior do que o ecrã (num telemóvel vê-se ~42-44 % da largura; num
  // tablet ~60 %) e sempre a tapar o ecrã todo.
  const mapSize = (W, H) => Math.round(Math.max(W / (W < 600 ? .44 : .6), H / .9));
  // Mede o ecrã e põe cada coisa no sítio: o topo, a gaveta por cima dos separadores e o mapa por trás de tudo, com a câmara onde estava
  // (ou na clareira, ao abrir).
  const worldLayout = () => {
    const box = $('isleWorld'), dock = document.querySelector('.wdock'), top = document.querySelector('.wtop'), stage = box && box.querySelector('.wstage');
    if (!box || !dock || !top || !stage) return;
    const de = document.documentElement, W = de.clientWidth, H = de.clientHeight, sh = dock.firstChild;
    const A = top.getBoundingClientRect().bottom, tabsT = $('tabs').getBoundingClientRect().top;
    dock.style.top = Math.round(A + 6) + 'px'; dock.style.bottom = Math.max(0, Math.round(H - tabsT)) + 'px';
    const SH = sh.offsetHeight, hd = sh.querySelector('.whandle'), meals = sh.querySelector('.wmeals'), gap = parseFloat(getComputedStyle(sh).rowGap) || 10;
    const off = { max: 0, mid: Math.max(0, SH - (meals.offsetTop + meals.offsetHeight + gap)), min: Math.max(0, SH - (hd.offsetTop + hd.offsetHeight)) };
    const S = mapSize(W, H), prev = WL0;
    stage.style.left = stage.style.top = '0px'; stage.style.width = stage.style.height = S + 'px';
    WL0 = { A, W, H, S, B: Math.round(tabsT - (SH - off.min)) }; // B = o cimo da gaveta fechada
    WL = { off };
    const empty = box.querySelector('.wempty'); if (empty) empty.style.top = Math.round(A + 10) + 'px';
    wsGo(wsState || wsSaved(), true);
    if (!prev || !worldCamSet) { worldCamSet = true; camHome(); }
    else { const k = S / prev.S; zoomTo(ZM.z, W / 2 - (prev.W / 2 - ZM.x) * k, (A + WL0.B) / 2 - ((prev.A + prev.B) / 2 - ZM.y) * k, true); }
    walkPlace();
    if (decoMode) decoLayout(true);
    if (zone) zoneLayout(true);
    bigMap();
  };
  let worldCamSet = false;
  // O mapa em alta definição (4096 px): só em ecrãs de alta definição, quando o telemóvel está livre, e só troca depois de descodificado.
  const bigMap = () => {
    const img = document.querySelector('#isleWorld .isleimg');
    if (!img || img.dataset.big || (window.devicePixelRatio || 1) < 2) return;
    img.dataset.big = '1';
    if (mapBig) { img.src = ISLE.MAP.big; return; }
    const go = () => {
      const im = new Image(); im.decoding = 'async'; im.src = ISLE.MAP.big;
      (im.decode ? im.decode() : new Promise((ok, no) => { im.onload = ok; im.onerror = no; })).then(() => { mapBig = true; const x = document.querySelector('#isleWorld .isleimg'); if (x) x.src = ISLE.MAP.big; }).catch(() => {});
    };
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 1200);
  };
  const worldOff = () => { zoneDrop(); if (decoMode) decoLeave(true); if (worldStop) { worldStop(); worldStop = null; } wpopClose(); worldS = null; worldOn = false; WL = null; WL0 = null; worldCamSet = false; document.body.classList.remove('isleline', 'onworld', 'worldnight'); };
  const worldBuild = () => {
    zoneDrop(); // redesenhou-se (depois de guardar, outro idioma…): sai da zona sem viagem
    if (worldStop) { worldStop(); worldStop = null; }
    wpopClose();
    const box = $('isleWorld');
    if (!box) return worldOff();
    document.body.classList.add('isleline', 'onworld');
    const b = state.baby, was = { ...b.ilhaVista }, pt = nuvemOn(), first = isleFirst();
    let S = null;
    // Tocar numa coisa: saltinho e, logo a seguir, o balão. Num grupo: os alimentos que o bebé já provou e o dia do primeiro;
    // num marco: o que é e quando chegou; na nuvem (fora do português): quem é.
    const tell = (title, line, node) => {
      const g = node && node.dataset.k, ids = ISLE.HOME[g] ? S.foods.get(g) || [] : null;
      const lines = ids ? [ids.length ? t().isleTried(ids.length) + ': ' + ids.map(id => fname(F.byId.get(id))).join(', ') : '',
        first.get(g) ? t().isleSince(fmtDate(first.get(g), { day: 'numeric', month: 'long' })) : ''] : [line];
      const farm = ids && !ISLE.GARDEN.includes(g);
      const show = () => wpopOpen(node, title, lines, ids ? [t().hortaGo, () => zoneOpen('horta', farm ? { group: g, farm: true } : { group: g })] : null);
      if (isleHop(node === S.nv ? S.art : node.firstChild)) setTimeout(show, 140); else show();
    };
    // Em português, tocar na nuvem abre a conversa ali mesmo, no mundo (já a conversar, ou no monte, tocar nela é falar).
    S = isleScene({ world: true, was, tell, onNuvem: pt ? () => { wpopClose(); if (zone && zone.talk) zone.talk.tap(); else if (!zone) nvOpen({ from: S.nv }); } : () => tell(t().isleNuvemLabel, t().isleNuvem, S.nv) });
    if (b.ilhaVista.g !== S.order.length || b.ilhaVista.n !== S.n) { b.ilhaVista = { g: S.order.length, n: S.n }; save(); }
    box.classList.toggle('night', S.night); document.body.classList.toggle('worldnight', S.night);
    box.replaceChildren(...[el('div', { class: 'wstage' }, el('div', { class: 'wzoom' }, S.scene)), S.n ? null : el('p', { class: 'wempty' }, t().isleEmpty)].filter(Boolean));
    worldS = S;
    if (!worldOn) { worldCamSet = false; Object.assign(ZM, { z: 1, x: 0, y: 0, tz: 1, tx: 0, ty: 0, vz: 0, vx: 0, vy: 0, moving: false, hold: false }); }
    worldLayout();
    zoomApply();
    isleSprout(S.scene);
    const intro = !worldOn; worldOn = true;
    // Registou-se uma refeição desde o último desenho: a nuvem da ilha salta de alegria (depois de a folha do registo fechar, para se ver).
    // Com um alimento novo, fica entusiasmada: dois saltinhos de mola (nvHop) em vez de um.
    const logN = state.log.length, kindsN = new Set(state.log.map(e => e.food)).size, freshKind = worldKinds >= 0 && kindsN > worldKinds;
    const joy = () => {
      const art = document.querySelector('#isleWorld .islenv .nvchar'); if (!art || zone) return;
      if (sheetShown() || document.querySelector('.nvstage[open]')) return void setTimeout(joy, 250);
      setMood(art, 'happy', 2200);
      if (freshKind && !CALM) { nvHop(art, 1); setTimeout(() => nvHop(art, .7), 700); } else nvGesture(art, 'hop');
    };
    if (worldLog >= 0 && logN > worldLog && !S.night) setTimeout(joy, 200);
    worldLog = logN; worldKinds = kindsN;
    worldStop = isleLive(box, S.scene, { ...S, inline: true, intro });
    worldGestures(box);
    if (decoMode) decoEnter(true); // redesenhou-se a meio de decorar (outro bebé, idioma…): continua a decorar
    else if (!decoAnnounce()) daySay();
  };
  // A frase do dia: um balão pequeno por cima da nuvem, uma vez por dia (só em português e de dia); desvanece-se sozinho.
  const daySay = () => {
    if (!worldS || !nuvemOn() || worldS.night || !state.onboarded) return;
    const today = todayIso(); if (lsGet('pn-frase-dia') === today) return;
    setTimeout(() => {
      if (!worldS || !worldS.nv.isConnected || zone || decoMode || wpop || sheetShown() || document.querySelector('.nvstage[open]') || document.querySelector('#isleWorld .wsay')) return;
      lsSet('pn-frase-dia', today);
      const N = ISLE.NUVEM, at = worldS.walk || N, dayNum = Math.floor(parse(today).getTime() / 864e5);
      const say = el('p', { class: 'wsay', role: 'status', style: `left:${pc(at[0])};top:${pc(at[1] - N[2] * 629 / 663 * .9)}` }, NV.pick(NV.PHRASES.daily, dayNum),
        nvTryDay() >= 0 && t().nvTryDock ? el('small', { class: 'nvpeektry' }, t().nvTryDock) : null); // nos primeiros 7 dias, um exemplo do que lhe dizer
      worldS.nv.parentNode.append(say);
      if (!CALM) nvGesture(worldS.art, 'wiggle');
      say.hideT = setTimeout(() => { say.classList.add('out'); setTimeout(() => say.remove(), CALM ? 0 : 700); }, 7000);
    }, CALM ? 200 : 900);
  };
  // ---------- A câmara do mundo (arrastar, dois dedos, dois toques) ----------
  // O mapa move-se por baixo do dedo em qualquer direção (ao largar, continua um bocadinho e assenta com uma mola; passando a borda,
  // estica um pouco e volta). Dois dedos aproximam ou afastam (de ~0,95× a 1,6×, sem nunca mostrar mais do que as nuvens da borda);
  // dois toques num sítio vazio aproximam ali ou voltam ao normal. As molas correm no ciclo da ilha (isleLive > worldZoomTick); com
  // «reduzir movimento» tudo salta logo para o sítio. Tocar numa coisa continua a abrir o balão; tocar no chão leva a nuvem até lá.
  const ZM = { z: 1, x: 0, y: 0, tz: 1, tx: 0, ty: 0, vz: 0, vx: 0, vy: 0, moving: false, hold: false };
  const Z_MAX = 1.6, CAM_M = .02; // CAM_M = quanto da borda do mapa (nuvens) pode ficar fora do ecrã
  // O mínimo: a decorar, o mapa tapa sempre o ecrã; no mundo, afasta-se até se verem as três ilhas pequenas lado a lado (nunca abaixo de 0,15×).
  const zMin = () => {
    if (!WL0) return 1;
    const cover = Math.min(1, Math.max(.8, Math.max(WL0.W, WL0.H) / (WL0.S * (1 - 2 * CAM_M))));
    if (decoMode) return cover;
    const [x0, , x1] = ISLE.WORLD;
    return Math.min(cover, Math.max(.15, WL0.W / (WL0.S * (x1 - x0))));
  };
  // Os limites da câmara (translate do mapa) para um zoom. A decorar, o mapa tapa sempre o ecrã; no mundo, a câmara vai até às ilhas
  // pequenas (ilha.js > WORLD; em baixo pára na borda do mapa, como antes). Se o mundo couber no ecrã, fica ao meio.
  const camLim = z => {
    const { W, H, S } = WL0, w = S * z, m = w * CAM_M;
    if (decoMode) { const lim = (v, n) => { const lo = n - w + m, hi = -m; return lo > hi ? [(n - w) / 2, (n - w) / 2] : [lo, hi]; }; return [lim(0, W), lim(0, H)]; }
    const [X0, Y0, X1, Y1] = ISLE.WORLD, lim = (n, a, b) => { const lo = n - b * w, hi = -a * w; return lo > hi ? [(lo + hi) / 2, (lo + hi) / 2] : [lo, hi]; };
    return [lim(W, X0, X1), lim(H, Y0, Y1)];
  };
  // As ilhas pequenas: a imagem (e a da ponte) só se pede quando a câmara chega perto; fora do ecrã não balançam.
  const isleLoad = k => document.querySelectorAll(`#isleWorld .isleout [data-i="${k}"] img[data-src]`).forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
  const isleNear = box => {
    const S = WL0.S * ZM.z, x0 = -ZM.x / S, y0 = -ZM.y / S, x1 = x0 + WL0.W / S, y1 = y0 + WL0.H / S, m = .2;
    box.querySelectorAll('.isleout .isleisle').forEach(b => {
      const [a0, b0, a1, b1] = ISLE.isleBox(b.dataset.i), seen = a1 > x0 && a0 < x1 && b1 > y0 && b0 < y1;
      b.classList.toggle('away', !seen);
      if (a1 > x0 - m && a0 < x1 + m && b1 > y0 - m && b0 < y1 + m) isleLoad(b.dataset.i);
    });
  };
  const zoomEls = () => { const st = document.querySelector('#isleWorld .wstage'); return st && st.firstChild && WL0 ? { st, zw: st.firstChild, s: WL0.S } : null; };
  const soft = (v, lo, hi, f = .35) => v < lo ? lo - (lo - v) * f : v > hi ? hi + (v - hi) * f : v;
  const zoomApply = () => {
    const E = zoomEls(); if (!E || zone) return; // numa zona, a câmara está no palco (zoneOpen)
    E.zw.style.transform = `translate3d(${ZM.x.toFixed(1)}px,${ZM.y.toFixed(1)}px,0) scale(${ZM.z.toFixed(4)})`;
    const box = $('isleWorld');
    box.dataset.zoom = ZM.z.toFixed(2); box.style.setProperty('--iz', (1 / ZM.z).toFixed(4));
    box.classList.toggle('zoomed', ZM.z > 1.02);
    box.classList.toggle('far', ZM.z < .55); // muito afastado: as placas da ilha grande saem (ficam as das ilhas pequenas)
    signFit(box); isleNear(box);
  };
  // As placas não ficam cortadas na borda do ecrã: quando o poste está mesmo à beira (ou um pouco fora), a placa encosta-se à borda e
  // ganha uma setinha a apontar para o sítio. Com o poste muito longe, a placa sai do ecrã com o mapa. Nunca ficam por cima do topo
  // (nome, ♪, ✎): descem até logo abaixo dele, ou somem-se se o poste já estiver muito acima.
  // As placas das ilhas pequenas, enquanto a ilha está fora do ecrã, ficam presas à borda mais perto dela, como uma bússola: «‹ Cozinha»
  // à esquerda e «Mercadinho ›» à direita (à altura da ponte, acima da gaveta e do +), e a Árvore dos marcos em cima, logo abaixo do topo,
  // com a seta para cima. Tocar abre a ilha. Quando o poste da ilha entra no ecrã, a placa volta ao seu sítio.
  const signFit = box => {
    if (!WL0) return;
    const { W, S: S0 } = WL0, z = ZM.z, S = S0 * z, sc = Math.max(1, z), m = 10, T = WL0.A + 8;
    const add = document.querySelector('.wdock:not([data-state=max]) .wadd'), ar = add && add.getBoundingClientRect();
    const bot = WL0.B - (WL && wsState ? WL.off.min - WL.off[wsState] : 0) - 8;
    const sx = x => ZM.x + x * S, sy = y => ZM.y + y * S;
    const xs = [...box.querySelectorAll('.isignx')];
    const nv = worldS && worldS.nv && worldS.nv.isConnected && !box.classList.contains('far') && worldS.nv.getBoundingClientRect(); // a nuvem também não se tapa
    // 1. Em que modo fica cada placa das ilhas (a classe muda a largura: primeiro as classes, depois as medidas).
    const mode = new Map(xs.map(s => {
      const k = s.dataset.z, p = ISLE.SIGNS[k], br = ISLE.BRIDGES[k];
      let c = '';
      if (!decoMode && br && p) {
        const ax = sx(p[0]), ay = sy(p[1]), inView = ax > 0 && ax < W && ay > T + 30 && ay < bot;
        if (!inView) c = br.a[0] === br.b[0] ? 'edgeT' : ISLE.ISLANDS[k].at[0] < .5 ? 'edgeL' : 'edgeR';
      }
      s.classList.toggle('cmp', !!c); ['edgeT', 'edgeB'].forEach(e => s.classList.toggle(e, e === c));
      return [s, c];
    }));
    // 2. As placas da ilha grande (e as das ilhas à vista): encostadas à borda e abaixo do topo.
    const taken = nv && nv.width ? [[nv.left + nv.width * .12, nv.top + nv.height * .15, nv.right - nv.width * .12, nv.bottom - nv.height * .1]] : [];
    box.querySelectorAll('.isign, .isignx').forEach(s => {
      const b = s.firstChild, p = ISLE.SIGNS[s.dataset.z]; if (!b || !p || mode.get(s)) return;
      const half = b.offsetWidth * sc / 2, h = b.offsetHeight * sc, cx = sx(p[0]), by = sy(p[1]);
      let d = cx - half < m ? m - (cx - half) : cx + half > W - m ? (W - m) - (cx + half) : 0;
      if (Math.abs(d) > half * 2.2) d = 0;
      const dy = by - h < T ? T - (by - h) : 0, hid = dy > h * 1.5;
      const arrow = !(box.classList.contains('far') && s.classList.contains('isignx')); // afastado, as ilhas estão à vista: sem setas
      s.classList.toggle('edgeL', arrow && d > .5); s.classList.toggle('edgeR', arrow && d < -.5); s.classList.toggle('under', hid);
      b.style.translate = Math.abs(d) > .5 || (dy > .5 && !hid) ? `${(d / sc).toFixed(1)}px ${(hid ? 0 : dy / sc).toFixed(1)}px` : '';
      if (!hid && !box.classList.contains('far') && s.classList.contains('isign')) taken.push([cx + d - half, by + dy - h, cx + d + half, by + dy]);
    });
    // 3. A bússola das ilhas: à borda, sem tapar o topo, a gaveta, o + nem as outras placas.
    xs.forEach(s => {
      const c = mode.get(s); if (!c) return;
      const b = s.firstChild, k = s.dataset.z, p = ISLE.SIGNS[k], br = ISLE.BRIDGES[k], w = b.offsetWidth * sc, h = b.offsetHeight * sc;
      let x0, y0;
      if (c === 'edgeT') {
        x0 = Math.max(m, Math.min(W - m - w, sx(br.a[0]) - w / 2)); y0 = T;
      } else {
        x0 = c === 'edgeL' ? m : W - m - w;
        let lo = bot; if (ar && ar.width && x0 + w > ar.left - 4 && x0 < ar.right + 4) lo = Math.min(lo, ar.top - 8);
        y0 = Math.max(T, Math.min(lo - h, sy((br.a[1] + br.b[1]) / 2) - h / 2));
        for (let i = 0; i < 2; i++) for (const r of taken) if (x0 < r[2] + 4 && x0 + w > r[0] - 4 && y0 < r[3] + 6 && y0 + h > r[1] - 6) y0 = r[3] + 6 + h <= lo ? r[3] + 6 : Math.max(T, r[1] - 6 - h);
      }
      s.classList.toggle('edgeL', c === 'edgeL'); s.classList.toggle('edgeR', c === 'edgeR'); s.classList.remove('under');
      // A placa está presa (translate(-50%,-100%)) ao poste: a tábua desloca-se do poste até ao sítio da borda (no ecrã, a escala dela é sc).
      b.style.translate = `${((x0 + w / 2 - sx(p[0])) / sc).toFixed(1)}px ${((y0 + h - sy(p[1])) / sc).toFixed(1)}px`;
    });
  };
  // Vai para um zoom e um sítio (dentro dos limites): com mola no ciclo da ilha, ou logo (quick, ou com «reduzir movimento»).
  const zoomTo = (z, x, y, quick) => {
    const E = zoomEls(); if (!E) return;
    z = Math.max(zMin(), Math.min(Z_MAX, z)); const [[x0, x1], [y0, y1]] = camLim(z);
    Object.assign(ZM, { tz: z, tx: Math.max(x0, Math.min(x1, x)), ty: Math.max(y0, Math.min(y1, y)), hold: false });
    if (quick || CALM || !worldStop) { Object.assign(ZM, { z: ZM.tz, x: ZM.tx, y: ZM.ty, vz: 0, vx: 0, vy: 0, moving: false }); zoomApply(); } else ZM.moving = true;
  };
  // A câmara na clareira, com a nuvem ao meio do espaço entre o topo e a gaveta fechada.
  const camHome = quick => {
    if (!WL0) return; const { W, S, A, B } = WL0, N = ISLE.NUVEM;
    zoomTo(1, W / 2 - N[0] * S, (A + B) / 2 - (N[1] - N[2] * .45) * S, quick !== false);
  };
  const worldZoomTick = () => {
    if (ZM.hold || !ZM.moving) return;
    for (const [p, v, g] of [['z', 'vz', 'tz'], ['x', 'vx', 'tx'], ['y', 'vy', 'ty']]) { ZM[v] = (ZM[v] + (ZM[g] - ZM[p]) * .12) * .74; ZM[p] += ZM[v]; }
    if (Math.abs(ZM.tz - ZM.z) < .0008 && Math.abs(ZM.tx - ZM.x) + Math.abs(ZM.ty - ZM.y) < .4 && Math.abs(ZM.vz) * 400 + Math.abs(ZM.vx) + Math.abs(ZM.vy) < .2) {
      Object.assign(ZM, { z: ZM.tz, x: ZM.tx, y: ZM.ty, vz: 0, vx: 0, vy: 0, moving: false });
    }
    zoomApply();
  };
  // A nuvem vai a pé até onde a mãe tocou no chão (no máximo um bocadinho de cada vez; aos saltinhos, só transform).
  const NV_STEP = .16;
  const walkTf = p => { const N = ISLE.NUVEM, S = WL0 ? WL0.S : 0; return `translate(${((p[0] - N[0]) * S).toFixed(1)}px,${((p[1] - N[1]) * S).toFixed(1)}px)`; };
  const walkPlace = () => { if (worldS && worldS.walk && !zone) { worldS.nv.style.transform = walkTf(worldS.walk); worldS.nv.style.zIndex = Math.round(worldS.walk[1] * 100) + 50; } };
  const nvWalk = (cx, cy) => {
    if (!worldS || zone || decoMode || !WL0 || !worldS.nv.isConnected || worldS.night) return false;
    const r = worldS.nv.parentNode.getBoundingClientRect(), fx = (cx - r.left) / r.width, fy = (cy - r.top) / r.height;
    if (!ISLE.walkable(fx, fy)) return false;
    const N = ISLE.NUVEM, from = worldS.walk || [N[0], N[1]];
    let dx = fx - from[0], dy = fy - from[1], d = Math.hypot(dx, dy);
    if (d < .012) return false;
    if (d > NV_STEP) { dx *= NV_STEP / d; dy *= NV_STEP / d; d = NV_STEP; }
    let to = [from[0] + dx, from[1] + dy];
    for (let i = 0; i < 8 && !ISLE.walkable(to[0], to[1]); i++) to = [from[0] + dx * (7 - i) / 8, from[1] + dy * (7 - i) / 8];
    if (!ISLE.walkable(to[0], to[1])) return false;
    const nv = worldS.nv, say = nv.parentNode.querySelector('.wsay'); if (say) say.remove();
    nv.getAnimations().forEach(a => a.cancel());
    worldS.walk = to;
    nv.style.zIndex = Math.round(Math.max(to[1], from[1]) * 100) + 50;
    if (CALM || !nv.animate) { walkPlace(); return true; }
    const S = WL0.S, hops = Math.max(2, Math.round(d * S / 34)), ms = Math.round(Math.min(1500, 380 + d * S * 2.4)), side = Math.sign(dx) || 1;
    const k = [...Array(hops * 2 + 1)].map((_, i) => { const f = i / (hops * 2), p = [from[0] + (to[0] - from[0]) * f, from[1] + (to[1] - from[1]) * f];
      return { transform: `${walkTf(p)} translateY(${i % 2 ? -7 : 0}px) rotate(${i % 2 ? side * 3 : 0}deg)` }; });
    nv.animate(k, { duration: ms, easing: 'linear' }).finished.catch(() => {}).then(() => { if (worldS && worldS.walk === to) walkPlace(); });
    walkPlace();
    return true;
  };
  // Os gestos no mundo: arrastar o mapa (sempre), dois dedos, dois toques, tocar no chão e, a decorar, pegar nas coisas da ilha.
  let worldTap = { t: 0, x: 0, y: 0 }, worldEat = false;
  const worldGestures = box => {
    const ptrs = new Map(); let g = null;
    const local = (cx, cy) => { const r = zoomEls().st.getBoundingClientRect(), sc = r.width / WL0.S; return [(cx - r.left) / sc, (cy - r.top) / sc, sc]; };
    const mid = () => { const [a, b] = [...ptrs.values()]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(a[0] - b[0], a[1] - b[1]) || 1]; };
    const panFrom = (cx, cy) => ({ type: 'pan', cx, cy, x0: ZM.x, y0: ZM.y, moved: false, vx: 0, vy: 0, lx: cx, ly: cy, lt: performance.now() });
    const move = e => {
      if (!ptrs.has(e.pointerId) || !g) return;
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      const E = zoomEls(); if (!E) return;
      if (g.type === 'pinch' && ptrs.size >= 2) {
        const [mx, my, d] = mid(), [lx, ly] = local(mx, my), z = soft(g.z0 * d / g.d0, zMin(), Z_MAX, .3), [[x0, x1], [y0, y1]] = camLim(Math.max(zMin(), Math.min(Z_MAX, z)));
        Object.assign(ZM, { z, x: soft(lx - g.c[0] * z, x0, x1), y: soft(ly - g.c[1] * z, y0, y1), moving: false, hold: true });
        zoomApply(); return;
      }
      const dx = e.clientX - g.cx, dy = e.clientY - g.cy;
      if (!g.moved && Math.hypot(dx, dy) < 7) return;
      if (!g.moved) { g.moved = true; worldEat = true; wpopClose(); decoMenuClose(); }
      if (g.type === 'item') return decoDragMove(g, e);
      if (g.type === 'pan') {
        const sc = local(0, 0)[2], [[x0, x1], [y0, y1]] = camLim(ZM.z), now = performance.now(), dt = Math.max(1, now - g.lt);
        g.vx = .7 * (e.clientX - g.lx) / dt + .3 * g.vx; g.vy = .7 * (e.clientY - g.ly) / dt + .3 * g.vy; g.lx = e.clientX; g.ly = e.clientY; g.lt = now;
        Object.assign(ZM, { x: soft(g.x0 + dx / sc, x0, x1), y: soft(g.y0 + dy / sc, y0, y1), moving: false, hold: true });
        zoomApply();
      }
    };
    // Ao largar: o mapa continua um bocadinho na direção do dedo (balanço) e assenta dentro dos limites (sem balanço com «reduzir movimento»).
    const settle = (vx = 0, vy = 0) => { ZM.hold = false; const k = CALM ? 0 : 260; zoomTo(ZM.z, ZM.x + vx * k, ZM.y + vy * k); };
    const done = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); setTimeout(() => { worldEat = false; }, 0); };
    const up = e => {
      if (!ptrs.has(e.pointerId)) return;
      const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId);
      if (!ptrs.size) done();
      if (!g) return;
      if (g.type === 'pinch') {
        if (ptrs.size === 1) { const [q] = [...ptrs.values()]; g = panFrom(q[0], q[1]); g.moved = true; return; }
        if (!ptrs.size) { g = null; settle(); }
        return;
      }
      const was = g; g = null;
      if (ptrs.size) return;
      if (was.type === 'item') return was.moved && e.type !== 'pointercancel' ? decoDragEnd(was) : was.moved ? decoDragEnd(was, true) : decoTapItem(was.node);
      if (was.moved) return settle(performance.now() - was.lt < 90 ? was.vx : 0, performance.now() - was.lt < 90 ? was.vy : 0);
      // Dois toques num sítio vazio: aproxima ali (ou volta ao normal).
      const now = e.timeStamp || performance.now();
      if (!was.onButton && now - worldTap.t < 320 && Math.hypot(p[0] - worldTap.x, p[1] - worldTap.y) < 30) {
        worldTap.t = 0; clearTimeout(worldTap.walk); const E = zoomEls(); if (!E) return;
        const [lx, ly] = local(p[0], p[1]), z = ZM.z > 1.05 ? 1 : Z_MAX;
        zoomTo(z, lx - (lx - ZM.x) / ZM.z * z, ly - (ly - ZM.y) / ZM.z * z);
        return;
      }
      clearTimeout(worldTap.walk);
      worldTap = { t: now, x: p[0], y: p[1] };
      if (decoMode && !was.onButton) decoMenuClose();
      // A nuvem só vai até lá depois de se ver que não é um toque duplo (senão ficava debaixo do dedo antes do segundo toque).
      if (!was.onButton && !decoMode) worldTap.walk = setTimeout(() => nvWalk(p[0], p[1]), 330);
    };
    box.onpointerdown = e => {
      if (e.button > 0 || !zoomEls() || zone) return; // numa zona, o mapa não se mexe com o dedo
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size === 1) { worldEat = false; ZM.moving = false; addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); }
      if (ptrs.size === 2) {
        if (g && g.type === 'item') decoDragEnd(g, true);
        const [mx, my, d] = mid(), [lx, ly] = local(mx, my);
        g = { type: 'pinch', d0: d, z0: ZM.z, c: [(lx - ZM.x) / ZM.z, (ly - ZM.y) / ZM.z] };
        ZM.hold = true; worldEat = true; wpopClose(); decoMenuClose();
        return;
      }
      if (ptrs.size > 2) return;
      // A decorar, os enfeites da mãe ganham aos objetos da horta que estejam por cima no mesmo ponto (as áreas de toque destes são maiores).
      const tgt = e.target.closest ? e.target : null, hits = decoMode ? document.elementsFromPoint(e.clientX, e.clientY) : [];
      const item = decoMode && (hits.map(x => x.closest('#isleWorld .isledeco')).find(Boolean) || hits.map(x => x.closest('#isleWorld .islething')).find(Boolean));
      g = item ? decoDragStart(item, e) : { ...panFrom(e.clientX, e.clientY), onButton: !!(tgt && tgt.closest('button')) };
    };
    // Um gesto (arrastar, zoom) não é um toque; a decorar, os toques nas coisas da ilha não abrem o balão (abrem o menu do enfeite).
    if (!box.dataset.eat) {
      box.dataset.eat = '1';
      box.addEventListener('click', e => { if (worldEat || decoMode) { e.stopPropagation(); e.preventDefault(); worldEat = false; } }, true);
      box.addEventListener('dragstart', e => e.preventDefault()); // as imagens não se arrastam como ficheiros (no computador)
    }
  };

  // ---------- Decorar a ilha ----------
  // A mãe põe a ilha a seu gosto (como no mundo do Tolan, mas é a ilha do bebé). Botão «✎ Decorar» no topo do «Hoje» (e na folha da ilha):
  // a gaveta sai, a ilha aproxima-se um pouco e em baixo abre-se a caixa com os enfeites ganhos (ilha.js > DECO; os que faltam ficam
  // cinzentos, com o que falta para os ganhar). Tocar num enfeite põe-no num sítio livre; arrastar muda-o de sítio (só onde a zona deixa:
  // relva, horta ou caminho, céu, árvore; num sítio que não dá fica avermelhado e volta para trás); tocar nele abre um menu (virar,
  // tamanho, cor das flores, guardar na caixa). Os objetos da horta e os marcos também se mudam (nunca saem da ilha). O nome da ilha
  // escreve-se em cima da caixa e aparece no letreiro. «Desfazer» volta um passo; «Repor» põe tudo como no início; «Feito» sai.
  // Guarda-se a cada mudança em state.baby.ilhaDeco (vai na cópia de segurança e no diário da conta).
  const decoStats = () => ISLE.stats(state.log, skyCount());
  const decoEarned = () => ISLE.earned(decoStats());
  const decoUnseen = () => { const e = decoEarned(), seen = isleDeco().seen; return Object.keys(e).filter(k => e[k] > (seen[k] || 0)); };
  const decoTotal = () => Object.values(decoEarned()).reduce((a, b) => a + b, 0);
  const decoPill = () => {
    const fresh = decoUnseen().length;
    return el('button', { class: 'decopill' + (fresh ? ' new' : ''), 'aria-label': fresh ? t().decoPillNew : t().decoTitle, title: t().decoPill, onclick: () => decoEnter() },
      el('span', { 'aria-hidden': 'true' }, '✎'), fresh ? el('i', { class: 'tdot', 'aria-hidden': 'true' }) : null);
  };
  // A nuvem diz uma frase curta num balão (só em português, de dia).
  const isleSay = (text, mood = 'happy') => {
    if (!worldS || !nuvemOn() || worldS.night || !worldS.nv.isConnected || zone) return; // numa zona (conversa incluída) não se sobrepõe ao balão dela
    const say = worldS.nv.parentNode.querySelector('.wsay'); if (say) say.remove(); // nunca dois balões da nuvem ao mesmo tempo
    wpopOpen(worldS.nv, nvName() || t().isleNuvemLabel, [text]);
    setMood(worldS.art, mood, 2200); nvGesture(worldS.art, 'hop');
  };
  // Ganhou-se um enfeite novo desde a última vez: a nuvem conta (uma vez por enfeite; a nuvenzinha de chuva tem frase própria).
  const decoAnnounce = () => {
    const d = isleDeco(), total = decoTotal();
    if (!worldS || !worldS.n || total <= d.said) return;
    const rain = decoEarned()['nuvem-chuva'] > (d.seen['nuvem-chuva'] || 0);
    d.said = total; save();
    if (!nuvemOn()) return;
    setTimeout(() => { if (!decoMode && !sheetShown() && !document.querySelector('.nvstage[open]')) isleSay(rain ? NV.PHRASES.ilha.chuva : NV.pick(NV.PHRASES.ilha.nova, total)); }, CALM ? 300 : 1500);
    return true; // a nuvem vai falar: a frase do dia fica para depois
  };
  const decoSnap = () => JSON.stringify(isleDeco());
  const decoPush = () => { if (!decoMode) return; decoMode.undo.push(decoSnap()); if (decoMode.undo.length > 30) decoMode.undo.shift(); decoMode.changed = true; };
  const decoTrees = () => (worldS ? worldS.order : []).filter(g => ISLE.isTree(ISLE.ART[g])).map(g => [...isleAt(g), ISLE.ART[g]]);
  const decoBusy = skip => [...isleDeco().items.filter(x => x !== skip).map(x => [x.x, x.y]),
    ...(worldS ? worldS.order.filter(g => ISLE.HOME[g]).map(g => isleAt(g)) : []), ISLE.NUVEM];
  const decoRefresh = () => {
    if (worldS) worldS.place();
    decoMenuClose();
    if (decoMode) decoTrayFill();
  };
  // A decorar, a câmara do mundo continua a andar com o dedo; ao entrar, a clareira da nuvem fica ao meio do espaço por cima da caixa.
  // Ao mudar o tamanho do ecrã, só volta a pôr a câmara dentro dos limites.
  const decoLayout = (quick, home) => {
    const tray = decoMode && decoMode.tray;
    if (!tray || !WL0) return;
    if (!home) return zoomTo(ZM.z, ZM.x, ZM.y, quick);
    const B = document.documentElement.clientHeight - tray.offsetHeight - 6, A = safeTop() + 8, N = ISLE.NUVEM, z = 1;
    zoomTo(z, WL0.W / 2 - N[0] * WL0.S * z, (A + B) / 2 - (N[1] - .05) * WL0.S * z, quick);
  };
  // A caixa: os enfeites (ganhos e por ganhar), o nome da ilha e os botões.
  const decoTrayFill = () => {
    if (!decoMode) return;
    const d = isleDeco(), have = decoEarned(), st = decoStats(), grid = decoMode.grid;
    grid.replaceChildren(...Object.entries(ISLE.DECO).map(([k, D]) => {
      const out = d.items.filter(x => x.kind === k).length, left = have[k] - out, next = ISLE.nextEarn(k, st), name = t().decoNames[k];
      const locked = !have[k], fresh = have[k] > (decoMode.seen[k] || 0);
      const img = el('img', { src: ISLE.file(D.img), alt: '', loading: 'lazy', decoding: 'async', draggable: false });
      const sub = locked ? t().decoLock[next.by](next.at) : left > 0 ? t().decoLeft(left) : t().decoAllOut;
      return el('button', { class: 'dtile' + (locked ? ' locked' : '') + (!locked && left <= 0 ? ' out' : '') + (fresh ? ' new' : ''), 'data-kind': k, title: name,
        'aria-label': `${name}. ${locked ? t().decoLockLong[next.by](name, next.at) : sub}`,
        onclick: () => locked ? toast(t().decoLockLong[next.by](name, next.at)) : left > 0 ? decoPlace(k) : toast(t().decoAllOutLong) },
      el('span', { class: 'dtimg', 'aria-hidden': 'true' }, img),
      locked ? el('span', { class: 'dtsub', 'aria-hidden': 'true' }, sub) : left > 0 ? el('span', { class: 'dtcount', 'aria-hidden': 'true' }, String(left)) : null);
    }));
    decoMode.undoBtn.disabled = !decoMode.undo.length;
  };
  const decoEnter = again => {
    if (!again && decoMode) return;
    if (!again) closeSheet();
    if (tab !== 'today' || day !== todayIso() || !$('isleWorld')) { tab = 'today'; day = todayIso(); render(); }
    if (!worldS || !$('isleWorld')) return;
    wpopClose();
    // Redesenhou-se com outro idioma ou outro bebé: a caixa faz-se de novo (o desfazer só fica se for o mesmo bebé).
    let keep = null;
    if (decoMode && (decoMode.lang !== state.lang || decoMode.baby !== state.current)) { keep = decoMode.baby === state.current ? decoMode : null; decoMode.tray.remove(); decoMode = null; }
    if (!decoMode) {
      const d = isleDeco();
      const name = el('input', { type: 'text', class: 'dtinput', maxLength: ISLE.NAME_MAX, value: d.name, placeholder: state.baby.name || t().babyDefault, autocomplete: 'off', 'aria-label': t().decoName,
        oninput: e => { isleDeco().name = e.target.value.replace(/\s+/g, ' ').trimStart().slice(0, ISLE.NAME_MAX); save(); if (worldS && worldS.sign) worldS.sign.textContent = isleTitle(); decoMode.changed = true; },
        onkeydown: e => { if (e.key === 'Enter') e.target.blur(); } });
      const grid = el('div', { class: 'dtgrid', role: 'group', 'aria-label': t().decoBox });
      const undoBtn = el('button', { class: 'linkish dtundo', onclick: decoUndo }, '↶ ', t().decoUndo);
      const tray = el('section', { class: 'decotray', 'aria-label': t().decoTitle },
        el('div', { class: 'dthead' }, el('label', { class: 'dtlabel' }, el('span', { class: 'eyebrow' }, t().decoName), name),
          el('button', { class: 'primary dtdone', onclick: () => decoLeave() }, t().decoDone)),
        grid,
        el('div', { class: 'dtfoot' }, undoBtn, el('span', { class: 'muted dthint' }, t().decoHint), el('button', { class: 'linkish dtreset', onclick: decoResetAsk }, t().decoReset)));
      decoMode = { undo: keep ? keep.undo : [], tray, grid, undoBtn, name, changed: !!(keep && keep.changed), seen: keep ? keep.seen : { ...d.seen }, lang: state.lang, baby: state.current };
      document.body.append(tray);
      // Ao sair, o que estava novo na caixa já foi visto.
      d.seen = { ...decoEarned() }; save();
    }
    document.body.classList.add('decorating'); $('isleWorld').classList.add('decorating');
    const dock = document.querySelector('.wdock'); if (dock) dock.inert = true;
    $('tabs').inert = true; const top = document.querySelector('.wtop'); if (top) top.inert = true;
    decoTrayFill(); worldS.place();
    requestAnimationFrame(() => decoLayout(again || CALM, !again));
    if (!again && !CALM && decoMode.tray.animate) decoMode.tray.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,1.16,.36,1)' });
  };
  const decoLeave = quiet => {
    if (!decoMode) return;
    const m = decoMode; decoMode = null; decoMenuClose();
    m.tray.remove();
    document.body.classList.remove('decorating');
    const box = $('isleWorld'); if (box) box.classList.remove('decorating');
    const dock = document.querySelector('.wdock'); if (dock) dock.inert = false;
    $('tabs').inert = false; const top = document.querySelector('.wtop'); if (top) top.inert = false;
    if (quiet) return;
    camHome(false);
    if (WL) wsGo(wsState || wsSaved());
    const pill = document.querySelector('.decopill'); if (pill) pill.replaceWith(decoPill());
    if (m.changed && nuvemOn()) setTimeout(() => isleSay(NV.PHRASES.ilha.feito), CALM ? 100 : 650);
  };
  // Pôr um enfeite novo da caixa num sítio livre (com um saltinho a aparecer).
  const decoPlace = kind => {
    const D = ISLE.DECO[kind], spot = ISLE.freeSpot(D.zone, decoBusy(), kind, decoTrees());
    if (!spot) return toast(t().decoFull);
    decoPush();
    const it = { id: 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), kind, x: spot[0], y: spot[1], s: 1, flip: false, tint: 0 };
    isleDeco().items.push(it); save(); decoRefresh();
    const n = document.querySelector(`#isleWorld .isledeco[data-id="${it.id}"]`);
    if (n && !CALM && n.animate) n.animate([{ transform: 'translateY(-30%) scale(.2)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.3,1.3,.5,1)' });
  };
  // Arrastar uma coisa da ilha: segue o dedo; onde a zona não deixa fica avermelhada; ao largar fica ali (ou volta para trás).
  const decoDragStart = (node, e) => {
    const box = node.closest('.islebox'), it = node.dataset.id ? isleDeco().items.find(x => x.id === node.dataset.id) : null, k = node.dataset.k;
    if (!box || (!it && !(ISLE.HOME[k] || ISLE.MARCO_SPOT[k]))) return { type: 'pan', cx: e.clientX, cy: e.clientY, x0: ZM.x, y0: ZM.y, moved: false, onButton: true };
    const foot = it ? [it.x, it.y] : isleAt(k).slice(0, 2), kind = it ? it.kind : k;
    return { type: 'item', node, box, it, k, kind, foot, zone: ISLE.zoneOf(kind), r: box.getBoundingClientRect(), cx: e.clientX, cy: e.clientY, at: null, moved: false, trees: decoTrees().filter(x => x[3] !== ISLE.ART[k]) };
  };
  const decoDragMove = (g, e) => {
    const fx = g.foot[0] + (e.clientX - g.cx) / g.r.width, fy = g.foot[1] + (e.clientY - g.cy) / g.r.height;
    const spot = ISLE.fits(g.zone, fx, fy, g.kind, g.trees), show = spot || [fx, fy];
    g.at = spot;
    g.node.classList.add('lift'); g.node.classList.toggle('bad', !spot); g.node.style.zIndex = 900;
    g.node.style.transform = `translate(${((show[0] - g.foot[0]) * g.box.offsetWidth).toFixed(1)}px,${((show[1] - g.foot[1]) * g.box.offsetHeight).toFixed(1)}px)`;
  };
  const decoDragEnd = (g, cancel) => {
    const n = g.node; n.classList.remove('lift', 'bad');
    if (!cancel && g.at) {
      decoPush();
      if (g.it) { g.it.x = +g.at[0].toFixed(3); g.it.y = +g.at[1].toFixed(3); }
      else { const h = ISLE.HOME[g.k] || ISLE.MARCO_SPOT[g.k], m = isleDeco().moved; if (Math.hypot(h[0] - g.at[0], h[1] - g.at[1]) < .004) delete m[g.k]; else m[g.k] = [+g.at[0].toFixed(3), +g.at[1].toFixed(3)]; }
      save(); decoRefresh(); return;
    }
    if (!cancel) toast(t().decoBad[g.zone]);
    const from = n.style.transform; n.style.transform = ''; n.style.zIndex = '';
    if (from && !CALM && n.animate) n.animate([{ transform: from }, { transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.3,1.3,.5,1)' });
    if (worldS) worldS.place();
  };
  // O menu de uma coisa da ilha: virar, tamanho, cor (flores) e guardar na caixa; nos objetos da horta e nos marcos, voltar ao sítio.
  let decoMenu = null;
  const decoMenuClose = () => { if (decoMenu) { decoMenu.remove(); decoMenu = null; } document.querySelectorAll('#isleWorld .decoon').forEach(x => x.classList.remove('decoon')); };
  document.addEventListener('pointerdown', e => { if (decoMenu && !decoMenu.contains(e.target) && !(e.target.closest && e.target.closest('#isleWorld .isledeco, #isleWorld .islething'))) decoMenuClose(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && decoMenu) decoMenuClose(); });
  const decoEdit = (it, f) => { decoPush(); f(it); save(); decoRefresh(); const n = document.querySelector(`#isleWorld .isledeco[data-id="${it.id}"]`); if (n && isleDeco().items.includes(it)) decoTapItem(n); };
  const decoTapItem = node => {
    decoMenuClose(); if (!decoMode || !node.isConnected) return;
    const it = node.dataset.id ? isleDeco().items.find(x => x.id === node.dataset.id) : null, k = node.dataset.k;
    const btn = (label, fn, dis) => el('button', { class: 'dmbtn', disabled: !!dis, onclick: fn }, label);
    let kids;
    if (it) {
      const D = ISLE.DECO[it.kind];
      kids = [el('b', {}, t().decoNames[it.kind]),
        el('div', { class: 'dmrow' }, btn(t().decoFlip, () => decoEdit(it, x => { x.flip = !x.flip; })),
          btn(t().decoSmaller, () => decoEdit(it, x => { x.s = Math.max(0, x.s - 1); }), it.s === 0),
          btn(t().decoBigger, () => decoEdit(it, x => { x.s = Math.min(2, x.s + 1); }), it.s === 2)),
        D.tint ? el('div', { class: 'dmrow dmtints', role: 'group', 'aria-label': t().decoColor }, ISLE.TINTS.map((f, i) =>
          el('button', { class: 'dmtint' + (it.tint === i ? ' on' : ''), 'aria-label': t().decoTints[i], 'aria-pressed': String(it.tint === i), onclick: () => decoEdit(it, x => { x.tint = i; }) },
            el('img', { src: ISLE.file(D.img), alt: '', style: f ? `filter:${f}` : '' })))) : null,
        btn(t().decoStore, () => { decoPush(); const d = isleDeco(); d.items = d.items.filter(x => x !== it); save(); decoRefresh(); })];
    } else {
      const moved = !!isleDeco().moved[k];
      kids = [el('b', {}, ISLE.HOME[k] ? t().isleGroups[k] : upFirst(t().isleA[k])), el('span', { class: 'muted' }, t().decoKeep),
        moved ? btn(t().decoHome, () => { decoPush(); delete isleDeco().moved[k]; save(); decoRefresh(); }) : null];
    }
    const m = decoMenu = el('div', { class: 'wpop decomenu', role: 'dialog', 'aria-label': t().decoTitle }, kids);
    document.body.append(m); node.classList.add('decoon');
    const r = node.getBoundingClientRect(), W = document.documentElement.clientWidth, pw = m.offsetWidth, ph = m.offsetHeight, cx = r.left + r.width / 2;
    const head = headB(), floor = decoMode.tray.getBoundingClientRect().top - 8;
    const left = Math.max(10, Math.min(W - pw - 10, cx - pw / 2));
    let top = r.top - ph - 12; const below = top < head + 4;
    if (below) top = Math.min(r.bottom + 12, floor - ph);
    m.classList.toggle('below', below);
    m.style.cssText = `left:${Math.round(left)}px;top:${Math.round(Math.max(head + 4, top))}px;--ax:${Math.round(Math.max(18, Math.min(pw - 18, cx - left)))}px`;
    if (!CALM && m.animate) m.animate([{ transform: 'scale(.85)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.3,1.35,.5,1)' });
    const first = m.querySelector('button:not([disabled])'); if (first) first.focus({ preventScroll: true });
  };
  const decoUndo = () => {
    if (!decoMode || !decoMode.undo.length) return;
    const prev = cleanDeco(JSON.parse(decoMode.undo.pop()));
    prev.seen = isleDeco().seen; prev.said = isleDeco().said;
    state.baby.ilhaDeco = prev; save();
    decoMode.name.value = prev.name; decoRefresh();
  };
  const decoResetAsk = () => openSheet(sheetHead('', t().decoReset), el('p', { style: 'margin-top:10px' }, t().decoResetAsk),
    el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: closeSheet }, t().cancel),
      el('button', { class: 'danger', onclick: () => {
        decoPush(); const d = isleDeco(); Object.assign(d, { name: '', items: [], moved: {} }); save();
        if (decoMode) decoMode.name.value = ''; closeSheet(); decoRefresh();
      } }, t().decoReset)));
  // ---------- As zonas da ilha (protótipo) ----------
  // Cada momento do dia acontece num sítio da ilha: o mundo aproxima-se dessa zona, a nuvem vai lá e a zona passa a mexer-se.
  // · A horta (escolher os alimentos): «Adicionar», uma refeição vazia, a terra da horta ou «Ir à horta» no balão de um grupo. As 10
  //   plantas da horta ficam grandes e com o nome; as que ainda não nasceram aparecem como sementes (nunca bloqueiam nada); os outros
  //   14 grupos (pomar e quinta), «Todos os alimentos» (a pesquisa de sempre) e «Mais opções» (a folha do registo) ficam na bandeja.
  //   Num grupo escolhem-se os alimentos (vários, e de vários grupos: ficam no cesto) e guarda-se com addFoods, como na escolha de sempre.
  // · A casinha (o diário): a casinha ou o botão «Diário». O mundo entra pela casinha e abre-se o interior, com a nuvem ao lado do caderno
  //   (a página do dia, guardada com journalAdd); enquanto a mãe escreve, a nuvem escreve também (lápis e linhas) e olha para a página.
  // Viagem curta: nas 3 primeiras visitas a cada zona até 700 ms, depois 300 ms (contagem em pn-zonas); tocar durante a viagem salta para
  // o fim; «‹ Ilha» e Esc voltam da mesma maneira. Só transform e opacity, em transições CSS com a curva ease-out (nunca a partir de
  // scale(0)). Com «reduzir movimento» não há viagem: a zona aparece e desaparece só com opacidade. O registo por voz com a nuvem não passa por aqui.
  const ZONE_KEY = 'pn-zonas', ZONE_EASE = 'cubic-bezier(.23,1,.32,1)';
  let zone = null, zoneEat = 0;
  const zoneVisits = () => { try { return JSON.parse(localStorage.getItem(ZONE_KEY) || '{}') || {}; } catch { return {}; } };
  const zoneCount = kind => { try { const v = zoneVisits(); v[kind] = (+v[kind] || 0) + 1; localStorage.setItem(ZONE_KEY, JSON.stringify(v)); } catch { /* sem contagem: a viagem fica a calma */ } };
  const groupShort = g => String(t().isleGroups[g]).split(/,|\s(?:e|&|y|et)\s/)[0];
  // A câmara de uma zona, em px do ecrã: o recorte do mapa (`frame`, frações) cabe na caixa B do ecrã ({l, t, r, b}), ou o ponto `center`
  // fica ao meio de B com a aproximação `zoom` (em relação ao mapa normal). Devolve o transform do palco e onde fica cada ponto do mapa.
  // Com `talk` (a conversa): a nuvem ao meio, com o pé a `at` da altura de B (perto do painel, para o balão caber por cima) e do tamanho
  // que o espaço deixa (`h` = a parte da altura de B que ela ocupa, entre `min` e `max` de aproximação).
  const zoneCam = (Z, B) => {
    const S = WL0.S;
    let k, cx, cy, ty = null;
    if (Z.talk) {
      const room = B.b - B.t, h = S * ISLE.NUVEM[2] * Z.nuvem[2] * 629 / 663;
      k = Math.max(Z.talk.min, Math.min(Z.talk.max, room * Z.talk.h / h)); [cx, cy] = Z.nuvem;
      ty = B.t + room * Z.talk.at - k * S * cy;
    } else if (Z.center) { k = Z.zoom; [cx, cy] = Z.center; }
    else { const [x0, y0, x1, y1] = Z.frame; k = Math.max(.6, Math.min((B.r - B.l) / ((x1 - x0) * S), (B.b - B.t) / ((y1 - y0) * S), 4)); cx = (x0 + x1) / 2; cy = (y0 + y1) / 2; }
    const tx = (B.l + B.r) / 2 - k * S * cx; if (ty === null) ty = (B.t + B.b) / 2 - k * S * cy;
    return { k, css: `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${k.toFixed(4)})`, at: (fx, fy) => [tx + k * S * fx, ty + k * S * fy] };
  };
  // O recorte e o sítio da nuvem de cada zona (a horta pela quinta abre com a câmara no pomar).
  const zoneSpot = () => ISLE.ZONES[zone.spot] || ISLE.ZONES[zone.kind];
  const zoneNv = ([x, y, sc]) => {
    const nv = worldS.nv, box = nv.parentNode, N = ISLE.NUVEM;
    return `translate(${((x - N[0]) * box.offsetWidth).toFixed(1)}px,${((y - N[1]) * box.offsetHeight).toFixed(1)}px) scale(${sc})`;
  };
  // Quando a zona (opaca) já cobre o ecrã, o mundo de baixo esconde-se (menos trabalho para o telemóvel); volta antes da viagem de regresso.
  // O monte e a conversa não cobrem o mundo: são o próprio mapa, mais perto.
  const zoneHide = on => { const w = $('isleWorld'); if (w) { w.classList.toggle('zhid', on && !!zone && zone.kind !== 'monte' && zone.kind !== 'conversa'); w.classList.toggle('zset', on); } };
  const zoneInert = on => [document.querySelector('.wdock'), document.querySelector('.wtop'), $('tabs')].forEach(x => { if (x) x.inert = on; });
  // Uma viagem: cada [elemento, transform] vai para o sítio numa transição CSS de `ms`; tocar no ecrã a meio salta para o fim.
  const zoneTrip = (moves, ms, done) => {
    const z = zone;
    const end = () => { if (z.moving !== end) return; z.moving = null; clearTimeout(z.tripT); done(); };
    moves.forEach(([n, tf]) => { if (!n) return; n.style.transition = ms ? `transform ${ms}ms ${ZONE_EASE}` : 'none'; n.style.transform = tf; });
    z.moving = end; z.moves = moves;
    if (ms) z.tripT = setTimeout(end, ms + 40); else end();
  };
  const zoneSkip = () => {
    const z = zone; if (!z || !z.moving) return;
    z.moves.forEach(([n]) => { if (n) n.style.transition = 'none'; });
    z.ui.forEach(n => { n.style.transitionProperty = 'none'; }); // corta a entrada a meio (a zona fica logo à vista)
    void document.body.offsetWidth;
    z.moving();
  };
  // O toque que salta a viagem não carrega no que aparece debaixo do dedo.
  document.addEventListener('pointerdown', () => { if (zone && zone.moving) { zoneSkip(); zoneEat = Date.now(); } }, true);
  document.addEventListener('click', e => { if (zoneEat && Date.now() - zoneEat < 600) { zoneEat = 0; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && zone && !zone.leaving && !sheet.open && !wpop && !document.querySelector('.nvstage[open]')) { e.preventDefault(); zoneLeave(); } }, true);
  // Põe a câmara e a nuvem no sítio da zona (com viagem, ou logo, ao redesenhar ou mudar o tamanho do ecrã). soft = só acompanhar o painel
  // de baixo, que cresceu ou encolheu (uma transição curta que não conta como viagem: um toque a meio não é comido).
  const zoneLayout = (quick, ms = 0, done, soft) => {
    const stage = document.querySelector('#isleWorld .wstage');
    if (!zone || zone.leaving || !WL0 || !stage || !worldS) return;
    const Z = zoneSpot(), de = document.documentElement, W = de.clientWidth, H = de.clientHeight, head = headB();
    document.body.style.setProperty('--zt', Math.round(head) + 'px');
    const bar = zone.ui.find(n => n.classList.contains('zonebar')), tray = zone.ui.find(n => n.classList.contains('zonetray') || n.classList.contains('montepanel'));
    const low = zone.lastLow = zone.low ? zone.low() : tray ? tray.offsetHeight : 0; // o que tapa o fundo do ecrã (o painel, ou o cartão que subiu)
    const B = ['casa', 'cozinha', 'mercado'].includes(zone.kind) ? { l: 0, r: W, t: head, b: H }
      : { l: 8, r: W - 8, t: (bar ? bar.getBoundingClientRect().bottom : head) + 4, b: H - low + 6 };
    const cam = zone.cam = zoneCam(Z, B);
    const extra = zone.place ? zone.place(cam, B) : null; // o balão da nuvem vai com a câmara
    const moves = [[stage, cam.css], [worldS.nv, zoneNv(Z.nuvem)], ...(Array.isArray(extra) ? extra : [])];
    if (quick || (soft && !ms)) moves.forEach(([n, tf]) => { n.style.transition = 'none'; n.style.transform = tf; });
    else if (soft) moves.forEach(([n, tf]) => { n.style.transition = `transform ${ms}ms ${ZONE_EASE}`; n.style.transform = tf; });
    else zoneTrip(moves, ms, done);
  };
  // O painel de baixo mudou de altura (o cartão de confirmar subiu, apareceu a caixa de escrever…): a câmara acompanha, se mudou o bastante.
  let zoneRelayoutT = 0;
  const zoneRelayout = () => {
    cancelAnimationFrame(zoneRelayoutT);
    zoneRelayoutT = requestAnimationFrame(() => {
      if (!zone || zone.leaving || zone.moving || !zone.low || Math.abs(zone.low() - (zone.lastLow || 0)) < 6) return;
      zoneLayout(false, CALM ? 0 : 280, null, true);
    });
  };
  // Entrar numa zona. Devolve false quando não dá (outro dia, a decorar, sem o mundo): quem chama faz o de sempre.
  // A câmara do mundo (ZM, no .wzoom) passa para o palco sem se notar; a viagem anima o palco; ao voltar, faz o caminho inverso.
  const zoneOpen = (kind, opts = {}) => {
    if (zone || decoMode || tab !== 'today' || day !== todayIso() || !worldS || !WL0 || !$('isleWorld') || !worldS.nv.isConnected) return false;
    wpopClose(); closeSheet();
    const visits = +zoneVisits()[kind] || 0, ms = CALM ? 0 : visits < 3 ? 700 : 300;
    zoneCount(kind);
    const stage = document.querySelector('#isleWorld .wstage'), zw = stage.firstChild;
    Object.assign(ZM, { tz: ZM.z, tx: ZM.x, ty: ZM.y, vz: 0, vx: 0, vy: 0, moving: false, hold: false });
    const base = `translate(${ZM.x.toFixed(1)}px,${ZM.y.toFixed(1)}px) scale(${ZM.z.toFixed(4)})`;
    zw.style.transform = ''; stage.style.transition = 'none'; stage.style.transform = base; void stage.offsetWidth;
    const say = stage.querySelector('.wsay'); if (say) say.remove();
    zone = { kind, spot: kind === 'horta' && opts.farm ? 'pomar' : kind, base, ms, gentle: visits < 3, first: !visits, meal: MEALS.includes(opts.meal) ? opts.meal : mealNow(), basket: new Set(), ui: [], moving: null, saved: false, nvZ: worldS.nv.style.zIndex };
    document.body.classList.add('zoning'); document.body.dataset.zone = kind; document.body.dataset.zoneTrip = String(ms);
    $('isleWorld').classList.add('zoning'); zoneInert(true);
    worldS.nv.getAnimations().forEach(a => a.cancel());
    if (kind === 'monte') worldS.nv.style.zIndex = 300;
    if (ISLE.ISLANDS[kind]) isleLoad(kind); // a ilha pequena aparece na viagem
    const ui = kind === 'horta' ? hortaUI() : kind === 'monte' ? monteUI() : kind === 'conversa' ? conversaUI(opts)
      : kind === 'cozinha' ? cozinhaUI() : kind === 'mercado' ? mercadoUI() : kind === 'arvore' ? arvoreUI() : casaUI();
    Object.assign(zone, { ui: ui.nodes, place: ui.place, bye: ui.bye });
    // A zona aparece na segunda metade da viagem (na casinha, o interior cobre o mundo como quem entra pela porta).
    ui.nodes.forEach(n => { n.classList.add('zui'); n.style.transitionDuration = (ms ? Math.round(ms * .5) : 160) + 'ms'; n.style.transitionDelay = Math.round(ms * .5) + 'ms'; document.body.append(n); });
    void document.body.offsetWidth;
    ui.nodes.forEach(n => n.classList.add('on'));
    if (!CALM && kind !== 'monte') nvGesture(worldS.art, 'hop');
    zoneLayout(false, ms, () => { if (zone && !zone.leaving) { zoneHide(true); const f = document.querySelector('.zui .zback'); if (f) f.focus({ preventScroll: true }); ui.after(opts); } });
    return true;
  };
  // Voltar ao mundo, com a mesma viagem curta. Depois de guardar alguma coisa, redesenha (a nuvem do mundo salta de alegria).
  const zoneLeave = then => {
    const z = zone; if (!z || z.leaving) return;
    if (z.moving) zoneSkip();
    wpopClose();
    const stage = document.querySelector('#isleWorld .wstage'), ms = z.ms;
    z.ui.forEach(n => { n.style.transitionProperty = 'opacity'; n.style.transitionDelay = '0ms'; n.style.transitionDuration = (ms ? Math.round(ms * .5) : 160) + 'ms'; n.classList.remove('on'); });
    z.leaving = true; zoneHide(false);
    if (z.bye) z.bye();
    const fin = () => { if (zone !== z) return; zoneDrop(); if (then) then(); else if (z.saved) render(); };
    if (!stage || !worldS) return fin();
    zoneTrip([[stage, z.base], [worldS.nv, worldS.walk ? walkTf(worldS.walk) : 'none']], ms, () => setTimeout(fin, ms ? 0 : 170));
  };
  // Sair logo, sem viagem (o mundo vai ser redesenhado, ou mudou-se de separador). A câmara volta para o .wzoom (ZM).
  const zoneDrop = () => {
    const z = zone; if (!z) return;
    zone = null; clearTimeout(z.tripT); clearTimeout(z.quietT);
    if (z.bye) z.bye();
    z.ui.forEach(n => n.remove());
    document.body.classList.remove('zoning'); delete document.body.dataset.zone;
    const box = $('isleWorld'); if (box) box.classList.remove('zoning', 'zhid');
    zoneInert(false);
    const stage = document.querySelector('#isleWorld .wstage'); if (stage) { stage.style.transition = 'none'; stage.style.transform = ''; void stage.offsetWidth; stage.style.transition = ''; }
    zoomApply();
    if (worldS && worldS.nv) { worldS.nv.style.transition = ''; worldS.nv.style.transform = ''; worldS.nv.style.zIndex = z.nvZ; walkPlace(); if (z.kind === 'monte') setMood(worldS.art, worldS.night ? 'sleep' : 'idle'); }
  };
  const zoneBar = (title, sub) => el('div', { class: 'zonebar' }, el('button', { class: 'zback', onclick: () => zoneLeave() }, '‹ ', t().zoneBack),
    el('div', { class: 'zbtitle' }, el('h2', {}, title), sub ? el('p', { class: 'muted' }, sub) : null));
  // ---- A horta ----
  const zoneMeals = after => el('div', { class: 'chips zmeals', role: 'group', 'aria-label': t().mealLabel }, MEALS.map(m =>
    el('button', { class: 'chip', type: 'button', 'data-m': m, 'aria-pressed': String(!!zone && zone.meal === m), onclick: () => {
      if (!zone) return; zone.meal = m;
      document.querySelectorAll('.zmeals .chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
      hortaBasket(); if (after) after();
    } }, t().meals[m])));
  // A horta é maior do que o ecrã: o canteiro comprido desliza na vertical (o ecrã é uma janela que se move por ele) e, no fim, o pomar e a
  // quinta. A bandeja de baixo é pequena (refeição, cesto e «Todos os alimentos»); os alimentos de um grupo sobem numa folha ao tocar.
  const hortaUI = () => {
    const order = worldS.order;
    const tile = g => el('button', { class: 'ztile' + (order.includes(g) ? '' : ' seed'), 'data-g': g, onclick: () => hortaGroup(g),
      'aria-label': order.includes(g) ? t().isleGroups[g] : t().hortaSeedName(t().isleGroups[g]) },
      el('span', { class: 'ztimg', 'aria-hidden': 'true' }, isleImg(ISLE.ART[g])), el('span', { class: 'ztname', 'aria-hidden': 'true' }, groupShort(g)));
    const basket = el('div', { class: 'zbasket', 'aria-live': 'polite' });
    zone.hint = zone.gentle && nuvemOn() && !nightNow() ? NV.PHRASES.zona.horta : t().hortaHint; // nas primeiras visitas, é a nuvem que explica
    const tray = el('section', { class: 'zonetray', 'aria-label': t().hortaTitle },
      zoneMeals(), basket,
      el('button', { class: 'ghost small zall', onclick: () => openPicker(todayIso(), zone ? zone.meal : mealNow()) }, t().hortaAll));
    const art = nuvemArt('felt'); art.dataset.mood = 'idle';
    const img = el('img', { class: 'hortaimg', src: 'img/ilha/zonas/horta-grande.webp', alt: '', width: 1170, height: 2080, decoding: 'async', draggable: false });
    const nv = el('span', { class: 'hortanv', 'aria-hidden': 'true' }, art);
    const bed = el('div', { class: 'hortabed' }, img);
    const farm = el('section', { class: 'hortafarm', 'aria-label': t().hortaFarm },
      el('img', { class: 'zquinta', src: 'img/ilha/zonas/quinta.webp', alt: '', width: 900, height: 328, loading: 'lazy', decoding: 'async', draggable: false }),
      el('p', { class: 'eyebrow' }, t().hortaFarm),
      el('div', { class: 'ztgrid' }, ISLE.FARM.map(tile)),
      el('button', { class: 'ghost small zmore', onclick: () => todayAdd ? todayAdd() : openMealPick(todayIso()) }, t().hortaMore));
    const page = el('div', { class: 'hortapage' }, bed, nv, farm);
    const scroll = el('section', { class: 'hortascroll', 'aria-label': t().hortaTitle }, page);
    zone.basketEl = basket; zone.art = art; setTimeout(hortaBasket, 0);
    const walk = hortaWalk(scroll, nv);
    scroll.addEventListener('scroll', walk.go, { passive: true });
    return { nodes: [scroll, zoneBar(t().hortaTitle), tray], place: () => { hortaPlace(scroll, bed, img, tray); walk.go(true); },
      after: opts => {
        // Pelo galinheiro ou pelo pomar: a horta abre lá em baixo, «No pomar e na quinta».
        if (opts.farm) { const f = farm.offsetTop - (zone.bed ? zone.bed.head : 56) - 8; scroll.scrollTo({ top: f, behavior: CALM || opts.group ? 'auto' : 'smooth' }); }
        if (opts.group) hortaGroup(opts.group); else if (zone.hint !== t().hortaHint) { setMood(art, 'happy', 1600); nvGesture(art, 'wiggle'); } } };
  };
  // Cada grupo no seu montinho: a planta da ilha (ou uma semente, se ainda não nasceu) assente na terra, sem passar da placa da fila de cima,
  // e o nome escrito na placa dele. O botão é a planta e a placa.
  const hortaPlace = (scroll, bed, img, tray) => {
    const H = ISLE.HORTA, [IW, IH] = H.size, order = worldS.order, W = scroll.clientWidth, px = v => v.toFixed(1) + 'px';
    const head = parseFloat(document.body.style.getPropertyValue('--zt')) || 56;
    const Wd = Math.min(W * 1.13, 760), Hd = Wd * IH / IW, L = Wd > W ? -(Wd - W) * .9 : (W - Wd) / 2, k = Wd / IW;
    const frac = scroll.scrollHeight > scroll.clientHeight ? scroll.scrollTop / (scroll.scrollHeight - scroll.clientHeight) : 0;
    scroll.style.paddingTop = px(head); scroll.style.paddingBottom = px(tray.offsetHeight + 14);
    Object.assign(img.style, { left: px(L), width: px(Wd), height: px(Hd) });
    img.classList.toggle('narrow', Wd < W); // num ecrã largo (tablet), as bordas da imagem desfazem-se no fundo
    bed.style.height = px(Hd);
    zone.bed = { L, Wd, Hd, W, head };
    let n = 0;
    const nodes = H.order.map((g, i) => {
      const r = H.rows[i >> 1], c = i % 2, on = order.includes(g), key = ISLE.ART[g], [iw, ih] = ISLE.DIM[key];
      const prev = i < 2 ? H.fence : H.rows[(i >> 1) - 1].sy + H.signH / 2;
      const base = (r.sy - H.signH / 2) * Hd, room = base - prev * Hd - 2, mw = r.w * Wd;
      const sw = r.sw * Wd, sh = H.signH * Hd, sx = L + r.sx[c] * Wd, sy = r.sy * Hd;
      let w, h, im;
      if (on) { w = Math.min(mw * .92, room * iw / ih); h = w * ih / iw; im = isleImg(key, { className: 'zpimg', loading: 'eager' }); }
      else { const a = n++ % 2, [sw0, sh0] = a ? [244, 240] : [218, 240]; w = Math.min(mw * .8, room * sw0 / sh0); h = w * sh0 / sw0;
        im = el('img', { className: 'zpimg', src: `img/ilha/zonas/semente-${1 + a}.webp`, alt: '', draggable: false, decoding: 'async' }); }
      const left = L + r.xs[c] * Wd - w / 2, top = base - h;
      const label = el('span', { class: 'zsign', 'aria-hidden': 'true', style: `left:${px(sx - sw / 2 - left)};top:${px(sy - sh / 2 - top)};width:${px(sw)};height:${px(sh)}` }, el('span', {}, groupShort(g)));
      return el('button', { class: 'zplant' + (on ? '' : ' seed'), 'data-g': g, onclick: () => hortaGroup(g),
        'aria-label': on ? t().isleGroups[g] : t().hortaSeedName(t().isleGroups[g]),
        style: `left:${px(left)};top:${px(top)};width:${px(w)};height:${px(h)};z-index:${1 + (i >> 1)}` }, im, label);
    });
    bed.replaceChildren(img, ...nodes);
    hortaSigns(bed);
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (zone && bed.isConnected) hortaSigns(bed); });
    if (frac) scroll.scrollTop = frac * (scroll.scrollHeight - scroll.clientHeight);
  };
  // A nuvem vai pelo caminho de relva ao lado da horta: segue o que está à vista, com um bocadinho de atraso e a abanar ao andar (só transform).
  const hortaWalk = (scroll, nv) => {
    let y = null, x = 0, raf = 0, last = 0, step = 0;
    const spot = () => {
      const b = zone && zone.bed; if (!b) return null;
      const P = ISLE.HORTA.path, pad = parseFloat(scroll.style.paddingBottom) || 0, vis = scroll.clientHeight - b.head - pad;
      const ty = Math.max(b.Hd * .1, Math.min(b.Hd * .95, scroll.scrollTop + vis * .62)), fy = ty / b.Hd;
      let j = 1; while (j < P.length - 1 && P[j][0] < fy) j++;
      const [y0, x0] = P[j - 1], [y1, x1] = P[j], fx = x0 + (x1 - x0) * Math.max(0, Math.min(1, (fy - y0) / (y1 - y0)));
      const w = nv.offsetWidth;
      // Margem a contar com o abanar ao andar (rotate), para nunca passar da borda do ecrã.
      return [Math.max(w * .6 + 6, Math.min(b.W - w * .6 - 6, b.L + fx * b.Wd)), ty];
    };
    const put = (rot = 0) => { const w = nv.offsetWidth, h = nv.offsetHeight; nv.style.transform = `translate(${(x - w / 2).toFixed(1)}px,${(y - h).toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`; };
    const tick = now => {
      raf = 0; const s = spot(); if (!s) return;
      const dt = Math.min(64, now - (last || now)); last = now;
      const dy = s[1] - y, a = 1 - Math.exp(-dt / 220);
      y += dy * a; x += (s[0] - x) * a; step += Math.abs(dy * a) / 9;
      if (Math.abs(dy) < .5) { y = s[1]; x = s[0]; put(0); last = 0; return; }
      put(Math.sin(step) * 4); raf = requestAnimationFrame(tick);
    };
    return { go: now => {
      const s = spot(); if (!s) return;
      if (now === true || y === null || CALM) { cancelAnimationFrame(raf); raf = 0; [x, y] = s; put(0); return; }
      if (!raf) raf = requestAnimationFrame(tick);
    } };
  };
  // Uma palavra comprida pode partir-se em duas linhas na placa: um hífen invisível (\u00AD) na sílaba mais perto do meio (V-CV ou VC-CV).
  const signWord = w => {
    if (w.length < 8) return w;
    const V = /[aeiouyáéíóúàâêôãõèëïüœ]/i, C = c => c && /\p{L}/u.test(c) && !V.test(c);
    let best = 0;
    for (let i = 2; i < w.length - 2; i++) {
      const ok = (V.test(w[i - 1]) && C(w[i]) && V.test(w[i + 1])) || (C(w[i - 1]) && C(w[i]) && V.test(w[i - 2]) && V.test(w[i + 1]) && !/^(ch|lh|nh|qu|gu)$/i.test(w[i - 1] + w[i]));
      if (ok && (!best || Math.abs(i - w.length / 2) < Math.abs(best - w.length / 2))) best = i;
    }
    return best ? w.slice(0, best) + '\u00AD' + w.slice(best) : w;
  };
  // O nome cabe na placa: primeiro inteiro (de 15 a 12 px); se não couber, parte-se em duas linhas na sílaba do meio; só então encolhe.
  const hortaSigns = root => root.querySelectorAll('.zsign').forEach(s => {
    const t0 = s.firstChild, w = s.clientWidth - 4, h = s.clientHeight, name = t0.dataset.name || (t0.dataset.name = t0.textContent);
    const fit = (txt, min) => {
      t0.textContent = txt; let fs = Math.min(15, h * .62);
      t0.style.fontSize = fs + 'px';
      while (fs > min && (t0.scrollWidth > w + .5 || t0.offsetHeight > h + .5)) { fs -= .25; t0.style.fontSize = fs + 'px'; }
      return t0.scrollWidth <= w + .5 && t0.offsetHeight <= h + .5;
    };
    if (!fit(name, 12) && !fit(name.split(' ').map(signWord).join(' '), 12)) fit(name.split(' ').map(signWord).join(' '), 7);
  });
  // O cesto: o que já se escolheu (de um ou mais grupos) e o botão para guardar na refeição.
  const hortaBasket = () => {
    const b = zone && zone.basketEl; if (!b) return;
    const ids = [...zone.basket];
    b.classList.toggle('full', !!ids.length);
    b.replaceChildren(...(ids.length ? [el('span', { class: 'zbtxt' }, t().hortaBasket(ids.map(id => fname(F.byId.get(id))).join(', '))),
      el('button', { class: 'primary small', onclick: hortaSave }, t().hortaSave(ids.length, t().meals[zone.meal]))] : [el('span', { class: 'muted zbtxt' }, zone.hint || t().hortaHint)]));
  };
  // Os alimentos de um grupo (de foods.js), para escolher um ou vários, com a refeição e o guardar.
  const hortaGroup = g => {
    if (!zone) return;
    const foods = F.foods.filter(f => ISLE.group(f.id, f.cat) === g), on = worldS.order.includes(g), tried = foods.filter(f => countFor(f.id)).length;
    const saveBtn = el('button', { class: 'primary zsave', onclick: hortaSave });
    const sync = () => { if (!zone) return; const n = zone.basket.size; saveBtn.disabled = !n; saveBtn.textContent = t().hortaSave(n, t().meals[zone.meal]); hortaBasket(); };
    const list = el('div', { class: 'picklist', onclick: e => { if (e.target.closest && e.target.closest('.pickrow')) sync(); } }, foods.map(x => pickRow(x, zone.basket)));
    sync();
    openSheet(sheetHead('', t().isleGroups[g]),
      el('p', { class: 'muted' }, on ? t().isleTried(tried) : t().hortaSeedLong),
      zoneMeals(sync), list,
      el('div', { class: 'pickbar zpickbar' }, el('button', { class: 'ghost', onclick: closeSheet }, t().hortaOther), saveBtn));
  };
  const hortaSave = () => {
    if (!zone || !zone.basket.size) return;
    const meal = zone.meal, n = addFoods(todayIso(), meal, [...zone.basket]);
    zone.basket.clear(); zone.saved = true;
    closeSheet(); toast(t().mealAdded(n, t().meals[meal]));
    zoneLeave();
  };

  // ---- A casinha ----
  // O quarto (img/ilha/zonas/casinha-grande.webp, 2400×1350) é mais largo do que o ecrã: cabe na altura da cena e a mãe arrasta para o
  // lado para ver o resto (a câmara move-se, com balanço, presa nas pontas; só transform). Entra-se pela mesa, onde a nuvem
  // (nuvem-escreve.webp) está sentada no banquinho a escrever. A estante dos cadernos abre as páginas do Diário; o berço baloiça.
  // Por baixo da cena, o caderno da mãe: a página do dia do «Diário do bebé». Frações do quarto medidas na imagem.
  const CASA = { size: [2400, 1350], stool: [.175, .859], seat: .0708, nv: [575, 640], nvStool: [.39, .906, .426], look: .25,
    shelf: [.645, .47, .82, .77], cradle: [.74, .6, .93, .87] };
  const casaUI = () => {
    const today = todayIso(), book = 'baby', Q = t().questions;
    const mine = () => state.baby.journal.filter(e => e.book === book && e.date === today);
    const q0 = Q[Math.floor(parse(today).getTime() / 864e5) % Q.length];
    let question = mine().some(e => e.title === q0) ? '' : q0;
    const moments = el('div', { class: 'casamoments' });
    const drawMoments = () => moments.replaceChildren(...mine().map(e => el('p', { class: 'jlines casamoment' }, e.text || t().voiceNote)));
    const qEl = question ? el('p', { class: 'jq hand' }, question) : null;
    // A nuvem escreve com a mãe: enquanto a mãe escreve, abana um bocadinho a escrever (só rotate); quando pára, ela também pára.
    const writing = () => {
      if (!zone) return;
      scene.classList.add('writing');
      clearTimeout(zone.quietT);
      zone.quietT = setTimeout(() => scene.classList.remove('writing'), 1400);
      const say = scene.querySelector('.casasay'); if (say) say.remove();
    };
    const area = el('textarea', { class: 'jlines casaarea', rows: 4, maxLength: 4000, placeholder: t().journalPlaceholder, 'aria-label': t().journalText,
      oninput: () => { saveBtn.disabled = !area.value.trim(); writing(); } });
    const saveBtn = el('button', { class: 'primary small', disabled: true, onclick: () => {
      const text = area.value.trim(); if (!text || !zone) return;
      journalAdd(book, today, question, text);
      zone.saved = true; question = ''; if (qEl) qEl.remove();
      area.value = ''; saveBtn.disabled = true; drawMoments();
      scene.classList.remove('writing'); toast(t().jSaved);
      if (!CALM) nv.animate([{ transform: 'none' }, { transform: 'translateY(-10px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.23,1,.32,1)' });
    } }, t().jSavePage);
    const pages = () => { zoneDrop(); jbook = book; jday = today; tab = 'journal'; render(); window.scrollTo(0, 0); };
    const room = el('img', { class: 'casaroomimg', src: 'img/ilha/zonas/casinha-grande.webp', alt: '', width: 2400, height: 1350, decoding: 'async', draggable: false });
    const nv = el('div', { class: 'casanv' }, el('span', { class: 'casabreathe' },
      el('img', { class: 'casanvimg', src: 'img/ilha/zonas/nuvem-escreve.webp', alt: '', width: 575, height: 640, decoding: 'async', draggable: false })));
    const shelf = el('button', { class: 'casashelf', type: 'button', 'aria-label': t().casaPages, onclick: () => { if (!panEat()) pages(); },
      onfocus: () => panTo((CASA.shelf[0] + CASA.shelf[2]) / 2) });
    const hint = zone.gentle ? el('span', { class: 'casahint', 'aria-hidden': 'true' }, t().casaShelf) : null;
    // O berço: por agora só baloiça um bocadinho (é parte do desenho; balança uma cópia recortada por cima, só transform).
    const cradle = el('button', { class: 'casacradle', type: 'button', 'aria-hidden': 'true', tabindex: -1, onclick: () => {
      if (panEat() || CALM) return;
      cradle.firstChild.animate([{ transform: 'none' }, { transform: 'rotate(2.5deg)' }, { transform: 'rotate(-2deg)' }, { transform: 'rotate(1deg)' }, { transform: 'none' }],
        { duration: 900, easing: 'ease-in-out' });
    } }, el('span', { class: 'casacrib' }));
    const pan = el('div', { class: 'casapan' }, room, nv, shelf, cradle, hint);
    const view = el('div', { class: 'casaview' }, pan);
    const desk = el('div', { class: 'casadesk' },
      el('div', { class: 'jpaper casabook' },
        el('p', { class: 'jpdate hand' }, fmtDate(today, { weekday: 'long', day: 'numeric', month: 'long' })),
        moments, qEl, area,
        el('div', { class: 'jtools' }, saveBtn,
          el('button', { class: 'ghost small withtag', onclick: () => { jbook = book; openJournalForm(null, today); } }, icon('photo', 18), t().jMedia))));
    const scene = el('section', { class: 'casa', 'aria-label': t().casaTitle }, view, zoneBar(t().casaTitle), desk);
    // A câmara: px = deslocamento para a esquerda (0 = ponta esquerda do quarto). Arrastar na horizontal; na vertical, a página desliza.
    let cam = { x: 0, max: 0, rw: 0, v: 0, raf: 0, drag: null, moved: 0 };
    const panSet = x => { cam.x = Math.max(0, Math.min(cam.max, x)); pan.style.transform = `translate3d(${(-cam.x).toFixed(1)}px,0,0)`; };
    const panTo = f => { cancelAnimationFrame(cam.raf); panSet(f * cam.rw - view.clientWidth / 2); };
    const panEat = () => Date.now() - cam.moved < 350; // o toque que acabou um arrastar não carrega no que está por baixo
    const glide = () => {
      let last = performance.now();
      const go = now => {
        const dt = Math.min(48, now - last); last = now;
        cam.v *= Math.exp(-dt / 260); panSet(cam.x + cam.v * dt);
        if (Math.abs(cam.v) > .02 && cam.x > 0 && cam.x < cam.max) cam.raf = requestAnimationFrame(go); else cam.raf = 0;
      };
      cam.raf = requestAnimationFrame(go);
    };
    view.addEventListener('pointerdown', e => {
      if (e.button) return;
      cancelAnimationFrame(cam.raf); cam.v = 0;
      cam.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, c0: cam.x, on: false, t: e.timeStamp, lx: e.clientX };
    });
    view.addEventListener('pointermove', e => {
      const d = cam.drag; if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
      if (!d.on) { if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return; d.on = true; try { view.setPointerCapture(e.pointerId); } catch { /* sem captura */ } }
      const dt = Math.max(1, e.timeStamp - d.t);
      cam.v = .8 * (-(e.clientX - d.lx) / dt) + .2 * cam.v; d.t = e.timeStamp; d.lx = e.clientX;
      panSet(d.c0 - dx);
    });
    const end = e => {
      const d = cam.drag; if (!d || d.id !== e.pointerId) return;
      cam.drag = null;
      if (!d.on) return;
      cam.moved = Date.now();
      if (!CALM && e.type === 'pointerup' && e.timeStamp - d.t < 80) glide();
    };
    view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
    // A cena cabe na altura (cerca de 3/5 do ecrã); num ecrã largo e baixo, cabe na largura e mostra o chão e os móveis.
    const place = () => {
      const W = scene.clientWidth, H = scene.clientHeight, [IW, IH] = CASA.size, px = v => v.toFixed(1) + 'px';
      const head = parseFloat(document.body.style.getPropertyValue('--zt')) || 56;
      const vh = Math.round(Math.max(300, Math.min(H * .6, 620)));
      const k = Math.max(vh / IH, W / IW), rw = k * IW, rh = k * IH, top = Math.min(0, Math.max(vh - rh, vh * .93 - CASA.stool[1] * rh));
      const f0 = cam.rw ? (cam.x + W / 2) / cam.rw : CASA.look;
      view.style.height = px(vh);
      Object.assign(pan.style, { width: px(rw), height: px(rh), top: px(top) });
      const w = rw * CASA.seat / CASA.nvStool[2], h = w * CASA.nv[1] / CASA.nv[0];
      Object.assign(nv.style, { left: px(rw * CASA.stool[0] - w * CASA.nvStool[0]), top: px(rh * CASA.stool[1] - h * CASA.nvStool[1]), width: px(w), height: px(h) });
      const box = (n, [x0, y0, x1, y1]) => Object.assign(n.style, { left: px(x0 * rw), top: px(y0 * rh), width: px((x1 - x0) * rw), height: px((y1 - y0) * rh) });
      box(shelf, CASA.shelf); box(cradle, CASA.cradle);
      Object.assign(cradle.firstChild.style, { width: px(rw), height: px(rh), left: px(-CASA.cradle[0] * rw), top: px(-CASA.cradle[1] * rh),
        transformOrigin: `${px(.835 * rw)} ${px(.86 * rh)}` });
      if (hint) Object.assign(hint.style, { left: px((CASA.shelf[0] + CASA.shelf[2]) / 2 * rw), top: px(CASA.shelf[1] * rh) });
      cam.rw = rw; cam.max = Math.max(0, rw - W);
      panSet(f0 * rw - W / 2);
      desk.style.paddingTop = px(Math.max(vh - 18, head + 60));
    };
    drawMoments();
    return { nodes: [scene], place, after: () => {
      if (zone && zone.first && nuvemOn()) nv.append(el('p', { class: 'casasay', role: 'status' }, NV.PHRASES.zona.casa));
    } };
  };
  // ---- As ilhas pequenas: a cozinha, o mercadinho e a árvore dos marcos ----
  // A cozinha e o mercadinho são quartos largos como a casinha (cabem na altura e arrastam-se para o lado, com balanço, presos nas
  // pontas; sem balanço com «reduzir movimento»). Por baixo, um cartão com o que lá há. Frações de cada imagem em ilha.js > ROOMS.
  const zpx = v => v.toFixed(1) + 'px';
  const wideRoom = (RM, items) => {
    const [IW, IH] = RM.size;
    const room = el('img', { class: 'casaroomimg', src: ISLE.isleFile(RM.img), alt: '', width: IW, height: IH, decoding: 'async', draggable: false });
    const pan = el('div', { class: 'casapan' }, room, items);
    const view = el('div', { class: 'casaview roomview' }, pan);
    const cam = { x: 0, max: 0, rw: 0, v: 0, raf: 0, drag: null, moved: 0 };
    const panSet = x => { cam.x = Math.max(0, Math.min(cam.max, x)); pan.style.transform = `translate3d(${(-cam.x).toFixed(1)}px,0,0)`; };
    const panEat = () => Date.now() - cam.moved < 350;
    const glide = () => {
      let last = performance.now();
      const go = now => {
        const dt = Math.min(48, now - last); last = now;
        cam.v *= Math.exp(-dt / 260); panSet(cam.x + cam.v * dt);
        if (Math.abs(cam.v) > .02 && cam.x > 0 && cam.x < cam.max) cam.raf = requestAnimationFrame(go); else cam.raf = 0;
      };
      cam.raf = requestAnimationFrame(go);
    };
    view.addEventListener('pointerdown', e => {
      if (e.button) return;
      cancelAnimationFrame(cam.raf); cam.v = 0;
      cam.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, c0: cam.x, on: false, t: e.timeStamp, lx: e.clientX };
    });
    view.addEventListener('pointermove', e => {
      const d = cam.drag; if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
      if (!d.on) { if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return; d.on = true; try { view.setPointerCapture(e.pointerId); } catch { /* sem captura */ } }
      const dt = Math.max(1, e.timeStamp - d.t);
      cam.v = .8 * (-(e.clientX - d.lx) / dt) + .2 * cam.v; d.t = e.timeStamp; d.lx = e.clientX;
      panSet(d.c0 - dx);
    });
    const end = e => {
      const d = cam.drag; if (!d || d.id !== e.pointerId) return;
      cam.drag = null;
      if (!d.on) return;
      cam.moved = Date.now();
      if (!CALM && e.type === 'pointerup' && e.timeStamp - d.t < 80) glide();
    };
    view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
    view.addEventListener('click', e => { if (panEat()) { e.preventDefault(); e.stopPropagation(); } }, true); // um arrastar não abre nada
    // Cabe na altura (cerca de 3/5 do ecrã); num ecrã largo e baixo, cabe na largura e mostra a parte de baixo. Devolve a altura da vista.
    const place = (scene, put) => {
      const W = scene.clientWidth, H = scene.clientHeight;
      const vh = Math.round(Math.max(300, Math.min(H * .6, 620)));
      const k = Math.max(vh / IH, W / IW), rw = k * IW, rh = k * IH, top = Math.min(0, vh - rh);
      const f0 = cam.rw ? (cam.x + W / 2) / cam.rw : RM.look;
      view.style.height = zpx(vh);
      Object.assign(pan.style, { width: zpx(rw), height: zpx(rh), top: zpx(top) });
      put(rw, rh);
      cam.rw = rw; cam.max = Math.max(0, rw - W);
      panSet(f0 * rw - W / 2);
      return vh;
    };
    return { view, place, panEat };
  };
  // O cartão por baixo do quarto (como o caderno da casinha): começa um pouco por cima do fundo da vista.
  const roomDesk = (desk, vh) => { const head = parseFloat(document.body.style.getPropertyValue('--zt')) || 56; desk.style.paddingTop = zpx(Math.max(vh - 18, head + 60)); };
  // A cozinha: a nuvem de feltro no tapete e, por baixo, as receitas da fase do bebé (as mesmas da lista das receitas; tocar abre a receita).
  const cozinhaUI = () => {
    const RM = ISLE.ROOMS.cozinha, art = nuvemArt('felt'); art.dataset.mood = nightNow() ? 'sleep' : 'idle';
    const nv = el('span', { class: 'roomnv', 'aria-hidden': 'true' }, art);
    const rm = wideRoom(RM, [nv]);
    const st = hasRecipes() ? babyStage() || R.stages[0] : null;
    const list = st === null ? [] : R.list.filter(r => r.min <= st).sort((a, b) => (b.min === st) - (a.min === st)).slice(0, 8);
    const desk = el('div', { class: 'casadesk' }, el('section', { class: 'card roomcard' },
      el('p', { class: 'eyebrow' }, t().tabRecipes), el('h2', {}, t().cozinhaLead),
      list.length ? el('div', { class: 'rlist' }, list.map(recipeRow)) : el('p', { class: 'muted' }, t().recipesEmpty),
      TABS.some(x => x[0] === 'recipes') ? el('button', { class: 'ghost roomall', onclick: () => { zoneDrop(); tab = 'recipes'; render(); window.scrollTo(0, 0); } }, t().cozinhaAll) : null));
    const scene = el('section', { class: 'casa room', 'data-room': 'cozinha', 'aria-label': t().cozinhaTitle }, rm.view, zoneBar(t().cozinhaTitle), desk);
    const place = () => roomDesk(desk, rm.place(scene, (rw, rh) => {
      const h = rh * RM.nv[2], w = h * 663 / 629;
      Object.assign(nv.style, { left: zpx(rw * RM.nv[0] - w / 2), top: zpx(rh * RM.nv[1] - h), width: zpx(w), height: zpx(h) });
    }));
    return { nodes: [scene], place, after: () => {} };
  };
  // O mercadinho: as sugestões da loja para a fase do bebé (as mesmas do cartão «Para esta fase»: só artigos com foto, sem preços),
  // uma em cada cesto, a espreitar por cima da borda (a frente do cesto é um recorte da própria imagem, por cima da foto). Tocar abre o
  // artigo na loja. Com menos artigos do que cestos, os outros ficam vazios. Só nos idiomas da loja; nos outros, os cestos ficam vazios.
  const mercadoItems = () => shopOn() && SHOP.phases ? (SHOP.phases[phaseKey()] || []).filter(h => SHOP.images && SHOP.images[h]).slice(0, ISLE.ROOMS.mercado.baskets.length) : [];
  const mercadoUI = () => {
    const RM = ISLE.ROOMS.mercado, items = mercadoItems(), name = h => (SHOP.names || {})[h] || h, photo = (h, w) => SHOP.imageBase + SHOP.images[h] + '&width=' + w;
    const cut = h => (RM.cut || []).includes(h);
    const goods = items.map(h => el('a', { class: 'mgood' + (cut(h) ? ' cut' : ''), href: shopUrl(h, 'mercadinho'), target: '_blank', rel: 'noopener', 'aria-label': name(h) },
      el('img', { src: cut(h) ? `img/loja/${h}.webp` : photo(h, 200), alt: '', width: cut(h) ? 320 : 200, height: cut(h) ? 320 : 200, decoding: 'async', draggable: false })));
    const fronts = items.map(() => el('span', { class: 'mfront', 'aria-hidden': 'true' }));
    const rm = wideRoom(RM, [...goods, ...fronts]);
    const desk = el('div', { class: 'casadesk' }, el('section', { class: 'card roomcard' },
      el('p', { class: 'eyebrow' }, t().shopTitle),
      items.length ? [el('h2', {}, t().phaseTitle[phaseKey()]),
        el('div', { class: 'mlist' }, items.map(h => el('a', { class: 'mrow', href: shopUrl(h, 'mercadinho'), target: '_blank', rel: 'noopener' },
          el('img', { src: photo(h, 120), alt: '', width: 120, height: 120, loading: 'lazy', decoding: 'async' }), el('span', {}, name(h)), el('span', { 'aria-hidden': 'true' }, '›')))),
        el('p', { class: 'fine' }, t().shopSugNote)] : el('p', { class: 'muted' }, t().mercadoNone)));
    const scene = el('section', { class: 'casa room', 'data-room': 'mercado', 'aria-label': t().mercadoTitle }, rm.view, zoneBar(t().mercadoTitle), desk);
    const place = () => roomDesk(desk, rm.place(scene, (rw, rh) => {
      const bw = RM.bw * rw, d = bw * .8;
      items.forEach((_, i) => {
        const cx = RM.baskets[i] * rw, rim = RM.rim * rh;
        Object.assign(goods[i].style, { left: zpx(cx - d / 2), top: zpx(rim - d * .56), width: zpx(d), height: zpx(d) });
        Object.assign(fronts[i].style, { left: zpx(cx - bw / 2), top: zpx(rim), width: zpx(bw), height: zpx((RM.bottom - RM.rim) * rh),
          backgroundSize: `${zpx(rw)} ${zpx(rh)}`, backgroundPosition: `${zpx(-(cx - bw / 2))} ${zpx(-rim)}` });
      });
    }));
    return { nodes: [scene], place, after: () => {} };
  };
  // A árvore dos marcos: a árvore alta desliza na vertical (como a horta); os marcos ficam pendurados nos ramos, bolas de feltro desenhadas
  // em CSS: as já ganhas com cor e o número; a próxima com contorno; as outras mais apagadas. Tocar numa ganha abre o certificado de
  // sempre (partilhar, guardar, prémio); numa por ganhar, diz quanto falta. A nuvem de feltro senta-se no baloiço.
  const arvoreUI = () => {
    const RM = ISLE.ROOMS.arvore, n = triedCount(), next = CFG.milestones.find(m => m > n);
    const art = nuvemArt('felt'); art.dataset.mood = nightNow() ? 'sleep' : 'idle';
    const nv = el('span', { class: 'arvnv', 'aria-hidden': 'true' }, art);
    const img = el('img', { class: 'arvimg', src: ISLE.isleFile(RM.img), alt: '', width: RM.size[0], height: RM.size[1], decoding: 'async', draggable: false });
    const balls = CFG.milestones.filter(m => RM.hang[m]).map((m, i) => {
      const got = n >= m, cls = got ? 'got' : m === next ? 'next' : 'later';
      const b = el('button', { class: 'arvball ' + cls, 'data-m': m, style: `--i:${i}`, 'aria-label': got ? t().certOpen(m) : t().arvoreSoon(m, m - n),
        onclick: () => got ? openMarco(m) : wpopOpen(b.querySelector('.arvorb'), t().arvoreAt(m), [t().arvoreSoon(m, m - n)]) },
      el('i', { class: 'arvcord', 'aria-hidden': 'true' }), el('span', { class: 'arvorb', 'aria-hidden': 'true' }, el('b', {}, String(m))));
      return b;
    });
    const tree = el('div', { class: 'arvtree' }, img, nv, balls);
    const tray = el('section', { class: 'zonetray arvtray', 'aria-label': t().arvoreTitle },
      el('p', { class: 'arvline' }, el('b', {}, t().isleTried(n)), el('span', { class: 'muted' }, next ? t().nextMilestone(next) : t().allDone)),
      el('button', { class: 'ghost small zall', onclick: () => { zoneDrop(); tab = 'progress'; render(); window.scrollTo(0, 0); } }, t().arvoreProgress));
    const scroll = el('section', { class: 'hortascroll arvscroll', 'aria-label': t().arvoreTitle }, el('div', { class: 'hortapage' }, tree));
    const place = () => {
      const W = scroll.clientWidth, head = parseFloat(document.body.style.getPropertyValue('--zt')) || 56, [IW, IH] = RM.size;
      const Wd = Math.min(W * 1.1, 620), Hd = Wd * IH / IW, L = (W - Wd) / 2;
      scroll.style.paddingTop = zpx(head); scroll.style.paddingBottom = zpx(tray.offsetHeight + 8);
      Object.assign(tree.style, { height: zpx(Hd) });
      Object.assign(img.style, { left: zpx(L), width: zpx(Wd), height: zpx(Hd) });
      img.classList.toggle('narrow', Wd < W);
      const d = Math.max(48, Math.min(72, Wd * .13));
      balls.forEach(b => { const [x, y] = RM.hang[b.dataset.m], cord = RM.cord * Hd;
        Object.assign(b.style, { left: zpx(L + x * Wd - d / 2), top: zpx(y * Hd), width: zpx(d), height: zpx(cord + d) }); });
      const nh = Wd * .2, nw = nh * 663 / 629, [sx, sy] = RM.swing;
      Object.assign(nv.style, { left: zpx(L + sx * Wd - nw / 2), top: zpx(sy * Hd - nh * .86), width: zpx(nw), height: zpx(nh) });
    };
    return { nodes: [scroll, zoneBar(t().arvoreTitle), tray], place, after: () => {
      // Abre com os marcos à vista: o meio dos ramos ao meio do espaço entre a barra e a bandeja.
      const b = balls[0]; if (!b) return;
      const ys = Object.values(RM.hang).map(p => p[1]), mid = (Math.min(...ys) + Math.max(...ys)) / 2 * tree.offsetHeight;
      const head = parseFloat(scroll.style.paddingTop) || 56, vis = scroll.clientHeight - head - (parseFloat(scroll.style.paddingBottom) || 0);
      scroll.scrollTop = Math.max(0, mid - vis / 2);
    } };
  };
  // ---- O monte (desabafar) ----
  // A câmara desliza até ao monte e aproxima-se (2×); a nuvem senta-se lá em cima, calma e de olhos fechados, virada para o lago; de vez
  // em quando salta um peixe (nunca com «reduzir movimento»); a luz fica de fim de tarde. Em baixo, a nuvem convida a falar: é a conversa
  // de sempre (nvTalk, com as frases de apoio, «Respirar um minuto com a nuvem» e, num pedido de ajuda, o SNS 24 e o 112), ali mesmo: a
  // câmara fica no monte, a nuvem lá em cima responde num balão e os botões ficam no painel do monte. E «Atirar uma pedra ao lago»: escreve-se uma preocupação e, em «Deixar ir», uma pedra voa até ao
  // lago e desfaz-se em ondas. O texto não se guarda em lado nenhum (nem no telemóvel); com palavras de crise, em vez da pedra aparecem
  // os botões de ajuda. A conversa com a nuvem é só em português; nos outros idiomas fica a pedra.
  const HELP_RE = /\b(suicid\w*|kill myself|end my life|hurt myself|self[- ]harm|want to die|matarme|quitarme la vida|hacerme dano|quiero morir|me tuer|en finir|me faire du mal|veux mourir)\b/;
  const crisisText = s => {
    try { if (NV.parse(s, F.foods).mood === 'help') return true; } catch { /* sem análise: fica a lista de baixo */ }
    return HELP_RE.test(String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase());
  };
  const monteUI = () => {
    const pt = nuvemOn(), box = worldS.nv.parentNode, P = NV.PHRASES.monte || {}, art = worldS.art;
    if (!worldS.night) setMood(art, 'calm');
    const dusk = el('div', { class: 'montedusk', 'aria-hidden': 'true' });
    const panel = el('section', { class: 'montepanel', 'aria-label': t().monteTitle });
    // A conversa (só em português): o mesmo coração do palco e do mundo, com o balão preso à nuvem do monte e o cartão a subir por cima do painel.
    const T = pt ? nvTalk({ char: art, alive: () => !!zone && zone.kind === 'monte' && !zone.leaving && zone.talk === T, root: panel, micText: t().monteTalk, onLeave: () => zoneDrop(),
      refresh: () => { if (zone) zone.saved = true; }, onPanel: () => zoneRelayout() }) : null;
    const say = T ? nvBalloon(T) : null, card = T ? el('div', { class: 'cvcardbox' }, T.panel) : null;
    if (T) { T.panel.classList.add('cvcard'); T.typeForm.classList.add('montetype'); T.micBtn.classList.add('small', 'withtag', 'montemic'); zone.talk = T;
      zone.low = () => Math.max(panel.offsetHeight, T.panel.classList.contains('up') ? T.panel.offsetHeight : 0); }
    const talk = T ? el('div', { class: 'montetalk' }, T.heard,
      el('div', { class: 'btnrow' }, T.micBtn,
        el('button', { class: 'ghost small montewrite', 'aria-expanded': 'false', onclick: e => T.typeToggle(e.currentTarget) }, t().nvWrite)),
      T.typeForm,
      el('button', { class: 'linkish montebreath', onclick: () => T.breathe() }, t().nvBreath), T.aiNote) : null;
    const ro = T && 'ResizeObserver' in window ? new ResizeObserver(() => { zoneRelayout(); say.fit(); }) : null;
    if (ro) [panel, T.panel, T.bubble].forEach(n => ro.observe(n));
    const area = el('textarea', { class: 'stonearea', rows: 2, maxLength: 600, placeholder: t().stonePlaceholder, 'aria-label': t().stoneTitle, autocomplete: 'off' });
    const out = el('div', { class: 'stoneout', 'aria-live': 'polite' });
    const go = el('button', { class: 'primary small stonego', type: 'button', onclick: () => throwStone() }, t().stoneGo);
    // A pedra começa fechada (um botão); ao abrir, a câmara volta a enquadrar o lago por cima do painel, que ficou mais alto.
    const stoneBox = el('div', { class: 'stonebox', hidden: true }, area, el('div', { class: 'stonerow' }, el('p', { class: 'fine' }, t().stoneFine), go));
    const stoneOpen = el('button', { class: 'ghost small stoneopen', 'aria-expanded': 'false', onclick: () => {
      stoneBox.hidden = false; stoneOpen.setAttribute('aria-expanded', 'true'); stoneOpen.hidden = true;
      if (zone && !zone.leaving) zoneLayout(false, CALM ? 0 : 300, () => {});
      area.focus({ preventScroll: true });
    } }, t().stoneTitle);
    panel.append(el('p', { class: 'montelead' }, pt ? P.lead : t().monteLead), talk || '',
      el('section', { class: 'montestone', 'aria-label': t().stoneTitle }, stoneOpen, stoneBox, out));
    const fx = new Set(), timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
    const keep = n => { fx.add(n); return n; };
    const drop = n => { fx.delete(n); n.remove(); };
    // Ondas na água (no mapa, por isso acompanham a câmara).
    const ripple = ([x, y], w, n = 3, ms = 1500) => {
      for (let i = 0; i < n; i++) {
        const r = keep(el('i', { class: 'monteripple', 'aria-hidden': 'true', style: `left:${pc(x - w / 2)};top:${pc(y - w * .35 / 2)};width:${pc(w)};height:${pc(w * .35)}` }));
        box.append(r);
        if (CALM || !r.animate) { r.style.opacity = '.7'; later(() => drop(r), 900); continue; }
        r.animate([{ transform: 'scale(.15)', opacity: 0 }, { opacity: .85, offset: .12 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: ms, delay: i * 260, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' })
          .finished.catch(() => {}).then(() => drop(r));
      }
    };
    // Um peixe salta: um arco por cima da água, a rodar, e um salpico onde volta a entrar.
    const jump = () => {
      if (!zone || zone.kind !== 'monte' || zone.leaving) return;
      later(jump, 2600 + Math.random() * 4200);
      if (document.hidden || zone.moving || sheetShown() || document.querySelector('.nvstage[open]')) return;
      const F0 = ISLE.MONTE.fish, [x, y] = F0[Math.floor(Math.random() * F0.length)], dir = Math.random() < .5 ? -1 : 1, w = .02, W = box.offsetWidth;
      const f = keep(el('span', { class: 'montefish', 'aria-hidden': 'true', style: `left:${pc(x - w / 2)};top:${pc(y - w * 240 / 201)};width:${pc(w)}` },
        el('img', { src: 'img/ilha/peixe-salto.webp', alt: '', draggable: false, style: dir < 0 ? '' : 'transform:scaleX(-1)' })));
      box.append(f); ripple([x, y], .026, 1, 700);
      const dx = dir * w * W * 1.8, h = w * W * 1.7;
      const k = [...Array(9)].map((_, i) => { const s = i / 8; return { transform: `translate(${(dx * s).toFixed(1)}px,${(-h * 4 * s * (1 - s)).toFixed(1)}px) rotate(${(dir * (-50 + 100 * s)).toFixed(0)}deg)`, opacity: i === 0 || i === 8 ? 0 : 1 }; });
      f.animate(k, { duration: 1050, easing: 'linear' }).finished.catch(() => {}).then(() => { drop(f); if (zone && zone.kind === 'monte') ripple([x + dx / W, y], .03, 2, 1100); });
    };
    // Atirar a pedra: o texto sai logo da caixa e não vai para lado nenhum.
    const throwStone = () => {
      const text = area.value.trim(); area.value = '';
      if (!text || !zone) return;
      area.blur();
      if (crisisText(text)) { // os botões de ajuda ficam sempre à vista (o painel desliza até eles)
        out.replaceChildren(el('p', { class: 'stonehelp' }, pt ? NV.PHRASES.help : t().stoneHelp), nvHelpBtns());
        requestAnimationFrame(() => panel.scrollTo({ top: panel.scrollHeight, behavior: CALM ? 'auto' : 'smooth' })); return;
      }
      const gone = () => { out.replaceChildren(el('p', { class: 'muted' }, pt && P.pedra ? NV.pick(P.pedra) : t().stoneGone)); };
      const at = ISLE.MONTE.stone;
      if (CALM || !zone.cam) { ripple(at, .05, 1); gone(); return; }
      const [tx, ty] = zone.cam.at(at[0], at[1]), r = go.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top;
      const s = keep(el('i', { class: 'stonefly', 'aria-hidden': 'true', style: `left:${(x0 - 11).toFixed(0)}px;top:${(y0 - 11).toFixed(0)}px` }));
      document.body.append(s);
      const lift = Math.max(120, (y0 - ty) * .7);
      const k = [...Array(13)].map((_, i) => { const f = i / 12; return { transform: `translate(${((tx - x0) * f).toFixed(1)}px,${((ty - y0) * f - lift * 4 * f * (1 - f)).toFixed(1)}px) scale(${(1 - .5 * f).toFixed(3)}) rotate(${(f * 220).toFixed(0)}deg)`, opacity: i === 12 ? .2 : 1 }; });
      s.animate(k, { duration: 950, easing: 'cubic-bezier(.35,0,.65,1)' }).finished.catch(() => {}).then(() => { drop(s); if (zone && zone.kind === 'monte') { ripple(at, .05, 3); later(gone, 350); } });
    };
    area.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); throwStone(); } });
    const bye = () => { timers.forEach(clearTimeout); timers.clear(); fx.forEach(n => n.remove()); fx.clear(); if (ro) ro.disconnect(); if (T) T.end(); };
    return { nodes: [dusk, zoneBar(t().monteTitle), say ? say.node : null, panel, card].filter(Boolean), place: (cam, B) => say ? say.place(cam, B, ISLE.ZONES.monte.nuvem) : null, bye,
      after: () => { if (!CALM) later(jump, 900); } };
  };
  // O balão da nuvem no mundo: preso à cabeça dela (anda com a câmara: vai nas viagens e quando o painel muda de altura), dentro do ecrã
  // (encosta-se à borda, e o bico continua a apontar para ela) e sem passar para baixo da barra de cima (o texto desliza por dentro).
  // Sem espaço por cima (no monte, ela está lá no alto), fica por baixo dela; sem espaço nenhum (ecrã pequeno com o cartão de confirmar
  // em cima), esconde-se até haver (o que ela diz ouve-se e o cartão diz o mesmo).
  const nvBalloon = T => {
    const anchor = el('div', { class: 'cvanchor' }, T.bubble), node = el('div', { class: 'cvsayer' }, anchor);
    T.bubble.classList.add('cvsay'); T.bubble.hidden = true;
    let at = null;
    const fit = () => {
      const b = T.bubble; if (!at || b.hidden) return;
      const W = document.documentElement.clientWidth, w = b.offsetWidth, left = Math.max(12 - at.x, Math.min(W - 12 - at.x - w, -w / 2));
      b.style.left = left.toFixed(1) + 'px';
      b.style.setProperty('--ax', Math.max(22, Math.min(w - 22, -left)).toFixed(1) + 'px');
      b.style.removeProperty('--bh'); b.classList.remove('below', 'squeezed'); b.style.top = '';
      const acts = b.lastChild.offsetHeight ? b.lastChild.offsetHeight + 8 : 0, need = b.offsetHeight, min = acts + 26 + 44;
      const up = at.y - at.top - 12, down = at.low - at.foot - 14;
      const where = need <= up ? 'up' : need <= down ? 'down' : Math.max(up, down) >= min ? (up >= down ? 'up' : 'down') : '';
      if (!where) { b.classList.add('squeezed'); return; }
      if (where === 'down') { b.classList.add('below'); b.style.top = (at.foot - at.y + 14).toFixed(1) + 'px'; }
      b.style.setProperty('--bh', Math.max(40, Math.round((where === 'up' ? up : down) - acts - 26)) + 'px');
    };
    const head = ([x, y, sc]) => [x, y - ISLE.NUVEM[2] * sc * 629 / 663 * .86];
    const place = (cam, B, spot) => {
      const [x, y] = cam.at(...head(spot)), foot = cam.at(spot[0], spot[1])[1];
      if (!anchor.style.transform && WL0) { // na primeira vez, parte de onde a nuvem estava (sem transição), para ir com a câmara
        const p = worldS.walk || ISLE.NUVEM, [sx, sy] = head([p[0], p[1], 1]);
        anchor.style.transition = 'none'; anchor.style.transform = `translate(${(ZM.x + ZM.z * WL0.S * sx).toFixed(1)}px,${(ZM.y + ZM.z * WL0.S * sy).toFixed(1)}px)`;
        void anchor.offsetWidth;
      }
      at = { x, y, foot, top: B.t, low: B.b - 6 };
      fit();
      return [[anchor, `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`]];
    };
    return { node, fit, place };
  };
  // ---- A conversa (no mundo) ----
  // Tocar na nuvem do mundo (ou na do canto, noutro separador): a câmara vai até ela, na clareira, e aproxima-se; ela fica na parte de
  // cima do ecrã, com o balão por cima da cabeça, e em baixo fica o painel de vidro com «Falar», «Prefiro escrever», «Respirar um minuto
  // com a nuvem», o que ela ouviu, o nome (✎), a voz e, só em teste, o «IA». Os cartões de confirmar e do diário sobem por cima do painel.
  // Tocar nela é falar (ou interrompê-la). A primeira vez está a dormir: mantém-se o dedo nela para a acordar e ela apresenta-se no balão.
  // «‹ Ilha» ou Esc voltam ao mundo. É a mesma conversa do palco (nvTalk): as mesmas frases, gravações e o mesmo pn-nuvem-*.
  const conversaUI = (opts = {}) => {
    const nv = worldS.nv, art = worldS.art, label0 = nv.getAttribute('aria-label');
    const bar = zoneBar(nvName() || t().isleNuvemLabel), title = bar.querySelector('h2');
    const panel = el('section', { class: 'montepanel cvpanel' + (opts.intro ? ' intro' : ''), 'aria-label': t().isleNuvemLabel });
    const T = nvTalk({ char: art, alive: () => !!zone && zone.kind === 'conversa' && !zone.leaving && zone.talk === T, root: panel, holdEl: nv, onLeave: () => zoneDrop(),
      refresh: () => { if (zone) zone.saved = true; }, onPanel: () => zoneRelayout(), onName: n => { title.textContent = n || t().isleNuvemLabel; } });
    const say = nvBalloon(T), card = el('div', { class: 'cvcardbox' }, T.panel);
    T.panel.classList.add('cvcard'); T.typeForm.classList.add('montetype'); T.micBtn.classList.add('small', 'withtag', 'montemic');
    const write = el('button', { class: 'ghost small montewrite', 'aria-expanded': 'false', onclick: e => T.typeToggle(e.currentTarget) }, t().nvWrite);
    panel.append(T.heard,
      el('div', { class: 'montetalk' }, SR ? el('div', { class: 'btnrow' }, T.micBtn, write) : null, T.typeForm,
        el('div', { class: 'cvrow' }, el('button', { class: 'linkish montebreath cvbreath', onclick: () => T.breathe() }, t().nvBreath),
          el('span', { class: 'cvtools' }, T.nameBtn, T.bookBtn, T.voiceBtn, nuvemTest ? T.aiBtn : null))),
      T.aiNote, ...(nuvemTest ? [T.timesNote] : []), el('p', { class: 'fine cvfine' }, SR ? t().nvPrivacy : t().nvNoMic));
    nv.setAttribute('aria-label', t().nvListen);
    zone.talk = T;
    // Em baixo: o painel, o cartão que subiu, ou (na apresentação, sem painel) um terço do ecrã, para ela ficar a meio.
    zone.low = () => Math.max(panel.offsetHeight, T.panel.classList.contains('up') ? T.panel.offsetHeight : 0, panel.classList.contains('intro') ? innerHeight * .3 : 0);
    const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { zoneRelayout(); say.fit(); }) : null;
    if (ro) [panel, T.panel, T.bubble].forEach(n => ro.observe(n));
    return { nodes: [bar, say.node, panel, card], place: (cam, B) => say.place(cam, B, ISLE.ZONES.conversa.nuvem),
      bye: () => { if (ro) ro.disconnect(); T.end(); art.classList.remove('breath'); delete art.dataset.joy; setMood(art, worldS && worldS.night ? 'sleep' : 'idle'); nv.setAttribute('aria-label', label0); },
      after: o => T.start(o) };
  };
  let isleFitT = 0;
  const isleFitSoon = () => { cancelAnimationFrame(isleFitT); isleFitT = requestAnimationFrame(() => { isleFitT = 0; if (tab === 'today' && $('isleWorld')) { wpopClose(); worldLayout(); } }); };
  let isleResizeT = 0;
  addEventListener('resize', () => { clearTimeout(isleResizeT); isleResizeT = setTimeout(isleFitSoon, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => isleFitSoon());
  // E uma linha em «Mais».
  const isleRow = () => {
    const n = skyCount(); if (!n) return null;
    return el('button', { class: 'rowlink islelink', onclick: openIsle }, el('img', { class: 'islerowimg', src: ISLE.MAP.mini, alt: '', width: 128, height: 128 }),
      el('span', { class: 'rtxt' }, el('span', { class: 'rname' }, isleTitle()), el('span', { class: 'muted' }, t().isleSum(isleGrow().order.length, n))), el('span', { class: 'chev', 'aria-hidden': 'true' }, '›'));
  };
  // Visual 2.0: topo do «Hoje» sobre o céu. A nuvem e a frase do dia ficam em destaque (só onde a nuvem existe: em português),
  // com o dia num relance (alimentos de hoje, novos, próximo marco) e o registo à mão. Enquanto este topo está à vista,
  // a nuvem do canto esconde-se (classe «skyon» no body), para não haver duas nuvens no ecrã. O registo faz-se nos mosaicos das refeições e no botão redondo.
  const skyHero = (hello, { foods, fresh, isToday, back, add }) => {
    const on = nuvemOn() && state.onboarded && isToday;
    const dayNum = Math.floor(parse(todayIso()).getTime() / 864e5);
    const next = CFG.milestones.find(m => m > new Set(state.log.map(e => e.food)).size);
    let nv = null;
    if (on) {
      const art = nuvemArt(); art.dataset.mood = nightNow() ? 'sleep' : 'idle';
      nv = el('button', { class: 'skynv', 'aria-label': 'Falar com a nuvem', onclick: () => nvOpen({ go: true }) }, art);
    }
    const hero = el('section', { class: 'sky' + (on ? ' hasnv' : '') + (isToday ? '' : ' past') },
      el('div', { class: 'skytop' }, hello, nv),
      on ? el('p', { class: 'skysay' }, NV.pick(NV.PHRASES.daily, dayNum)) : null,
      el('div', { class: 'glance' },
        el('div', { class: 'gchips' },
          el('span', {}, t().sumFoods(foods)),
          fresh ? el('span', { class: 'new' }, t().sumNew(fresh)) : null,
          isToday && next ? el('span', {}, t().nextMilestone(next)) : null),
        isToday ? el('button', { class: 'skyadd', onclick: add }, icon('plus', 16), t().add)
          : el('button', { onclick: back }, '‹ ' + t().today)));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        const seen = hero.isConnected && es[es.length - 1].intersectionRatio > .45;
        document.body.classList.toggle('skyon', seen && on);
        if (!hero.isConnected) io.disconnect();
      }, { threshold: [0, .45, 1] });
      io.observe(hero);
    }
    return hero;
  };
  // Pergunta do dia (ideia da companhia): «Como estás hoje?» com três respostas de um toque, uma vez por dia, fora da noite, só em
  // português e depois de a nuvem se ter apresentado. No mundo do «Hoje» já não há o topo sobre o céu: a pergunta é o primeiro cartão
  // de «Para ti hoje» (a linha da gaveta mostra-a), para o «Hoje» continuar numa só tela. A resposta fica em pn-nuvem-me (checkin e o
  // estado do dia); no dia seguinte a pergunta lembra-se («Ontem estavas cansada. E hoje?») e a nuvem também, ao abrir (nvRecall).
  // A nuvem do mundo (ou a do canto) responde com a gravação.
  const checkinCard = () => {
    if (!nuvemOn() || !state.onboarded || nightNow() || !lsGet('pn-nuvem-intro')) return null;
    const C = NV.PHRASES.checkin, m = nvMe(), today = todayIso();
    if (m.checkin === today || m.off) return null; // com a memória desligada no caderno, a nuvem não guarda respostas
    const y = iso((d => (d.setDate(d.getDate() - 1), d))(parse(today)));
    const q = (m.checkin === y && C.again[(m.moods || {})[y]]) || C.ask;
    const who = () => el('p', { class: 'eyebrow' }, nvName() || t().isleNuvemLabel);
    const card = el('div', { class: 'card nvcheckin' }, who(), el('h2', {}, q));
    const answer = mood => {
      nvMark(mood);
      const n = nvMe(); n.checkin = today; n.moods = n.moods || {}; if (n.moods[today] !== 'help') n.moods[today] = mood; nvMeSave(n);
      card.replaceChildren(who(), el('p', { class: 'nvcireply' }, C.reply[mood]));
      const row = document.querySelector('.foryou .rname'); if (row && row.textContent === q) row.textContent = C.reply[mood];
      const art = worldS && worldS.art && worldS.art.isConnected ? worldS.art : dock && dock.isConnected ? dock.firstChild : null;
      if (art) speak(art, C.reply[mood], mood === 'ok' ? 'happy' : 'care');
    };
    card.append(el('div', { class: 'ciopts', role: 'group', 'aria-label': C.ask }, C.opts.map(([mood, label]) => el('button', { onclick: () => answer(mood) }, label))));
    return card;
  };
  // Muitas mães não sabem que podem falar com a nuvem: nos primeiros 7 dias depois da primeira vez que a dica aparece,
  // a frase do dia leva um exemplo por baixo e o ecrã grande mostra um exemplo diferente por dia (i18n > nvTry).
  const HINT_KEY = 'pn-nuvem-hint';
  const nvTryDay = () => {
    const today = todayIso(); let from = lsGet(HINT_KEY);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from)) { from = today; lsSet(HINT_KEY, today); }
    const n = Math.round((parse(today) - parse(from)) / 864e5);
    return n >= 0 && n < 7 ? n : -1;
  };
  const stageHint = () => { const n = nvTryDay(), l = t().nvTry || []; return n >= 0 && l.length ? l[n % l.length] : t().nvHint; };
  // Uma vez por dia, a nuvem aparece com uma frase de incentivo.
  const maybePeek = () => {
    const today = todayIso();
    let seen = ''; try { seen = localStorage.getItem('pn-nuvem-peek') || ''; } catch { /* sem armazenamento */ }
    if (seen === today || tab !== 'today' || nightNow() || document.querySelector('.skysay')) return; // no topo do «Hoje» a frase do dia já está à vista
    try { localStorage.setItem('pn-nuvem-peek', today); } catch { /* só não fica lembrado */ }
    const dayNum = Math.floor(parse(today).getTime() / 864e5);
    setTimeout(() => {
      if (!dock || !dock.isConnected) return;
      peekNode = el('button', { class: 'nvpeek', 'data-side': dock.dataset.side, onclick: () => { hidePeek(); nvOpen({ go: true }); } }, NV.pick(NV.PHRASES.daily, dayNum),
        nvTryDay() >= 0 && t().nvTryDock ? el('small', { class: 'nvpeektry' }, t().nvTryDock) : null);
      peekNode.style.setProperty('--nvy', dock.style.getPropertyValue('--nvy'));
      document.body.append(peekNode); setMood(dock.firstChild, 'happy', 2400);
      setTimeout(hidePeek, 9000);
    }, 1200);
  };
  const nuvemSync = () => {
    const on = nuvemOn() && state.onboarded;
    if (!on) { if (dock) { dock.remove(); dock = null; } hidePeek(); return; }
    if (!dock) makeDock();
    const n = state.log.length;
    const kinds = new Set(state.log.map(e => e.food)).size;
    if (lastLogCount >= 0 && n > lastLogCount) {
      setMood(dock.firstChild, 'happy', 2200);
      // Alimento novo: fica entusiasmada (dois saltinhos) e olha para o céu, onde nasce a estrela.
      const hero = document.querySelector('.skynv .nvchar');
      if (kinds > lastKinds) for (const c of [dock.firstChild, hero]) if (c) { if (c === hero) setMood(c, 'happy', 2400); nvHop(c, 1); setTimeout(() => nvHop(c, .7), 700); }
      if (kinds > lastKinds && hero) { const r = hero.getBoundingClientRect(); nvLookAt(r.left - 120, r.top - 60, 2200); }
    }
    else if (dock.firstChild.dataset.mood !== 'happy') setMood(dock.firstChild, nightNow() ? 'sleep' : 'idle');
    lastLogCount = n; lastKinds = kinds;
    // Primeira vez: a nuvem apresenta-se sozinha (uma vez por telemóvel), no ecrã Hoje: no mundo, a câmara vai até ela, que está a dormir
    // na clareira (mantém-se o dedo nela para a acordar); sem o mundo (outro dia), no palco.
    if (!lsGet('pn-nuvem-intro') && tab === 'today' && !document.querySelector('.nvstage') && !sheetShown() && !zone) {
      lsSet('pn-nuvem-intro', '1'); setTimeout(() => { if (dock && tab === 'today' && !document.querySelector('.nvstage') && !sheetShown() && !zone) nvOpen({ intro: true }); }, 900);
      return;
    }
    maybePeek();
  };

  // ---------- A conversa com a nuvem ----------
  // Um só coração (nvTalk: o balão, ouvir, escrever, confirmar, o diário, respirar, a ajuda, a apresentação, o nome e o modo IA) e três
  // sítios onde a conversa acontece: no mundo do «Hoje» (a zona «conversa»: a câmara vai até à nuvem de feltro na clareira), no monte
  // (a nuvem lá em cima fala num balão e o painel do monte tem os botões) e no palco de sempre (openStage, a janela só com a nuvem de
  // peluche, para onde o mundo não está: outro dia, a decorar). As frases, as gravações e o que fica guardado (pn-nuvem-*) são os mesmos.
  // Os botões de ajuda a sério (SNS 24 e 112): na conversa com a nuvem e no monte (também nos outros idiomas).
  const nvHelpBtns = () => el('div', { class: 'btnrow' },
    el('a', { class: 'ghost nvcall', href: 'tel:808242424' }, t().nvCallSns || t().helpSns), el('a', { class: 'danger nvcall', href: 'tel:112' }, t().nvCall112 || t().help112));
  // char = o boneco que fala; alive() = a conversa ainda está aberta; root = onde se marca «intro» e «asleep»; holdEl = onde se mantém o
  // dedo para a acordar (e se toca para falar); refresh = o que fazer depois de guardar (no palco, redesenhar; no mundo, só ao sair);
  // onPanel = o cartão de baixo subiu ou desceu; onName = a mãe deu-lhe um nome; micText = o texto do botão de falar;
  // onLeave = fechar a conversa antes de ir para outro separador (no palco, fecha a janela; no mundo, volta da zona).
  // Com holdEl, a nuvem também sente o toque (nvTouch: festas, cócegas, dois toques, cambalhota) e o telemóvel (nvMotion).
  const nvTalk = ({ char, alive, root, holdEl, refresh = render, onPanel, onName, micText, onLeave }) => {
    let rec = null, listening = false, started = false, asleep = false, wokeAt = 0, wakeAc = null;
    let touchAc = null, touched = () => false, motion = null;
    const clips = !!char.querySelector('.nvclip'); // só o boneco do palco tem clipes animados
    const sayP = el('p', {}), sayActions = el('div', { class: 'nvsayacts' });
    const bubble = el('div', { class: 'nvsay', 'aria-live': 'polite' }, sayP, sayActions);
    const heard = el('p', { class: 'nvheard' });
    const panel = el('div', { class: 'nvpanel' });
    const showPanel = () => { panel.classList.add('up'); if (onPanel) onPanel(true); };
    const hidePanel = () => { panel.classList.remove('up'); if (onPanel) onPanel(false); };
    // Mãos livres: se a pessoa falou por voz, a nuvem volta a ouvir sozinha quando acaba de falar (pára ao primeiro silêncio).
    // pending = o que está à espera de confirmação («Guardo?»): a pessoa responde «sim» ou «não», ou carrega no botão.
    let byVoice = false, quiet = false, pending = null;
    let lastSaid = null, lastJoy = '', lastText = '';
    // Modo IA: turn = número da mensagem (uma resposta antiga que ainda esteja a chegar não escreve por cima da nova);
    // curLive = a voz em fluxo da resposta atual; heardAt = quando a mãe acabou de falar (para medir os tempos).
    let turn = 0, curLive = null, heardAt = 0, emptyRounds = 0;
    // Escolhe uma frase da lista sem repetir a que acabou de dizer.
    const pickNew = list => { const l = list.filter(x => !lastSaid || x !== lastSaid[0]); return NV.pick(l.length ? l : list); };
    const say = (text, after, acts, clips, live) => {
      lastSaid = [text, after, acts, clips]; lastJoy = char.dataset.joy || '';
      bubble.hidden = false;
      if (!live) { bubble.classList.remove('in'); void bubble.offsetWidth; bubble.classList.add('in'); } // em fluxo, o balão já entrou
      sayP.textContent = text; sayActions.replaceChildren(...(acts || []));
      // Nas primeiras vezes, por baixo, explica que se pode interromper (como numa conversa a sério).
      const tips = Number(lsGet('pn-nuvem-cut')) || 0;
      if (tips < 3 && text.length > 60 && state.nuvemVoice && !aiNote.textContent) { aiNote.textContent = t().nvCutHint; aiNote.dataset.cut = '1'; lsSet('pn-nuvem-cut', String(tips + 1)); }
      // Mãos livres: volta logo a ouvir; se a nuvem estiver a meio de uma reação (beijinho, palmas…), a reação acaba
      // primeiro e só depois aparece o «a ouvir» (ver nvClipMood).
      speak(char, text, after, clips, () => { if (byVoice && !quiet && alive()) listen(true); }, live);
    };
    // Interromper: tocar no balão cala a nuvem; tocar na nuvem ou em «Falar» cala-a e começa logo a ouvir.
    const interrupt = () => {
      if (char.dataset.mood !== 'talk') return false;
      if (curLive) curLive.cut = true;
      hush(); byVoice = false; setMood(char, 'idle');
      if (aiNote.dataset.cut) { aiNote.textContent = ''; delete aiNote.dataset.cut; }
      return true;
    };
    bubble.addEventListener('click', e => { if (!e.target.closest('button, a, textarea, input')) interrupt(); });
    const dateFor = n => { const d = parse(todayIso()); d.setDate(d.getDate() - n); return iso(d); };
    // Cartão para confirmar: sobe do fundo. Dia, refeição, alimentos (cada um com «gostou») e suspeita de reação.
    const closePanel = () => { hidePanel(); pending = null; };
    // Cartão para escrever no Diário do bebé: mostra o texto (pode corrigir-se) e guarda com «sim» ou com o botão.
    const journalCard = (text, announce) => {
      const area = el('textarea', { rows: 4, maxLength: 4000, value: text, 'aria-label': t().journalText });
      const saveIt = () => {
        const v = area.value.trim(); if (!v) return closePanel();
        state.baby.journal.push({ book: 'baby', id: 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), date: todayIso(), title: '', text: v.slice(0, 4000), audio: false, secs: 0, mood: '', photo: false, at: nowHM() });
        save(); refresh(); closePanel(); char.dataset.joy = 'sim'; say(NV.PHRASES.journalSaved, 'happy', null, ['saved-2']);
      };
      panel.replaceChildren(
        el('div', { class: 'nvpanelhead' }, el('p', { class: 'eyebrow' }, t().nvJournalCheck), el('button', { class: 'x', 'aria-label': t().close, onclick: closePanel }, '✕')),
        el('p', { class: 'muted' }, fmtDate(todayIso(), { weekday: 'long', day: 'numeric', month: 'long' })),
        el('label', { class: 'field' }, el('span', { hidden: true }, t().journalText), area),
        el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: saveIt }, t().nvJournalSave)),
        el('p', { class: 'fine' }, t().nvSayYes));
      showPanel(); pending = { save: saveIt };
      if (announce) say(NV.PHRASES.journalAsk, 'idle');
    };
    const confirmCard = (r, announce) => {
      const date = dateFor(r.daysAgo), items = r.items.map(x => ({ ...x }));
      let meal = r.meal || mealNow(), reaction = r.reaction;
      const close = closePanel;
      const saveIt = () => {
        const before = new Set(state.log.map(e => e.food)), stamp = Date.now().toString(36);
        items.forEach((x, i) => {
          const have = state.log.find(e => e.date === date && e.meal === meal && e.food === x.id);
          if (have) { if (x.like !== null) have.like = x.like; if (reaction) { have.reaction = true; have.checked = true; } }
          else state.log.push({ id: stamp + i + Math.random().toString(36).slice(2, 6), food: x.id, date, like: x.like, reaction, checked: reaction, note: '', meal, recipe: null });
        });
        save(); refresh(); close();
        const fresh = items.filter(x => !before.has(x.id)).length, total = new Set(state.log.map(e => e.food)).size;
        // Em voz alta diz só as partes que têm gravação (a contagem de alimentos fica no balão).
        const ok = pickNew(NV.PHRASES.saved.filter(x => x !== NV.PHRASES.journalSaved)), okClip = NV.clip(ok); // «Já está no diário» fica para o Diário
        if (reaction) say(ok + ' ' + NV.PHRASES.reaction, 'care', [el('p', { class: 'info' }, t().algEmergency)], [okClip, 'reaction']);
        else { if (fresh) char.dataset.joy = 'palmas'; // alimento novo: palmas; repetido: o saltinho de sempre
          say(ok + ' ' + (fresh ? NV.PHRASES.newFoods(fresh) : NV.PHRASES.total(total)), 'happy', null, fresh === 1 ? [okClip, 'new-foods-1'] : [okClip]); }
      };
      const draw = () => panel.replaceChildren(...[
        el('div', { class: 'nvpanelhead' }, el('p', { class: 'eyebrow' }, t().nvCheck), el('button', { class: 'x', 'aria-label': t().close, onclick: close }, '✕')),
        el('p', { class: 'muted' }, fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long' })),
        el('div', { class: 'chips nvmeals' }, MEALS.map(m => el('button', { class: 'chip', 'aria-pressed': String(m === meal), onclick: () => { meal = m; draw(); } }, t().meals[m]))),
        el('ul', { class: 'nvitems' }, items.map((x, i) => el('li', {},
          el('div', { class: 'nvitemhead' }, el('b', {}, fname(F.byId.get(x.id))),
            el('button', { class: 'x', 'aria-label': t().nvRemove(fname(F.byId.get(x.id))), onclick: () => { items.splice(i, 1); if (items.length) draw(); else close(); } }, '✕')),
          el('div', { class: 'chips' }, [[1, t().liked], [0, t().neutral], [-1, t().disliked]].map(([v, label]) =>
            el('button', { class: 'chip', 'aria-pressed': String(x.like === v), onclick: () => { x.like = x.like === v ? null : v; draw(); } }, label)))))),
        el('label', { class: 'check' }, el('input', { type: 'checkbox', checked: reaction, onchange: e => { reaction = e.target.checked; draw(); } }), t().suspectReaction),
        reaction && el('p', { class: 'info' }, t().algEmergency),
        el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: saveIt }, t().nvSave(items.length))),
        el('p', { class: 'fine' }, t().nvSayYes)].filter(Boolean));
      draw(); showPanel(); pending = { save: saveIt };
      // Diz em voz alta o que percebeu, para se poder confirmar sem olhar para o ecrã.
      if (announce) say(NV.PHRASES.heardAsk, 'happy'); // o que percebeu (refeição, dia, alimentos) está no cartão
    };
    const helpBtns = nvHelpBtns;
    // Um minuto a respirar com a nuvem: ela cresce ao inspirar (4 s) e encolhe ao expirar (6 s), quatro vezes (só transform: scale).
    let breathT = [];
    const stopBreath = () => { quiet = false; if (breathT.length) hush(); breathT.forEach(clearTimeout); breathT = []; char.classList.remove('breath'); musBreath(false); };
    const breathe = () => {
      stopBreath(); stop(); closePanel(); quiet = true;
      musBreath(true); // a música fica, mais baixa (a 40 %), durante o minuto a respirar
      say(NV.PHRASES.breath.intro, 'care');
      const at = (ms, fn) => breathT.push(setTimeout(fn, ms));
      at(3300, () => { // a introdução gravada dura cerca de 3 s; só depois começa o ciclo
        hush();
        setMood(char, 'care'); char.classList.add('breath'); sayActions.replaceChildren();
        for (let i = 0; i < 4; i++) {
          at(i * 10000, () => nvClip(char, 'respirar')); // no palco, incha e esvazia (6 s); no mundo e no resto do ciclo, o movimento CSS
          const cue = (txt, id) => { sayP.textContent = txt; if (state.nuvemVoice) { try { playClips([id], () => {}, () => {}); } catch { /* fica só o texto */ } } };
          at(i * 10000, () => cue(NV.PHRASES.breath.inn, 'breath-inn'));
          at(i * 10000 + 4000, () => cue(NV.PHRASES.breath.out, 'breath-out'));
        }
        at(40000, () => { stopBreath(); quiet = false; say(NV.PHRASES.breath.done, 'care'); });
      });
    };
    const breathBtn = () => el('button', { class: 'ghost small', onclick: breathe }, t().nvBreath);
    // Resposta sem IA: frases escritas à mão, conforme o que a frase tem. Primeiro a mãe, depois a refeição.
    // Conversa do dia a dia: resposta fixa (com gravação). «Repete» volta a dizer a última frase.
    const chatReply = id => {
      if (id === 'repeat') { if (lastSaid) { if (lastJoy) char.dataset.joy = lastJoy; say(...lastSaid); } else say(NV.PHRASES.notUnderstood, 'idle'); return; }
      const c = NV.PHRASES.chat[id]; if (!c) return;
      const match = (NV.PHRASES.chatMatch || {})[id], s = NV.norm(lastText);
      const hit = match && match.find(([re]) => re.test(s));
      // «Deu os primeiros passos», «já engatinha»: uma vitória sem frase própria fica com as frases de orgulho.
      if (id === 'vitoria' && !hit) { char.dataset.joy = 'palmas'; say(pickNew(NV.PHRASES.proud), 'happy'); return; }
      if (c.joy) char.dataset.joy = c.joy;
      const acts = id === 'sing' || id === 'cry' ? [breathBtn()] : id === 'can' && /ajuda/.test(s) ? [helpBtns()] : null; // «preciso de ajuda»: os botões do SNS 24 e do 112 ficam à mão
      say(hit ? c.say[hit[1]] : pickNew(c.say), c.mood, acts);
    };
    // Tira-dúvidas: a nuvem não responde à dúvida; leva à ficha do alimento ou ao guia da app. Saúde é com o pediatra.
    const doubtReply = d => {
      const D = NV.PHRASES.doubt, guides = (window.DiaryGuides || {}).pt || [];
      const gBtn = id => { const g = guides.find(x => x.id === id); return g ? el('button', { class: 'ghost small', onclick: () => openGuide(g) }, t().nvReadGuide(g.title)) : null; };
      const food = d.kind === 'food' && F.byId.get(d.food);
      if (d.kind === 'health') { char.dataset.joy = 'abracar'; say(D.health, 'care', [gBtn(d.guide), helpBtns()].filter(Boolean)); }
      else if (food) { char.dataset.joy = 'pensar'; say(D.food, 'idle', [el('button', { class: 'ghost small', onclick: () => openFoodDetail(food) }, t().nvReadGuide(fname(food)))]); }
      else if (d.kind === 'guide' && gBtn(d.guide)) { char.dataset.joy = 'pensar'; say(D.guide, 'idle', [gBtn(d.guide)]); }
      else { char.dataset.joy = 'pensar'; say(D.unknown, 'idle', [el('button', { class: 'ghost small', onclick: () => { if (onLeave) onLeave(); tab = 'guides'; render(); window.scrollTo(0, 0); } }, t().guidesTitle)]); }
    };
    // Pedidos sobre o diário, sem IA: alergénio (correu bem/mal), o que comeu, ideias para hoje e corrigir enganos.
    // Nada muda sem um cartão a confirmar; depois de mudar, o balão tem «Desfazer» até à resposta seguinte.
    const C = NV.PHRASES.cmd;
    const foodName = id => fname(F.byId.get(id));
    const low = v => String(v).toLocaleLowerCase('pt'); // no meio de uma frase os alimentos vão em minúsculas
    const joinPt = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0] || '';
    const mealLow = m => (m ? t().meals[m] : t().mealOther).toLowerCase();
    const longDay = d => fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' });
    const entryLine = e => `${foodName(e.food)} · ${mealLow(e.meal)} · ${longDay(e.date)}`;
    // O mais recente: o dia mais recente e, no mesmo dia, o que foi registado por último.
    const latest = list => list.map((e, i) => [e, i]).sort((a, b) => b[0].date.localeCompare(a[0].date) || b[1] - a[1]).map(x => x[0])[0] || null;
    // Os mesmos alergénios do cartão «houve alguma reação?» do Hoje: dos últimos dois dias, ainda sem resposta.
    const pendingAlg = () => { const since = dateFor(2), today = todayIso(); return state.log.filter(e => !e.checked && !e.reaction && e.date >= since && e.date <= today && F.byId.get(e.food) && F.byId.get(e.food).allergen); };
    const openDay = d => { if (onLeave) onLeave(); tab = 'today'; day = d; calMonth = null; render(); window.scrollTo(0, 0); };
    const dayBtn = d => el('button', { class: 'ghost small', onclick: () => openDay(d) }, t().nvOpenDay);
    const head = title => el('div', { class: 'nvpanelhead' }, el('p', { class: 'eyebrow' }, title), el('button', { class: 'x', 'aria-label': t().close, onclick: closePanel }, '✕'));
    // Aplica a mudança, guarda e deixa «Desfazer» no balão (volta ao diário como estava antes).
    const applyUndo = (fn, okText, acts) => {
      const snap = JSON.stringify(state.log);
      fn(); save(); refresh(); closePanel(); if (okText !== NV.PHRASES.reaction) char.dataset.joy = 'sim';
      const undo = el('button', { class: 'ghost small', onclick: () => { state.log = JSON.parse(snap); save(); refresh(); say(C.undone, 'idle'); } }, t().nvUndo);
      say(okText, okText === NV.PHRASES.reaction ? 'care' : 'happy', [...(acts || []), undo]);
    };
    // Cartão para corrigir ou apagar: diz exatamente o que vai mudar.
    const fixCard = (title, lines, sub, btn, apply, okText, danger) => {
      const saveIt = () => applyUndo(apply, okText);
      panel.replaceChildren(...[head(title), sub && el('p', { class: 'muted' }, sub), el('ul', { class: 'nvitems nvfix' }, lines.map(l => el('li', {}, l))),
        el('div', { class: 'btnrow' }, el('button', { class: danger ? 'danger' : 'primary', onclick: saveIt }, btn)),
        el('p', { class: 'fine' }, t().nvSayYes)].filter(Boolean));
      showPanel(); pending = { save: saveIt };
      say(danger ? C.delAsk : NV.PHRASES.heardAsk, 'happy');
    };
    // «O ovo correu bem / correu mal»: marca a resposta do alergénio, depois de confirmar.
    const checkCard = (e, bad) => {
      const saveIt = () => applyUndo(() => { e.checked = true; e.reaction = bad; }, bad ? NV.PHRASES.reaction : C.checkOk,
        bad ? [el('p', { class: 'info' }, t().algEmergency)] : null);
      const draw = () => panel.replaceChildren(...[head(t().checkEyebrow),
        el('p', {}, el('b', {}, t().checkTitle(foodName(e.food)))), el('p', { class: 'muted' }, `${t().meals[e.meal] || t().mealOther} · ${longDay(e.date)}`),
        el('div', { class: 'chips' }, [[false, t().checkNone], [true, t().checkYes]].map(([v, label]) =>
          el('button', { class: 'chip', 'aria-pressed': String(bad === v), onclick: () => { bad = v; draw(); } }, label))),
        bad && el('p', { class: 'info' }, t().algEmergency),
        el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: saveIt }, t().nvCheckSave)),
        el('p', { class: 'fine' }, t().nvSayYes)].filter(Boolean));
      draw(); showPanel(); pending = { save: saveIt };
      say(NV.PHRASES.heardAsk, bad ? 'care' : 'happy', bad ? [el('p', { class: 'info' }, t().algEmergency)] : null);
    };
    // «O que comeu hoje / ontem / ao almoço?»: resumo por refeição (texto que muda: só no balão).
    const daySummary = (n, meal) => {
      const date = dateFor(n), rows = state.log.filter(e => e.date === date), who = state.baby.name || 'o bebé';
      const when = ['Hoje', 'Ontem', 'Anteontem'][n] || longDay(date);
      const foods = m => [...new Set(rows.filter(e => (e.meal || null) === m).map(e => low(foodName(e.food))))];
      let text;
      if (meal) { const a = foods(meal); text = a.length ? `${when}, ao ${mealLow(meal)}, ${who} comeu ${joinPt(a)}.` : `${when}, ao ${mealLow(meal)}, não há nada registado.`; }
      else if (!rows.length) text = n ? `${when} não ficou nada registado.` : 'Hoje ainda não há nada registado.';
      else {
        const parts = [...MEALS, null].filter(m => foods(m).length).map(m => `${m ? 'ao ' : ''}${mealLow(m)}, ${joinPt(foods(m))}`);
        const empty = MEALS.filter(m => !foods(m).length).map(mealLow);
        text = `${when}, ${who} comeu: ${parts.join('; ')}.` + (empty.length ? ` ${n ? 'Ficou sem registo' : 'Ainda sem registo'}: ${joinPt(empty)}.` : '');
      }
      say(text, rows.length ? 'happy' : 'idle', [dayBtn(date)]);
    };
    // «O que lhe dou hoje?»: até 3 alimentos do plano guiado ainda por provar; com o plano feito, repetir um de que gostou.
    const suggestReply = () => {
      const path = buildPath();
      let list = path.cur >= 0 ? path.weeks.slice(path.cur).flat().filter(x => !path.tried.has(x.id)) : [], text = '';
      if (list.length) text = `Do plano da app, ainda por provar: ${joinPt(list.slice(0, 3).map(f => low(fname(f))))}. Escolhe o que te der mais jeito.`;
      else {
        const recent = new Set(state.log.filter(e => e.date >= dateFor(3)).map(e => e.food));
        list = [...new Set(state.log.filter(e => e.like === 1).map(e => e.food))].filter(id => !recent.has(id)).map(id => F.byId.get(id)).filter(Boolean);
        if (list.length) text = `Que tal repetir um de que gostou? ${joinPt(list.slice(0, 3).map(f => low(fname(f))))}.`;
      }
      const planBtn = el('button', { class: 'ghost small', onclick: () => { if (onLeave) onLeave(); tab = 'path'; render(); window.scrollTo(0, 0); } }, t().pathOpen);
      if (!text) { say(C.suggestNone, 'idle', [planBtn]); return; }
      char.dataset.joy = 'pensar'; say(text, 'happy', [planBtn]);
    };
    const likeLabel = v => v === 1 ? t().liked : v === 0 ? t().neutral : v === -1 ? t().disliked : '–';
    const cmdReply = r => {
      const c = r.cmd, foods = r.items.map(x => x.id);
      if (c.type === 'check') {
        const list = pendingAlg(), hits = foods.length ? list.filter(e => foods.includes(e.food)) : list, kinds = [...new Set(hits.map(e => e.food))];
        if (hits.length && (foods.length || kinds.length === 1)) { checkCard(latest(hits), c.bad); return true; }
        if (kinds.length > 1) { // vários à espera e nenhum dito: a mãe escolhe qual
          say(C.checkWhich, 'idle', [el('div', { class: 'btnrow' }, kinds.map(id => el('button', { class: 'ghost small', onclick: () => checkCard(latest(hits.filter(x => x.food === id)), c.bad) }, foodName(id))))]);
          return true;
        }
        if (!foods.length) return false; // nada à espera: «correu bem» fica com a resposta de sempre
        if (!c.bad) { char.dataset.joy = 'palmas'; say(C.checkNoneOk, 'happy'); return true; }
        say(C.checkNoneBad, 'care', [el('p', { class: 'info' }, t().algEmergency)]);
        confirmCard({ items: r.items, meal: r.meal, daysAgo: r.daysAgo, reaction: true }, false);
        return true;
      }
      if (c.type === 'eaten') { daySummary(r.daysAgo, r.meal); return true; }
      if (c.type === 'suggest') { suggestReply(); return true; }
      if (c.type === 'health') { char.dataset.joy = 'abracar'; say(C.health, 'care', [helpBtns()]); return true; }
      const date = dateFor(r.daysAgo), ofDay = state.log.filter(e => e.date === date && (!r.meal || e.meal === r.meal));
      const none = () => { char.dataset.joy = 'pensar'; say(C.fixNone, 'idle', [dayBtn(date)]); return true; };
      if (c.type === 'fix') {
        const e = latest(ofDay.filter(x => x.food === c.from));
        if (!e) return none();
        fixCard(t().nvFixTitle, [`${foodName(c.from)} → ${foodName(c.to)}`], `${t().meals[e.meal] || t().mealOther} · ${longDay(e.date)}`, t().nvFixSave, () => {
          const dup = state.log.find(x => x !== e && x.date === e.date && x.meal === e.meal && x.food === c.to);
          if (dup) { if (c.like !== null) dup.like = c.like; state.log = state.log.filter(x => x !== e); }
          else { e.food = c.to; if (c.like !== null) e.like = c.like; }
        }, C.fixSaved);
        return true;
      }
      if (c.type === 'del') {
        if (c.ask) { say(C.delWhich, 'idle'); return true; }
        let list = c.last ? [latest(ofDay)].filter(Boolean) : ofDay.filter(e => !c.foods.length || c.foods.includes(e.food));
        if (c.foods.length && !r.meal) list = c.foods.map(id => latest(list.filter(e => e.food === id))).filter(Boolean); // sem refeição: só o mais recente de cada
        if (!list.length) return none();
        fixCard(t().nvDelTitle, list.map(entryLine), null, t().nvDelSave(list.length), () => { const out = new Set(list); state.log = state.log.filter(e => !out.has(e)); }, C.delSaved, true);
        return true;
      }
      if (c.type === 'like') {
        const e = latest(c.food ? state.log.filter(x => x.food === c.food) : state.log);
        if (!e) { if (r.items.length) { confirmCard(r, true); return true; } return none(); }
        fixCard(t().nvLikeTitle, [`${foodName(e.food)}: ${likeLabel(e.like)} → ${likeLabel(c.like)}`], `${t().meals[e.meal] || t().mealOther} · ${longDay(e.date)}`, t().nvFixSave, () => { e.like = c.like; }, C.fixSaved);
        return true;
      }
      return false;
    };
    const localReply = r => {
      if (r.doubt) { doubtReply(r.doubt); return; }
      if (r.journal && r.mood !== 'help') { journalCard(r.journal, true); return; }
      if (r.cmd && r.mood !== 'help' && cmdReply(r)) return;
      if (r.chat && r.chatFirst && r.mood !== 'help' && !r.items.length) { chatReply(r.chat); return; }
      if (r.mood === 'help') say(NV.PHRASES.help, 'care', [helpBtns()]);
      else if (NV.CARE.includes(r.mood)) (char.dataset.joy = 'abracar', say(pickNew(NV.PHRASES[r.mood]), 'care', [breathBtn()]));
      else if (r.mood === 'refusal') {
        const g = ((window.DiaryGuides || {}).pt || []).find(x => x.id === 'refusal');
        char.dataset.joy = 'triste';
        say(pickNew(NV.PHRASES.refusal.concat(NV.PHRASES.recusa)), 'care', g ? [el('button', { class: 'ghost small', onclick: () => openGuide(g) }, t().nvReadGuide(g.title))] : []);
      } else if (r.chat && !r.items.length) chatReply(r.chat);
      else if (r.mood === 'proud') { char.dataset.joy = 'palmas'; say(pickNew(NV.PHRASES.proud), 'happy'); }
      else if (r.mood === 'ok' && !r.items.length) { char.dataset.joy = 'rir'; say(pickNew(NV.PHRASES.ok), 'happy'); }
      else if (!r.items.length) { char.dataset.joy = 'nao'; say(NV.PHRASES.notUnderstood, 'idle'); }
      if (r.items.length) confirmCard(r, !r.mood);
    };
    // Resposta com IA. As redes de segurança não dependem do que o Claude disser: os botões de ajuda e o aviso do 112
    // aparecem sempre que a frase da pessoa os pede, e nada se guarda sem o cartão de confirmação.
    const aiReply = (out, r, route, live) => {
      const log = out.log && Array.isArray(out.log.items) ? out.log : null;
      const items = log ? log.items.filter(x => x && F.byId.has(x.food)).map(x => ({ id: x.food, like: { liked: 1, neutral: 0, disliked: -1 }[x.like] ?? null })) : [];
      const reaction = r.reaction || !!(log && log.reaction);
      const crisis = r.mood === 'help' || !!(route && route.tone === 'crise');
      const mood = crisis ? 'care' : ['happy', 'care'].includes(out.mood) ? out.mood : 'idle';
      const acts = [crisis && helpBtns(), reaction && !items.length && el('p', { class: 'info' }, t().algEmergency),
        mood === 'care' && !crisis && !reaction && !items.length && breathBtn()].filter(Boolean);
      say(out.say.trim().slice(0, 600), mood, acts, null, live);
      if (nuvemTest && out.times) timesNote.textContent = timesLine(out.times);
      if (items.length) confirmCard({ items, meal: MEALS.includes(log.meal) ? log.meal : null, daysAgo: [0, 1, 2].includes(log.days_ago) ? log.days_ago : 0, reaction }, false);
      else if (typeof out.journal === 'string' && out.journal.trim()) journalCard(out.journal.trim(), false);
    };
    const understand = text => {
      text = String(text || '').trim();
      if (!text) return;
      const t0 = heardAt || Date.now(); heardAt = 0;
      begin(); stopBreath(); heard.textContent = '«' + text + '»'; aiNote.textContent = '';
      // «Hum», «hã»: não é uma mensagem. Em mãos livres, a nuvem continua a ouvir.
      if (NV.filler(text)) { if (byVoice && !quiet && alive()) listen(true); return; }
      lastText = text; delete char.dataset.joy;
      const named = text.match(NAME_RE);
      if (named && cleanName(named[1])) { closePanel(); setName(cleanName(named[1])); return; }
      const r = NV.parse(text, F.foods);
      if (!pending) r.doubt = NV.doubt(text, F.foods, r);
      if (r.mood) nvMark(r.mood);
      // Um pedido sobre o diário passa à frente do «sim/não» («apaga o lanche» não é um «não»); «apaga» sozinho continua a ser.
      const cmdNow = !!r.cmd && r.mood !== 'help' && !(r.cmd.ask && pending);
      if (pending && !cmdNow && !r.journal && !r.items.length && (r.yes || r.no)) {
        if (r.yes) pending.save(); else { closePanel(); char.dataset.joy = 'nao'; say(NV.PHRASES.notSaved, 'idle'); }
        return;
      }
      // Um «sim» ou «não» solto só conta quando a nuvem perguntou alguma coisa («Guardo?» ou outra pergunta):
      // de resto é a mãe a acompanhar a conversa, e a nuvem não responde a isso.
      if (NV.backchannel(text) && !(lastSaid && /\?\s*$/.test(lastSaid[0]))) { if (byVoice && !quiet && alive()) listen(true); return; }
      closePanel();
      setMood(char, 'think');
      // Os pedidos sobre o diário são sempre feitos aqui, mesmo com o modo IA de teste ligado.
      if (!aiOn() || (cmdNow && !(r.cmd.type === 'check' && !r.items.length && !pendingAlg().length))) { setTimeout(() => { if (alive()) localReply(r); }, 450); return; }
      // Com IA. Os botões do SNS 24 e do 112 aparecem logo, sem esperar pela resposta.
      const my = ++turn, before = lastSaid ? lastSaid[0] : '';
      sayP.textContent = '…'; sayActions.replaceChildren(...(r.mood === 'help' ? [helpBtns()] : [])); timesNote.textContent = ''; bubble.hidden = false;
      if (curLive) { curLive.cut = true; curLive = null; }
      let live = null, started = false, lastVis = '';
      nuvemRoute(text, r, before).then(route => {
        if (my !== turn || !alive()) return null;
        route.refuse = NV.AI.refuseRe.test(NV.norm(text));
        if (route.tone === 'crise' && !sayActions.querySelector('.nvcall')) sayActions.replaceChildren(helpBtns());
        try { if (state.nuvemVoice && nuvemVoiceOk() && ptVoices().length) { speechSynthesis.cancel(); live = curLive = streamTalk(['emocional', 'crise'].includes(route.tone)); } } catch { live = null; }
        return nuvemAsk(text, { route, t0, onText: vis => {
          if (my !== turn || !alive()) return;
          lastVis = vis;
          if (!started) { started = true; setMood(char, 'talk'); bubble.classList.remove('in'); void bubble.offsetWidth; bubble.classList.add('in'); }
          sayP.textContent = vis.trim();
          if (live) live.feed(vis, false);
        } }).then(out => {
          if (my !== turn || !alive()) return;
          if (live) live.feed(lastVis, true);
          aiReply(out, r, route, live);
        });
      }).catch(err => {
        if (my !== turn || !alive()) return;
        if (live) { live.cut = true; hush(); }
        aiNote.textContent = t().nvAiFail(err.status === 401 ? t().nvAiBadKey : err.status === 429 ? t().nvAiLimit : err.status >= 500 ? t().nvAiBusy
          : err.status === 400 || err.status === 403 || err.status === 404 ? (err.detail || String(err.status)) : err.detail === 'refusal' ? t().nvAiRefused : t().nvAiOffline);
        localReply(r);
      });
    };
    // Voz para texto: usa o serviço do próprio telemóvel (Apple ou Google). A app não grava nem guarda o áudio.
    const micWord = micText || t().nvListen;
    const micLabel = el('span', {}, micWord);
    const micBtn = el('button', { class: 'primary nvmic' }, icon('mic', 20), micLabel);
    const stop = () => { try { if (rec) rec.stop(); } catch { /* já parou */ } };
    // auto = a nuvem voltou a ouvir sozinha depois de falar: se não ouvir nada ou não puder, fica calada.
    const listen = auto => {
      auto = auto === true;
      begin();
      if (!SR) { if (!auto) { typeForm.hidden = false; typeInput.focus(); } return; }
      if (listening) { if (!auto) stop(); return; }
      stopBreath();
      let failed = false, text = '', silenceT = null, capT = null;
      // Ouve em contínuo e só fecha a frase depois de um silêncio a sério (config.js > nuvem.silenceMs), para uma pausa
      // a meio («o jantar foi… cenoura») não cortar a mãe; os bocados juntam-se numa só mensagem.
      const silence = (CFG.nuvem && CFG.nuvem.silenceMs) || 1600;
      try {
        hush(); if (aiNote.dataset.cut) { aiNote.textContent = ''; delete aiNote.dataset.cut; }
        rec = new SR();
        rec.lang = 'pt-PT'; rec.interimResults = true; rec.continuous = true; rec.maxAlternatives = 1;
        rec.onresult = e => {
          text = [...e.results].map(res => res[0].transcript.trim()).filter(Boolean).join(' ');
          heard.textContent = '«' + text + '»';
          nvAim(char, null, { s: -1.4, tilt: -40 }); // cada bocadinho que ouve: inclina-se e estica-se para a mãe
          clearTimeout(silenceT); if (text) silenceT = setTimeout(stop, silence);
        };
        rec.onerror = e => { failed = e.error !== 'no-speech'; if (!auto) byVoice = false; if (!auto && e.error !== 'aborted' && alive()) say(/not-allowed|service-not-allowed/.test(e.error) ? t().nvMicDenied : e.error === 'no-speech' ? t().nvNoSpeech : t().nvMicFail, 'idle'); };
        rec.onend = () => {
          clearTimeout(silenceT); clearTimeout(capT);
          listening = false; musMic(false); micBtn.classList.remove('on'); micLabel.textContent = micWord;
          if (!alive()) return;
          const said = text.trim(), real = said && !NV.filler(said);
          if (real) { emptyRounds = 0; byVoice = true; heardAt = Date.now(); understand(said); return; }
          // Nada (ou só «hum»): em mãos livres dá mais uma volta antes de desistir; a mãe pode estar a pensar.
          if ((auto || said) && !failed && emptyRounds < 1) { emptyRounds++; listen(true); return; }
          emptyRounds = 0; byVoice = false; setMood(char, 'idle'); if (auto || said) heard.textContent = pending ? t().nvSayYes : t().nvTapAgain;
        };
        capT = setTimeout(stop, 30000); // nunca fica a ouvir mais de 30 s seguidos
        musMic(true); // a música cala-se enquanto o microfone ouve, para o ditado não a apanhar
        rec.start();
        listening = true; micBtn.classList.add('on'); micLabel.textContent = t().nvStop;
        setMood(char, 'listen'); if (!auto) { heard.textContent = ''; sayP.textContent = NV.PHRASES.listening; sayActions.replaceChildren(); bubble.hidden = false; }
      } catch { byVoice = false; musMic(false); if (!auto) say(t().nvMicFail, 'idle'); }
    };
    micBtn.addEventListener('click', listen);
    const typeInput = el('input', { type: 'text', maxLength: 400, placeholder: t().nvPlaceholder, enterkeyhint: 'send', 'aria-label': t().nvWrite, autocomplete: 'off' });
    const typeForm = el('form', { class: 'nvtype', hidden: true, onsubmit: e => { e.preventDefault(); const v = typeInput.value; typeInput.value = ''; byVoice = false; understand(v); } },
      typeInput, el('button', { class: 'primary small', type: 'submit' }, t().nvSend));
    // Quando a mãe escreve, a nuvem olha para o texto.
    typeInput.addEventListener('input', () => { const r = typeInput.getBoundingClientRect(); nvLookAt(r.left + Math.min(r.width - 20, 24 + typeInput.value.length * 7), r.top + r.height / 2, 1400); });
    // «Prefiro escrever»: mostra (ou esconde) a caixa de escrever.
    const typeToggle = btn => { typeForm.hidden = !typeForm.hidden; if (btn) btn.setAttribute('aria-expanded', String(!typeForm.hidden)); if (!typeForm.hidden) typeInput.focus(); };
    // Escolher a voz: percorre as vozes portuguesas do telemóvel e diz uma frase de amostra com cada uma.
    const voicePick = el('button', { class: 'linkish nvwrite', hidden: true, onclick: () => {
      const list = ptVoices(); if (list.length < 2) return;
      const next = list[(list.indexOf(nuvemVoice()) + 1) % list.length];
      lsSet(VOICE_KEY, next.voiceURI); syncVoice(); say(t().nvVoiceSample, 'idle');
    } });
    const syncVoice = () => {
      const list = nuvemVoiceOk() ? ptVoices() : [], v = list.length ? nuvemVoice() : null;
      voicePick.hidden = true; // a nuvem tem uma só voz (as gravações): já não se escolhe a voz do telemóvel
      if (v) voicePick.textContent = t().nvVoicePick(v.name.replace(/\s*\(.*?\)\s*/g, ' ').trim());
    };
    const voiceBtn = nuvemVoiceOk() ? el('button', { class: 'nvround', 'aria-pressed': String(!!state.nuvemVoice), 'aria-label': t().nvVoice, onclick: e => {
      state.nuvemVoice = !state.nuvemVoice; save(); e.currentTarget.setAttribute('aria-pressed', String(state.nuvemVoice));
      if (state.nuvemVoice) say(t().nvVoiceSample, 'idle', null, ['voice-sample']); else hush();
      syncVoice();
    } }, icon('sound', 20)) : null;
    const aiNote = el('p', { class: 'fine nvainote', 'aria-live': 'polite' });
    const timesNote = el('p', { class: 'fine nvtimes' }); // só no modo de teste: quanto tempo levou cada parte da resposta
    // Painel de teste: colar a chave da API do Claude, desligar e apagar a memória da nuvem.
    const aiPanel = () => {
      pending = null;
      const input = el('input', { type: 'password', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, placeholder: 'sk-ant-…', 'aria-label': t().nvAiKey });
      const done = msg => { hidePanel(); aiBtn.setAttribute('aria-pressed', String(aiOn())); if (msg) toast(msg); };
      panel.replaceChildren(...[
        el('div', { class: 'nvpanelhead' }, el('p', { class: 'eyebrow' }, t().nvAiTitle), el('button', { class: 'x', 'aria-label': t().close, onclick: () => hidePanel() }, '✕')),
        el('p', { class: 'muted' }, aiOn() ? t().nvAiOn : t().nvAiOff),
        el('label', { class: 'field' }, el('span', {}, t().nvAiKey), input),
        el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: () => {
          const k = input.value.trim();
          if (!/^sk-ant-\S{20,}$/.test(k)) { toast(t().nvAiKeyBad); return; }
          lsSet(AI_KEY, k); done(t().nvAiSaved);
        } }, t().nvAiSave)),
        aiOn() && el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: () => { lsSet(AI_KEY, null); done(t().nvAiRemoved); } }, t().nvAiRemove)),
        aiOn() && el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: memPanel }, t().nvMemTitle)),
        el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: () => { aiForget(); done(t().nvAiForgot); } }, t().nvAiForget)),
        avgTimes() && el('p', { class: 'fine nvtimes' }, avgTimes()),
        el('p', { class: 'fine' }, t().nvAiPrivacy)].filter(Boolean));
      showPanel();
    };
    // Média dos tempos das últimas respostas (para comparar o modelo rápido com o grande).
    const avgTimes = () => {
      const list = nvTimes().slice(-10); if (!list.length) return '';
      const avg = k => { const v = list.map(x => x[k]).filter(x => typeof x === 'number'); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
      return t().nvTimesAvg(list.length, secs(avg('sent')), secs(avg('end')));
    };
    // «O que a nuvem sabe de mim»: o perfil estável e as notas, cada um com ✕ para apagar.
    const memPanel = () => {
      pending = null;
      const m = memGet();
      const del = fn => { const x = memGet(); fn(x); memSave(x); memPanel(); };
      const rows = NV.AI.profileKeys.filter(([k]) => m.profile[k]).map(([k, label]) => el('li', {},
        el('div', { class: 'nvitemhead' }, el('span', {}, el('b', {}, label + ': '), m.profile[k]),
          el('button', { class: 'x', 'aria-label': t().nvMemDel, onclick: () => del(x => { delete x.profile[k]; }) }, '✕'))));
      const notes = m.notes.slice().reverse().map(n => el('li', {},
        el('div', { class: 'nvitemhead' }, el('span', {}, el('span', { class: 'muted' }, fmtDate(n.d, { day: 'numeric', month: 'short' }) + (n.mood ? ' · ' + n.mood : '') + ' — '), n.t),
          el('button', { class: 'x', 'aria-label': t().nvMemDel, onclick: () => del(x => { x.notes = x.notes.filter(o => !(o.t === n.t && o.d === n.d)); }) }, '✕'))));
      panel.replaceChildren(...[
        el('div', { class: 'nvpanelhead' }, el('p', { class: 'eyebrow' }, t().nvMemTitle), el('button', { class: 'x', 'aria-label': t().close, onclick: () => hidePanel() }, '✕')),
        el('p', { class: 'muted' }, t().nvMemLead),
        el('p', { class: 'eyebrow nvmemh' }, t().nvMemProfile),
        rows.length ? el('ul', { class: 'nvitems nvmem' }, rows) : el('p', { class: 'fine' }, t().nvMemEmpty),
        el('p', { class: 'eyebrow nvmemh' }, t().nvMemNotes),
        notes.length ? el('ul', { class: 'nvitems nvmem' }, notes) : el('p', { class: 'fine' }, t().nvMemEmpty),
        (rows.length || notes.length) && el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: () => { lsSet(AI_MEM, null); memPanel(); toast(t().nvAiForgot); } }, t().nvMemClear))].filter(Boolean));
      showPanel();
    };
    const aiBtn = el('button', { class: 'nvround nvai', 'aria-pressed': String(aiOn()), 'aria-label': t().nvAiTitle, onclick: aiPanel }, 'IA');
    // Nome da nuvem: dado pela mãe (por voz, «chama-te…», ou no botão do nome).
    const nameTag = el('p', { class: 'nvname' }, nvName());
    const setName = n => {
      const m = nvMe(); m.name = n; nvMeSave(m); nameTag.textContent = n; if (onName) onName(n); nuvemSync(); char.dataset.joy = 'rir';
      say(n ? NV.PHRASES.nameThanks : NV.PHRASES.nameClear, 'happy');
    };
    const nameCard = () => {
      const input = el('input', { type: 'text', maxLength: 20, value: nvName(), placeholder: t().nvNameHint, 'aria-label': t().nvNameLabel, autocomplete: 'off' });
      const ok = () => { closePanel(); setName(cleanName(input.value)); };
      input.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
      panel.replaceChildren(
        el('div', { class: 'nvpanelhead' }, el('p', { class: 'eyebrow' }, t().nvNameTitle), el('button', { class: 'x', 'aria-label': t().close, onclick: closePanel }, '✕')),
        el('p', { class: 'muted' }, t().nvNameText),
        el('label', { class: 'field' }, el('span', { hidden: true }, t().nvNameLabel), input),
        el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: ok }, t().nvNameSave)));
      showPanel(); setTimeout(() => input.focus(), 250);
    };
    const nameBtn = el('button', { class: 'nvround nvnamebtn', 'aria-label': t().nvNameTitle, onclick: nameCard }, '✎');
    // O caderno: o que a nuvem guarda da mãe (abre por cima, numa folha). Ao voltar, o nome por cima da nuvem acompanha.
    const bookBtn = el('button', { class: 'nvround nvbookbtn', 'aria-label': t().nvCdTitle, onclick: () => {
      stop(); hush(); closePanel(); setMood(char, 'idle'); openCaderno(() => { const n = nvName(); nameTag.textContent = n; if (onName) onName(n); });
    } }, icon('journal', 20));
    // Cumprimento: pergunta primeiro pela mãe, conforme a hora; à noite, meio a dormir. Por baixo fica a dica do que pode dizer.
    const greet = () => {
      const hour = new Date().getHours(), G = NV.PHRASES.greet;
      heard.textContent = stageHint();
      // Lembrança do dia (também à noite: acorda devagar e lembra-se de ontem).
      const back = nvRecall() || nvReencontro();
      if (back) { const m = nvMe(); m.told = todayIso(); nvMeSave(m); if (NV.PHRASES.reencontro.includes(back.text)) char.dataset.joy = 'espreitar'; }
      if (nightNow()) { setMood(char, 'sleep'); setTimeout(() => { if (!alive()) return; if (back) say(back.text, 'care', back.note ? [el('p', { class: 'fine' }, back.note)] : null); else say(NV.PHRASES.greetNight, 'idle'); }, 700); }
      else if (back) say(back.text, 'care', back.note ? [el('p', { class: 'fine' }, back.note)] : null);
      else say(NV.pick(hour < 11 ? G.morning : hour < 18 ? G.day : G.evening), 'idle');
      nvMark('');
    };
    // Apresentação (primeira vez): a nuvem dorme; a mãe mantém o dedo nela (ou usa o botão, ou Enter) e ela acorda e explica em quatro
    // passos o que faz e que está numa fase inicial.
    const introRun = () => {
      root.classList.add('intro');
      const steps = NV.PHRASES.intro, moods = ['happy', 'idle', 'idle', 'care'];
      const end = () => { lsSet('pn-nuvem-intro', '1'); root.classList.remove('intro'); hush(); greet(); };
      const step = i => { if (!alive()) return; say(steps[i], moods[i], [el('div', { class: 'btnrow nvintro' },
        i < steps.length - 1 ? el('button', { class: 'ghost', onclick: end }, t().nvSkip) : null,
        el('button', { class: 'primary', onclick: () => i < steps.length - 1 ? step(i + 1) : end() }, i < steps.length - 1 ? t().nvNext : t().nvStart),
        el('p', { class: 'fine nvsteps' }, `${i + 1} / ${steps.length}`))]); };
      heard.textContent = '';
      if (!holdEl) { step(0); return; }
      const W = NV.PHRASES.wake, HOLD = 1100, label0 = holdEl.getAttribute('aria-label');
      const ring = el('span', { class: 'nvring', 'aria-hidden': 'true' });
      ring.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><ellipse cx="50" cy="50" rx="48" ry="48" pathLength="100"/></svg>';
      let timer = 0;
      const wake = () => {
        if (!asleep) return;
        asleep = false; wokeAt = Date.now(); clearTimeout(timer); holdEl.classList.remove('holding', 'nvwakeon'); ring.remove(); root.classList.remove('asleep');
        if (wakeAc) { wakeAc.abort(); wakeAc = null; }
        holdEl.setAttribute('aria-label', label0 === W.button ? t().nvListen : label0 || t().nvListen);
        try { if (navigator.vibrate) navigator.vibrate(20); } catch { /* sem vibração */ }
        const played = !NV_CALM && nvClip(char, 'acordar');
        if (!played) { setMood(char, 'happy', 1200); nvGesture(char, 'hop'); }
        setTimeout(() => step(0), played ? 1500 : 500);
      };
      asleep = true; root.classList.add('asleep'); setMood(char, 'sleep'); if (clips) nvAnimFetch('acordar');
      // O balão diz que está a dormir (sem voz: a nuvem está a dormir) e tem o botão para quem não pode manter o dedo.
      bubble.hidden = false; sayP.textContent = W.hint;
      sayActions.replaceChildren(el('button', { class: 'linkish nvwakebtn', onclick: wake }, W.button));
      holdEl.setAttribute('aria-label', W.button); holdEl.classList.add('nvwakeon'); holdEl.append(ring);
      wakeAc = new AbortController(); const sig = { signal: wakeAc.signal };
      holdEl.addEventListener('pointerdown', e => { if (!asleep) return; e.preventDefault(); holdEl.classList.add('holding'); clearTimeout(timer); timer = setTimeout(wake, HOLD); }, sig);
      for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) holdEl.addEventListener(ev, () => {
        if (!asleep || !holdEl.classList.contains('holding')) return;
        clearTimeout(timer); holdEl.classList.remove('holding'); sayP.textContent = W.more;
      }, sig);
      holdEl.addEventListener('keydown', e => { if (asleep && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); wake(); } }, sig);
      holdEl.addEventListener('contextmenu', e => { if (asleep) e.preventDefault(); }, sig);
      stopWake = () => { clearTimeout(timer); ring.remove(); holdEl.classList.remove('holding', 'nvwakeon'); holdEl.setAttribute('aria-label', label0 || ''); };
    };
    let stopWake = null;
    // Prepara a conversa uma vez (a voz do telemóvel, só no modo IA de teste, pode mudar a lista de vozes a meio).
    const begin = () => {
      if (started) return;
      started = true;
      if (nuvemVoiceOk()) { syncVoice(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', syncVoice); }
    };
    // Abrir: com a apresentação, já a ouvir, já com o que a mãe escreveu, já a respirar (do monte) ou com o cumprimento (acena antes de falar).
    const start = (opts = {}) => {
      begin();
      if (aiOn()) nvTidy(); // modo IA de teste: arrumação da memória, uma vez por dia (em segundo plano)
      const intro = !!opts.intro;
      // A nuvem sente o toque e o telemóvel enquanto a conversa está aberta. Dois toques: saltinho (pára de ouvir, se o primeiro
      // toque a pôs a ouvir) e, no iPhone, o pedido para sentir o telemóvel.
      if (holdEl && !touchAc && !NV_CALM) {
        touchAc = new AbortController(); holdEl.classList.add('nvtouch');
        touched = nvTouch(holdEl, char, { blocked: () => asleep || !alive(), signal: touchAc.signal,
          onGesture: g => { if (g === 'double') { byVoice = false; stop(); if (motion) motion.ask(); } } });
        motion = nvMotion(char);
      }
      if (!opts.keep) { sayP.tabIndex = -1; sayP.focus({ preventScroll: true }); } // o foco vai para o que a nuvem diz, não para o primeiro botão
      const ask = !intro && (opts.text ? () => understand(opts.text) : opts.listen ? () => { heard.textContent = ''; listen(); } : opts.breathe ? breathe : null);
      if (ask) { if (char.dataset.mood !== 'talk') setMood(char, 'idle'); ask(); }
      else if (intro) introRun();
      else if (!nightNow()) {
        // Acena antes de falar. No palco, na primeira vez o clipe ainda não está no telemóvel: espera por ele até 1,5 s. No mundo, um gesto.
        // De manhã (6h–11h), na primeira vez do dia, espreguiça-se antes de cumprimentar.
        const am = new Date().getHours() < 11 && lsGet('pn-nuvem-am') !== todayIso();
        if (am && !NV_CALM) { lsSet('pn-nuvem-am', todayIso()); nvGesture(char, 'yawn'); nvAim(char, { s: -.12 }); setTimeout(() => nvAim(char, { s: 0 }), 650); }
        const wave = () => { if (!alive()) return; if (nvClip(char, 'acenar')) { heard.textContent = stageHint(); setTimeout(() => { if (alive()) greet(); }, 1300); } else { nvGesture(char, 'wiggle'); greet(); } };
        if (!clips || nvAnimBlobs.acenar || NV_CALM) wave();
        else { let went = false; const go = () => { if (!went) { went = true; wave(); } }; nvAnimFetch('acenar').then(go); setTimeout(go, 1500); }
      } else greet();
      // Os clipes descarregam-se na primeira vez que a nuvem abre no palco; quando chegam, entram no estado em que ela estiver.
      if (clips) nvAnimLoad().then(() => { if (alive()) nvClipMood(char, char.dataset.mood); });
      if (!SR) typeForm.hidden = false;
    };
    // Fechar: cala-se, pára de ouvir e de respirar e volta ao normal (ou a dormir, à noite).
    const end = () => {
      stop(); hush(); stopBreath(); musMic(false); if (stopWake) { stopWake(); stopWake = null; } if (wakeAc) { wakeAc.abort(); wakeAc = null; }
      asleep = false; pending = null; byVoice = false; root.classList.remove('intro', 'asleep');
      if (touchAc) { touchAc.abort(); touchAc = null; holdEl.classList.remove('nvtouch'); }
      touched = () => false; if (motion) { motion.stop(); motion = null; }
      nvAim(char, { s: 0, px: 0, py: 0, tilt: 0 });
      if (started && nuvemVoiceOk() && speechSynthesis.removeEventListener) speechSynthesis.removeEventListener('voiceschanged', syncVoice);
      started = false;
    };
    // Tocar na nuvem: cala-a e começa a ouvir (a dormir, não: acorda-se a manter o dedo; o toque que a acordou não conta).
    // Um gesto (festa, cócegas, cambalhota) não conta como toque para falar.
    const tap = e => { const ate = touched(); if (asleep || ate || Date.now() - wokeAt < 800) return; listen(e); };
    return { bubble, sayP, heard, panel, micBtn, typeForm, typeInput, typeToggle, voiceBtn, voicePick, aiNote, timesNote, aiBtn, nameTag, nameBtn, bookBtn,
      listen, understand, breathe, interrupt, start, end, tap, asleep: () => asleep, busy: () => listening || char.dataset.mood === 'talk' };
  };
  // O palco: a nuvem de peluche em grande, com um balão por cima (onde o mundo não está). Toca-se nela (ou no botão) para falar.
  const openStage = opts => {
    hidePeek();
    const stage = el('dialog', { class: 'nvstage', 'aria-label': 'A nuvem' });
    // Cresce a partir da nuvem do canto (de onde a mãe tocou) e, ao fechar, volta para lá.
    const from = opts && opts.from && opts.from.isConnected ? opts.from : dock && dock.isConnected ? dock : null;
    if (from) { const d = from.getBoundingClientRect(); if (d.width) stage.style.setProperty('--nvo', `${Math.round(d.left + d.width / 2)}px ${Math.round(d.top + d.height / 2)}px`); }
    const char = nuvemArt('big');
    const bigBtn = el('button', { class: 'nvbig', 'aria-label': t().nvListen }, char);
    const T = nvTalk({ char, alive: () => stage.open, root: stage, holdEl: bigBtn, onLeave: () => closeStage() });
    bigBtn.addEventListener('click', T.tap);
    const closeStage = () => {
      T.end();
      if (NV_CALM || !stage.animate || stage.dataset.out) { stage.close(); return; }
      stage.dataset.out = '1';
      stage.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.6)' }], { duration: 200, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' })
        .finished.then(() => stage.close()).catch(() => stage.close());
    };
    stage.addEventListener('close', () => { T.end(); stage.remove(); nuvemSync(); });
    stage.addEventListener('cancel', e => { e.preventDefault(); closeStage(); });
    stage.append(el('div', { class: 'nvsky' },
      el('div', { class: 'nvtop' }, el('span', { class: 'nvleft' }, T.voiceBtn || el('span', {}), T.nameBtn, T.bookBtn, nuvemTest ? T.aiBtn : null), el('button', { class: 'nvround', 'aria-label': t().close, onclick: closeStage }, '✕')),
      el('div', { class: 'nvscene' }, T.bubble, el('div', { class: 'nvwho' }, T.nameTag, bigBtn), T.heard, T.aiNote, nuvemTest ? T.timesNote : null),
      el('div', { class: 'nvcontrols' }, SR ? T.micBtn : null, T.typeForm,
        el('button', { class: 'linkish nvwrite', onclick: () => T.typeToggle() }, t().nvWrite),
        T.voicePick,
        el('p', { class: 'fine' }, SR ? t().nvPrivacy : t().nvNoMic)),
      T.panel));
    document.body.append(stage); stage.showModal();
    T.start(opts || {});
  };
  // Abrir a conversa a partir de qualquer sítio: no «Hoje» de hoje, dentro do mundo (zona «conversa»; com go, vem de outro separador
  // e muda para o «Hoje»); onde o mundo não está (outro dia, a decorar, outro idioma), o palco de sempre.
  const nvOpen = (opts = {}) => {
    hidePeek();
    if (zone && zone.kind === 'conversa') return;
    if (nuvemOn() && state.onboarded && !decoMode && !zone && !document.querySelector('.nvstage[open]')) {
      if (opts.go && (tab !== 'today' || day !== todayIso() || !$('isleWorld'))) { closeSheet(); tab = 'today'; day = todayIso(); render(); window.scrollTo(0, 0); }
      if (zoneOpen('conversa', opts)) return;
    }
    openStage(opts);
  };

  // ---------- O caderno da nuvem ----------
  // O que a nuvem guarda da mãe (pn-nuvem-me e, no modo IA de teste, pn-nuvem-mem), à vista e em frases simples: a mãe
  // corrige ou faz esquecer cada coisa, ou tudo, e pode desligar a memória. Fica só neste telemóvel. Abre-se no botão do
  // caderno no ecrã grande da nuvem e nas Definições. Depois de qualquer mudança, as últimas trocas do modo IA
  // (pn-nuvem-chat) também se apagam, para nada do que foi esquecido voltar por lá.
  const CD_FEEL = { tired: 'Estavas cansada.', work: 'Tinhas muito trabalho.', sad: 'Estavas em baixo.', lonely: 'Sentias-te sozinha.',
    guilt: 'Sentias culpa.', anxious: 'Estavas ansiosa.', proud: 'Estavas orgulhosa.', ok: 'Estavas bem.',
    refusal: 'Contaste-me que o bebé não quis comer.' };
  const openCaderno = onChange => {
    const PH = NV.PHRASES.caderno, today = todayIso();
    const ago = n => iso((d => (d.setDate(d.getDate() - n), d))(parse(today)));
    const dayName = d => d === today ? t().nvCdToday : d === ago(1) ? t().nvCdYesterday : fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' });
    // A nuvem pequena no topo, com um balão (frases novas sem gravação: só balão, sem voz).
    const char = nuvemArt();
    const sayP = el('p', {}), bubble = el('div', { class: 'cdsay', 'aria-live': 'polite' }, sayP);
    const say = (text, mood) => {
      sayP.textContent = text; bubble.classList.remove('in'); void bubble.offsetWidth; bubble.classList.add('in');
      setMood(char, mood || 'idle', mood && mood !== 'idle' ? 2600 : 0);
    };
    const body = el('div', { class: 'cdbody' });
    const store = fn => { const m = nvMe(); fn(m); nvMeSave(m); };
    const changed = (text, mood) => { lsSet(AI_CHAT, null); draw(); say(text, mood); if (onChange) onChange(); };
    const forgetBtn = (what, fn) => el('button', { class: 'linkish cdbtn', 'aria-label': `${t().nvCdForget}: ${what}`, onclick: fn }, t().nvCdForget);
    const fixBtn = (what, fn) => el('button', { class: 'linkish cdbtn', 'aria-label': `${t().nvCdFix}: ${what}`, onclick: fn }, t().nvCdFix);
    const row = (main, sub, ...acts) => el('li', { class: 'cdrow' },
      el('div', { class: 'cdtxt' }, el('p', { class: 'cdmain' }, main), sub ? el('p', { class: 'fine' }, sub) : null),
      el('div', { class: 'cdacts' }, acts));
    const part = (title, note, items, empty) => el('section', { class: 'cdpart' }, el('h3', { class: 'cdh' }, title),
      note ? el('p', { class: 'fine cdnote' }, note) : null,
      items.length ? el('ul', { class: 'cdlist' }, items) : el('p', { class: 'cdempty' }, empty));
    // Corrigir um texto no próprio sítio: o campo aparece no lugar da linha.
    const editRow = (li, value, max, label, done) => {
      const input = el('input', { type: 'text', maxLength: max, value, 'aria-label': label, autocomplete: 'off', class: 'cdinput' });
      const ok = () => done(input.value);
      input.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); draw(); } });
      li.replaceChildren(el('div', { class: 'cdedit' }, input, el('div', { class: 'cdacts' },
        el('button', { class: 'ghost small', onclick: draw }, t().cancel), el('button', { class: 'primary small', onclick: ok }, t().nvCdSave))));
      setTimeout(() => input.focus(), 50);
    };
    // As recusas de que a nuvem pode falar: dos últimos 7 dias, que o bebé ainda não voltou a aceitar.
    const refusals = m => {
      const hush = new Set(m.hush || []);
      return state.log.filter(e => e.like === -1 && e.date >= ago(7) && e.date <= today && !hush.has(e.id) && F.byId.has(e.food)
        && !state.log.some(x => x.food === e.food && x.date > e.date && x.like === 1)).sort((a, b) => b.date.localeCompare(a.date));
    };
    const draw = () => {
      const m = nvMe(), name = nvName(), mem = memGet();
      const notes = [...NV.AI.profileKeys.filter(([k]) => mem.profile[k]).map(([k, label]) => ({ text: `${label}: ${mem.profile[k]}`, val: mem.profile[k], max: 200,
        put: (x, v) => { if (v) x.profile[k] = v; else delete x.profile[k]; } })),
      ...mem.notes.slice().reverse().map(n => ({ text: n.t, val: n.t, max: 140, sub: dayName(n.d),
        put: (x, v) => { const o = x.notes.find(z => z.t === n.t && z.d === n.d); if (!o) return; if (v) o.t = v; else x.notes = x.notes.filter(z => z !== o); } }))];
      const moods = Object.entries(m.moods || {}).filter(([, v]) => v).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 7);
      const days = [...new Set(m.days || [])], streak = nvStreak(m);
      // O meu nome
      const nameLi = row(name ? t().nvCdNameIs(name) : t().nvCdNameNone, null,
        fixBtn(t().nvCdName, () => editRow(nameLi, name, 20, t().nvNameLabel, v => {
          const n = cleanName(v); store(x => { if (n) x.name = n; else delete x.name; });
          changed(n ? PH.fixed : PH.forgot, 'happy');
        })),
        name ? forgetBtn(t().nvCdName, () => { store(x => { delete x.name; }); changed(PH.forgot, 'care'); }) : null);
      // Como andaste (os dias de um pedido de ajuda não aparecem: não se volta a pôr à frente da mãe o pior momento; «Esquecer tudo» apaga-os)
      const moodLis = moods.filter(([, v]) => v !== 'help').map(([d, v]) => row(CD_FEEL[v] || t().nvCdTalkedDay, dayName(d),
        forgetBtn(dayName(d), () => { store(x => { if (x.moods) delete x.moods[d]; }); changed(PH.forgot, 'care'); })));
      // O que o bebé recusou (fica no diário; só deixa de falar disso)
      const foodLis = refusals(m).map(e => row(fname(F.byId.get(e.food)), [dayName(e.date), state.baby.name].filter(Boolean).join(' · '),
        forgetBtn(fname(F.byId.get(e.food)), () => { store(x => { x.hush = [...(x.hush || []), e.id]; }); changed(PH.forgot, 'care'); })));
      // Desde quando falamos
      const dayLis = days.length || m.met ? [row([m.met ? t().nvCdMet(fmtDate(m.met, { day: 'numeric', month: 'long' })) : '', days.length ? t().nvCdTalked(days.length) : ''].filter(Boolean).join(' '),
        streak > 1 ? t().nvCdStreak(streak) : null,
        forgetBtn(t().nvCdDays, () => { store(x => { delete x.met; x.days = []; delete x.told; }); changed(PH.forgot, 'care'); }))] : [];
      // As minhas notas (só no modo IA de teste, quando há): o que é estável (perfil) e as notas das conversas (memória v2, memGet).
      const memFix = (fn, txt) => { const x = memGet(); fn(x); memSave(x); changed(txt ? PH.fixed : PH.forgot, txt ? 'happy' : 'care'); };
      const noteLis = notes.map(n => {
        const li = row(n.text, n.sub,
          fixBtn(n.val.slice(0, 40), () => editRow(li, n.val, n.max, t().nvCdNotes, v => { const txt = String(v).trim().slice(0, n.max); memFix(x => n.put(x, txt), txt); })),
          forgetBtn(n.val.slice(0, 40), () => memFix(x => n.put(x, ''), '')));
        return li;
      });
      // Esquecer tudo: pede confirmação no próprio sítio.
      const allBox = el('div', { class: 'cdall' });
      const allAsk = () => allBox.replaceChildren(el('p', { class: 'cdmain' }, t().nvCdAllAsk), el('div', { class: 'btnrow' },
        el('button', { class: 'ghost', onclick: draw }, t().cancel),
        el('button', { class: 'danger', onclick: () => {
          // As recusas vêm do diário (que fica): para a nuvem não voltar a falar delas, ficam marcadas como esquecidas.
          const hush = state.babies.flatMap(b => b.log.filter(e => e.like === -1 && e.date >= ago(8)).map(e => e.id));
          lsSet(ME_KEY, Object.assign({}, nvMe().off ? { off: true } : {}, hush.length ? { hush } : {})); aiForget(); changed(PH.all, 'care');
        } }, t().nvCdAllYes)));
      allBox.append(el('button', { class: 'danger', onclick: allAsk }, t().nvCdAll));
      const any = name || moods.length || foodLis.length || dayLis.length || notes.length;
      body.replaceChildren(
        el('label', { class: 'check cdswitch' }, el('input', { type: 'checkbox', role: 'switch', checked: !m.off, onchange: e => {
          const on = e.target.checked; store(x => { if (on) delete x.off; else x.off = true; }); changed(on ? PH.on : PH.off, on ? 'happy' : 'care');
        } }), el('span', {}, el('b', {}, t().nvCdRemember), el('span', { class: 'fine' }, m.off ? t().nvCdRememberOff : t().nvCdRememberOn))),
        el('div', { class: 'cdpaper' },
          part(t().nvCdName, null, [nameLi], ''),
          part(t().nvCdMoods, null, moodLis, t().nvCdMoodsNone),
          part(t().nvCdFoods, t().nvCdFoodsNote, foodLis, t().nvCdFoodsNone),
          part(t().nvCdDays, null, dayLis, t().nvCdDaysNone),
          notes.length ? part(t().nvCdNotes, t().nvCdNotesNote, noteLis, '') : null),
        any ? allBox : null,
        el('p', { class: 'fine cdprivacy' }, t().nvCdPrivacy));
    };
    openSheet(sheetHead('', t().nvCdTitle), el('div', { class: 'cdtop' }, el('span', { class: 'cdnv', 'aria-hidden': 'true' }, char), bubble), body);
    draw();
    const m = nvMe();
    say(m.name || Object.keys(m.moods || {}).length || (m.days || []).length || (({ profile, notes }) => Object.keys(profile).length + notes.length)(memGet()) || refusals(m).length ? PH.open : PH.empty, 'happy');
  };

  // Convidar uma amiga: partilha a app (WhatsApp, Mensagens…) com uma mensagem pronta e um link com origem própria,
  // para se ver no GoatCounter quantas mães chegam por recomendação. Não leva o nome do bebé nem dados da mãe.
  const INVITE_URL = 'https://app.petitnuvem.com/?utm_source=convite&utm_medium=partilha&utm_campaign=amiga';
  const invite = from => {
    const url = INVITE_URL + '&utm_content=' + (from || 'app'), text = t().inviteMsg;
    if (navigator.share) { navigator.share({ title: 'Petit Nuvem', text, url }).catch(() => {}); return; }
    const copy = () => (navigator.clipboard ? navigator.clipboard.writeText(text + ' ' + url) : Promise.reject()).then(() => toast(t().inviteCopied)).catch(() => toast(url));
    openSheet(sheetHead('', t().inviteTitle), el('p', { class: 'muted' }, t().inviteLead),
      el('p', { class: 'info' }, text + ' ' + url),
      el('div', { class: 'btnrow' }, el('a', { class: 'primary btnlink', href: 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), target: '_blank', rel: 'noopener' }, t().inviteWhats)),
      el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: copy }, t().inviteCopy)));
  };
  const inviteRow = from => el('button', { class: 'rowlink', onclick: () => invite(from) }, icon('share', 22),
    el('span', { class: 'rtxt' }, el('span', { class: 'rname' }, t().inviteTitle), el('span', { class: 'muted' }, t().inviteLead)), el('span', { class: 'chev', 'aria-hidden': 'true' }, '›'));
  // A semana do bebé: ao domingo (e à segunda, para quem não abriu ao domingo), um resumo dos últimos 7 dias:
  // alimentos novos, o preferido, alergénios novos, marcos e uma frase para a mãe, com imagem para as stories.
  const WEEK_SEEN = 'pn-week-seen';
  const weekEnd = () => { const d = parse(todayIso()); if (d.getDay() === 1) d.setDate(d.getDate() - 1); return d.getDay() === 0 ? iso(d) : ''; };
  const weekSummary = end => {
    const d = parse(end); d.setDate(d.getDate() - 6); const from = iso(d);
    const inWeek = state.log.filter(e => e.date >= from && e.date <= end);
    const first = new Map(); for (const e of state.log) if (!first.has(e.food) || e.date < first.get(e.food)) first.set(e.food, e.date);
    const newFoods = [...first].filter(([, dt]) => dt >= from && dt <= end).map(([id]) => F.byId.get(id)).filter(Boolean);
    const likes = new Map(); for (const e of inWeek) if (e.like === 1) likes.set(e.food, (likes.get(e.food) || 0) + 1);
    const favId = [...likes].sort((a, b) => b[1] - a[1]).find(([, n]) => n >= 2); // preferido: o que gostou pelo menos 2 vezes
    const before = new Set(state.log.filter(e => e.date < from).map(e => e.food)).size, after = new Set(state.log.filter(e => e.date <= end).map(e => e.food)).size;
    return { from, end, count: inWeek.length, days: new Set(inWeek.map(e => e.date)).size, newFoods, fav: favId ? F.byId.get(favId[0]) : null,
      allergens: [...new Set(newFoods.filter(f => f.allergen).map(f => f.allergen))], marcos: CFG.milestones.filter(m => m > before && m <= after) };
  };
  const weekTone = w => {
    const moods = nvMe().moods || {};
    if (Object.entries(moods).some(([d, m]) => d >= w.from && d <= w.end && (NV_FEEL[m] || m === 'help'))) return 'pesada';
    return w.days >= 5 ? 'dias' : w.newFoods.length ? 'novos' : w.count >= 3 ? 'repetir' : 'calma';
  };
  const weekRange = w => `${fmtDate(w.from, { day: 'numeric', month: 'short' })} – ${fmtDate(w.end, { day: 'numeric', month: 'short' })}`;
  const openWeek = end => {
    const w = weekSummary(end), name = state.baby.name;
    try { localStorage.setItem(WEEK_SEEN, end); } catch { /* nada */ }
    const phrases = t().weekPhrases;
    // Em português é a nuvem que conta a semana: uma observação sobre a mãe, só com factos (dias pesados que ela lhe contou,
    // dias com registos, sabores novos). Diz-a em voz alta quando a folha abre (se tiver gravação e o som estiver ligado).
    const told = nuvemOn() && w.count ? NV.PHRASES.week[weekTone(w)] : '';
    const phrase = told || (w.newFoods.length ? phrases[parse(end).getDate() % phrases.length] : t().weekRepeat);
    const art = nuvemArt(); art.dataset.mood = 'happy';
    if (told) setTimeout(() => { if (art.isConnected) speak(art, told, 'happy'); }, 600);
    const nvBox = el('div', { class: 'weeknv' + (told ? ' told' : '') }, el('span', { class: 'weeknvart', 'aria-hidden': 'true' }, art), el('p', {}, phrase));
    openSheet(sheetHead('', name ? t().weekOf(name) : t().weekTitle), el('p', { class: 'muted' }, weekRange(w)), told ? nvBox : null,
      el('div', { class: 'stats' }, [[w.newFoods.length, t().weekNew], [w.count, t().statLogs], [w.days, t().statDays]].map(([n, label]) =>
        el('div', { class: 'card stat' }, el('b', {}, String(n)), el('span', {}, label(n))))),
      w.newFoods.length ? [el('h3', { class: 'sub' }, t().weekNewTitle), el('p', {}, w.newFoods.map(fname).join(', ') + '.')] : null,
      w.fav && [el('h3', { class: 'sub' }, t().weekFav), el('p', {}, fname(w.fav))],
      w.allergens.length ? [el('h3', { class: 'sub' }, t().weekAllergens), el('p', {}, w.allergens.map(a => t().allergenName[a]).join(', ') + '.')] : null,
      w.marcos.length ? [el('h3', { class: 'sub' }, t().weekMarcos), el('p', {}, w.marcos.map(m => t().marcoTitle(m)).join(' · '))] : null,
      told ? null : nvBox,
      w.count ? [el('div', { class: 'btnrow' }, storyBtn(() => storyCanvas({ kicker: name ? t().weekOf(name) : t().weekTitle, big: w.newFoods.length, line: t().weekStoryLine(w.newFoods.length),
        when: weekRange(w), extra: w.fav ? t().weekStoryFav(fname(w.fav)) : '' }), `petit-nuvem-semana-${end}.jpg`)), storyNote()] : null);
    if (told) document.getElementById('sheet').addEventListener('close', hush, { once: true });
  };
  const weekCardToday = () => {
    const end = weekEnd(); if (!end) return null;
    let seen = ''; try { seen = localStorage.getItem(WEEK_SEEN) || ''; } catch { /* nada */ }
    if (seen === end) return null;
    const w = weekSummary(end); if (!w.count) return null;
    const art = nuvemArt(); art.dataset.mood = 'happy';
    return el('div', { class: 'card weekcard' },
      el('button', { class: 'x', 'aria-label': t().close, onclick: () => { try { localStorage.setItem(WEEK_SEEN, end); } catch { /* nada */ } render(); } }, '✕'),
      el('span', { class: 'weeknvart', 'aria-hidden': 'true' }, art),
      el('div', {}, el('p', { class: 'eyebrow' }, t().weekKicker), el('h2', {}, state.baby.name ? t().weekOf(state.baby.name) : t().weekTitle),
        el('p', { class: 'muted' }, t().weekTease(w.newFoods.length)),
        el('div', { class: 'btnrow' }, el('button', { class: 'primary small', onclick: () => { openWeek(end); render(); } }, t().weekSee))));
  };
  const viewToday = () => {
    const today = todayIso();
    const entries = state.log.filter(e => e.date === day);
    const go = d => { day = d; calMonth = null; render(); };
    const age = ageMonths();
    const tips = t().tips, tip = tips[parse(day).getDate() % tips.length];
    const partner = CFG.partner && CFG.partner.enabled && CFG.partner.text[state.lang] ? CFG.partner : null;
    const long = d => fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' });
    const planned = hasRecipes() ? planFor(day) : [];

    // Calendário do mês: cada dia mostra se houve registos e se houve suspeita de reação.
    const [cy, cm] = (calMonth || day.slice(0, 7)).split('-').map(Number);
    const lead = (new Date(cy, cm - 1, 1).getDay() + 6) % 7, daysInMonth = new Date(cy, cm, 0).getDate();
    const shiftMonth = n => { calMonth = iso(new Date(cy, cm - 1 + n, 1)).slice(0, 7); render(); };
    const perDay = new Map(), firstSeen = new Map();
    const info = d => { let v = perDay.get(d); if (!v) perDay.set(d, v = { n: 0, reaction: false, fresh: false, plan: 0, note: false }); return v; };
    for (const e of state.log) {
      const v = info(e.date); v.n++; v.reaction = v.reaction || e.reaction;
      if (!firstSeen.has(e.food) || e.date < firstSeen.get(e.food)) firstSeen.set(e.food, e.date);
    }
    for (const d of firstSeen.values()) info(d).fresh = true;
    if (hasRecipes()) for (const [d, ids] of Object.entries(state.baby.plan)) info(d).plan = ids.length;
    for (const d of Object.keys(state.baby.notes)) info(d).note = true;
    for (const e of state.baby.journal) info(e.date).note = true;
    const dayJournal = state.baby.journal.filter(e => e.date === day);
    const matches = v => calFilter === 'all' || (v && (calFilter === 'new' ? v.fresh : calFilter === 'reaction' ? v.reaction : v.note));
    const note = state.baby.notes[day] || '';
    const narrow = new Intl.DateTimeFormat(state.lang, { weekday: 'narrow' });
    const weekdays = Array.from({ length: 7 }, (_, i) => narrow.format(new Date(2024, 0, 1 + i))); // 1 de janeiro de 2024 foi segunda-feira
    const monthTitle = new Intl.DateTimeFormat(state.lang, { month: 'long', year: 'numeric' }).format(new Date(cy, cm - 1, 1));
    const cell = n => {
      const d = `${cy}-${String(cm).padStart(2, '0')}-${String(n).padStart(2, '0')}`, v = perDay.get(d);
      return el('button', { class: 'cday' + (d === today ? ' today' : '') + (matches(v) ? '' : ' dim'),
        'aria-pressed': String(d === day), disabled: d > today, 'aria-label': t().calDay(long(d), v ? v.n : 0), onclick: () => go(d) },
        String(n),
        v && el('span', { class: 'dots', 'aria-hidden': 'true' }, v.n ? el('i', { class: 'df' }) : null, v.plan ? el('i', { class: 'dp' }) : null,
          v.note ? el('i', { class: 'dn' }) : null, v.reaction ? el('i', { class: 'dr' }) : null));
    };
    // Semana do dia escolhido (segunda a domingo), numa linha. Um toque em «Ver o mês» abre o calendário inteiro.
    const wcell = d => {
      const v = perDay.get(d);
      return el('button', { class: 'cday' + (d === today ? ' today' : ''), 'aria-pressed': String(d === day), disabled: d > today, 'aria-label': t().calDay(long(d), v ? v.n : 0), onclick: () => go(d) },
        String(parse(d).getDate()),
        v && el('span', { class: 'dots', 'aria-hidden': 'true' }, v.n ? el('i', { class: 'df' }) : null, v.plan ? el('i', { class: 'dp' }) : null,
          v.note ? el('i', { class: 'dn' }) : null, v.reaction ? el('i', { class: 'dr' }) : null));
    };
    const wStart = (() => { const d = parse(day); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; })();
    const weekDays = Array.from({ length: 7 }, (_, i) => { const d = new Date(wStart); d.setDate(d.getDate() + i); return iso(d); });
    const shiftWeek = n => { const d = parse(day); d.setDate(d.getDate() + 7 * n); const v = iso(d); go(v > today ? today : v); };
    const weekCard = el('div', { class: 'card cal calweek' },
      el('div', { class: 'calhead' },
        el('button', { 'aria-label': t().prevWeek, onclick: () => shiftWeek(-1) }, '‹'),
        el('strong', {}, new Intl.DateTimeFormat(state.lang, { month: 'long' }).format(parse(day))),
        el('button', { class: 'caltoday', onclick: () => { calWide = true; render(); } }, t().calMonth),
        el('button', { 'aria-label': t().nextWeek, disabled: weekDays[6] >= today, onclick: () => shiftWeek(1) }, '›')),
      el('div', { class: 'calgrid' }, weekdays.map(w => el('span', { class: 'wd', 'aria-hidden': 'true' }, w)), weekDays.map(wcell)));
    const filters = [['all', t().all], ['new', t().filterNew], ['reaction', t().legendReactions], ['note', t().legendNotes]];
    const openNote = () => {
      const area = el('textarea', { rows: 5, maxLength: 500, placeholder: t().notePlaceholder, value: note });
      openSheet(sheetHead('', t().noteTitle), el('p', { class: 'muted' }, long(day)), el('label', { class: 'field', style: 'margin-top:12px' }, el('span', { hidden: true }, t().noteTitle), area),
        el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: closeSheet }, t().cancel),
          el('button', { class: 'primary', onclick: () => { const v = area.value.trim(); if (v) state.baby.notes[day] = v; else delete state.baby.notes[day]; save(); closeSheet(); render(); } }, t().save)));
    };
    const opt = (ic, title, hint, fn, tag) => el('button', { class: 'addopt', onclick: fn }, icon(ic, 22),
      el('span', {}, el('b', {}, title, tag), el('span', { class: 'muted' }, hint)));
    const openAdd = () => openSheet(sheetHead('', t().addWhat), el('p', { class: 'muted' }, long(day)),
      el('div', { class: 'addopts' },
        opt('recipes', t().optMeal, t().optMealHint, () => openPicker(day)),
        hasRecipes() ? opt('journal', t().optRecipe, t().optRecipeHint, premium(() => openRecipePicker(day)), ptag()) : null,
        opt('note', t().optNote, t().optNoteHint, openNote),
        opt('journal', t().optJournal, t().optJournalHint, () => openJournalForm(null, day))));
    todayAdd = openAdd; // a horta (zonas da ilha) tem «Mais opções», que abre esta folha
    const fresh = entries.filter(e => firstSeen.get(e.food) === day).length, reacted = entries.filter(e => e.reaction).length;

    // Alergénios oferecidos nos últimos dois dias que ainda não têm resposta.
    const since = new Date(); since.setDate(since.getDate() - 2);
    const pending = state.log.filter(e => !e.checked && !e.reaction && e.date >= iso(since) && e.date <= today && F.byId.get(e.food).allergen);
    const answer = (e, reacted) => { e.checked = true; e.reaction = reacted; save(); render(); };

    // Próximos alimentos: os que faltam na semana atual do plano guiado.
    const path = day === today ? buildPath() : null;
    const nextFoods = path && path.cur >= 0 ? path.weeks[path.cur].filter(x => !path.tried.has(x.id)).slice(0, 3) : [];
    const dayNum = Math.floor(parse(today).getTime() / 864e5);
    const due = allergenStatus().filter(x => x.due);
    const guides = (window.DiaryGuides || {})[state.lang];
    const pool = hasRecipes() && day === today ? eligible() : [];
    const daily = pool.length ? pool[dayNum % pool.length] : null;

    const who = state.baby.name && age !== null ? t().ageLine(state.baby.name, t().ageMonths(age))
      : state.baby.name || (age !== null ? t().ageMonths(age) : t().setupHint);
    // Com mais de um bebé, a troca faz-se ao tocar no nome (abre uma folha), para não gastar uma linha do ecrã.
    const whoNode = () => state.babies.length > 1 ? el('button', { class: 'muted babypick', 'aria-label': `${t().babies}: ${who}`,
        onclick: () => openSheet(sheetHead('', t().babies), el('div', { onclick: e => { if (e.target.closest && e.target.closest('.chip')) closeSheet(); } }, babySwitch())) }, who, ' ▾')
        : el('p', { class: 'muted' }, who);
    const hello = el('div', { class: 'hello' }, whoNode(), el('h1', {}, day === today ? t().today : long(day)));

    // «Hoje» numa só tela: no ecrã ficam o topo, as refeições do dia em resumo, uma linha «Para ti hoje» e três botões.
    // O calendário, o dia completo, os cartões (lembretes, conta, semana do bebé, sugestões) e as ligações abrem em folhas.
    const calNode = calWide ?       el('div', { class: 'card cal' },
        el('div', { class: 'calhead' },
          el('button', { 'aria-label': t().prevMonth, onclick: () => shiftMonth(-1) }, '‹'),
          el('strong', {}, monthTitle),
          day !== today && el('button', { class: 'caltoday', onclick: () => go(today) }, t().today),
          el('button', { class: 'caltoday', onclick: () => { calWide = false; render(); } }, t().calWeek),
          el('button', { 'aria-label': t().nextMonth, disabled: `${cy}-${String(cm).padStart(2, '0')}` >= today.slice(0, 7), onclick: () => shiftMonth(1) }, '›')),
        el('div', { class: 'chips calfilters' }, filters.map(([id, label]) =>
          el('button', { class: 'chip', 'aria-pressed': String(calFilter === id), onclick: () => { calFilter = id; render(); } }, label))),
        el('div', { class: 'calgrid' },
          weekdays.map(w => el('span', { class: 'wd', 'aria-hidden': 'true' }, w)),
          Array.from({ length: lead }, () => el('span', {})),
          Array.from({ length: daysInMonth }, (_, i) => cell(i + 1))),
        el('div', { class: 'callegend' },
          [['df', t().legendFoods], hasRecipes() && ['dp', t().legendPlan], ['dn', t().legendNotes], ['dr', t().legendReactions]].filter(Boolean).map(([c, label]) =>
            el('span', {}, el('i', { class: c }), label)))) : weekCard;
    const forYou = [
      pending.map(e => el('div', { class: 'card watch' },
        el('p', { class: 'eyebrow' }, t().checkEyebrow),
        el('h2', {}, t().checkTitle(fname(F.byId.get(e.food)))),
        el('p', { class: 'muted' }, long(e.date)),
        el('div', { class: 'btnrow' },
          el('button', { class: 'ghost', onclick: () => answer(e, false) }, t().checkNone),
          el('button', { class: 'danger', onclick: () => answer(e, true) }, t().checkYes)))),
      // Depois das reações a confirmar: o arranque e o pedido de conta (guardar o diário), a pergunta do dia da nuvem e a semana.
      startCard(),
      syncCard(),
      day === todayIso() ? checkinCard() : null,
      weekCardToday()].flat(Infinity).filter(Boolean);
    const dayCard = el('div', { class: 'card dayfull' },
        el('p', { class: 'eyebrow daytitle' }, long(day)),
        el('h2', {}, t().daySummary),
        (entries.length || planned.length || note || dayJournal.length) ? el('div', { class: 'sumchips' },
          entries.length ? el('span', { class: 'sumchip' }, t().sumFoods(entries.length)) : null,
          fresh ? el('span', { class: 'sumchip new' }, t().sumNew(fresh)) : null,
          reacted ? el('span', { class: 'sumchip warn' }, t().sumReactions(reacted)) : null,
          planned.length ? el('span', { class: 'sumchip' }, t().sumPlanned(planned.length)) : null,
          note ? el('span', { class: 'sumchip note' }, t().optNote) : null,
          dayJournal.length ? el('span', { class: 'sumchip note' }, t().journalTitle) : null) : null,
        el('div', { class: 'meals' }, MEALS.map(m => {
          const rows = entries.filter(e => e.meal === m), late = day === todayIso() && mealsLate().includes(m);
          return el('section', { class: 'meal' },
            el('div', { class: 'mealhead' }, el('h3', { 'aria-label': late ? `${t().meals[m]}, ${t().mealLate}` : null }, t().meals[m], late && el('span', { class: 'mdot', 'aria-hidden': 'true' })), el('button', { class: 'mealadd', 'aria-label': t().addToMeal(t().meals[m]), onclick: () => openPicker(day, m) }, icon('plus', 20))),
            rows.length ? el('div', { class: 'mealrows' }, rows.map(e => entryRow(e, false))) : quickMeal(day, m));
        }),
          entries.some(e => !e.meal) ? el('section', { class: 'meal' }, el('div', { class: 'mealhead' }, el('h3', {}, t().mealOther)),
            el('div', { class: 'mealrows' }, entries.filter(e => !e.meal).map(e => entryRow(e, false)))) : null),
        note && el('button', { class: 'daynote', 'aria-label': t().editNote, onclick: openNote }, icon('note', 18), el('span', {}, note)),
        dayJournal.map(e => el('button', { class: 'daynote', 'aria-label': t().edit, onclick: () => openJournalForm(e) }, icon(e.audio ? 'mic' : 'journal', 18),
          el('span', {}, e.title || e.text.slice(0, 140) || t().voiceNote))),
        );
    forYou.push(...[
      due.length ? el('button', { class: 'card nudge', onclick: () => { tab = 'allergens'; render(); window.scrollTo(0, 0); } },
        el('span', { class: 'eyebrow' }, t().algTitle), el('span', { class: 'rname' }, t().algDueCard(due.length)),
        el('span', { class: 'muted' }, due.map(x => t().allergenName[x.id]).join(', '))) : null,
      (nextFoods.length || (daily && !planned.length)) ? el('div', { class: 'card next' },
        el('div', { class: 'alghead' }, el('h2', {}, nextFoods.length ? t().pathToday(path.cur + 1) : t().recipeOfDay),
          nextFoods.length ? el('button', { class: 'linkish', onclick: () => { tab = 'path'; render(); window.scrollTo(0, 0); } }, t().pathOpen) : null),
        nextFoods.length ? el('div', { class: 'tiles three mini' }, nextFoods.map(foodTile)) : null,
        daily && !planned.length && el('button', { class: 'rowlink', onclick: () => openRecipe(daily) }, recipeArt(daily, 'thumb'),
          el('span', { class: 'rtxt' }, nextFoods.length && el('span', { class: 'eyebrow' }, t().recipeOfDay), el('span', { class: 'rname' }, rx(daily).t), el('span', { class: 'muted' }, recipeMeta(daily))),
          el('span', { class: 'chev', 'aria-hidden': 'true' }, '›'))) : null,
      planned.length ? el('div', { class: 'card' }, el('h2', {}, t().planDay), el('div', { class: 'rlist' }, planned.map(recipeRow))) : null,
      phaseCard()].filter(Boolean));
    const linksCard = el('div', { class: 'card links' },
        el('button', { class: 'rowlink jrow', onclick: () => { tab = 'journal'; render(); window.scrollTo(0, 0); } }, icon('journal', 22),
          el('span', { class: 'rtxt' }, el('span', { class: 'rname hand' }, state.baby.name ? t().journalOf(state.baby.name) : t().journalYours),
            el('span', { class: 'muted' }, state.baby.journal.length ? t().memories(state.baby.journal.length) : t().optJournalHint)), el('span', { class: 'chev', 'aria-hidden': 'true' }, '›')),
        guides ? el('button', { class: 'rowlink', onclick: () => { tab = 'guides'; render(); window.scrollTo(0, 0); } }, icon('note', 22),
          el('span', { class: 'rtxt' }, el('span', { class: 'rname' }, t().guidesTitle), el('span', { class: 'muted' }, t().guidesAll(guides.length))), el('span', { class: 'chev', 'aria-hidden': 'true' }, '›')) : null,
        // Clube das mães (parceria): uma linha, com a ligação.
        partner ? el('a', { class: 'rowlink', href: partner.url, rel: 'noopener' }, icon('heart', 22),
          el('span', { class: 'rtxt' }, el('span', { class: 'rname' }, partner.name), el('span', { class: 'muted' }, partner.text[state.lang])), el('span', { class: 'chev', 'aria-hidden': 'true' }, '›')) : null,
        isleRow(),
        inviteRow('hoje'));

    todaySheets = {
      cal: () => [sheetHead('', t().calTitle), el('div', { class: 'calsheet', onclick: e => { if (e.target.closest && e.target.closest('.cday')) closeSheet(); } }, calNode)],
      day: () => [sheetHead('', t().daySummary), dayCard],
      foryou: () => forYou.length ? [sheetHead('', t().forYou), el('div', { class: 'foryoulist' }, forYou)] : null,
      more: () => [sheetHead('', t().moreTitle), linksCard]
    };
    const names = rows => [...new Set(rows.map(e => fname(F.byId.get(e.food))))].join(', ');
    const mealTile = m => {
      const rows = entries.filter(e => e.meal === m), late = day === todayIso() && mealsLate().includes(m);
      return el('button', { class: 'mealtile' + (rows.length ? ' has' : ''), 'aria-label': rows.length ? `${t().meals[m]}: ${names(rows)}` : t().addToMeal(t().meals[m]) + (late ? `, ${t().mealLate}` : ''),
        onclick: () => rows.length ? openLive('day') : (day === todayIso() && zoneOpen('horta', { meal: m })) || openPicker(day, m) },
        el('span', { class: 'mtname' }, t().meals[m], late && el('i', { class: 'mdot', 'aria-hidden': 'true' })),
        rows.length ? el('span', { class: 'mtfoods' }, names(rows)) : el('span', { class: 'mtadd', 'aria-hidden': 'true' }, icon('plus', 18)));
    };
    const extra = entries.filter(e => !e.meal).length + (note ? 1 : 0) + dayJournal.length;
    const first = forYou[0] && forYou[0].querySelector('h2, .rname');
    const nav = (ic, label, fn) => el('button', { class: 'tnav', onclick: fn }, icon(ic, 18), el('span', {}, label));
    const navRow = () => el('div', { class: 'todaynav' },
      nav('calendar', t().calTitle, () => openLive('cal')),
      nav('journal', t().journalTitle, () => { if (day === todayIso() && zoneOpen('casa')) return; tab = 'journal'; render(); window.scrollTo(0, 0); }),
      nav('more', t().moreTitle, () => openLive('more')));
    const forYouRow = () => forYou.length ? el('button', { class: 'card foryou', onclick: () => openLive('foryou') },
      el('span', { class: 'rtxt' }, el('span', { class: 'eyebrow' }, t().forYou), el('span', { class: 'rname' }, first ? first.textContent : '')),
      forYou.length > 1 ? el('span', { class: 'fycount', 'aria-hidden': 'true' }, '+' + (forYou.length - 1)) : null,
      el('span', { class: 'chev', 'aria-hidden': 'true' }, '›')) : null;

    // Hoje: o mapa da ilha em ecrã inteiro, sem moldura (worldBuild, depois de desenhar). A flutuar por cima: o nome e a idade do bebé
    // (à esquerda), a música «♪» e o «Decorar» redondos (à direita); em baixo, a gaveta fechada numa pega com as 4 refeições (puxa-se para cima para o dia
    // e as refeições, e mais para «Para ti hoje» e os três botões) e o «+» redondo, que leva à horta. A frase do dia é um balão da nuvem (daySay).
    if (day === today) {
      const next = CFG.milestones.find(m => m > new Set(state.log.map(e => e.food)).size);
      const late = mealsLate();
      const dots = el('span', { class: 'wdots', 'aria-hidden': 'true' }, MEALS.map(m => el('i', { class: 'wdot' + (entries.some(e => e.meal === m) ? ' on' : late.includes(m) ? ' late' : ''), title: t().meals[m] })));
      return [
        el('section', { class: 'wtop' }, el('h1', { class: 'vh' }, t().today), el('div', { class: 'hello wpill' }, whoNode()), el('div', { class: 'wbtns' }, musBtn(), decoPill())),
        el('div', { class: 'world', id: 'isleWorld' }),
        worldSheet(
          el('div', { class: 'glance whead' },
            el('div', { class: 'gchips' },
              el('span', {}, t().sumFoods(entries.length)),
              fresh ? el('span', { class: 'new' }, t().sumNew(fresh)) : null,
              next ? el('span', {}, t().nextMilestone(next)) : null)),
          el('div', { class: 'wmeals mealgrid', role: 'group', 'aria-label': t().daySummary }, MEALS.map(mealTile)),
          el('div', { class: 'wmore' },
            forYouRow(), navRow(),
            el('button', { class: 'linkish wday', onclick: () => openLive('day') }, t().dayOpen, extra ? ` (+${extra})` : '')),
          dots,
          el('button', { class: 'wadd', 'aria-label': t().add, onclick: () => zoneOpen('horta') || openAdd() }, icon('plus', 26)))
      ];
    }
    return [
      skyHero(hello, { foods: entries.length, fresh, isToday: day === today, back: () => go(today), add: openAdd }),
      el('div', { class: 'card daycard' },
        el('div', { class: 'alghead' }, el('h2', {}, t().daySummary),
          el('button', { class: 'linkish', onclick: () => openLive('day') }, t().dayOpen, extra ? ` (+${extra})` : '')),
        el('div', { class: 'mealgrid' }, MEALS.map(mealTile))),
      forYouRow(), navRow(),
      el('button', { class: 'fab', 'aria-label': t().add, onclick: openAdd }, icon('plus', 26))
    ];
  };

  // Alimentos: só as categorias à vista; os alimentos aparecem ao abrir uma categoria ou ao procurar.
  const openCats = new Set();
  const viewFoods = () => {
    const box = el('div', { class: 'cats' });
    const fill = () => {
      const q = query.trim().toLowerCase();
      const rows = F.categories.map(c => {
        const all = F.foods.filter(x => x.cat === c), items = q ? all.filter(x => fname(x).toLowerCase().includes(q)) : all;
        if (!items.length) return null;
        const done = all.filter(x => countFor(x.id)).length, open = q ? true : openCats.has(c);
        return el('section', { class: 'cat' + (open ? ' open' : '') },
          el('button', { class: 'cathead', 'aria-expanded': String(open), disabled: !!q, onclick: () => { openCats.has(c) ? openCats.delete(c) : openCats.add(c); fill(); } },
            el('span', { class: 'catname' }, t().cat[c]),
            el('span', { class: 'catcount' }, `${done} / ${all.length}`),
            el('span', { class: 'chev', 'aria-hidden': 'true' }, '›'),
            el('span', { class: 'bar' }, el('i', { style: `width:${done / all.length * 100}%` }))),
          open && el('div', { class: 'tiles' }, items.map(foodTile)),
          open && items.some(x => x.allergen) && el('p', { class: 'legend' }, el('i', {}), t().allergenBadge));
      }).filter(Boolean);
      const favs = q ? [] : F.foods.filter(x => state.favFoods.includes(x.id));
      if (favs.length) rows.unshift(el('section', { class: 'cat open' }, el('div', { class: 'cathead', style: 'min-height:52px' }, el('span', { class: 'catname' }, t().favs), el('span', { class: 'catcount' }, String(favs.length))),
        el('div', { class: 'tiles' }, favs.map(foodTile))));
      const found = q && hasRecipes() ? R.list.filter(r => rx(r).t.toLowerCase().includes(q)).slice(0, 12) : [];
      if (found.length) rows.push(el('h3', { class: 'sub' }, t().tabRecipes), el('div', { class: 'rlist' }, found.map(recipeRow)));
      box.replaceChildren(...(rows.length ? rows : [emptyNote(t().noResults)]));
    };
    fill();
    return [
      el('div', { class: 'hello' }, el('h1', {}, t().tabFoods)),
      el('input', { class: 'search', type: 'search', value: query, placeholder: t().search, 'aria-label': t().search, oninput: e => { query = e.target.value; fill(); } }),
      box
    ];
  };

  // Anel de progresso (só números, nunca texto do utilizador).
  const ring = (v, total) => {
    const C = 2 * Math.PI * 52, n = el('div', { class: 'ring', role: 'img', 'aria-label': `${v} / ${total}` });
    n.innerHTML = `<svg viewBox="0 0 120 120" width="128" height="128" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--track)" stroke-width="10"/><circle cx="60" cy="60" r="52" fill="none" stroke="var(--brand)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - v / total)}" transform="rotate(-90 60 60)"/></svg>`;
    n.append(el('div', { class: 'ringtxt' }, el('b', {}, String(v)), el('span', {}, `/ ${total}`)));
    return n;
  };

  const viewProgress = () => {
    const tried = new Set(state.log.map(e => e.food));
    const total = F.foods.length;
    const reactions = [...new Set(state.log.filter(e => e.reaction).map(e => e.food))].map(id => F.byId.get(id));
    const next = CFG.milestones.find(m => m > tried.size);
    const short = d => fmtDate(d, { day: 'numeric', month: 'short' });

    // Dias seguidos com registo, a contar de hoje (ou de ontem, se hoje ainda não houver nada).
    const days = new Set(state.log.map(e => e.date));
    const cursor = new Date(); if (!days.has(iso(cursor))) cursor.setDate(cursor.getDate() - 1);
    let streak = 0; while (days.has(iso(cursor))) { streak++; cursor.setDate(cursor.getDate() - 1); }

    // Alimentos cuja última vez foi "não gostou" e que não deram reação.
    const latest = new Map();
    for (const e of [...state.log].sort((a, b) => a.date.localeCompare(b.date))) latest.set(e.food, e);
    const retry = [...latest.values()].filter(e => e.like === -1 && !state.log.some(x => x.food === e.food && x.reaction)).map(e => F.byId.get(e.food));

    return [
      el('div', { class: 'card scard' },
        el('div', { class: 'ringrow' }, ring(tried.size, total),
          el('div', {},
            state.baby.name && el('p', { class: 'eyebrow' }, state.baby.name),
            el('h2', {}, t().foodsTried),
            el('p', { class: 'next' }, next ? t().nextMilestone(next) : t().allDone))),
        el('div', { class: 'medals' }, CFG.milestones.map(m => tried.size >= m
          ? el('button', { class: 'medal on', 'aria-label': t().certOpen(m), onclick: () => openMarco(m) }, String(m))
          : el('span', { class: 'medal' }, String(m)))),
        tried.size > 0 && el('div', { class: 'btnrow', style: 'margin-top:14px' }, storyBtn(() => storyCanvas({ kicker: t().storyKicker, big: tried.size, line: t().storyLine(tried.size),
          when: fmtDate(todayIso(), { day: 'numeric', month: 'long', year: 'numeric' }) }), `petit-nuvem-story-${tried.size}.jpg`, 'ghost')),
        tried.size > 0 && storyNote()),
      el('div', { class: 'stats' }, [[state.log.length, t().statLogs], [streak, t().statStreak], [days.size, t().statDays]].map(([n, label]) =>
        el('div', { class: 'card stat' }, el('b', {}, String(n)), el('span', {}, label(n))))),
      state.log.length > 0 && el('button', { class: 'ghost', onclick: () => openWeek(todayIso()) }, t().weekLast),
      el('button', { class: 'ghost', onclick: () => { tab = 'path'; render(); window.scrollTo(0, 0); } }, t().pathTitle),
      el('button', { class: 'ghost withtag', onclick: gate('report', () => { tab = 'report'; render(); window.scrollTo(0, 0); }) }, t().reportOpen, gtag('report')),
      el('div', { class: 'card' }, el('h2', {}, t().byCategory), F.categories.map(c => {
        const all = F.foods.filter(x => x.cat === c), done = all.filter(x => tried.has(x.id)).length;
        return [el('div', { class: 'row' }, el('span', {}, t().cat[c]), el('span', { class: 'muted' }, `${done} / ${all.length}`)),
          el('div', { class: 'bar' }, el('i', { style: `width:${done / all.length * 100}%` }))];
      })),
      el('div', { class: 'card' }, el('h2', {}, t().allergensTitle), el('div', { class: 'alist' }, F.allergens.map(a => {
        const hits = state.log.filter(e => F.byId.get(e.food).allergen === a);
        const last = hits.reduce((m, e) => e.date > m ? e.date : m, '');
        return el('div', { class: hits.length ? 'done' : '' }, t().allergenName[a],
          el('small', {}, hits.length ? `${t().lastOffered(short(last))} · ${hits.length}×` : t().pending));
      })), el('p', { class: 'fine', style: 'margin-top:12px' }, t().allergenKeep),
        el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: () => { tab = 'allergens'; render(); window.scrollTo(0, 0); } }, t().algOpen))),
      retry.length ? el('div', { class: 'card' }, el('h2', {}, t().retryTitle),
        el('div', { class: 'pills' }, retry.map(x => el('button', { class: 'chip', onclick: () => openFoodDetail(x) }, fname(x)))),
        el('p', { class: 'fine', style: 'margin-top:12px' }, t().retryNote)) : null,
      el('div', { class: 'card' }, el('h2', {}, t().reactionsTitle),
        reactions.length ? [el('div', { class: 'pills' }, reactions.map(x => el('button', { class: 'chip', onclick: () => openFoodDetail(x) }, fname(x)))),
          el('p', { class: 'info' }, t().reactionAdvice)] : el('p', { class: 'muted' }, t().noReactions))
    ];
  };

  const viewSettings = () => {
    const file = el('input', { type: 'file', accept: '.zip,.json,application/zip,application/json', hidden: true, onchange: async e => {
      const f = e.target.files[0]; if (!f) return;
      try { const n = await importBackup(f); render(); toast(n ? t().importMedia(n) : t().importOk); }
      catch { toast(t().importFail); }
    } });
    return [
      el('div', { class: 'card' }, el('h2', {}, t().babies),
        babySwitch(),
        el('label', { class: 'field', style: state.babies.length > 1 ? '' : 'margin-top:0' }, t().babyName, el('input', { type: 'text', maxLength: 40, value: state.baby.name, autocomplete: 'off',
          onchange: e => { state.baby.name = e.target.value.trim(); save(); render(); } })),
        el('label', { class: 'field' }, t().birthDate, el('input', { type: 'date', value: state.baby.birth, max: todayIso(),
          onchange: e => { state.baby.birth = e.target.value; rstage = null; save(); } })),
        el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: openProfile }, t().profOpen)),
        el('div', { class: 'btnrow' },
          state.babies.length < 6 && el('button', { class: 'ghost withtag', onclick: premium(openAddBaby) }, t().addBaby, ptag()),
          state.babies.length > 1 && el('button', { class: 'danger', onclick: openRemoveBaby }, t().removeBaby))),
      el('div', { class: 'card' }, el('h2', {}, t().data), el('p', { class: 'muted' }, t().dataNote), el('p', { class: 'fine', style: 'margin-top:6px' }, t().backupNoAudio),
        el('p', { class: 'lastcopy' }, state.backupAt ? t().backupLast(longDay(state.backupAt)) : t().backupNever),
        el('div', { class: 'btnrow' },
          el('button', { class: 'ghost', onclick: doBackup }, t().exportData),
          el('button', { class: 'ghost', onclick: () => file.click() }, t().importData), file),
        el('div', { class: 'btnrow' }, el('button', { class: 'danger', onclick: () => openSheet(
          sheetHead('', t().clearData), el('p', { style: 'margin-top:10px' }, t().confirmClear),
          el('div', { class: 'btnrow' },
            el('button', { class: 'ghost', onclick: closeSheet }, t().cancel),
            el('button', { class: 'danger', onclick: () => { state.babies.forEach(b => b.journal.forEach(dropMedia)); state = clean({ lang: state.lang, onboarded: true }); save(); aiForget(); lsSet(AI_KEY, null); lsSet(ME_KEY, null); closeSheet(); render(); } }, t().clearData))
        ) }, t().clearData))),
      nuvemOn() && el('div', { class: 'card links nvsettings' }, el('h2', { class: 'cdsettingsh' }, t().nvCdSettings),
        el('button', { class: 'rowlink cdopen', onclick: () => openCaderno() }, icon('journal', 22),
          el('span', { class: 'rtxt' }, el('span', { class: 'rname' }, t().nvCdTitle), el('span', { class: 'muted' }, t().nvCdLead)), el('span', { class: 'chev', 'aria-hidden': 'true' }, '›'))),
      el('div', { class: 'card' }, el('h2', { onclick: nuvemTap }, t().aboutTitle),
        el('p', { class: 'muted' }, t().aboutText),
        el('p', { class: 'muted', style: 'margin-top:6px' }, CFG.content && CFG.content.reviewedBy ? t().aboutReviewed(CFG.content.reviewedBy, CFG.content.reviewedOn ? fmtDate(CFG.content.reviewedOn, { day: 'numeric', month: 'long', year: 'numeric' }) : '') : t().aboutNotReviewed),
        el('p', { class: 'muted', style: 'margin-top:6px' }, t().aboutSources(sourcesText())),
        // Atribuição pedida nos termos da xAI (27/10/2026) para criações do Grok.
        el('p', { class: 'fine', style: 'margin-top:6px' }, t().aboutArt)),
      el('div', { class: 'card' }, el('h2', {}, t().installTitle),
        isStandalone() ? el('p', { class: 'muted' }, t().installDone) : [
          el('p', { class: 'muted' }, t().installText),
          installEvt
            ? el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: () => { const e = installEvt; installEvt = null; e.prompt(); } }, t().installBtn))
            : isIos() ? el('ol', { class: 'installsteps' }, ...t().installIosSteps.map(x => el('li', {}, x))) : el('p', { class: 'fine', style: 'margin-top:6px' }, t().installAndroid)
        ]),
      musCard(),
      consentCard(),
      (window.DiaryLegal || {})[state.lang] ? el('div', { class: 'card' }, el('h2', {}, t().legalTitle), legalLinks()) : null,
      el('div', { class: 'card links' }, inviteRow('definicoes')),
      accountCard(),
      SUB.enabled && el('div', { class: 'card' }, el('h2', {}, t().subscription),
        el('p', { class: 'muted' }, !SUB.enforce ? t().subTest : entitled ? t().subActive : t().subFree),
        el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: openPaywall }, t().subSee))),
      el('p', { class: 'fine' }, t().disclaimer)
    ];
  };

  const langSelect = () => el('select', { 'aria-label': t().language, onchange: e => { state.lang = e.target.value; save(); render(); } },
    CFG.languages.map(l => el('option', { value: l, selected: l === state.lang }, I18N[l].langName)));

  let reportNotes = false;
  const viewReport = () => {
    const d = iso => fmtDate(iso, { day: 'numeric', month: 'short', year: 'numeric' });
    const byFood = new Map();
    for (const e of state.log) {
      const r = byFood.get(e.food) || { first: e.date, n: 0 };
      r.n++; if (e.date < r.first) r.first = e.date; byFood.set(e.food, r);
    }
    const tried = [...byFood].map(([id, r]) => ({ food: F.byId.get(id), ...r })).sort((a, b) => a.first.localeCompare(b.first));
    const reactions = state.log.filter(e => e.reaction).sort((a, b) => a.date.localeCompare(b.date));
    const age = ageMonths();
    // Notas do calendário e do diário do bebé: só entram se os pais o pedirem.
    const notes = reportNotes ? [
      ...Object.entries(state.baby.notes).map(([date, text]) => ({ date, text })),
      ...state.baby.journal.filter(e => e.book !== 'parents' && e.text).map(e => ({ date: e.date, text: (e.title ? e.title + ' ' : '') + e.text }))
    ].sort((a, b) => a.date.localeCompare(b.date)) : [];
    const table = (head, rows) => el('div', { class: 'scroll' }, el('table', {},
      el('thead', {}, el('tr', {}, head.map(([h, c]) => el('th', { class: c || '', scope: 'col' }, h)))),
      el('tbody', {}, rows.map(r => el('tr', {}, r.map((v, i) => el('td', { class: head[i][1] || '' }, v)))))));
    return [el('div', { class: 'report', style: 'display:flex;flex-direction:column;gap:14px' },
      el('button', { class: 'ghost noprint', style: 'align-self:flex-start', onclick: () => { tab = 'progress'; render(); } }, '‹ ' + t().reportBack),
      el('div', {},
        el('h1', {}, t().reportTitle),
        el('p', { class: 'muted' }, [state.baby.name, age !== null && t().reportAge(t().ageMonths(age)), t().reportDate(d(todayIso()))].filter(Boolean).join(' · '))),
      el('div', { class: 'card' }, el('h2', {}, `${tried.length} / ${F.foods.length} ${t().foodsTried}`),
        el('p', { class: 'muted' }, F.categories.map(c => `${t().cat[c]} ${tried.filter(x => x.food.cat === c).length}`).join(' · '))),
      el('div', { class: 'card' }, el('h2', {}, t().allergensTitle), table(
        [[t().reportAllergen], [t().reportFood], [t().reportFirst, 'n']],
        F.allergens.map(a => {
          const hits = tried.filter(x => x.food.allergen === a);
          return [t().allergenName[a], hits.length ? hits.map(x => fname(x.food)).join(', ') : '–', hits.length ? d(hits[0].first) : t().pending];
        }))),
      el('div', { class: 'card' }, el('h2', {}, t().reactionsTitle), reactions.length
        ? table([[t().reportDateCol], [t().reportFood], [t().reportNoteCol]], reactions.map(e => [d(e.date), fname(F.byId.get(e.food)), e.note || '–']))
        : el('p', { class: 'muted' }, t().noReactions)),
      el('div', { class: 'card' }, el('h2', {}, t().reportFoods), tried.length
        ? table([[t().reportFood], [t().reportFirst], [t().reportTimes, 'n']], tried.map(x => [fname(x.food), d(x.first), String(x.n)]))
        : el('p', { class: 'muted' }, t().reportNone)),
      el('label', { class: 'check noprint' }, el('input', { type: 'checkbox', checked: reportNotes, onchange: e => { reportNotes = e.target.checked; render(); } }), t().reportNotesToggle),
      reportNotes && el('div', { class: 'card' }, el('h2', {}, t().reportNotes), notes.length
        ? table([[t().reportDateCol], [t().reportNoteCol]], notes.map(n => [d(n.date), n.text]))
        : el('p', { class: 'muted' }, t().reportNotesNone)),
      el('p', { class: 'fine' }, t().disclaimer),
      el('button', { class: 'primary noprint', onclick: () => window.print() }, t().reportPrint))];
  };

  // Boas-vindas em passos curtos: uma pergunta por ecrã.
  let obStep = 0, obNews = false, obTimer = 0;
  const viewWelcome = () => {
    // O passo da conta só existe se a conta estiver ligada em config.js.
    const OB_STEPS = accOn() ? 9 : 8, accStep = accOn() && obStep === 7;
    clearTimeout(obTimer);
    const go = n => { obStep = Math.max(0, Math.min(OB_STEPS - 1, obStep + n)); save(); render(); window.scrollTo(0, 0); };
    const bar = el('div', { class: 'obbar', role: 'img', 'aria-label': t().stepOf(obStep + 1, OB_STEPS) }, Array.from({ length: OB_STEPS }, (_, i) => el('i', { class: i < obStep ? 'done' : i === obStep ? 'now' : '' })));
    const nav = (nextLabel, onNext, disabled) => el('div', { class: 'obnav' },
      obStep > 0 ? el('button', { class: 'ghost', onclick: () => go(obStep === 6 ? -2 : -1) }, t().back) : null,
      el('button', { class: 'primary', disabled: !!disabled, onclick: onNext || (() => go(1)) }, nextLabel || t().next));
    // A nuvem acompanha o arranque: pequena ao lado das perguntas, maior enquanto «cria o plano».
    const host = (mood, cls) => { const n = nuvemArt(); n.dataset.mood = mood || 'idle'; return el('div', { class: 'obhost ' + (cls || ''), 'aria-hidden': 'true' }, n); };
    let body;
    if (obStep === 0) body = [
      el('img', { class: 'obart', src: 'img/diario.jpg', alt: '', width: 960, height: 640 }),
      el('h1', {}, t().obTitle), el('p', { class: 'lead' }, t().obLead),
      nav(t().obYes),
      el('ul', { class: 'points' }, t().obPoints.map(x => el('li', {}, icon('check', 16), el('span', {}, x))))];
    else if (obStep === 1) body = [
      host('idle'), el('h1', {}, t().obQ1), el('p', { class: 'lead' }, t().obQ1Hint),
      el('div', { class: 'obopts' }, GOALS.map(g => el('button', { class: 'obopt', 'aria-pressed': String(state.goals.includes(g)), onclick: ev => {
        state.goals = state.goals.includes(g) ? state.goals.filter(x => x !== g) : [...state.goals, g];
        ev.currentTarget.setAttribute('aria-pressed', String(state.goals.includes(g))); save();
      } }, el('span', {}, el('b', {}, t().goals[g][0]), el('span', { class: 'muted' }, t().goals[g][1])), el('span', { class: 'obtick', 'aria-hidden': 'true' }, icon('check', 16))))),
      nav()];
    else if (obStep === 2) body = [
      host('listen'), el('h1', {}, t().obQ2), el('p', { class: 'lead' }, t().obQ2Hint),
      el('div', { class: 'obopts' }, [[true, t().yes], [false, t().notYet]].map(([v, label]) => el('button', { class: 'obopt big', 'aria-pressed': String(state.started === v),
        onclick: () => { state.started = v; go(1); } }, el('span', {}, el('b', {}, label)), el('span', { class: 'obtick', 'aria-hidden': 'true' }, icon('check', 16))))),
      nav(t().next, null, state.started === null)];
    else if (obStep === 3) body = [
      host('idle'), el('h1', {}, t().obQm), el('p', { class: 'lead' }, t().obQmHint),
      el('div', { class: 'obopts' }, METHODS.map(m => el('button', { class: 'obopt', 'aria-pressed': String(state.baby.method === m),
        onclick: () => { state.baby.method = m; go(1); } }, el('span', {}, el('b', {}, t().methods[m][0]), el('span', { class: 'muted' }, t().methods[m][1])), el('span', { class: 'obtick', 'aria-hidden': 'true' }, icon('check', 16))))),
      nav(t().next, null, !state.baby.method)];
    else if (obStep === 4) body = [
      host('care'), el('h1', {}, t().obQ3), el('p', { class: 'lead' }, t().obQ3Hint),
      el('div', { class: 'card' },
        el('label', { class: 'field' }, t().babyName, el('input', { type: 'text', maxLength: 40, value: state.baby.name, autocomplete: 'off',
          oninput: e => { state.baby.name = e.target.value.trim(); save(); } })),
        el('label', { class: 'field' }, t().birthDate, el('input', { type: 'date', value: state.baby.birth, max: todayIso(),
          onchange: e => { state.baby.birth = e.target.value; save(); } }))),
      nav()];
    else if (obStep === 5) {
      // Pausa curta "a criar o plano": avança sozinha para o plano pronto.
      obTimer = setTimeout(() => { if (!state.onboarded && obStep === 5) go(1); }, 2600);
      body = [el('div', { class: 'obmake', role: 'status' },
        host('think', 'big'),
        el('h1', {}, t().obMaking(state.baby.name)),
        el('ul', { class: 'points' }, t().obMakingSteps.map((x, i) => el('li', { style: `animation-delay:${i * .7}s` }, icon('check', 16), el('span', {}, x)))))];
    }
    else if (obStep === 6) {
      // Plano pronto: a 1.ª semana do percurso guiado e o primeiro alergénio.
      const P = buildPath(), w1 = P.weeks[0] || [];
      const wa = P.weeks.findIndex(w => w.some(x => x.allergen)), fa = wa < 0 ? null : P.weeks[wa].find(x => x.allergen);
      body = [
        host('happy'), el('h1', {}, t().obPlanTitle(state.baby.name)), el('p', { class: 'lead' }, t().obPlanLead(w1.length)),
        el('div', { class: 'card' }, el('ol', { class: 'obplan' }, w1.map(x => el('li', {}, fname(x)))),
          fa && el('p', { class: 'info', style: 'margin-top:12px' }, t().obPlanAlg(wa + 1, t().allergenName[fa.allergen]))),
        el('p', { class: 'fine' }, t().obPlanFine),
        nav(t().obPlanCta)];
    }
    else if (accStep) body = signedIn() ? [
      el('h1', {}, t().accStepTitle), el('p', { class: 'lead' }, t().accAs(acc.email || '')),
      entitled && el('p', { class: 'lead' }, t().accPremiumOn),
      nav()] : [
      el('h1', {}, t().accStepTitle), el('p', { class: 'lead' }, t().accStepLead),
      el('div', { class: 'card' }, newsBox(obNews, e => { obNews = e.target.checked; })),
      el('div', { class: 'obnav' }, el('button', { class: 'ghost', onclick: () => go(-1) }, t().back),
        el('button', { class: 'primary', onclick: () => accSignIn({ news: obNews, ob: obStep + 1 }).catch(() => toast(t().accFail)) }, t().accSignIn)),
      // A conta nunca é obrigatória.
      el('button', { class: 'linkish', style: 'align-self:center', onclick: () => { state.inviteAt = Date.now(); go(1); } }, t().accSkip)];
    else {
      const start = nav(t().obStart, () => { state.onboarded = true; if (!state.since) state.since = todayIso(); obStep = 0; save(); render(); window.scrollTo(0, 0); }, true);
      body = [
        host('idle'), el('h1', {}, t().obQ4),
        el('div', { class: 'card' }, el('p', { class: 'muted' }, t().disclaimer),
          el('label', { class: 'check' }, el('input', { type: 'checkbox', onchange: e => { start.querySelector('.primary').disabled = !e.target.checked; } }), t().obAccept)),
        el('p', { class: 'fine' }, t().obPrivacy), legalLinks(), start];
    }
    return [el('div', { class: 'welcome', style: 'display:flex;flex-direction:column' }, bar, body)];
  };

  // Cartão "Para começar" no ecrã Hoje, feito a partir das respostas das boas-vindas.
  const startCard = () => {
    if (state.hideStart || state.log.length >= 3) return null;
    const guides = (window.DiaryGuides || {})[state.lang] || [], guide = id => guides.find(g => g.id === id);
    const goTab = id => () => { tab = id; render(); window.scrollTo(0, 0); };
    const links = [], add = (label, fn) => { if (label && !links.some(x => x[0] === label)) links.push([label, fn]); };
    const g = state.goals.length ? state.goals : ['browse'];
    if (state.started === false && guide('ready')) add(guide('ready').title, () => openGuide(guide('ready')));
    if (g.includes('safe')) { if (guide('gagging')) add(guide('gagging').title, () => openGuide(guide('gagging'))); if (guide('textures')) add(guide('textures').title, () => openGuide(guide('textures'))); }
    if (g.includes('allergens')) add(t().algTitle, goTab('allergens'));
    if (g.includes('what') || g.includes('browse')) add(t().startFoods, goTab('foods'));
    if (g.includes('meals') && hasRecipes()) add(t().tabRecipes, goTab('recipes'));
    if (state.started !== false) add(t().startLog, () => openPicker(todayIso()));
    add(t().pathTitle, goTab('path'));
    if (!state.baby.avoid.length && !state.baby.diet && !state.baby.eczema && !state.baby.premature) add(t().startProfile, openProfile);
    return el('div', { class: 'card startcard' },
      el('div', { class: 'alghead' }, el('h2', {}, t().startTitle), el('button', { class: 'linkish', onclick: () => { state.hideStart = true; save(); render(); } }, t().startHide)),
      el('div', { class: 'startlinks' }, links.slice(0, 5).map(([label, fn]) => el('button', { class: 'startlink', onclick: fn }, el('span', {}, label), el('span', { 'aria-hidden': 'true' }, '›')))));
  };

  // Cartão no Hoje para quem usa a app sem conta: a partir do dia seguinte ao primeiro registo, no máximo de 14 em 14 dias.
  const syncCard = () => {
    if (!accOn() || signedIn() || !state.onboarded || !recordCount() || Date.now() - state.syncAsk < 14 * 864e5) return null;
    const first = firstRecord();
    if (!first || first >= parse(todayIso()).getTime()) return null;
    return el('div', { class: 'card synccard' }, el('h2', {}, t().syncCardTitle), el('p', { class: 'muted' }, t().syncCardLead),
      el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: () => accSignIn({}).catch(() => toast(t().accFail)) }, t().accSignIn)),
      el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: () => { state.syncAsk = Date.now(); save(); render(); } }, t().accLater)));
  };

  // ---------- shell ----------
  let shown = '';
  const TAB_LABEL = { today: 'tabToday', progress: 'tabProgress' };
  // Perfil do bebé (opcional).
  const openProfile = () => {
    const b = state.baby, changed = () => { save(); openProfile(); render(); };
    const chip = (label, on, fn) => el('button', { class: 'chip', 'aria-pressed': String(!!on), onclick: () => { fn(); changed(); } }, label);
    const tick = (label, key, note) => [el('label', { class: 'check' }, el('input', { type: 'checkbox', checked: b[key], onchange: e => { b[key] = e.target.checked; changed(); } }), label),
      b[key] && el('p', { class: 'info' }, note)];
    openSheet(sheetHead('', t().profTitle), el('p', { class: 'muted' }, t().profHint),
      el('h3', { class: 'sub' }, t().obQm), el('div', { class: 'chips', style: 'margin-top:8px' }, METHODS.map(m => chip(t().methods[m][0], b.method === m, () => { b.method = b.method === m ? '' : m; }))),
      el('h3', { class: 'sub' }, t().profAvoid), el('p', { class: 'fine' }, t().profAvoidHint),
      el('div', { class: 'chips', style: 'margin-top:8px' }, F.allergens.map(a => chip(t().allergenName[a], b.avoid.includes(a), () => { b.avoid = b.avoid.includes(a) ? b.avoid.filter(x => x !== a) : [...b.avoid, a]; }))),
      el('h3', { class: 'sub' }, t().profDiet),
      el('div', { class: 'chips', style: 'margin-top:8px' }, [['', 'none'], ['veg', 'veg'], ['vegan', 'vegan']].map(([v, k]) => chip(t().diets[k], b.diet === v, () => { b.diet = v; }))),
      b.diet === 'vegan' && el('p', { class: 'info' }, t().profVeganNote),
      tick(t().profEczema, 'eczema', t().profEczemaNote),
      tick(t().profPremature, 'premature', t().profPrematureNote),
      el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: closeSheet }, t().done || t().close)));
  };

  // Plano guiado: semanas com os alimentos a provar.
  let openWeeks = null;
  const viewPath = () => {
    const P = buildPath();
    if (!openWeeks) openWeeks = new Set([Math.max(0, P.cur)]);
    const section = (key, title, foods, isNow, lock) => {
      const done = foods.filter(x => P.tried.has(x.id)).length, open = openWeeks.has(key) && !lock;
      return el('section', { class: 'cat' + (open ? ' open' : '') + (isNow ? ' nowweek' : '') },
        el('button', { class: 'cathead', 'aria-expanded': String(open), onclick: () => { if (lock) return openPaywall(); openWeeks.has(key) ? openWeeks.delete(key) : openWeeks.add(key); render(); } },
          el('span', { class: 'catname' }, title, isNow && el('span', { class: 'badge nutri', style: 'margin-left:8px' }, t().pathNow), lock && el('span', { style: 'margin-left:8px' }, ptag())),
          el('span', { class: 'catcount' }, `${done} / ${foods.length}`),
          el('span', { class: 'chev', 'aria-hidden': 'true' }, '›'),
          el('span', { class: 'bar' }, el('i', { style: `width:${foods.length ? done / foods.length * 100 : 0}%` }))),
        open && el('div', { class: 'tiles' }, foods.map(foodTile)),
        open && foods.some(x => x.allergen) && el('p', { class: 'legend' }, el('i', {}), t().allergenBadge));
    };
    return [
      goBack('today'),
      el('div', { class: 'hello' }, el('h1', {}, t().pathTitle), el('p', { class: 'muted', style: 'margin-top:6px' }, t().pathIntro(PLAN.perWeek))),
      el('div', { class: 'card' }, el('div', { class: 'row' }, el('b', {}, P.cur < 0 ? t().pathDone : t().pathWeekN(P.cur + 1)), el('span', { class: 'muted' }, t().pathCount(P.done, P.total))),
        el('div', { class: 'bar' }, el('i', { style: `width:${P.total ? P.done / P.total * 100 : 0}%` })),
        el('p', { class: 'fine', style: 'margin-top:12px' }, t().pathNote),
        state.baby.eczema && el('p', { class: 'info' }, t().profEczemaNote),
        state.baby.premature && el('p', { class: 'info' }, t().profPrematureNote),
        P.excluded ? el('p', { class: 'fine', style: 'margin-top:10px' }, t().pathExcluded(P.excluded)) : null,
        el('button', { class: 'linkish', onclick: openProfile }, t().profOpen)),
      el('div', { class: 'cats' }, P.weeks.map((w, i) => section(i, t().pathWeekN(i + 1), w, i === P.cur, i >= PLAN.freeWeeks && !isPremium())),
        P.late.length ? section('late', t().pathLate, P.late, false, false) : null)
    ];
  };

  const EXTRA = { path: [viewPath, 'today', 'pathTitle'], report: [viewReport, 'progress', 'reportOpen'], allergens: [viewAllergens, 'progress', 'algTitle'], guides: [viewGuides, 'today', 'guidesTitle'], journal: [viewJournal, 'today', 'journalTitle'], jbook: [viewJBook, 'today', 'jExportTitle'] };
  const ALL_TABS = [['today', 'tabToday', viewToday], ['foods', 'tabFoods', viewFoods], ['recipes', 'tabRecipes', viewRecipes], ['progress', 'tabProgress', viewProgress], ['settings', 'tabSettings', viewSettings]];
  let TABS = ALL_TABS;
  // ---------- marcos dos alimentos: celebração, certificado e prémio da loja ----------
  const RW = Object.assign({ codesLive: false, shop: '', codes: {}, percent: {}, minOrder: 0 }, CFG.rewards);
  const RR = Object.assign({ newPerDay: 3, lateDays: 2, minDays: {} }, RW.rules);
  // Contagem para os prémios da loja (contra registos feitos de uma vez só para ganhar o código).
  // A hora em que cada registo foi criado está no início do id (Date.now em base 36).
  const created = e => { const n = parseInt(String(e.id).slice(0, 8), 36); return n > 1.5e12 && n < 4e12 ? n : 0; };
  const rewardStats = () => {
    const ok = state.log.filter(e => {
      if (!MEALS.includes(e.meal)) return false;
      const c = created(e); if (!c) return false;
      const lag = (parse(iso(new Date(c))) - parse(e.date)) / 864e5;
      return lag >= 0 && lag <= RR.lateDays;
    }).sort((a, b) => a.date.localeCompare(b.date) || created(a) - created(b));
    const seen = new Set(), perDay = {};
    for (const e of ok) { if (seen.has(e.food) || (perDay[e.date] || 0) >= RR.newPerDay) continue; seen.add(e.food); perDay[e.date] = (perDay[e.date] || 0) + 1; }
    return { count: seen.size, first: ok.length ? Math.min(...ok.map(created)) : 0 };
  };
  const prizeFrom = (m, st) => st.first ? st.first + (RR.minDays[m] || 0) * 864e5 : 0;
  const prizeReady = (m, st = rewardStats()) => !!(RW.codesLive && RW.codes[m]) && st.count >= m && Date.now() >= prizeFrom(m, st);
  const triedCount = () => new Set(state.log.map(e => e.food)).size;
  // Dia em que o bebé chegou ao marco (o dia do m-ésimo alimento novo).
  const marcoDate = m => {
    const seen = new Set();
    for (const e of [...state.log].sort((a, b) => a.date.localeCompare(b.date))) { seen.add(e.food); if (seen.size >= m) return parse(e.date); }
    return new Date();
  };
  const certCanvas = async m => {
    try { await Promise.all(['700 64px Manrope', '400 40px "DM Sans"', '600 72px Caveat'].map(f => document.fonts.load(f))); } catch { /* usa a letra do sistema */ }
    const W = 1080, H = 1350, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d');
    x.fillStyle = '#faf6f2'; x.fillRect(0, 0, W, H);
    const cloud = (cx, cy, k, a) => { x.save(); x.globalAlpha = a; x.fillStyle = '#fff'; x.beginPath();
      [[0, 0, 70], [-75, 20, 50], [80, 18, 55], [-30, -40, 55], [40, -35, 50]].forEach(([dx, dy, r]) => { x.moveTo(cx + dx * k + r * k, cy + dy * k); x.arc(cx + dx * k, cy + dy * k, r * k, 0, Math.PI * 2); });
      x.fill(); x.restore(); };
    cloud(900, 330, 1, .9); cloud(860, 1130, 1.2, .9); cloud(200, 1180, .8, .8);
    // A nuvem da app, contente, no topo (corpo + cara, como no ecrã). Se as imagens falharem, o certificado sai sem ela.
    try {
      const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
      const [body, face] = await Promise.all([load('img/nuvem.webp'), load('img/nuvem-happy.webp')]);
      const w = 250, h = w * body.height / body.width, bx = (W - w) / 2, by = 80;
      x.drawImage(body, bx, by, w, h); x.drawImage(face, bx + w * .1599, by + h * .2909, w * .635, w * .635 * face.height / face.width);
    } catch { cloud(W / 2, 200, 1.2, 1); }
    x.strokeStyle = '#d9c6b8'; x.lineWidth = 4; x.setLineDash([14, 12]); x.strokeRect(60, 60, W - 120, H - 120); x.setLineDash([]);
    x.textAlign = 'center'; x.fillStyle = '#a8552e'; x.font = '700 34px Manrope'; x.fillText(t().certKicker.toUpperCase(), W / 2, 360);
    x.fillStyle = '#3b2e28'; x.font = '800 260px Manrope'; x.fillText(String(m), W / 2, 640);
    x.font = '700 64px Manrope'; x.fillText(t().certFoods, W / 2, 740);
    const who = state.baby.name || t().babyDefault;
    x.fillStyle = '#6b5246'; x.font = '600 96px Caveat'; x.fillText(who, W / 2, 900);
    x.fillStyle = '#77675f'; x.font = '400 38px "DM Sans"';
    x.fillText(new Intl.DateTimeFormat(state.lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(marcoDate(m)), W / 2, 980);
    x.fillStyle = '#6b5246'; x.font = '700 40px Manrope'; x.fillText('Petit Nuvem', W / 2, 1180);
    x.fillStyle = '#77675f'; x.font = '400 30px "DM Sans"'; x.fillText('app.petitnuvem.com', W / 2, 1230);
    return c;
  };
  // Imagem para as stories do Instagram (1080×1920): a nuvem contente, a conquista do bebé, @petitnuvem_store e o site.
  // big = número grande; line = texto por baixo; kicker = texto pequeno por cima; when = data.
  const IG = '@petitnuvem_store';
  const storyCanvas = async ({ kicker, big, line, when, extra }) => {
    try { await Promise.all(['800 64px Manrope', '400 40px "DM Sans"', '600 72px Caveat'].map(f => document.fonts.load(f))); } catch { /* letra do sistema */ }
    const W = 1080, H = 1920, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#e9f0fa'); g.addColorStop(.62, '#faf6f2'); g.addColorStop(1, '#f3ebe2');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    const puff = (cx, cy, k, a) => { x.save(); x.globalAlpha = a; x.fillStyle = '#fff'; x.beginPath();
      [[0, 0, 70], [-75, 20, 50], [80, 18, 55], [-30, -40, 55], [40, -35, 50]].forEach(([dx, dy, r]) => { x.moveTo(cx + dx * k + r * k, cy + dy * k); x.arc(cx + dx * k, cy + dy * k, r * k, 0, Math.PI * 2); });
      x.fill(); x.restore(); };
    puff(150, 260, .9, .8); puff(940, 420, 1.1, .8); puff(880, 1500, .9, .6);
    try {
      const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
      const [body, face] = await Promise.all([load('img/nuvem.webp'), load('img/nuvem-happy.webp')]);
      const w = 520, h = w * body.height / body.width, bx = (W - w) / 2, by = 250;
      x.fillStyle = 'rgba(60,40,30,.10)'; x.beginPath(); x.ellipse(W / 2, by + h + 20, w * .3, 18, 0, 0, Math.PI * 2); x.fill();
      x.drawImage(body, bx, by, w, h); x.drawImage(face, bx + w * .1599, by + h * .2909, w * .635, w * .635 * face.height / face.width);
    } catch { puff(W / 2, 480, 2, 1); }
    x.textAlign = 'center';
    x.fillStyle = '#a8552e'; x.font = '700 40px Manrope'; x.fillText(kicker.toUpperCase(), W / 2, 920);
    x.fillStyle = '#3b2e28'; x.font = '800 300px Manrope'; x.fillText(String(big), W / 2, 1220);
    x.font = '700 72px Manrope'; x.fillText(line, W / 2, 1330);
    const up = extra ? 30 : 0; // com uma linha a mais, o nome e a data sobem um pouco
    x.fillStyle = '#6b5246'; x.font = '600 110px Caveat'; x.fillText(state.baby.name || t().babyDefault, W / 2, 1490 - up);
    if (when) { x.fillStyle = '#77675f'; x.font = '400 40px "DM Sans"'; x.fillText(when, W / 2, 1565 - up); }
    if (extra) { x.fillStyle = '#a8552e'; x.font = '600 40px "DM Sans"'; x.fillText(extra, W / 2, 1590); }
    x.fillStyle = '#6b5246'; x.font = '700 48px Manrope'; x.fillText('Petit Nuvem · ' + IG, W / 2, 1675);
    x.fillStyle = '#77675f'; x.font = '400 36px "DM Sans"'; x.fillText('app.petitnuvem.com', W / 2, 1728);
    return c;
  };
  // Partilhar nas stories: abre a partilha do telemóvel com a imagem (o Instagram aparece nas opções).
  // Sem partilha de ficheiros (browser de computador), guarda a imagem e explica como publicar.
  const shareStory = async (c, name) => {
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .92));
    const file = typeof File === 'function' ? new File([blob], name, { type: 'image/jpeg' }) : null;
    if (file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text: t().storyText(IG) }); } catch { /* cancelou */ }
      return;
    }
    downloadBlob(blob, name); toast(t().storySaved);
  };
  const storyBtn = (make, name, cls) => el('button', { class: cls || 'primary', onclick: async e => {
    const b = e.currentTarget; b.disabled = true;
    try { await shareStory(await make(), name); } finally { b.disabled = false; }
  } }, t().storyShare);
  const storyNote = () => el('p', { class: 'fine', style: 'text-align:center;margin-top:6px' }, t().storyInvite(IG));
  // Festa: confetes leves (só transform e opacidade) quando se chega a um marco novo; com «reduzir movimento», nada.
  const confetti = () => {
    if (CALM) return;
    const box = el('div', { class: 'confetti', 'aria-hidden': 'true' });
    const cols = ['#d9a441', '#9fc0e6', '#e8a9a0', '#a8c49a', '#f2d16b'];
    for (let i = 0; i < 36; i++) {
      const p = el('i', {});
      p.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};--dx:${Math.round((Math.random() - .5) * 120)}px;--r:${Math.round(Math.random() * 720 - 360)}deg;animation-delay:${Math.round(Math.random() * 350)}ms;animation-duration:${1400 + Math.round(Math.random() * 900)}ms`;
      box.append(p);
    }
    document.body.append(box); setTimeout(() => box.remove(), 2800);
    if (dock && dock.isConnected) { setMood(dock.firstChild, 'happy', 2400); nvGesture(dock.firstChild, 'hop'); }
  };
  const openMarco = async (m, party) => {
    if (party) confetti();
    const c = await certCanvas(m), url = c.toDataURL('image/jpeg', .9);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)), name = `petit-nuvem-${m}-alimentos.jpg`;
    const file = typeof File === 'function' ? new File([blob], name, { type: 'image/jpeg' }) : null;
    const canShare = !!file && !!navigator.share && !!navigator.canShare && navigator.canShare({ files: [file] });
    const code = RW.codesLive && RW.codes[m], st = rewardStats(), ready = prizeReady(m, st);
    if (ready && signedIn() && !state.baby.prizes.includes(m)) { state.baby.prizes = [...state.baby.prizes, m]; save(); }
    const longDate = ms => new Intl.DateTimeFormat(state.lang, { day: 'numeric', month: 'long' }).format(new Date(ms));
    openSheet(sheetHead('', t().marcoTitle(m)),
      el('p', { class: 'muted' }, t().marcoLead(state.baby.name, m)),
      el('img', { class: 'cert', src: url, alt: t().certAlt(m), width: 1080, height: 1350 }),
      el('div', { class: 'btnrow' }, storyBtn(() => storyCanvas({ kicker: t().storyMarco, big: m, line: t().certFoods,
        when: new Intl.DateTimeFormat(state.lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(marcoDate(m)) }), `petit-nuvem-story-${m}.jpg`)),
      storyNote(),
      el('div', { class: 'btnrow' }, canShare
        ? el('button', { class: 'ghost', onclick: () => navigator.share({ files: [file], title: t().marcoTitle(m) }).catch(() => {}) }, t().certShare)
        : el('button', { class: 'ghost', onclick: () => downloadBlob(blob, name) }, t().certSave)),
      el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: () => invite('marco') }, t().inviteBtn)),
      !code ? null : ready && signedIn() ? el('div', { class: 'card reward' },
        el('p', { class: 'eyebrow' }, t().rewardKicker),
        el('p', {}, t().rewardText(RW.percent[m])),
        el('p', { class: 'rcode' }, code),
        el('p', { class: 'fine' }, t().rewardFine(RW.minOrder)),
        el('div', { class: 'btnrow' }, el('a', { class: 'ghost btnlink', href: `${RW.shop}/discount/${encodeURIComponent(code)}`, target: '_blank', rel: 'noopener' }, t().rewardShop)))
        : ready ? el('div', { class: 'card reward' },
          el('p', { class: 'eyebrow' }, t().rewardKicker), el('p', {}, t().rewardLogin),
          accOn() ? el('div', { class: 'btnrow' }, el('button', { class: 'primary', onclick: () => accSignIn().catch(() => toast(t().accFail)) }, t().rewardLoginBtn)) : null)
        : el('div', { class: 'card reward' }, el('p', { class: 'eyebrow' }, t().rewardKicker),
          el('p', { class: 'muted' }, st.count >= m ? t().rewardWaitDate(longDate(prizeFrom(m, st))) : t().rewardWaitCount(RR.newPerDay, RR.lateDays))),
      el('div', { class: 'btnrow' }, el('button', { class: 'ghost', onclick: closeSheet }, t().close)));
  };
  // Celebra uma vez cada marco novo. Quem já tinha passado marcos antes desta versão não recebe a celebração dos antigos.
  const checkMarcos = () => {
    const b = state.baby, n = triedCount(), reached = CFG.milestones.filter(m => n >= m);
    if (b.marcos === null) { b.marcos = reached; save(); return; }
    const fresh = reached.filter(m => !b.marcos.includes(m));
    if (sheetShown()) return;
    if (fresh.length) { b.marcos = [...b.marcos, ...fresh]; save(); openMarco(fresh[fresh.length - 1], true); return; }
    // Prémio que ficou disponível depois do marco (passou o tempo mínimo, ou a pessoa iniciou sessão): mostra-o uma vez.
    if (RW.codesLive && signedIn()) {
      const st = rewardStats(), due = b.marcos.filter(m => RW.codes[m] && !b.prizes.includes(m) && prizeReady(m, st));
      if (due.length) openMarco(due[due.length - 1], true);
    }
  };
  const drawTabs = current => {
    const dots = state.onboarded ? dotReasons() : {};
    if (dots[current]) { dotSeen(current); delete dots[current]; }
    appBadge(Object.keys(dots).filter(id => TABS.some(x => x[0] === id)).length);
    $('tabs').replaceChildren(...TABS.map(([id, key]) => el('button', { 'aria-current': current === id ? 'page' : null,
      'aria-label': dots[id] ? `${t()[key]}, ${t().dotHint}` : null,
      onclick: () => { tab = id; render(); window.scrollTo(0, 0); } }, icon(id), t()[key], dots[id] && el('span', { class: 'tdot', 'aria-hidden': 'true' }))));
  };
  const render = () => {
    const welcome = !state.onboarded;
    TABS = ALL_TABS.filter(x => x[0] !== 'recipes' || hasRecipes());
    if (tab === 'recipes' && !hasRecipes()) tab = 'today';
    document.documentElement.lang = state.lang;
    document.title = welcome || tab === 'today' ? CFG.brand.name : `${t()[EXTRA[tab] ? EXTRA[tab][2] : TABS.find(x => x[0] === tab)[1]]} · ${CFG.brand.name}`;
    $('langQuick').replaceWith(Object.assign(langSelect(), { id: 'langQuick' }));
    document.body.classList.toggle('bare', welcome);
    $('tabs').hidden = welcome;
    const current = EXTRA[tab] ? EXTRA[tab][1] : tab;
    drawTabs(current);
    const view = welcome ? viewWelcome : EXTRA[tab] ? EXTRA[tab][0] : TABS.find(x => x[0] === tab)[2];
    const main = $('view'), key = welcome ? 'welcome' : tab;
    main.replaceChildren(...view().flat(Infinity).filter(Boolean));
    document.body.classList.toggle('onetela', key === 'today');
    liveSync(key === 'today');
    if ($('isleWorld')) worldBuild(); else worldOff();
    if (key !== shown) {
      if (shown && window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: '/' + key, title: key, event: false });
      shown = key; main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter');
    }
    if (!welcome) checkMarcos();
    nuvemSync();
    consentBar();
  };
  // Marca: tenta a imagem do logótipo; se falhar fica a nuvem com o nome.
  $('brandName').textContent = CFG.brand.name;
  if (CFG.brand.url) $('brandLink').href = CFG.brand.url;
  if (CFG.brand.logo) {
    const img = $('brandLogo');
    img.alt = CFG.brand.name;
    img.onload = () => document.body.classList.add('haslogo');
    img.src = CFG.brand.logo;
  }
  if (state.onboarded && !state.since) { state.since = todayIso(); save(); } // quem já usava a app: os 7 dias contam a partir de agora
  document.addEventListener('visibilitychange', () => {
    if (!state.onboarded) return;
    if (document.visibilityState === 'visible') { drawTabs(EXTRA[tab] ? EXTRA[tab][1] : tab); afterBuy(); }
    else appBadge(Object.keys(dotReasons()).filter(id => TABS.some(x => x[0] === id)).length);
  });
  render();
  pixLoad();
  Promise.resolve(accInit()).catch(() => {}).then(backupRemind).then(() => state.onboarded && afterBuy());
  window.addEventListener('pageshow', e => { if (e.persisted && state.onboarded) afterBuy(); });

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
