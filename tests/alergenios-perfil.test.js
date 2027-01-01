const { open, state, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  for (const lang of ['pt', 'en', 'es', 'fr']) {
    const st = state({ lang, nuvemVoice: false }, 0), b = st.babies[0];
    b.birth = '2025-03-20';
    b.avoid = ['egg', 'peanut', 'nuts', 'gluten'];
    function add(food, day, extra = {}) {
      b.log.push({ id: 'm' + b.log.length, date: '2026-03-' + day, meal: 'lunch', food, checked: true, reaction: false, note: '', like: 1, ...extra });
    }
    for (const day of [11, 12, 13]) add('egg', day, { like: -1 });
    add('peanut', 13);
    add('salmon', 15, { reaction: true });
    add('tuna', 16, { like: -1 });
    for (const food of ['cheese', 'yogurt', 'butter']) add(food, 17);
    for (const day of [11, 12, 13]) add('tofu', day);
    for (const day of [11, 12, 13]) add('sesame', day, { checked: false });
    const p = await open(browser, base, { st, wait: 300, time: new Date('2026-03-30T12:05:00Z'),
      init: "localStorage.setItem('pn-descanso', '1');localStorage.setItem('pn-account', JSON.stringify({paymentVerified: true, until: Date.now()+864e5}));",
      ctx: { reducedMotion: 'reduce', viewport: { width: lang === 'pt' ? 390 : 320, height: 740 } } });
    try {
      p.setDefaultTimeout(5500);
      const tab = i => p.locator('#tabs button').nth(i).dispatchEvent('click');
      const labels = await p.evaluate(lang => {
        const t = window.DiaryI18n[lang];
        return { alg: t.algOpen, retry: t.retryTitle, avoid: t.avoidMark, reaction: t.algStep.reaction,
          count: t.algCount(1), three: t.algCount(3), names: t.allergenName, suggest: t.planSuggest, logged: t.algState.logged };
      }, lang);
      await tab(-2);
      ok(!await p.getByText(labels.retry, { exact: true }).count(), lang + ' · não pede outra prova de ovo nem de peixe');
      await p.getByRole('button', { name: labels.alg, exact: true }).click();
      const cards = p.locator('.card.alg');
      await cards.first().waitFor();
      const card = key => cards.filter({ has: p.getByRole('heading', { name: labels.names[key], exact: true }) });
      for (const key of b.avoid) {
        const row = card(key);
        ok((await row.innerText()).includes(labels.avoid) && !(await row.locator('.eyebrow,.steps3').count()) &&
          !(await row.evaluate(n => n.classList.contains('due'))), lang + ' · ' + key + ' sem convite, contagem nem lembrete');
      }
      ok(await cards.locator(':scope > .eyebrow').count() === 0 && !await cards.locator('.steps3').count() &&
        (await card('milk').innerText()).includes(labels.count), lang + ' · três alimentos da mesma refeição contam uma vez');
      ok((await card('fish').innerText()).includes(labels.reaction) && !await cards.and(p.locator('.due')).count() &&
        (await card('soy').innerText()).includes(labels.three) && (await card('soy').innerText()).includes(labels.logged),
        lang + ' · mantém o aviso de reação e mostra os registos sem convite nem meta clínica');
      ok(!await card('sesame').locator('.steps3, :scope > .eyebrow').count() && !await card('sesame').evaluate(n => n.classList.contains('due')),
        lang + ' · respostas por confirmar não valem como ausência de reação');
      ok(await cards.evaluateAll(rows => rows.every(el => el.scrollWidth <= el.clientWidth + 1)), lang + ' · cartões sem corte');
      ok((await saved(p)).babies[0].log.length === b.log.length && !p.errs.length, lang + ' · mantém os registos');
      const pending = card('sesame').locator('.algconfirm');
      await pending.locator('.ghost').click();
      const answered = (await saved(p)).babies[0].log.filter(e => e.food === 'sesame' && e.checked);
      ok(answered.length === 1 && !answered[0].reaction && answered[0].date === '2026-03-11',
        lang + ' · confirmar só altera o alimento e a refeição apresentados');
      await pending.locator('.danger').click();
      ok((await card('sesame').innerText()).includes(labels.reaction) && !await pending.count() &&
        (await saved(p)).babies[0].log.filter(e => e.food === 'sesame' && e.reaction).length === 1,
        lang + ' · sinalizar uma reação suspende novas sugestões');
      await tab(2);
      await p.locator('.seg .chip').nth(1).click();
      await p.getByRole('button', { name: labels.suggest, exact: true }).click();
      const planned = Object.values((await saved(p)).babies[0].plan).flat();
      ok(planned.length === 7 && await p.evaluate(ids => ids.every(id => {
        const r = window.DiaryRecipes.list[id];
        return !r.foods.some(k => ['egg', 'fish', 'gluten', 'peanut', 'nuts'].includes(window.DiaryFoods.byId.get(k).allergen)) &&
          !/farinha(?! de arroz)/i.test(r.ing.join(' '));
      }), planned), lang + ' · semana sugerida respeita perfil e reação a outro peixe');
    } finally { await p.context().close(); }
  }
};
