// Plano e compras, só num perfil fictício com o acesso de ensaio local.
const { open, state, saved, ok } = require('./lib');
const { isDeepStrictEqual: same } = require('node:util');

module.exports = async ({ browser, base }) => {
  const mon = '2026-12-14', tue = '2026-12-15', next = '2026-12-21';
  const terms = { pt: 'MACA floc', es: 'MANZA copo', en: 'APP oats', fr: 'POMM floc' };
  for (const [lang, words] of Object.entries(terms)) {
    const st = state({ lang, favRecipes: [3], nuvemVoice: false }, 0);
    const plan = { [mon]: [2, 3], [tue]: [1], [next]: [9] };
    Object.assign(st.babies[0], {
      birth: '2026-03-05', avoid: ['egg'], plan,
      log: [{ id: 'm1', date: '2026-12-11', meal: 'lunch', food: 'salmon', checked: true,
        reaction: true, note: 'Teste local', like: -1, recipe: null }]
    });
    const p = await open(browser, base, {
      st, time: new Date('2026-12-14T12:15:00Z'), wait: 220,
      init: "localStorage.setItem('pn-descanso', '1');localStorage.setItem('pn-account', JSON.stringify({paymentVerified:true, until:Date.now()+864e5*400}));",
      ctx: { locale: lang, viewport: { width: lang === 'fr' ? 320 : 375, height: 720 }, reducedMotion: 'reduce' }
    });
    try {
      p.setDefaultTimeout(7500);
      const view = p.locator('#view'), sheet = p.locator('#sheet[open]');
      const baby = async () => (await saved(p)).babies[0];
      const segment = n => view.locator('.seg button').nth(n).click();
      const day = n => view.locator('.pday').nth(n);
      const shown = () => sheet.locator('.rlist .recipe .rname').allTextContents();
      const cancel = async () => { await p.keyboard.press('Escape'); await sheet.waitFor({ state: 'hidden' }); };
      const labels = await p.evaluate(l => {
        const list = l === 'pt' ? DiaryRecipes.list : DiaryRecipesI18n[l];
        return { names: list.map(r => r.t), oats: list[0].ing[0],
          slow: DiaryRecipes.list.filter(r => parseInt(r.tempo, 10) > 15).map(r => list[r.id].t),
          later: DiaryRecipes.list.filter(r => r.min > 9).map(r => list[r.id].t) };
      }, lang);
      const names = labels.names;
      const chooseOats = async () => {
        await sheet.locator('input.search').fill(words);
        await sheet.locator('.rlist .recipe').first().click();
        await sheet.waitFor({ state: 'hidden' });
      };
      await p.locator('#tabs button').nth(2).click();
      await segment(1);
      await p.context().setOffline(true);
      const before = await baby();
      const swap = day(0).locator('.planSwap').nth(1);
      await swap.click();
      const options = await shown();
      ok(options.includes(names[0]) && ![2, 3, 18, 29, 30].some(i => options.includes(names[i])) &&
        !labels.later.some(t => options.includes(t)), lang + ' · troca exclui as receitas do dia, ovo, peixe e fases futuras');
      await sheet.locator('.recipeTimes button[data-minutes="15"]').click();
      const quick = await shown();
      ok(quick.length > 0 && !labels.slow.some(t => quick.includes(t)), lang + ' · seletor até 15 minutos');
      await sheet.locator('input.search').fill(words);
      ok(same(await shown(), [names[0]]), lang + ' · título e ingrediente sem acentos na troca');
      await cancel();
      ok(same(await baby(), before), lang + ' · cancelar a troca conserva os dados locais');

      await swap.click();
      await chooseOats();
      ok(same((await baby()).plan, { ...plan, [mon]: [2, 0] }), lang + ' · substitui só a segunda receita de segunda-feira');
      await segment(2);
      await view.locator('label.shopline').filter({ hasText: labels.oats }).locator('input').check();
      ok(same((await baby()).bought.lines, [labels.oats]), lang + ' · aveia marcada antes de alterar o total');
      await segment(1);
      await day(1).locator('.planAdd').click();
      ok(!(await shown()).includes(names[1]), lang + ' · adicionar não duplica a receita do próprio dia');
      await chooseOats();
      const changed = { [mon]: [2, 0], [tue]: [1, 0], [next]: [9] };
      ok(same((await baby()).plan, changed), lang + ' · a mesma receita pode entrar noutro dia');

      await segment(2);
      const lines = view.locator('label.shopline'), oats = lines.filter({ hasText: labels.oats });
      const counter = view.locator('.pantryCounter'), missing = view.locator('.pantryRemaining');
      ok(!await oats.locator('input').isChecked() && !(await baby()).bought.lines.length,
        lang + ' · ao passar de uma para duas utilizações é preciso rever a quantidade');
      const total = await lines.count();
      const progress = async n => (await counter.innerText()).replace(/\s/g, '').match(/\d+\/\d+/)?.[0] === n + '/' + total;
      ok(total > 2 && await oats.count() === 1 && /×\s*2/.test(await oats.innerText()) &&
        await counter.getAttribute('role') === 'status' && await progress(0), lang + ' · agrega a aveia dos dois dias e conta linhas distintas');
      await view.locator('.pantrySource').click();
      ok((await oats.locator('.shopOrigin').allTextContents()).join(' ').includes(names[0]),
        lang + ' · as compras mostram a receita de origem');
      await view.locator('.pantrySource').click();
      ok(!await oats.locator('.shopOrigin:visible').count(), lang + ' · ocultar a origem não altera os ingredientes');
      await oats.locator('input').check();
      const bought = (await baby()).bought;
      ok(bought.week === mon && same(bought.lines, [labels.oats]) && await progress(1), lang + ' · marca a linha na semana do perfil');
      await missing.click();
      ok(await missing.getAttribute('aria-pressed') === 'true' && await oats.evaluate(e => e.hidden) &&
        await view.locator('label.shopline:not([hidden])').count() === total - 1, lang + ' · só em falta oculta o que já há em casa');
      if (lang === 'pt') {
        // A marcação oculta logo a linha. Recolher sempre a primeira das que restam.
        for (let i = 1; i < total; i++) await view.locator('label.shopline:not([hidden]) input').first().click();
        ok(await progress(total) && await view.locator('.pantryDone').isVisible() &&
          (await baby()).bought.lines.length === total, 'pt · ao terminar a lista é possível voltar a ver todas as linhas');
      }
      await missing.click();
      ok(await missing.getAttribute('aria-pressed') === 'false' && await oats.isVisible() && await oats.locator('input').isChecked(),
        lang + ' · ver tudo conserva a seleção');
      await oats.locator('input').uncheck();
      ok(!(await baby()).bought.lines.includes(labels.oats), lang + ' · desmarcar volta a pôr o ingrediente em falta');
      await segment(1);
      const priorClear = await baby();
      await view.locator('.planClear').click();
      await sheet.locator('.confirmClear').waitFor();
      await cancel();
      ok(same(await baby(), priorClear) && same(priorClear.plan, changed), lang + ' · cancelar a limpeza preserva o plano e a lista');
      await view.locator('.planClear').click();
      await sheet.locator('.confirmClear').click();
      await sheet.waitFor({ state: 'hidden' });
      const final = await saved(p), after = final.babies[0];
      ok(same(after.plan, { [next]: [9] }) && await view.locator('.pday .recipe').count() === 0,
        lang + ' · a confirmação limpa apenas a semana escolhida');
      ok(same(before.log, after.log) && same(before.avoid, after.avoid) && final.current === st.current &&
        same(final.favRecipes, st.favRecipes) && !p.errs.length, lang + ' · diário, restrições, favoritos e perfil intactos, sem erros');
    } finally { await p.context().close(); }
  }
};
