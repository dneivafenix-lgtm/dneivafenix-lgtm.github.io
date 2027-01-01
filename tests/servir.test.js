// Da Cozinha à Casinha, só com dados de ensaio. Servir e registar são ações distintas.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok } = require('./lib');
const today = '2026-12-14';
const cases = [
  ['pt', 390, 844, 'dinner', -1], ['es', 390, 664, 'snack', 0],
  ['en', 375, 667, 'lunch', null], ['fr', 320, 568, 'lunch', -1]
];
const example = lang => {
  const st = state({ lang }, 1), baby = st.babies[0], e = baby.log[0];
  baby.ilhaDeco = { map: 2, said: 99, items: [] };
  baby.log = [
    { ...e, id: 'a', food: 'pear', date: '2026-12-07' },
    { ...e, id: 'b', food: 'apple', date: today, meal: 'breakfast', note: 'Manter' }
  ];
  st.babies.push({ ...baby, id: 'b2', name: 'Luz', log: [
    { ...e, id: 'c', food: 'cinnamon', date: today, note: 'Outro perfil' }
  ] });
  return st;
};
const fits = node => node.scrollWidth <= node.clientWidth + 1 && !/undefined|Outro perfil/.test(node.innerText);
const kitchen = async p => {
  await p.locator('.walkStart').tap();
  await p.locator('#isleWorld button[data-z=cozinha] .isignb').first().tap();
  await p.locator('.insidePad').focus();
  await p.keyboard.press('Tab');
  const spot = p.locator('.inside .tasteSpot');
  await spot.focus();
  await spot.tap();
  const basket = p.locator('#sheet[open] .tasteBook');
  await basket.locator('.tastePick[data-food=apple]').tap();
  await basket.locator('.cookStart').tap();
  const table = p.locator('.cookPanel[data-recipe="11"]'), next = table.locator('.cookNext');
  for (const id of ['apple', 'pear']) await table.locator('.cookFood[data-food=' + id + ']').tap();
  await next.tap();
  const steps = await p.evaluate(() => window.DiaryRecipes.list[11].passos.length);
  for (let i = 0; i <= steps; i++) await next.tap();
  await table.locator('.cookDone .cookCarry').tap();
  await p.locator('.inside[data-place=casa].isDining .servePanel').waitFor();
};

// Uma falha de quota tem de deixar o formulário disponível e o diário intacto.
const full = async (p, button) => {
  await p.evaluate(() => {
    const orig = Storage.prototype.setItem;
    window.restoreSpace = () => { Storage.prototype.setItem = orig; };
    Storage.prototype.setItem = function (k, v) {
      if (k === 'pn-food-diary') throw new DOMException('Full', 'QuotaExceededError');
      return orig.call(this, k, v);
    };
  });
  try { await button.tap(); }
  finally { await p.evaluate(() => window.restoreSpace()); }
  return p.locator('#local-warning').isVisible();
};
module.exports = async ({ browser, base }) => {
  for (const [lang, width, height, meal, like] of cases) {
    const p = await open(browser, base, {
      st: example(lang), time: new Date(today + 'T14:10:00Z'), wait: 220,
      ctx: { viewport: { width, height }, reducedMotion: 'reduce' },
      init: "localStorage.setItem('pn-frase-dia','2026-12-14');"
    });
    try {
      p.setDefaultTimeout(6200);
      const current = p.locator('#tabs [aria-current=page]'), tab = await current.textContent();
      const room = p.locator('.inside[data-place=casa]'), panel = room.locator('.servePanel');
      const choose = id => panel.locator('.serveFood[data-food=' + id + ']');
      const response = id => panel.locator('.serveResponse[data-food=' + id + ']');
      const next = panel.locator('.serveNext'), save = panel.locator('.serveSave');
      const review = panel.locator('.serveReview'), done = panel.locator('.serveSaved');
      const before = await saved(p), original = before.babies[0].log;
      const intact = async () => {
        const now = await saved(p);
        return now.current === before.current && same(now.babies[0].log, original) &&
          same(now.babies[1], before.babies[1]);
      };
      const back = async () => {
        await room.locator('.insidePad').waitFor();
        return !await p.locator('.isDining,.servePanel,#sheet[open]').count() &&
          await current.textContent() === tab && p.url() === base && p.context().pages().length === 1;
      };
      await kitchen(p);
      if (lang === 'pt') {
        await panel.locator('.serveMeal').selectOption('breakfast');
        await panel.locator('.serveStart').tap();
        ok(await choose('apple').isDisabled() && await choose('pear').isEnabled() && await next.isDisabled(),
          'a maçã já registada ao pequeno-almoço não se duplica');
        await choose('pear').tap();
        p.once('dialog', d => d.accept());
        await room.locator('.serveExit').tap();
        ok(await back() && await intact(), 'cancelar depois de escolher a pera conserva o registo anterior');
        await room.locator('.zback').tap();
        await p.locator('body:not(.zoning) .walkExit').tap();
        await kitchen(p);
        await p.keyboard.press('Escape');
        ok(await back() && await intact(), 'Esc devolve o passeio na Casinha sem registar');
        await room.locator('.zback').tap();
        await p.locator('body:not(.zoning) .walkExit').tap();
        await kitchen(p);
      }
      const select = panel.locator('.serveMeal');
      ok(await select.inputValue() === 'lunch' && await room.locator('.serveBaby').isVisible() &&
        await room.locator('.serveDish').isVisible() && await panel.evaluate(fits) && await intact(),
        lang + ' · o prato chega à Casinha à hora do almoço, sem gravar');
      await select.selectOption(meal);
      await panel.locator('.serveStart').tap();
      await choose('apple').waitFor();
      ok(await panel.locator('.serveFood').count() === 3 && await choose('cinnamon').isVisible() &&
        await panel.locator('.serveFood[aria-pressed=false]').count() === 3 && await next.isDisabled() &&
        await panel.evaluate(fits) && await intact(), lang + ' · servir não presume que o bebé provou algum ingrediente');
      await choose('pear').tap();
      await choose('apple').tap();
      await next.tap();
      const pear = response('pear'), apple = response('apple'), note = 'Nota de ensaio · ' + lang;
      await pear.locator('.serveLike[data-like="1"]').tap();
      await pear.locator('textarea.serveNote').fill(note);
      if (lang === 'pt') {
        const previous = panel.locator('.servePrev');
        await previous.tap(); await previous.tap();
        p.once('dialog', d => d.dismiss());
        await select.selectOption('breakfast');
        ok(await select.inputValue() === meal, 'mudar para uma refeição com alimentos repetidos pede confirmação');
        await select.selectOption('snack'); await select.selectOption(meal);
        await panel.locator('.serveStart').tap();
        await next.tap();
        ok(await pear.locator('textarea.serveNote').inputValue() === note &&
          await pear.locator('[data-like="1"]').getAttribute('aria-pressed') === 'true' && await intact(),
          'mudar de refeição preserva respostas compatíveis sem escrever no diário');
      }
      await next.tap();
      await apple.waitFor();
      ok(!await apple.locator('input.serveConcern').isChecked() && !await apple.locator('textarea.serveNote').inputValue(),
        lang + ' · a maçã tem resposta independente da pera, na ordem escolhida');
      if (like !== null) await apple.locator('.serveLike[data-like="' + like + '"]').tap();
      await apple.locator('input.serveConcern').check();
      await next.tap();
      await review.waitFor();
      if (lang === 'pt') {
        await panel.locator('.servePrev').tap();
        ok(await apple.locator('input.serveConcern').isChecked() && await intact(),
          'voltar à maçã mantém a suspeita apenas no rascunho');
        await next.tap();
      }
      ok(await review.isVisible() && await panel.evaluate(fits) && await intact(),
        lang + ' · o resumo aguarda a confirmação da família sem alterar os perfis');
      if (lang === 'pt') {
        ok(await full(p, save) && !await p.locator('#local-warning button').count() && await review.isVisible() && !await done.isVisible() && await intact(),
          'sem espaço, não há sucesso falso e o rascunho pode ser confirmado de novo');
      }
      // Dois cliques, incluindo um evento tardio no botão retirado da sala.
      await save.evaluate(b => { b.click(); b.click(); });
      await done.waitFor();
      const after = await saved(p), log = after.babies[0].log, added = log.slice(original.length);
      const matches = (food, like, reaction, note) => {
        const entry = added.find(x => x.food === food);
        return entry && entry.id && same(entry, {
          id: entry.id, food, like, reaction, checked: reaction, note, date: today, meal, recipe: 11
        });
      };
      ok(added.length === 2 && new Set(log.map(e => e.id)).size === log.length &&
        matches('pear', 1, false, note) && matches('apple', like, true, '') &&
        same(log.slice(0, original.length), original), lang + ' · só duas entradas, sem canela, com gosto, suspeita, nota e receita exatos');
      ok(after.current === before.current && same(after.babies[1], before.babies[1]) &&
        same(after.babies[0].plan, before.babies[0].plan) && await panel.evaluate(fits),
        lang + ' · confirmar preserva o plano e o diário do outro bebé');
      if (lang === 'pt') {
        const undo = panel.locator('.serveUndo');
        ok(await full(p, undo) && await done.isVisible() && same((await saved(p)).babies[0].log, log),
          'se faltar espaço ao desfazer, a refeição confirmada permanece');
        await undo.tap();
        await review.waitFor();
        ok(await intact(), 'desfazer repõe o diário anterior e permite rever a decisão');
        await save.tap();
        await done.waitFor();
        const again = (await saved(p)).babies[0].log;
        const fields = arr => arr.slice(original.length).map(({ id, ...rest }) => rest);
        ok(same(fields(again), fields(log)), 'reconfirmar mantém as respostas sem duplicar os ingredientes');
      }
      await panel.locator('.serveFinish').tap();
      ok(await back() && !p.errs.length, lang + ' · continuar na Casinha sem sair do mundo nem erros ' + p.errs.join(' '));
    } finally { await p.context().close(); }
  }
};
