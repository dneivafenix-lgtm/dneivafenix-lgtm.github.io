// Só a interpretação das correções. Carregar o catálogo real numa página
// vazia, sem a aplicação, diário, pedidos remotos, som nem microfone.
const path = require('path');
const { isDeepStrictEqual } = require('util');
const { ROOT, ok } = require('./lib');

module.exports = async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    for (const file of ['foods.js', 'nuvem.js']) await page.addScriptTag({ path: path.join(ROOT, file) });
    const pear = { id: 'pear', like: -1 }, banana = { id: 'banana', like: 1 };
    const pair = { items: [pear, banana], meal: 'dinner', daysAgo: 0, reaction: false };
    const only = { ...pair, items: [pear] };
    const cases = [];
    const change = (text, patch, draft = pair) => cases.push([text, draft, { draft: { ...draft, ...patch } }]);
    change('afinal foi ao almoço', { meal: 'lunch' });
    change('foi ao almoço e não ao jantar', { meal: 'lunch' });
    change('Afinal foi ao pequeno-almoço.', { meal: 'breakfast' });
    change('não foi ao jantar, foi ao lanche', { meal: 'snack' });
    change('afinal foi ontem', { daysAgo: 1 });
    change('foi anteontem e não hoje', { daysAgo: 2 });
    change('afinal foi hoje', { daysAgo: 0 }, { ...pair, daysAgo: 2 });
    change('troca a pera por maçã', { items: [{ id: 'apple', like: -1 }, banana] });
    change('troca a pera pela maçã', { items: [{ id: 'apple', like: -1 }, banana] });
    change('afinal foi maçã e não pera', { items: [{ id: 'apple', like: -1 }, banana] });
    change('afinal foi uma maçã, não foi a pera', { items: [{ id: 'apple', like: -1 }, banana] });
    change('afinal não foi banana, foi abóbora', { items: [pear, { id: 'pumpkin', like: 1 }] });
    change('afinal gostou', { items: [{ ...pear, like: 1 }] }, only);
    change('afinal gostou da pera', { items: [{ ...pear, like: 1 }, banana] });
    change('não gostou', { items: [{ ...banana, like: -1 }] }, { ...pair, items: [banana] });
    change('não gostou da banana', { items: [pear, { ...banana, like: -1 }] });
    change('tira a pera', { items: [banana] });
    change('acrescenta cenoura', { items: [pear, banana, { id: 'carrot', like: null }] });
    const combined = [pear, banana, { id: 'carrot', like: null }, { id: 'egg', like: null }];
    change('acrescenta cenoura e ovo', { items: combined });
    change('Cenoura, ovo e cenoura', { items: combined });
    change('E também cenoura e ovo', { items: combined });
    change('Não, foi ao almoço.', { meal: 'lunch' });
    change('Sim, mas foi no almoço', { meal: 'lunch' });
    change('Não, ao almoço', { meal: 'lunch' });
    change('Não é o jantar, é o almoço', { meal: 'lunch' });
    change('Ao almoço, não ao jantar', { meal: 'lunch' });
    change('Muda a refeição para o almoço', { meal: 'lunch' });
    change('Guarda os dois no almoço', { meal: 'lunch' });
    change('Sim, guarda tudo mas ao almoço', { meal: 'lunch' });
    change('Grava ao almoço de ontem', { meal: 'lunch', daysAgo: 1 });
    change('Nuvem, podes acrescentar batata-doce, por favor?', { items: [pear, banana, { id: 'sweetpotato', like: null }] });
    change('afinal foi ao lanche', { meal: 'snack' }, { ...only, daysAgo: 1, reaction: true });

    for (const text of ['afinal gostou', 'não gostou', 'afinal foi maçã', 'não gostou da maçã',
      'afinal foi ontem ou hoje', 'foi ao almoço e não ao lanche', 'troca a pera por pera', 'troca a pera por banana',
      'afinal não foi a pera', 'afinal foi pera ou maçã', 'não foi ao almoço', 'afinal não foi ontem',
      'troca a manga por pera', 'troca a pera por maçã ou manga', 'acrescenta banana', 'tira a manga',
      'acrescenta cenoura ou ovo', 'acrescenta sopa', 'acrescenta cenoura 123']) cases.push([text, pair, { ask: true }]);
    cases.push(['tira a pera', only, { ask: true }]);

    for (const text of ['sim, guarda', 'não', 'cancela', 'sim, mas não guardes', 'podes repetir?', 'desfaz',
      'Nuvem, chega aqui', 'volta ao mundo', 'vamos à Cozinha', 'acrescenta cenoura à receita', 'tira a pera do cesto',
      'regista o almoço de ontem', 'ao almoço comeu banana', 'apaga o jantar', 'o que comeu ontem?',
      'escreve no diário: não gostou da pera', 'afinal gostou da pera mas vomitou', 'troca a pera por maçã, fez reação',
      'afinal foi ontem e ficou com manchas', 'afinal foi ao almoço e correu mal', 'afinal foi ontem e comeu banana',
      'tira a pera, preciso de ajuda', 'afinal não aguento mais',
      'acrescenta cenoura, estou cansada', 'o ovo correu bem']) cases.push([text, pair, null]);
    cases.push(['tira a pera', null, null], ['não gostou', { ...pair, items: [] }, null]);

    const results = await page.evaluate(rows => {
      const { parse, reviseDraft } = window.DiaryNuvem, { foods } = window.DiaryFoods;
      return rows.map(([text, draft]) => {
        const before = JSON.stringify(draft);
        const result = reviseDraft(text, draft, foods);
        const independent = !result?.draft || (result.draft !== draft && result.draft.items !== draft.items &&
          !result.draft.items.some(item => draft.items.includes(item)));
        return { result, clean: JSON.stringify(draft) === before && independent };
      }).concat([reviseDraft('afinal foi ontem', parse('ao jantar comeu pera e gostou', foods), foods)]);
    }, cases);
    const parsed = results.pop().draft;
    ok(parsed.daysAgo === 1 && parsed.meal === 'dinner' && parsed.items.length === 1 &&
      parsed.items[0].id === 'pear' && parsed.items[0].like === 1, 'aceita uma proposta vinda do interpretador da aplicação');
    ok(results.every(x => x.clean), 'sem alterações no cartão original nem objetos de alimentos partilhados');
    cases.forEach(([text, draft, expected], index) => {
      const goal = expected?.draft ? 'corrige' : expected?.ask ? 'pede esclarecimento' : 'segue a conversa';
      ok(isDeepStrictEqual(results[index].result, expected), '«' + text + '» · ' + goal + ' (' + (draft?.items.length || 0) + ')');
    });
  } finally { await context.close(); }
};
