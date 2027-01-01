const { open, state, ok, saved } = require('./lib');
module.exports = async ({ browser, base }) => {
  const init = "localStorage.setItem('pn-descanso', '1');";
  const meal = (food, date, meal = 'lunch', extra = {}) => ({ food, date, meal, id: food + date + meal, like: 1, checked: true, reaction: false, note: 'Texto reservado', ...extra });
  const seed = () => {
    const st = state({ nuvemVoice: false }, 0);
    st.babies[0].birth = '2025-02-14';
    st.babies[0].log = [
      meal('carrot','2026-03-30'), meal('banana','2026-03-30'), meal('avocado','2026-03-30','snack'),
      meal('carrot','2026-02-28'), meal('banana','2026-03-24'), meal('apple','2026-03-23'),
      meal('pear','2026-03-01'), meal('oats','2026-03-01','snack'), meal('cinnamon','2026-03-01','snack')];
    return st;
  };
  const page = st => open(browser, base, { st, init, time: new Date('2026-03-30T12:05:00Z'), wait: 230, ctx: { reducedMotion: 'reduce', viewport: { width: 375, height: 667 } } });
  const tab = (p, i) => p.locator('#tabs button').nth(i).dispatchEvent('click');
  const results = p => p.locator('.journeyTotals b').allTextContents().then(xs => xs.join(','));
  for (const lang of ['pt','es','en','fr']) {
    const st = seed(); st.lang = lang;
    const p = await page(st);
    try {
      p.setDefaultTimeout(4500); await tab(p,-2);
      ok(await results(p) === '2,3,2', lang + ' · 7 dias com mudança da hora, duas linhas no mesmo almoço contam uma única vez');
      const card = p.locator('.journey');
      await card.locator('.chip').last().click();
      ok(await results(p) === '4,6,6', lang + ' · 30 dias, de 1 a 30 de março, exclui a primeira cenoura de fevereiro');
      await card.locator('.linkish').click();
      ok(await card.locator('.firstTaste').count() === 6 && !/Texto reservado|undefined/.test(await card.innerText()), lang + ' · todas as primeiras vezes, sem notas');
      await card.locator('.linkish').click();
      ok(await card.locator('.firstTaste').count() === 3, lang + ' · volta à lista curta');
      await tab(p,2); await p.locator('.likedFilter').click();
      const names = await p.locator('.likedReason').allTextContents();
      ok(names.length > 0 && names.every(x => !/undefined/.test(x)) && !await p.locator('.rlist .ptag').count(), lang + ' · a sugestão explica o gosto e respeita os acessos');
      await p.locator('.search').fill('zzzz');
      ok(!await p.locator('.likedReason').count(), lang + ' · a pesquisa aplica-se às sugestões');
      ok((await saved(p)).babies[0].log.length === 9 && !p.errs.length, lang + ' · sem alterar o diário nem erros ' + p.errs.join(' | '));
    } finally { await p.context().close(); }
  }
  for (const mode of ['reaction','refusal','unchecked','age','other','avoid']) {
    const st = seed(), b = st.babies[0];
    b.log = b.log.slice(1,3);
    if (mode === 'reaction') b.log.push(meal('banana','2026-03-03','snack',{reaction:true}));
    if (mode === 'refusal') b.log[0].like = -1;
    if (mode === 'unchecked') b.log[0].checked = false;
    if (mode === 'age') b.birth = '';
    if (mode === 'other') { st.babies.push({ ...b, id: 'b2', name: 'Maria', log: [] }); st.current = 'b2'; }
    if (mode === 'avoid') { b.log = seed().babies[0].log.filter(e => ['apple','oats','cinnamon'].includes(e.food)); b.avoid = ['gluten']; }
    const p = await page(st);
    try {
      if (mode === 'other') { await tab(p,-2); ok(await results(p) === '0,0,0', 'cada bebé tem o seu resumo'); }
      await tab(p,2);
      ok(!await p.locator('.likedFilter').count() && !p.errs.length, mode + ' · não apresenta sugestões indevidas');
    } finally { await p.context().close(); }
  }
};
