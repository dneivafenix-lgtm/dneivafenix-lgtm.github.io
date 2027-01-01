// Da Casinha à Árvore. A maçã já foi provada, a pera e a canela só no outro perfil.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok } = require('./lib');
const cases = [
  ['pt', 390, 844, ['pear', 'cinnamon']],
  ['es', 390, 664, ['pear']],
  ['en', 375, 667, ['pear'], 'marco'],
  ['fr', 320, 568, ['cinnamon'], 'suspeita'],
  ['pt', 390, 844, []]
];
const example = (lang, milestone) => {
  const st = state({ lang }, 1), baby = st.babies[0], e = baby.log[0];
  const foods = ['apple'];
  if (milestone) foods.push('carrot', 'pumpkin', 'sweetpotato', 'broccoli', 'banana', 'avocado', 'oats', 'peas');
  const entry = food => ({ ...e, id: food, food, date: '2026-12-07' });
  baby.ilhaDeco = { map: 2, said: 99, items: [] };
  baby.log = foods.map(entry);
  st.babies.push({ ...baby, id: 'b2', name: 'Luz', log: ['pear', 'cinnamon'].map(entry) });
  return st;
};
const enter = async (p, place) => {
  await p.locator('.walkStart').tap();
  await p.locator('#isleWorld button[data-z=' + place + '] .isignb').first().tap();
  await p.locator('.insidePad').waitFor();
};
const prepare = async (p, lang) => {
  await enter(p, 'cozinha');
  await p.locator('.insidePad').focus();
  await p.keyboard.press('Tab');
  const basket = p.locator('.inside .tasteSpot');
  await basket.focus();
  await basket.tap();
  await p.locator('.tastePick[data-food=apple]').tap();
  await p.locator('.cookStart').tap();
  const recipe = await p.evaluate(k => k === 'pt' ? window.DiaryRecipes.list[11] : window.DiaryRecipesI18n[k][11], lang);
  await p.locator('.cookSwap select').selectOption({ label: recipe.t });
  const table = p.locator('.cookPanel[data-recipe="11"]');
  await table.locator('.cookFood[data-food=apple]').tap();
  for (let i = 0; i < recipe.passos.length + 2; i++) await table.locator('.cookNext').tap();
  await table.locator('.cookCarry').tap();
  await p.locator('.serveStart').tap();
};
const foods = nodes => nodes.evaluateAll(items => items.map(n => n.dataset.food).sort());
const fits = node => node.scrollWidth <= node.clientWidth + 1 && !/undefined|Luz/.test(node.innerText);
module.exports = async ({ browser, base }) => {
  for (const [lang, width, height, fresh, scenario] of cases) {
    const milestone = scenario === 'marco', caution = scenario === 'suspeita';
    const p = await open(browser, base, {
      st: example(lang, milestone), wait: 220, time: new Date('2026-12-14T14:10:00Z'),
      ctx: { viewport: { width, height }, reducedMotion: 'reduce' },
      init: "localStorage.setItem('pn-frase-dia','2026-12-14');"
    });
    try {
      p.setDefaultTimeout(6500);
      const current = p.locator('#tabs [aria-current=page]'), tab = await current.textContent();
      const before = await saved(p), log = before.babies[0].log;
      const panel = p.locator('.servePanel'), save = panel.locator('.serveSave');
      const call = p.locator('.serveBloom'), welcome = p.locator('.bloomWelcome[role=status]');
      const tree = p.locator('.inside[data-place=arvore]'), flowers = tree.locator('.tasteFlowers i[data-food]');
      const all = [...log.map(e => e.food), ...fresh].sort(), added = [...fresh].sort();
      await prepare(p, lang);
      const tried = ['apple', ...fresh];
      for (const id of tried) await panel.locator('.serveFood[data-food=' + id + ']').tap();
      await panel.locator('.serveNext').tap();
      for (const id of tried) {
        if (caution && id === 'cinnamon') await panel.locator('input.serveConcern').check();
        await panel.locator('.serveNext').tap();
      }
      if (fresh.length === 2) {
        await save.evaluate(b => {
          const set = Storage.prototype.setItem;
          Storage.prototype.setItem = function (k, v) {
            if (k === 'pn-food-diary') throw new DOMException('Full', 'QuotaExceededError');
            return set.call(this, k, v);
          };
          try { b.click(); } finally { Storage.prototype.setItem = set; }
        });
        ok(await panel.locator('#local-warning').isVisible() && !await call.count() && same((await saved(p)).babies[0].log, log),
          'sem espaço, não há flores nem provas falsas');
        await save.tap();
        await call.waitFor();
        await panel.locator('.serveUndo').tap();
        ok(!await call.count() && !await p.locator('.bloomGo').count() && same((await saved(p)).babies[0].log, log),
          'desfazer retira o convite e repõe o diário');
      }
      await save.evaluate(b => { b.click(); b.click(); });
      await panel.locator('.serveSaved').waitFor();
      const after = await saved(p), recorded = after.babies[0].log;
      ok(same(recorded.slice(log.length).map(e => e.food).sort(), tried.sort()) && same(after.babies[1], before.babies[1]),
        lang + ' · só as provas confirmadas, mesmo com duplo toque e outro perfil');
      if (!fresh.length) {
        ok(!await call.count() && !await p.locator('.bloomGo').count(), 'repetir a maçã noutro dia não faz nascer outra flor');
        await panel.locator('.serveFinish').tap();
      } else {
        ok(same(await foods(call.locator('.bloomFlower[data-food]')), added) && await panel.evaluate(fits) &&
          !!(await panel.locator('.serveUndo').innerText()).trim() &&
          (await panel.locator('.serveScroll').getAttribute('aria-label')).includes(await call.locator('.bloomLine > span').innerText()) &&
          await p.locator('.serveBloom.care').isVisible() === caution, lang + ' · uma flor por novidade à mesa, com cuidado se houver suspeita');
        await p.locator('.bloomGo').tap();
        await welcome.waitFor();
        ok(same(await foods(tree.locator('.tasteFlowers i.fresh')), added) && same(await foods(flowers), all) &&
          await welcome.evaluate(fits) && await p.locator('.bloomWelcome.care').isVisible() === caution,
          lang + ' · a Árvore recebe apenas as flores novas e conserva as anteriores');
        ok(await current.textContent() === tab && p.url() === base && p.context().pages().length === 1 &&
          !await p.locator('#sheet[open],.carriedBloom').count() && same((await saved(p)).babies[0].log, recorded),
          lang + ' · a viagem termina no mundo sem reescrever a refeição');
        if (milestone) {
          ok(await tree.locator('.arvball.got[data-m="10"]').isVisible(), 'o décimo alimento acende o marco sem interromper a chegada');
          await tree.locator('.zback').tap();
          await p.locator('#sheet[open] .cert').waitFor();
          ok(same((await saved(p)).babies[0].marcos, [10]), 'o certificado fica disponível ao sair da Árvore');
        }
      }
      if (lang === 'pt') {
        await p.reload();
        await enter(p, 'arvore');
        ok(same(await foods(flowers), all) && !await p.locator('.bloomWelcome,.tasteFlowers i.fresh,.carriedBloom').count(),
          'ao reabrir, as flores ficam na copa sem repetir a festa');
      }
      ok(!p.errs.length, lang + ' · sem erros no percurso das flores ' + p.errs.join(' '));
    } finally { await p.context().close(); }
  }
};
