// Um cesto sem receita também chega à mesa. Só o que a família confirma entra no diário.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok } = require('./lib');
const cases = [
  { lang: 'pt', place: 'horta', pick: ['cucumber', 'turnip'], first: true },
  { lang: 'en', place: 'pomar', pick: ['avocado', 'banana'], flagged: true, partial: true },
  { lang: 'fr', place: 'pomar', pick: ['cherry'], repeat: true },
  { lang: 'es', place: 'pomar', pick: ['orange'], flagged: true, blocked: true },
  { lang: 'pt', place: 'horta', pick: ['fennel'], birth: '', blocked: true },
  { lang: 'es', place: 'horta', pick: ['corn'], birth: '2026-09-10', blocked: true }
];

module.exports = async ({ browser, base }) => {
  for (const { lang, place, pick, first, repeat, flagged, partial, blocked, birth = '2026-06-05' } of cases) {
    const st = state({ lang }, 1), baby = st.babies[0], food = pick[0], label = lang + ' · ' + food;
    const entry = { ...baby.log[0], food: pick.at(-1), date: '2026-12-10', reaction: !!flagged };
    baby.birth = birth;
    baby.ilhaDeco = { map: 2, said: 99, items: [] };
    baby.log = repeat || flagged ? [entry] : [];
    st.babies.push({ ...baby, id: 'b2', name: 'Luz', log: [{ ...entry, id: 'x2', food, reaction: true }] });
    const p = await open(browser, base, {
      st, time: new Date('2026-12-14T14:10:00Z'), wait: 220,
      ctx: { viewport: repeat ? { width: 320, height: 568 } : { width: 390, height: 710 }, reducedMotion: 'reduce' },
      init: "localStorage.setItem('pn-frase-dia','2026-12-14');"
    });
    try {
      p.setDefaultTimeout(7500);
      const tap = selector => p.locator(selector).tap(), sheet = p.locator('#sheet[open]');
      const before = (await saved(p)).babies, intact = async () => same(before, (await saved(p)).babies);
      const ready = () => p.locator('.inside[data-place=' + place + '] .insideStart:enabled').waitFor({ state: 'attached' });
      await tap('.walkStart');
      await p.locator('#isleWorld button[data-z=' + place + '] .isignb').first().tap();
      await ready();
      for (const id of pick) {
        await tap('.inside .gardenList');
        await sheet.locator('.gardenFind[data-food=' + id + ']').tap();
        await ready();
        await p.locator('.insideCrop.near[data-food=' + id + ']').waitFor();
        await tap('.insideAction');
        await sheet.locator('.gardenGather,.gardenPick').first().tap();
        await sheet.waitFor({ state: 'detached' });
      }
      await tap('.harvestTravel');
      await p.locator('.inside[data-place=cozinha] .tasteSpot.near[data-food=' + pick.at(-1) + ']').waitFor();
      await tap('.insideAction');
      await sheet.locator('.tasteBook').waitFor();
      const go = sheet.locator('.simpleStart');
      if (blocked) {
        ok(!await go.count() && await intact() && !p.errs.length,
          label + ' · não sugerir a prova com reação anterior ou idade desconhecida ou insuficiente');
        continue;
      }
      const qa = await p.evaluate(() => window.DiaryI18n[document.documentElement.lang.split('-')[0]].simpleTaste);
      ok(await go.innerText() === qa.go && await sheet.evaluate(n => n.scrollWidth <= n.clientWidth + 1),
        label + ' · a ação cabe no painel e usa o idioma da família');
      if (partial) ok(await sheet.locator('.simpleSubset p').evaluate(n => /Avocado/.test(n.innerText) && !/Banana/.test(n.innerText)),
        'cesto misto · antes da viagem mostra-se que só segue o abacate');
      await go.tap();
      await p.locator('.serveStart').waitFor();
      const panel = p.locator('.servePanel[data-simple]:not([data-recipe])');
      ok(await panel.locator('.serveHead h2').innerText() === qa.title && await intact(),
        label + ' · chegar à mesa sem receita fictícia nem gravação');
      await tap('.serveStart');
      const choices = await panel.locator('.serveFood').evaluateAll(nodes => nodes.map(n => n.dataset.food));
      ok(same(choices, partial ? [food] : pick) && await panel.locator('.serveNext').isDisabled() &&
        !await panel.locator('[aria-pressed=true]').count() && await intact(),
        label + ' · só alimentos admissíveis e nenhum pré-selecionado');
      await tap('.serveFood[data-food=' + food + ']');
      await tap('.serveNext');
      await tap('.serveLike[data-like="1"]');
      await tap('.serveNext');
      ok(await intact() && !await p.locator('.serveBloom').count(), label + ' · rever não cria registos nem flores');
      if (partial) await p.evaluate(() => dispatchEvent(new StorageEvent('storage', { key: 'pn-food-diary' })));
      await tap('.serveSave');
      if (partial) {
        ok(await intact() && !await p.locator('.serveSaved').count() && !p.errs.length,
          'uma alteração noutra janela invalida a confirmação antiga');
        continue;
      }
      await p.locator('.serveSaved').waitFor();
      const after = (await saved(p)).babies, log = after[0].log, last = log.at(-1);
      ok(log.length === before[0].log.length + 1 && last.food === food && last.like === 1 && last.recipe === null &&
        same(after[1], before[1]) && await p.locator('.serveBloom').count() === (first ? 1 : 0),
        label + ' · confirma uma só prova no perfil certo e floresce apenas à primeira vez');
      await tap('.serveUndo');
      ok(await intact() && !await p.locator('.serveBloom').count() && !p.errs.length,
        label + ' · desfazer retira a prova e preserva os dois perfis');
    } finally { await p.context().close(); }
  }
};
