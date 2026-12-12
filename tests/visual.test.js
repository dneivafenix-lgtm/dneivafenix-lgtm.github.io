// Visual 2.0: o «Hoje» é o mundo da ilha (céu, nuvem na ilha, frase do dia, relance e registo na gaveta), a Gilda Display e o modo escuro.
// «Hoje» numa só tela (sem deslizar) e nenhuma fila a deslizar de lado em toda a app. (O mundo e a gaveta em pormenor: mundo.test.js.)
const { open, state, sheet, ok } = require('./lib');

module.exports = async ({ browser, base }) => {
  // Português: a frase do dia no topo e a nuvem na ilha; a nuvem do canto espera.
  const p = await open(browser, base, { st: state({}, 3) });
  ok(await p.locator('.wtop .hello h1').count() === 1, 'o «Hoje» abre com o topo novo');
  const font = await p.evaluate(async () => { await document.fonts.ready; return { ok: document.fonts.check('20px "Gilda Display"'), h1: getComputedStyle(document.querySelector('.wtop h1')).fontFamily }; });
  ok(font.ok && /Gilda Display/.test(font.h1), 'os títulos usam a Gilda Display (carregada da app)');
  ok(await p.evaluate(() => /nuvens-(700|1400)\.webp/.test(getComputedStyle(document.getElementById('isleWorld')).backgroundImage)), 'o mundo tem o céu de nuvens');
  ok((await p.locator('.skysay').innerText()).trim().length > 10, 'a frase do dia está à vista');
  ok(await p.locator('.glance span').count() >= 2, 'o dia num relance: alimentos de hoje e próximo marco');
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.nvdock')).opacity === '0' && !!document.querySelector('#isleWorld button.islenv')), 'a nuvem do canto espera: a nuvem mora na ilha');
  ok(!(await p.locator('main .fab').count()), 'no «Hoje» de hoje o registo faz-se no topo e nas refeições (sem botão a flutuar)');
  await p.locator('.skyadd').click(); await p.waitForTimeout(900);
  ok(await p.evaluate(() => document.body.dataset.zone === 'horta' && !!document.querySelector('.zonetray.on')), 'o botão do topo leva à horta (zonas da ilha)');
  await p.locator('.zonetray .zfoot button').nth(1).click(); await p.waitForTimeout(600);
  ok((await sheet(p)).includes('O que queres registar?'), '«Mais opções» na horta abre o registo de sempre');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sem deslizar para o lado');
  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();

  // Outros idiomas: o topo novo sem a nuvem (só fala português). Modo escuro: texto legível sobre o céu.
  for (const lang of ['en', 'es', 'fr']) {
    const q = await open(browser, base, { st: state({ lang }, 3), ctx: { colorScheme: 'dark' } });
    const r = await q.evaluate(() => ({ sky: !!document.querySelector('.whead .skyadd'), nv: !!document.querySelector('.skynv, .skysay, button.islenv[aria-label="Falar com a nuvem"]'), txt: document.querySelector('.wtop').innerText + document.querySelector('.wsheet').innerText,
      ink: getComputedStyle(document.querySelector('.wtop h1')).color, wide: document.documentElement.scrollWidth > innerWidth }));
    ok(r.sky && !r.nv && !/undefined/.test(r.txt) && !r.wide, `${lang}: topo novo sem a nuvem a conversar, sem «undefined» e sem deslizar para o lado`);
    ok(/rgb\(2[0-9]{2}, 2[0-9]{2}, 2[0-9]{2}\)/.test(r.ink), `${lang}: no modo escuro o título fica claro`);
    ok(!q.errs.length, `${lang}: sem erros ` + q.errs.join(' | '));
    await q.context().close();
  }

  // «Reduzir movimento»: as folhas e as entradas não animam.
  const m = await open(browser, base, { st: state({}, 3), ctx: { reducedMotion: 'reduce' } });
  await m.locator('.skyadd').click(); await m.waitForTimeout(300);
  await m.locator('.zonetray .zfoot button').nth(1).click(); await m.waitForTimeout(300);
  ok(await m.evaluate(() => document.getElementById('sheet').open && getComputedStyle(document.getElementById('sheet')).animationName === 'none'), 'com «reduzir movimento» a folha abre sem animação');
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
    if (s) dispatchEvent(new Event('resize'));
    const e = document.scrollingElement;
    return { tall: e.scrollHeight - e.clientHeight + (document.getElementById('isleWorld') ? 0 : 999), wide: document.documentElement.scrollWidth - innerWidth };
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
  await o.locator('.whandle').click(); await o.waitForTimeout(600);
  await o.locator('.tnav').first().click(); await o.waitForTimeout(500);
  ok(await o.locator('#sheet .cday').count() >= 7 && /Ver o mês/.test(await sheet(o)), 'o calendário abre numa folha, com «Ver o mês»');
  ok(await o.evaluate(() => getComputedStyle(document.getElementById('sheet')).animationTimingFunction.replace(/\s/g, '') === 'cubic-bezier(0.32,0.72,0,1)'), 'a folha abre com a curva cubic-bezier(.32,.72,0,1)');
  await o.locator('#sheet .cday').first().click(); await o.waitForTimeout(500);
  ok(!(await o.evaluate(() => document.getElementById('sheet').open)) && await o.locator('.sky.past').count() === 1 && await o.locator('main .fab').count() === 1, 'escolher um dia fecha a folha e mostra esse dia');
  await o.locator('.sky.past .glance button').click(); await o.waitForTimeout(400);
  ok(await o.locator('.whead .skyadd').count() === 1, '«‹ Hoje» volta ao dia de hoje');
  await o.locator('.mealtile.has').first().click(); await o.waitForTimeout(500);
  ok(/Cenoura/.test(await sheet(o)) && await o.locator('#sheet .dayfull').count() === 1, 'tocar numa refeição com registos abre o dia completo');
  await o.evaluate(() => document.getElementById('sheet').close()); await o.waitForTimeout(300);
  await o.locator('.mealtile:not(.has)').first().click(); await o.waitForTimeout(900);
  ok(await o.evaluate(() => document.body.dataset.zone === 'horta' && document.querySelector('.zonetray .zmeals [aria-pressed=true]').dataset.m === 'snack'), 'tocar numa refeição vazia leva à horta, com essa refeição escolhida');
  await o.locator('.zonetray .zfoot button').first().click(); await o.waitForTimeout(500);
  ok(/Procurar|Alimentos/.test(await sheet(o)), '«Todos os alimentos» abre a escolha de sempre (com a pesquisa)');
  await o.evaluate(() => document.getElementById('sheet').close()); await o.waitForTimeout(300);
  await o.locator('.zback').click(); await o.waitForTimeout(900);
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
    await q.evaluate(() => { const h = document.querySelector('.whandle'); if (h.getAttribute('aria-expanded') !== 'true') h.click(); }); await q.waitForTimeout(600);
    bad.push(...(await sideways(q)).map(x => `gaveta aberta: ${x}`));
    for (const sel of ['.skyadd', '.mealtile:not(.has)', '.tnav', '.foryou', '.wday']) {
      await q.locator(sel).first().click(); await q.waitForTimeout(500);
      bad.push(...(await sideways(q)).map(x => `${sel}: ${x}`));
      await q.evaluate(() => { document.getElementById('sheet').close(); const b = document.querySelector('.zback'); if (b) b.click(); }); await q.waitForTimeout(900);
    }
    await q.locator('.tnav').nth(1).click(); await q.waitForTimeout(900);
    bad.push(...(await sideways(q)).map(x => `diário (a casinha): ${x}`));
    ok(!bad.length, `${lang}: nenhum elemento com scroll horizontal na app ` + bad.join(' | '));
    ok(!q.errs.length, `${lang}: sem erros ao percorrer a app ` + q.errs.join(' | '));
    await q.context().close();
  }
  const css = require('fs').readFileSync(require('path').join(__dirname, '..', 'style.css'), 'utf8');
  ok(!/overflow-x:\s*(auto|scroll)|scroll-snap/.test(css), 'o style.css não tem filas a deslizar de lado');
};
