// Chamada local em PT-PT às 16h30. O microfone e a reprodução da Zara são simulados.
const { isDeepStrictEqual } = require('node:util');
const { iso, ok, saved, state } = require('./lib');
const { session, say, clips } = require('./voz-lib');

module.exports = async ({ browser, base }) => {
  const time = new Date('2026-12-15T16:30:00Z'); // Lisboa em dezembro
  const today = iso(time), yesterday = iso(new Date(+time - 864e5));
  const snack = [today, 'snack', 'strawberry'];
  const lunch = [today, 'lunch', 'strawberry'];
  const pair = date => [[date, 'lunch', 'strawberry'], [date, 'lunch', 'carrot']];

  // Cada percurso começa com uma chamada e um diário vazio.
  async function call(run) {
    const p = await session(browser, base, {
      path: '?companhia=local', time, ctx: { reducedMotion: 'reduce' },
      st: state({ nuvemVoice: true, since: yesterday }, 0)
    });
    try {
      const card = p.locator('.cvcard.up');
      const meal = async () => (await card.locator('.nvmeals [aria-pressed=true]').allTextContents()).join('');
      const recorded = async expected => {
        const baby = (await saved(p)).babies[0];
        const rows = baby.log.map(x => [x.date, x.meal, x.food].join('/')).sort();
        return !baby.journal.length && isDeepStrictEqual(rows, expected.map(x => x.join('/')).sort());
      };
      const draft = async (label, audio, previous = []) => {
        ok(await meal() === label && await clips(p) === audio && await recorded(previous),
          '«' + audio + '» coincide com o cartão e não altera o diário antes do sim');
      };
      const confirm = async (words, expected) => {
        await say(p, 'Gostou de tudo e não teve reação');
        ok(await card.locator('.nvsave').isEnabled() && (await clips(p)).endsWith(' save'), 'confirmação disponível após as duas respostas');
        await say(p, words);
        ok(!await card.count() && await recorded(expected), '«' + words + '» fecha o cartão e guarda só a proposta confirmada');
      };
      await run({ speak: words => say(p, words), meal, recorded, draft, confirm, audio: () => clips(p) });
      ok(!p.errs.length && await p.evaluate(() => !window.__call.overlap && window.__call.taps === 1),
        'sem erros, sobreposição de escuta ou segundo toque no microfone');
    } finally { await p.context().close(); }
  }

  await call(async ({ speak, draft, confirm, recorded }) => {
    await speak('Morango e cenoura');
    await draft('Lanche', 'today snack food-strawberry food-carrot');
    await speak('Não, foi ao almoço');
    await draft('Almoço', 'today lunch food-strawberry food-carrot');
    await confirm('Sim, grava', pair(today));
    await speak('Sim');
    ok(await recorded(pair(today)), 'um novo sim não duplica a refeição nem a transfere para o lanche');
  });

  await call(async ({ speak, draft, confirm }) => {
    await speak('Ao lanche comeu morango');
    await draft('Lanche', 'today snack food-strawberry');
    await confirm('Sim', [snack]);
    await speak('Grava morangos ao almoço porque me esqueci');
    await draft('Almoço', 'today lunch food-strawberry', [snack]);
    await confirm('Sim, guarda', [snack, lunch]);
  });

  await call(async ({ speak, draft, confirm, recorded }) => {
    await speak('Esqueci-me de registar o almoço de ontem');
    ok(await recorded([]), 'só a data e a refeição não criam um registo');
    await speak('Morango e cenoura');
    await draft('Almoço', 'yesterday lunch food-strawberry food-carrot');
    await confirm('Sim, guarda', pair(yesterday));
  });

  await call(async ({ speak, draft, confirm, recorded }) => {
    await speak('Morango');
    await speak('Cenoura e pera.');
    await draft('Lanche', 'today snack food-strawberry food-carrot food-pear');
    await speak('Não, foi ao almoço.');
    await draft('Almoço', 'today lunch food-strawberry food-carrot food-pear');
    await speak('Acrescenta cenoura, banana e ovo.');
    await draft('Almoço', 'today lunch food-strawberry food-carrot food-pear food-banana food-egg');
    const all = ['strawberry','carrot','pear','banana','egg'].map(id => [today, 'lunch', id]);
    await confirm('Sim, guarda tudo', all);
    await speak('Sim, guarda tudo');
    ok(await recorded(all), 'lista de cinco alimentos sem duplicados, mesmo repetindo a confirmação');
  });

  await call(async ({ speak, draft, confirm, recorded }) => {
    await speak('Grava morangos e cenoura ao almoço porque me esqueci.');
    await draft('Almoço', 'today lunch food-strawberry food-carrot');
    await confirm('Sim, guarda os dois', pair(today));
    await speak('Podes registar os morangos e a cenoura ao jantar?');
    await draft('Jantar', 'today dinner food-strawberry food-carrot', pair(today));
    await confirm('Sim, guarda os morangos e a cenoura', [...pair(today), [today,'dinner','strawberry'],[today,'dinner','carrot']]);
    await speak('Ao almoço. Murango.');
    await speak('E também comeu banana.');
    await draft('Almoço', 'today lunch food-strawberry food-banana', [...pair(today),[today,'dinner','strawberry'],[today,'dinner','carrot']]);
    await speak('Cancela');
    ok(await recorded([...pair(today),[today,'dinner','strawberry'],[today,'dinner','carrot']]), 'cancelar a lista não altera as outras refeições');
  });

  await call(async ({ speak, draft, confirm, recorded, meal }) => {
    await speak('Morango ao almoço e cenoura ao lanche');
    ok(!await meal() && await recorded([]), 'duas refeições não são propostas como uma só');
    await speak('Cancela');
    await speak('Ao almoço morangos, cenoura e pera.');
    await speak('Sim, mas foi ao jantar.');
    await draft('Jantar', 'today dinner food-strawberry food-carrot food-pear');
    await speak('Sim, guarda os dois');
    ok(await meal() === 'Jantar' && await recorded([]), 'uma contagem que não coincide não confirma o cartão');
    await speak('Foi ao almoço');
    await confirm('Sim, regista', [...pair(today),[today,'lunch','pear']]);
  });

  await call(async ({ speak, draft, recorded, confirm, meal }) => {
    await speak('Esqueci-me de registar o almoço.');
    await speak('Cancela.');
    await speak('Cenoura.');
    await draft('Lanche', 'today snack food-carrot');
    await speak('Não foi ao almoço');
    await speak('Sim, guarda');
    ok(await meal() === 'Lanche' && await recorded([]), 'negar uma refeição não indica outra nem autoriza guardar');
    await speak('Não é o lanche, é o almoço');
    await draft('Almoço', 'today lunch food-carrot');
    await speak('E morango e pera');
    await draft('Almoço', 'today lunch food-carrot food-strawberry food-pear');
    await speak('Guarda os três no jantar');
    await draft('Jantar', 'today dinner food-carrot food-strawberry food-pear');
    await confirm('Sim, guarda os três', ['carrot','strawberry','pear'].map(id => [today, 'dinner', id]));
  });

  await call(async ({ speak, meal, draft, confirm, recorded, audio }) => {
    for (const change of ['Foi no almoço', 'Grava ao almoço']) {
      await speak('Morango');
      await draft('Lanche', 'today snack food-strawberry');
      await speak(change);
      await draft('Almoço', 'today lunch food-strawberry');
      await speak('Não guardes');
      ok(await recorded([]), 'a negação depois de «' + change + '» não guarda nada');
    }
    await speak('Grava morangos ao almoço');
    await draft('Almoço', 'today lunch food-strawberry');
    for (let i = 0; i < 2; i++) {
      await speak('Hoje, lanche. Morango. Queres que guarde?');
      ok(await meal() === 'Almoço' && !(await audio()).includes('food-strawberry') && await recorded([]),
        'o eco do resumo não relança a pergunta, não muda a refeição nem grava');
    }
    await confirm('Sim, guarda os morangos', [lunch]);
  });
};
