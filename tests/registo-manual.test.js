// Só perfis fictícios. Distinguir uma escrita parcial de uma refeição confirmada.
const { open, state, saved, ok } = require('./lib');
const { isDeepStrictEqual: same } = require('node:util');
const date = '2026-12-14';
const apple = { id: 'a', food: 'apple', date, meal: 'lunch', recipe: null, like: null, reaction: false, checked: false, note: '' };
const rows = async p => (await saved(p)).babies[0].log;
const click = (p, s) => p.locator(s).first().click();
const day = async p => {
  await p.locator('.whandle').press('ArrowUp');
  await click(p, '.mealtile.has');
};
const block = (p, min = 0, silent = false) => p.evaluate(([min, silent]) => {
  const put = Storage.prototype.setItem;
  window.writes = [];
  Storage.prototype.setItem = function (k, v) {
    if (k === 'pn-food-diary') {
      const n = JSON.parse(v).babies[0].log.length;
      window.writes.push(n);
      if (n >= min) {
        if (silent) return;
        throw new DOMException('ensaio', 'QuotaExceededError');
      }
    }
    return put.call(this, k, v);
  };
  window.restoreStorage = () => { Storage.prototype.setItem = put; };
}, [min, silent]);
const release = p => p.evaluate(() => window.restoreStorage());
const oneAlert = p => p.locator('#sheet[open] #meal-write-error[role=alert]').isVisible();

module.exports = async ({ browser, base }) => {
  async function check(log, test, lang = 'pt') {
    const st = state({ lang, nuvemVoice: false }, 0);
    Object.assign(st.babies[0], { birth: '2025-11-20', log });
    const p = await open(browser, base, {
      st, time: new Date(date + 'T13:00:00Z'), wait: 290,
      ctx: { reducedMotion: 'reduce', viewport: { width: lang === 'fr' ? 320 : 390, height: 664 } },
      init: "localStorage.setItem('pn-descanso', '1');localStorage.setItem('pn-account', JSON.stringify({paymentVerified: true, until: Date.now()+864e5*400}));"
    });
    try {
      p.setDefaultTimeout(5800);
      await test(p);
      ok(!p.errs.length, lang + ' · gravação manual sem erros ' + p.errs.join(' | '));
    } finally { await p.context().close(); }
  }

  for (const lang of ['pt', 'en', 'es', 'fr']) await check([apple], async p => {
    await day(p);
    await click(p, '.mealadd');
    await click(p, '#sheet .pickrow');
    await p.locator('#sheet .chips.seg.two .chip').nth(1).click();
    const title = await p.evaluate(lang => (window.DiaryRecipesI18n[lang] || window.DiaryRecipes.list)[35].t, lang);
    await p.locator('#sheet .search').fill(title);
    await click(p, '#sheet .rpick');
    await click(p, '.recipeLogChoice [data-choice=peach]');
    const before = await rows(p);
    // Há espaço para a receita, mas não para a refeição inteira.
    await block(p, 4);
    await click(p, '.pickbar .primary');
    ok(same(await p.evaluate(() => window.writes), [4]) && same(await rows(p), before) && await oneAlert(p) &&
      !await p.locator('#local-warning button').count(), lang + ' · uma escrita, sem guardar só parte da refeição');
    ok(await p.evaluate(lang => {
      const msg = document.getElementById('meal-write-error');
      return msg && msg.textContent === window.DiaryI18n[lang].mealSaveFailed && msg.getBoundingClientRect().bottom < innerHeight;
    }, lang), lang + ' · o aviso está visível dentro da seleção');
    await release(p);
    if (!await oneAlert(p)) return;
    await click(p, '.pickbar .primary');
    const after = await rows(p), added = after.filter(e => e.meal === 'breakfast');
    ok(same(added.map(e => [e.food, e.recipe]).sort(), [['apple', null], ['peach', 35], ['yogurt', 35]]) &&
      same(after[0], before[0]) && !await p.locator('#local-warning').count(), lang + ' · repetir mantém as escolhas e a associação à receita');
    await p.reload();
    ok(same(await rows(p), after), lang + ' · o diário mantém as duas refeições ao voltar a abrir');
  }, lang);

  await check([apple], async p => {
    await day(p);
    await click(p, '.dayfull .entry .del');
    const note = p.locator('#sheet textarea');
    await note.fill('Nota de ensaio');
    await p.locator('#sheet input[type=checkbox]').check();
    const before = await rows(p);
    await block(p, 0, true);
    await click(p, '#sheet .btnrow .primary');
    ok(await oneAlert(p) && same(await rows(p), before) && await note.inputValue() === 'Nota de ensaio',
      'uma escrita ignorada sem exceção não fecha a edição nem confirma uma reação');
    await release(p);
    if (!await oneAlert(p)) return;
    await click(p, '#sheet .btnrow .primary');
    const after = await rows(p);
    ok(after.length === 1 && after[0].note === 'Nota de ensaio' && after[0].reaction && after[0].checked,
      'a nova tentativa conserva a nota, a reação e a identidade do registo');
    await day(p);
    const remove = p.locator('.dayfull .entry .del').nth(1);
    await block(p);
    await remove.click();
    ok(await oneAlert(p) && same(await rows(p), after) && await remove.isVisible(), 'falhar ao apagar preserva o registo');
    await release(p);
    await remove.click();
    ok(!(await rows(p)).length, 'apagar de novo remove apenas o registo escolhido');
  });

  await check([{ ...apple, food: 'sesame' }], async p => {
    await p.locator('#tabs button').nth(-2).dispatchEvent('click');
    await p.getByRole('button', { name: await p.evaluate(() => window.DiaryI18n.pt.algOpen), exact: true }).click();
    const card = p.locator('.algconfirm').first();
    await block(p);
    await card.locator('.danger').click();
    ok(await card.isVisible() && !(await rows(p))[0].checked, 'uma resposta por guardar fica pendente no programa');
    await release(p);
    await card.locator('.ghost').click();
    const [e] = await rows(p);
    ok(e.checked && !e.reaction, 'só a resposta confirmada fica guardada');
  });

  await check([apple, ...['peach', 'yogurt', 'banana'].map((food, i) => ({
    ...apple, id: 'x' + i, food, date: '2026-12-13', meal: 'breakfast', recipe: i < 2 ? 35 : null
  }))], async p => {
    await day(p);
    const before = await rows(p);
    await block(p, 7);
    await click(p, '#sheet .quick');
    ok(same(await rows(p), before) && await oneAlert(p), 'repetir o dia anterior também é uma operação única');
    await release(p);
    await click(p, '#sheet .quick');
    const added = (await rows(p)).filter(e => e.date === date && e.meal === 'breakfast');
    ok(same(added.map(e => e.recipe), [35, 35, null]), 'repetir mantém a proveniência dos três alimentos');
  });

  await check([apple], async p => {
    await day(p);
    await click(p, '.dayfull .entry .del');
    await p.locator('#sheet textarea').fill('Rascunho local');
    await p.evaluate(() => {
      const key = 'pn-food-diary', data = JSON.parse(localStorage.getItem(key));
      data.babies[0].log[0].note = 'Outra janela';
      localStorage.setItem(key, JSON.stringify(data));
    });
    await click(p, '#sheet .btnrow .primary');
    ok((await rows(p))[0].note === 'Outra janela' && await oneAlert(p) &&
      await p.locator('#sheet textarea').inputValue() === 'Rascunho local' &&
      await p.evaluate(() => document.getElementById('meal-write-error').textContent === window.DiaryI18n.pt.localChanged),
      'uma gravação noutra janela prevalece e o formulário identifica o conflito sem apagar o rascunho');
  });

  await check([{ ...apple, food: 'carrot' }], async p => {
    await p.locator('#isleWorld button.islenv').dispatchEvent('click');
    const form = p.locator('.nvtype input');
    if (!await form.isVisible()) await click(p, '.nvwrite, .montewrite');
    await form.fill('Afinal foi abóbora e não cenoura');
    await form.press('Enter');
    const confirm = p.locator('.nvpanel.up .btnrow .primary');
    await confirm.waitFor();
    await block(p, 0, true);
    await confirm.click();
    ok((await rows(p))[0].food === 'carrot' && await confirm.isVisible(),
      'a Nuvem não anuncia uma correção que o armazenamento ignorou');
    await release(p);
    if (!await confirm.isVisible()) return;
    await confirm.click();
    const undo = p.getByRole('button', { name: 'Desfazer', exact: true });
    await undo.waitFor();
    ok((await rows(p))[0].food === 'pumpkin', 'a mesma proposta volta a permitir a correção');
    await block(p, 0, true);
    await undo.click();
    ok((await rows(p))[0].food === 'pumpkin' && await undo.isVisible(), 'Desfazer continua disponível se a escrita for ignorada');
    await release(p);
    if (await undo.isVisible()) await undo.click();
    ok((await rows(p))[0].food === 'carrot', 'Desfazer repõe o alimento após nova tentativa');
  });

  await check([apple], async p => {
    await p.locator('.whandle').press('ArrowUp');
    await click(p, '.mealtile:not(.has)');
    await click(p, '.hortafarm .ztile[data-g=maca]');
    await click(p, '#sheet .pickrow');
    await block(p);
    await click(p, '#sheet .zsave');
    ok(await oneAlert(p) && (await rows(p)).length === 1 && await p.locator('#sheet .zsave').isEnabled(),
      'o cesto da Horta não se esvazia ao falhar a gravação');
    await release(p);
    await click(p, '#sheet .zsave');
    ok((await rows(p)).length === 2, 'o cesto conserva a seleção até a escrita resultar');
  });
};
