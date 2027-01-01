const { open, state, ok } = require('./lib');

module.exports = async ({ browser, base }) => {
  for (const [lang, width, heading, free] of [
    ['pt',390,'Comparar almoços e jantares','Grátis'],['es',320,'Comparar comidas y cenas','Gratis'],
    ['en',375,'Compare lunches and dinners','Free'],['fr',320,'Comparer les déjeuners et dîners','Gratuit']
  ]) {
    const st = state({ lang, nuvemVoice:false }, 0);
    st.babies[0].name = 'ExemploReservado';
    st.babies[0].birth = '';
    const p = await open(browser, base, { st, wait:350, ctx:{ viewport:{ width,height:640 }, reducedMotion:'reduce' },
      init:"localStorage.setItem('pn-descanso', '1')" });
    try {
      p.setDefaultTimeout(12000);
      await p.context().setOffline(true);
      await p.locator('#tabs button').last().click();
      const meta = await p.evaluate(lang => {
        const { list, stages } = window.DiaryRecipes, cfg = window.DiaryConfig.subscription;
        return { see:window.DiaryI18n[lang].subSee, ages:stages,
          rows:list.map(r => [r.min, parseInt(r.tempo,10), r.meals.includes('lunch') || r.meals.includes('dinner'),
            Array.isArray(cfg.freeRecipes) ? cfg.freeRecipes.includes(r.id) : r.min <= cfg.freeStage]) };
      }, lang);
      const entry = p.getByRole('button', { name:meta.see, exact:true });
      const read = () => p.evaluate(() => localStorage.getItem('pn-food-diary'));
      const original = await read();
      await entry.click();
      const card = p.locator('#sheet[open] .premiumCompare');
      await card.waitFor();
      const pair = await card.locator('.pvPlans b').allTextContents();
      ok(Number(pair[0]) === meta.rows.filter(r => r[3]).length && Number(pair[1]) === meta.rows.length,
        lang + ' · totais reais da oferta gratuita e do catálogo completo');
      const more = card.locator('summary');
      ok(await more.innerText() === heading && await card.locator('strong').first().innerText() === free &&
        await card.locator('.pvCloud').count() === (['pt','es'].includes(lang) ? 1 : 0), lang + ' · rótulos locais e conversa onde disponível');
      await more.focus();
      await p.keyboard.press('Enter');
      const age = card.locator('.pvAge'), time = card.locator('.pvTime');
      ok(await age.inputValue() === '0' && await time.inputValue() === '0' &&
        await card.locator('select').evaluateAll(nodes => nodes.length === 2 && nodes.every(n => n.labels.length && n.offsetHeight >= 44)),
        lang + ' · exemplos sem ler a idade do perfil, com campos identificados e acessíveis');
      const exercise = await card.evaluate((box, meta) => {
        const a = box.querySelector('.pvAge'), t = box.querySelector('.pvTime');
        const result = box.querySelector('.pvSummary');
        const notes = [];
        for (const age of [0,...meta.ages]) for (const minutes of [0,10,15,20,30]) {
          a.value=String(age); a.dispatchEvent(new Event('change'));
          t.value=String(minutes); t.dispatchEvent(new Event('change'));
          const set = meta.rows.filter(([min, duration, meal]) => meal && (!age || min <= age) && (!minutes || duration <= minutes));
          const nums = (result.innerText.match(/\d+/g) || []).map(Number);
          const expected = set.length ? [set.filter(r => r[3]).length, set.length] : [];
          if (!result.textContent.trim() || JSON.stringify(nums) !== JSON.stringify(expected) ||
            !a.value || !t.value || box.scrollWidth > box.clientWidth + 1) notes.push([age,minutes]);
        }
        return notes;
      }, meta);
      ok(!exercise.length, lang + ' · almoços e jantares distintos por idade e tempo, incluindo filtros sem opções');
      await age.selectOption('7');
      await time.selectOption('15');
      ok(await card.getByRole('status').count() === 1 && !/ExemploReservado|€|\bEUR\b|undefined|null|NaN/.test(await card.innerText()) &&
        await p.locator('#sheetBody').evaluate(el => el.scrollWidth <= el.clientWidth + 1),
        lang + ' · comparação sem dados pessoais, preços ou corte lateral');
      await p.locator('#sheet .skipPremium').click();
      await entry.click();
      await card.waitFor();
      ok(await age.inputValue() === '0' && await time.inputValue() === '0' &&
        !await card.locator('details').evaluate(d => d.open), lang + ' · fechar descarta a simulação');
      await p.locator('#sheet .skipPremium').click();
      ok(await read() === original && !p.errs.length && p.url() === base,
        lang + ' · sem alteração do diário nem saída para a loja');
    } finally { await p.context().close(); }
  }
};
