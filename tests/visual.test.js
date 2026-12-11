// Visual 2.0: o topo do «Hoje» (céu, nuvem, frase do dia, relance e registo à mão), a Gilda Display e o modo escuro.
// «Hoje» numa só tela (sem deslizar) e nenhuma fila a deslizar de lado em toda a app.
// O céu que cresce: estrelas por alimento novo, elementos por marco, nunca murcha.
const { open, state, sheet, saved, ok } = require('./lib');

module.exports = async ({ browser, base }) => {
  // Português: a nuvem e a frase do dia no topo; a nuvem do canto espera e volta ao deslizar.
  const p = await open(browser, base, { st: state({}, 3) });
  ok(await p.locator('.sky .hello h1').count() === 1, 'o «Hoje» abre com o topo novo');
  const font = await p.evaluate(async () => { await document.fonts.ready; return { ok: document.fonts.check('20px "Gilda Display"'), h1: getComputedStyle(document.querySelector('.sky h1')).fontFamily }; });
  ok(font.ok && /Gilda Display/.test(font.h1), 'os títulos usam a Gilda Display (carregada da app)');
  ok(await p.evaluate(() => /nuvens-(700|1400)\.webp/.test(getComputedStyle(document.querySelector('.sky')).backgroundImage)), 'o topo tem o céu de nuvens');
  ok((await p.locator('.skysay').innerText()).trim().length > 10, 'a frase do dia está à vista');
  ok(await p.locator('.glance span').count() >= 2, 'o dia num relance: alimentos de hoje e próximo marco');
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.nvdock')).opacity === '0'), 'a nuvem do canto espera enquanto o topo está à vista');
  ok(!(await p.locator('main .fab').count()), 'no «Hoje» de hoje o registo faz-se no topo e nas refeições (sem botão a flutuar)');
  await p.locator('.skyadd').click(); await p.waitForTimeout(600);
  ok((await sheet(p)).includes('O que queres registar?'), 'o botão do topo abre o registo');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sem deslizar para o lado');
  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();

  // Outros idiomas: o topo novo sem a nuvem (só fala português). Modo escuro: texto legível sobre o céu.
  for (const lang of ['en', 'es', 'fr']) {
    const q = await open(browser, base, { st: state({ lang }, 3), ctx: { colorScheme: 'dark' } });
    const r = await q.evaluate(() => ({ sky: !!document.querySelector('.sky .skyadd'), nv: !!document.querySelector('.skynv, .skysay'), txt: document.querySelector('.sky').innerText,
      ink: getComputedStyle(document.querySelector('.sky h1')).color, wide: document.documentElement.scrollWidth > innerWidth }));
    ok(r.sky && !r.nv && !/undefined/.test(r.txt) && !r.wide, `${lang}: topo novo sem a nuvem, sem «undefined» e sem deslizar para o lado`);
    ok(/rgb\(2[0-9]{2}, 2[0-9]{2}, 2[0-9]{2}\)/.test(r.ink), `${lang}: no modo escuro o título fica claro`);
    ok(!q.errs.length, `${lang}: sem erros ` + q.errs.join(' | '));
    await q.context().close();
  }

  // «Reduzir movimento»: as folhas e as entradas não animam.
  const m = await open(browser, base, { st: state({}, 3), ctx: { reducedMotion: 'reduce' } });
  await m.locator('.skyadd').click(); await m.waitForTimeout(300);
  ok(await m.evaluate(() => getComputedStyle(document.getElementById('sheet')).animationName === 'none'), 'com «reduzir movimento» a folha abre sem animação');
  await m.context().close();

  // «Hoje» numa só tela: cabe sem deslizar no iPhone 13 (Safari e ecrã inteiro) e no iPhone SE, com e sem registos de hoje,
  // nos 4 idiomas, com a frase mais comprida da nuvem e com dois bebés.
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Lisbon' });
  const withToday = (extra, n) => {
    const st = state(extra, 9);
    ['carrot', 'banana', 'oats', 'pear', 'broccoli'].slice(0, n).forEach((f, i) => st.babies[0].log.push({ id: 't' + i, food: f, date: today, like: 1,
      reaction: false, checked: true, note: '', meal: ['breakfast', 'lunch', 'lunch', 'snack', 'dinner'][i], recipe: null }));
    return st;
  };
  const fits = async q => q.evaluate(() => {
    const s = document.querySelector('.skysay');
    if (s) s.textContent = 'Mesmo nos dias em que te sentes em baixo, o teu bebé tem em ti o sítio mais seguro do mundo.';
    const e = document.scrollingElement;
    return { tall: e.scrollHeight - e.clientHeight, wide: document.documentElement.scrollWidth - innerWidth };
  });
  for (const [w, h] of [[390, 844], [390, 664], [375, 667]]) for (const lang of ['pt', 'en', 'es', 'fr']) for (const n of [0, 5]) {
    const st = withToday({ lang }, n);
    if (n) st.babies.push(Object.assign(JSON.parse(JSON.stringify(st.babies[0])), { id: 'b2', name: 'Maria Leonor' }));
    const q = await open(browser, base, { st, wait: 700, ctx: { viewport: { width: w, height: h } } });
    const r = await fits(q);
    ok(r.tall <= 0 && r.wide <= 0 && !q.errs.length, `«Hoje» sem deslizar a ${w}×${h}, ${lang}, ${n ? 'com registos de hoje e dois bebés' : 'sem registos de hoje'}` + (r.tall > 0 ? ` (sobram ${r.tall} px)` : '') + q.errs.join(' | '));
    await q.context().close();
  }

  // O que saiu do ecrã continua a um toque, em folhas: calendário, o dia completo, «Para ti hoje» e «Mais».
  const o = await open(browser, base, { st: withToday({}, 3) });
  ok(await o.locator('.mealtile').count() === 4 && await o.locator('.mealtile.has').count() === 2, 'as quatro refeições em resumo, com as de hoje preenchidas');
  await o.locator('.tnav').first().click(); await o.waitForTimeout(500);
  ok(await o.locator('#sheet .cday').count() >= 7 && /Ver o mês/.test(await sheet(o)), 'o calendário abre numa folha, com «Ver o mês»');
  ok(await o.evaluate(() => getComputedStyle(document.getElementById('sheet')).animationTimingFunction.replace(/\s/g, '') === 'cubic-bezier(0.32,0.72,0,1)'), 'a folha abre com a curva cubic-bezier(.32,.72,0,1)');
  await o.locator('#sheet .cday').first().click(); await o.waitForTimeout(500);
  ok(!(await o.evaluate(() => document.getElementById('sheet').open)) && await o.locator('.sky.past').count() === 1 && await o.locator('main .fab').count() === 1, 'escolher um dia fecha a folha e mostra esse dia');
  await o.locator('.sky.past .glance button').click(); await o.waitForTimeout(400);
  ok(await o.locator('.sky .skyadd').count() === 1, '«‹ Hoje» volta ao dia de hoje');
  await o.locator('.mealtile.has').first().click(); await o.waitForTimeout(500);
  ok(/Cenoura/.test(await sheet(o)) && await o.locator('#sheet .dayfull').count() === 1, 'tocar numa refeição com registos abre o dia completo');
  await o.evaluate(() => document.getElementById('sheet').close()); await o.waitForTimeout(300);
  await o.locator('.mealtile:not(.has)').first().click(); await o.waitForTimeout(500);
  ok(/Procurar|Alimentos/.test(await sheet(o)), 'tocar numa refeição vazia abre a escolha dos alimentos');
  await o.evaluate(() => document.getElementById('sheet').close()); await o.waitForTimeout(300);
  await o.locator('.foryou').click(); await o.waitForTimeout(500);
  ok(await o.locator('#sheet .foryoulist .card').count() >= 1, '«Para ti hoje» abre os cartões numa folha');
  await o.evaluate(() => document.getElementById('sheet').close()); await o.waitForTimeout(300);
  await o.locator('.tnav').nth(2).click(); await o.waitForTimeout(500);
  ok(/Convid/.test(await sheet(o)) && /Guias/.test(await sheet(o)), '«Mais» tem os guias e o convite');
  await o.evaluate(() => document.getElementById('sheet').close()); await o.waitForTimeout(300);

  // Nenhuma fila a deslizar de lado: em cada separador e nas folhas, nada tem scroll horizontal.
  const sideways = q => q.evaluate(() => [...document.querySelectorAll('body *')].filter(e => {
    const c = getComputedStyle(e);
    return /auto|scroll/.test(c.overflowX) && e.scrollWidth > e.clientWidth + 1 || c.scrollSnapType !== 'none';
  }).map(e => e.tagName + '.' + e.className).concat(document.documentElement.scrollWidth > innerWidth ? ['página'] : []));
  for (const lang of ['pt', 'fr']) {
    const q = lang === 'pt' ? o : await open(browser, base, { st: withToday({ lang }, 3), ctx: { viewport: { width: 375, height: 667 } } });
    const bad = [];
    for (let i = 0; i < 5; i++) {
      await q.locator('.tabs button').nth(i).click(); await q.waitForTimeout(500);
      bad.push(...(await sideways(q)).map(x => `separador ${i + 1}: ${x}`));
    }
    await q.locator('.tabs button').first().click(); await q.waitForTimeout(400);
    for (const sel of ['.skyadd', '.mealtile:not(.has)', '.tnav', '.foryou']) {
      await q.locator(sel).first().click(); await q.waitForTimeout(500);
      bad.push(...(await sideways(q)).map(x => `${sel}: ${x}`));
      await q.evaluate(() => document.getElementById('sheet').close()); await q.waitForTimeout(300);
    }
    await q.locator('.tnav').nth(1).click(); await q.waitForTimeout(500);
    bad.push(...(await sideways(q)).map(x => `diário: ${x}`));
    ok(!bad.length, `${lang}: nenhum elemento com scroll horizontal na app ` + bad.join(' | '));
    ok(!q.errs.length, `${lang}: sem erros ao percorrer a app ` + q.errs.join(' | '));
    await q.context().close();
  }
  // O céu que cresce: uma estrela por alimento novo, um elemento por marco, e nunca murcha.
  const FOODS = ['carrot', 'pumpkin', 'sweetpotato', 'broccoli', 'banana', 'apple', 'pear', 'avocado', 'oats', 'egg', 'rice', 'chicken', 'peas', 'potato', 'courgette', 'spinach',
    'mango', 'peach', 'plum', 'kiwi', 'strawberry', 'yogurt', 'cheese', 'lentils', 'salmon', 'beef', 'turkey', 'tomato'];
  const skyState = (n, extra = {}, baby = {}) => {
    const st = state(extra, 0);
    st.babies[0].log = FOODS.slice(0, n).map((f, i) => ({ id: 's' + i, food: f, date: yesterdayIso, like: 1, reaction: false, checked: true, note: '', meal: 'lunch', recipe: null }));
    Object.assign(st.babies[0], { marcos: [10, 25, 50, 75, 100] }, baby);
    return st;
  };
  const yesterdayIso = new Date(Date.now() - 864e5).toLocaleDateString('sv-SE', { timeZone: 'Europe/Lisbon' });
  const sky = q => q.evaluate(() => ({ stars: document.querySelectorAll('main .sky .skystar').length, things: [...document.querySelectorAll('main .skyobjs .skyart')].map(e => e.dataset.sky),
    hidden: (document.querySelector('main .skygrow') || {}).getAttribute ? document.querySelector('main .skygrow').getAttribute('aria-hidden') : '',
    tall: document.scrollingElement.scrollHeight - document.scrollingElement.clientHeight, wide: document.documentElement.scrollWidth - innerWidth }));
  let k = await open(browser, base, { st: skyState(0) });
  ok(!(await k.locator('.skygrow').count()), 'céu: sem alimentos ainda não há estrelas');
  await k.context().close();
  k = await open(browser, base, { st: skyState(9) });
  let v = await sky(k);
  const known = (await saved(k)).babies[0].log.length; // (os alimentos de exemplo que a app conhece)
  ok(known >= 8 && v.stars === known && v.things.length === 1 && /sun|moon/.test(v.things[0]) && v.hidden === 'true', `céu: ${known} alimentos novos dão ${v.stars} estrelas e o sol ou a lua`);
  ok(v.tall <= 0 && v.wide <= 0, 'céu: o «Hoje» continua sem deslizar');
  await k.selectOption('#langQuick', 'en'); await k.waitForTimeout(500);
  ok((await saved(k)).babies[0].sky === known, 'céu: a marca fica guardada com o diário');
  await k.context().close();
  k = await open(browser, base, { st: skyState(3, {}, { sky: 12 }), ctx: { reducedMotion: 'reduce', colorScheme: 'dark' } });
  v = await sky(k);
  ok(v.stars === 12 && v.things.includes('balloon'), 'céu: nunca murcha (3 alimentos no diário, mas o céu já teve 12: 12 estrelas e o balão)');
  ok(await k.evaluate(() => getComputedStyle(document.querySelector('.skystar')).animationName === 'none'), 'céu: com «reduzir movimento» as estrelas não piscam');
  await k.context().close();
  for (const lang of ['pt', 'fr']) {
    k = await open(browser, base, { st: skyState(28, { lang }), ctx: { viewport: { width: 375, height: 667 } } });
    v = await sky(k);
    ok(v.things.includes('balloon') && v.things.includes('bird') && !v.things.includes('rainbow') && v.tall <= 0 && v.wide <= 0, `céu ${lang}: aos 25 alimentos há balão e passarinho, sem deslizar`);
    await k.locator('.tnav').nth(2).click(); await k.waitForTimeout(500);
    await k.locator('.skylink').click(); await k.waitForTimeout(600);
    const txt = await sheet(k);
    ok(await k.locator('#sheet .skyrow.on').count() === 3 && await k.locator('#sheet .skyrow').count() === 6 && !/undefined/.test(txt) && (lang !== 'pt' || /arco-íris/.test(txt) && /Sem pressa/.test(txt)),
      `céu ${lang}: a folha mostra o que já lá está e o que vem a seguir`);
    ok(await k.evaluate(() => document.documentElement.scrollWidth <= innerWidth) && !k.errs.length, `céu ${lang}: sem deslizar de lado e sem erros ` + k.errs.join(' | '));
    await k.context().close();
  }
  // Trocar um desenho por uma imagem: basta pôr o ficheiro em config.js > sky.images.
  k = await open(browser, base, { st: skyState(12), init: `{ let c; Object.defineProperty(window, 'DiaryConfig', { configurable: true, get: () => c, set: x => { c = x; c.sky.images = { balloon: 'img/nuvem.webp' }; } }); }` });
  ok(await k.locator('main .skyobjs img.skyart[data-sky="balloon"]').count() === 1 && await k.locator('main .skyobjs span.skyart[data-sky="sun"], main .skyobjs span.skyart[data-sky="moon"]').count() === 1,
    'céu: uma imagem em config.js > sky.images substitui o desenho (os outros ficam)');
  await k.context().close();

  const css = require('fs').readFileSync(require('path').join(__dirname, '..', 'style.css'), 'utf8');
  ok(!/overflow-x:\s*(auto|scroll)|scroll-snap/.test(css), 'o style.css não tem filas a deslizar de lado');
};
