// Exemplos independentes do diário, sem microfone, síntese de voz ou checkout.
const { open, state, saved, ok } = require('./lib');
const assert = require('node:assert/strict');

module.exports = async ({ browser, base }) => {
  const init = `
    window.sideEffects = [];
    HTMLMediaElement.prototype.play = () => { sideEffects.push('som'); return Promise.reject(Error('som')); };
    window.SpeechRecognition = window.webkitSpeechRecognition = class { get processLocally(){ return this.local; } set processLocally(v){ this.local = v; }start(){sideEffects.push('mic')} abort(){} stop(){}};
    window.speechSynthesis?.cancel();
    localStorage.setItem('pn-frase-dia','2026-12-15');
  `;
  const launch = async (st, width, extra = '') => {
    const p = await open(browser, base, { st, init: init + extra, wait: 220, time: new Date('2026-12-15T14:00:00Z'),
      ctx: { reducedMotion: 'reduce', viewport: { width, height: 667 } } });
    p.setDefaultTimeout(7500);
    return p;
  };
  const clean = async p => !p.errs.length && !p.fb.length && await p.evaluate(() => !window.sideEffects.length);
  const diary = async p => {
    const baby = (await saved(p)).babies[0];
    return { log: baby.log, plan: baby.plan, bought: baby.bought, journal: baby.journal };
  };
  const firstTime = await launch(null, 320);
  try {
    await firstTime.locator('.welcomeExample').click();
    await firstTime.locator('.quickDemo .seeSplit').click();
    ok(await firstTime.locator('.exampleMeal').count() === 2 &&
      !await firstTime.locator('.quickDemo .writeMeal, .quickDemo .ghost:not([hidden]), .planopt').count(),
      'primeira abertura permite experimentar sem perfil, conta ou compra');
    await firstTime.locator('.quickDemo .primary').click();
    ok(await firstTime.locator('.welcomeExample').isVisible() && !(await saved(firstTime))?.onboarded &&
      await clean(firstTime), 'voltar ao arranque sem saltar o consentimento nem gravar um exemplo');
  } finally { await firstTime.context().close(); }
  for (const [i, lang] of ['pt', 'en', 'fr', 'es'].entries()) {
    const st = state({ lang, goals: i % 2 ? ['meals'] : ['browse'], nuvemVoice: false }, 0);
    const p = await launch(st, [390, 320, 375, 390][i]);
    try {
      const initial = await diary(p);
      const click = s => p.locator(s).first().click();
      const sheet = p.locator('#sheet[open]');
      const guide = p.locator('.wempty');
      await guide.press('Enter');
      const choices = p.locator('.startChoice button');
      ok(await choices.count() === 2 && await choices.first().getAttribute('data-start') === (i % 2 ? 'week' : 'meal'),
        lang + ' · os objetivos apenas mudam a ordem, ambas as opções disponíveis');
      await click('[data-start=meal]');
      await click('.seeSplit');
      ok(await p.locator('.exampleMeal').count() === 2 && await p.locator('.examplePair img').count() === 4 &&
        await p.locator('.quickDemo .writeMeal').count() === Number(lang === 'pt') &&
        !/undefined|null|Premium/.test(await sheet.innerText()), lang + ' · duas refeições fictícias sem oferta e conversa só em PT');
      await click('.quickDemo .linkish');
      await click('[data-start=week]');
      ok(await p.locator('.samplePlan .exampleMeal').count() === 3 && !await p.locator('.planopt').count(),
        lang + ' · a prévia abre antes da escolha de duração');
      await p.locator('.sampleTabs button').last().click();
      const first = p.locator('.sampleCard input').first();
      await first.check();
      await click('.sampleTabs button');
      await p.locator('.sampleTabs button').last().click();
      ok(await first.isChecked() && !/€|EUR|undefined|null/.test(await sheet.innerText()), lang + ' · lista temporária e sem preços');
      await click('.sampleActions .primary');
      ok(await p.locator('.planopt').count() === 3 && await p.locator('.skipPremium').count() === 1,
        lang + ' · mantém três durações e a opção gratuita');
      await click('.backSample');
      ok(await first.isChecked(), lang + ' · voltar à lista mantém apenas esta sessão de exemplo');
      await click('.sampleActions .ghost');
      await sheet.waitFor({ state: 'hidden' });
      await p.locator('#tabs button').nth(2).click();
      await p.locator('.seg button').nth(2).click();
      ok(await first.isVisible() && !await first.isChecked(), lang + ' · nova prévia limpa e abre na lista que foi pedida');
      await p.keyboard.press('Escape');
      if (lang === 'pt') {
        await click('.chips:not(.seg) .chip');
        await click('.rlist .recipe:not(:has(.ptag))');
        const add = await p.evaluate(() => DiaryI18n.pt.addToPlan);
        await sheet.getByRole('button', { name: add, exact: true }).click();
        ok(!await sheet.locator('.samplePlan').count() && await sheet.locator('.daylist button').count() > 0,
          'a receita gratuita propõe dias desta semana, sem alterar o plano antes da escolha');
        await p.keyboard.press('Escape');
      }
      assert.deepEqual(await diary(p), initial);
      ok(await clean(p), lang + ' · sem alterar o diário, sem som, publicidade ou erros');
    } finally { await p.context().close(); }
  }
  const p = await launch(state({ nuvemVoice: true }, 0), 390);
  try {
    await p.locator('.wempty').click();
    await p.locator('[data-start=meal]').click();
    await p.locator('.quickDemo .writeMeal').click();
    const input = p.locator('.cvpanel .nvtype input');
    await input.waitFor();
    ok(!await input.inputValue() && await p.locator('.cvpanel .nvsound').getAttribute('aria-pressed') === 'false',
      'campo vazio e conversa silenciosa mesmo com voz ligada nas definições');
    const send = async text => {
      const field = await p.locator('.cvcard.up').count() ? p.locator('.cvcard.up .nvcorrection input') : input;
      await field.click();
      await field.fill(text);
      await field.press('Enter');
    };
    await send('Ao almoço comeu morango e cenoura e ao lanche banana e pera');
    const card = p.locator('.cvcard.up');
    await card.locator('.nvmealgroup').nth(1).waitFor();
    ok(await card.locator('li[data-food]').count() === 4 && await card.locator('.nvsave').isDisabled() &&
      !(await diary(p)).log.length, 'a escrita cria apenas uma proposta e aguarda gosto e reação');
    await send('Gostou de tudo e não teve reação');
    await card.locator('.nvsave:enabled').waitFor();
    ok(!(await diary(p)).log.length, 'a revisão aguarda a confirmação');
    await send('Sim');
    await card.waitFor({ state: 'hidden' });
    const data = await diary(p);
    ok(data.log.length === 4 && data.log.every(x => x.checked && x.like === 1 && !x.reaction) &&
      data.log.filter(x => x.meal === 'lunch').length === 2 && data.log.filter(x => x.meal === 'snack').length === 2,
      'um sim guarda as duas refeições corretas');
    await p.locator('.zback').click();
    await p.locator('.cvpanel').waitFor({ state: 'detached' });
    ok(await clean(p) && (await saved(p)).nuvemVoice, 'escrever não usa a voz nem altera a preferência');
    await p.locator('.foryou').dispatchEvent('click');
    await p.locator('.resumeDay .startlink').first().click();
    ok(await p.locator('.dayfull .mealrows').count() === 2 && (await diary(p)).log.length === 4,
      'retomar o dia abre o resumo sem duplicar a refeição');
  } finally { await p.context().close(); }
};
