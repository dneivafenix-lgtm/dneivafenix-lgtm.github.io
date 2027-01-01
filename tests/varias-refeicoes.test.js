// Chamada PT-PT com transcrições fictícias às 16h30, sem microfone nem áudio real.
const { isDeepStrictEqual } = require('node:util');
const { iso, ok, saved, state } = require('./lib');
const { session, say, clips } = require('./voz-lib');

module.exports = async ({ browser, base }) => {
  const time = new Date('2026-12-15T16:30:00Z');
  const phrase = 'Ao almoço comeu morango e cenoura e ao lanche banana e pera';
  const all = 'Gostou de tudo e não teve reação';
  const expected = [
    ['lunch', 'strawberry', 1, false], ['lunch', 'carrot', 1, false],
    ['snack', 'banana', 1, false], ['snack', 'pear', 1, false]
  ];

  async function call(run) {
    const p = await session(browser, base, {
      path: '?companhia=local', time, ctx: { reducedMotion: 'reduce' },
      st: state({ nuvemVoice: true, since: '2026-12-14' }, 0)
    });
    try {
      const card = p.locator('.cvcard.up'), save = card.locator('.nvsave');
      const recorded = async (rows = []) => {
        const { log, journal } = (await saved(p)).babies[0];
        return !journal.length && log.every(x => x.date === iso(time) && x.checked === true) &&
          new Set(log.map(x => x.id)).size === rows.length &&
          isDeepStrictEqual(log.map(x => [x.meal, x.food, x.like, x.reaction]).sort(), [...rows].sort());
      };
      const blocked = async () => await save.isDisabled() && await recorded() && !/\bsave\b/.test(await clips(p));
      await run({ p, card, save, recorded, blocked, speak: text => say(p, text) });
      ok(!p.errs.length && await p.evaluate(() => !window.__call.overlap && window.__call.taps === 1),
        'uma chamada, sem erros, segundo toque no microfone ou escutas sobrepostas');
    } finally { await p.context().close(); }
  }

  await call(async ({ p, speak, card, save, recorded, blocked }) => {
    // Uma gravação por refeição seguida de outra deixaria uma versão parcial no armazenamento.
    await p.evaluate(() => {
      const write = Storage.prototype.setItem;
      window.__counts = [];
      Storage.prototype.setItem = function (key, value) {
        if (key === 'pn-food-diary') window.__counts.push(JSON.parse(value).babies[0].log.length);
        return write.call(this, key, value);
      };
    });
    await speak(phrase);
    const groups = await card.locator('.nvmealgroup').evaluateAll(nodes => nodes.map(g =>
      [g.dataset.meal, ...Array.from(g.querySelectorAll('.nvitems li'), li => li.dataset.food)]));
    ok(isDeepStrictEqual(groups, [['lunch', 'strawberry', 'carrot'], ['snack', 'banana', 'pear']]) &&
      await blocked(), 'almoço e lanche no mesmo cartão, sem guardar nem pedir confirmação prematura');
    await speak('Sim');
    ok(await blocked() && !await card.locator('.nvitems [aria-pressed=true]').count(),
      'um sim prematuro não escolhe gostos nem descarta reações');
    await speak(all);
    const audio = (await clips(p)).split(' ');
    ok(await save.isEnabled() && await recorded() && audio.includes('lunch') && audio.includes('snack') &&
      expected.every(([, food]) => audio.includes('food-' + food)) && audio.filter(x => x === 'save').length === 1 && audio.at(-1) === 'save',
      'uma resposta global completa os quatro alimentos e a Zara só pede um sim no fim do resumo');
    await speak('Sim');
    ok(!await card.count() && await recorded(expected) && await p.evaluate(() =>
      window.__counts.includes(4) && window.__counts.every(n => n === 0 || n === 4)),
      'um sim guarda os quatro alimentos nas refeições certas, sem estados parciais');
    await speak('Sim');
    ok(await recorded(expected), 'outro sim não duplica os registos');
  });

  await call(async ({ speak, card, save, recorded, blocked }) => {
    await speak('Ao almoço comeu morango e ao lanche pera');
    await speak('Gostou de tudo');
    await speak('Sim, guarda tudo');
    ok(await blocked(), 'o gosto por si só não responde à pergunta sobre possíveis reações');
    await speak('Teve reação ao morango');
    ok(await blocked() && !await card.locator('[data-food="pear"] .nvreaction [aria-pressed=true]').count(),
      'a reação ao morango não responde pela pera');
    await speak('Não teve reação à pera');
    ok(await save.isEnabled() && await recorded(), 'as duas respostas ficam em revisão até ao sim');
    await speak('Sim');
    ok(await recorded([['lunch', 'strawberry', 1, true], ['snack', 'pear', 1, false]]),
      'a suspeita de reação só fica assinalada no alimento indicado');
  });

  await call(async ({ speak, recorded, blocked }) => {
    await speak('Ao jantar comeu cenoura');
    await speak('Não teve alergia');
    await speak('Sim');
    ok(await blocked(), 'negar uma alergia não responde se gostou, mesmo com um único alimento');
    await speak('Não gostou');
    await speak('Sim');
    ok(await recorded([['dinner', 'carrot', -1, false]]), 'não gostar e não ter reação são respostas distintas');
  });

  await call(async ({ speak, card, save, recorded }) => {
    await speak('Ao almoço comeu morango e ao lanche morango');
    const item = meal => card.locator('.nvmealgroup[data-meal="' + meal + '"] li[data-food="strawberry"]');
    await item('lunch').locator('.nvtaste button').nth(1).click();
    await item('lunch').locator('.nvreaction button').nth(1).click();
    await item('snack').locator('.nvtaste button').nth(2).click();
    ok(await save.isDisabled() && await recorded(), 'o mesmo alimento no lanche exige a sua própria resposta');
    await item('snack').locator('.nvreaction button').first().click();
    await save.click();
    ok(await recorded([['lunch', 'strawberry', 0, false], ['snack', 'strawberry', -1, true]]),
      'as escolhas por toque preservam gostos e reações diferentes para o mesmo alimento');
  });

  await call(async ({ speak, card, save, recorded }) => {
    await speak(phrase + '. Gostou de tudo e não teve alergia');
    ok(await save.isEnabled() && await recorded(), 'as duas respostas na frase inicial dispensam perguntas adicionais');
    await speak('Ao lanche troca a pera por maçã');
    const changed = card.locator('[data-food="apple"]');
    ok(await save.isDisabled() && await changed.count() === 1 && !await changed.locator('[aria-pressed=true]').count() &&
      await card.locator('.nvitems [aria-pressed=true]').count() === 6, 'um alimento substituído exige respostas próprias e mantém as outras três provas');
    await speak('Não gostou da maçã e não teve reação');
    await speak('Sim');
    ok(await recorded([...expected.slice(0, 3), ['snack', 'apple', -1, false]]), 'a troca no lanche não muda o almoço');
  });

  await call(async ({ speak, card, save, recorded }) => {
    await speak('Ao almoço morango e ao lanche banana. Não houve reação ao morango');
    ok(await card.locator('li[data-food="strawberry"]').count() === 1 &&
      await card.locator('[data-meal="lunch"] .nvreaction button').last().getAttribute('aria-pressed') === 'true',
      'uma resposta no fim da frase não duplica o morango no lanche');
    await speak('Gostou do morango e não gostou da banana');
    await speak('Não teve alergia à banana');
    ok(await save.isEnabled() && await recorded(), 'as opiniões de alimentos diferentes ficam no mesmo resumo');
    await speak('Sim');
    ok(await recorded([expected[0], ['snack', 'banana', -1, false]]), 'gosto e ausência de reação corretos em cada refeição');
  });

  await call(async ({ speak, card, save, recorded, p }) => {
    await speak('Ao almoço comeu morango e ao lanche pera');
    await speak('Gostou de tudo e teve reação ao morango');
    await speak('Não teve reação');
    ok(await save.isDisabled() && await card.locator('[data-food="strawberry"] .nvreaction button').first().getAttribute('aria-pressed') === 'true',
      'uma resposta geral não apaga uma suspeita individual');
    await speak('Não teve reação à pera');
    await p.evaluate(() => {
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === 'pn-food-diary') throw new DOMException('sem espaço', 'QuotaExceededError');
        return write.call(this, key, value);
      };
      window.__retry = () => { Storage.prototype.setItem = write; };
    });
    await save.click();
    ok(await recorded() && await save.isEnabled(), 'uma falha de escrita mantém as duas refeições pendentes');
    await p.evaluate(() => window.__retry());
    await save.click();
    ok(await recorded([['lunch', 'strawberry', 1, true], expected[3]]), 'repetir a gravação recupera o conjunto sem duplicados');
  });

  await call(async ({ speak, p, card, save, recorded }) => {
    await speak(phrase);
    await speak(all);
    ok(await save.isEnabled(), 'é possível cancelar mesmo depois de preencher todos os detalhes');
    await speak('Cancela');
    await speak('Sim');
    ok(!await card.count() && await recorded(), 'cancelar descarta a proposta inteira, mesmo com um sim tardio');
    await speak('Quero só desabafar');
    await speak(phrase);
    await speak(all);
    await speak('Sim');
    ok(await p.locator('.cvpanel.confiding').count() && !await card.count() && await recorded(),
      'em desabafo a mesma sequência não cria propostas, refeições ou notas');
  });
};
