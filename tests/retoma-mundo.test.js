// Fechar e reabrir a app não cria refeições. Usar dois perfis fictícios.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok } = require('./lib');
const cases = [['pt', 390, 844], ['en', 375, 667], ['es', 390, 664], ['fr', 320, 568]];
const fixture = lang => {
  const st = state({ lang }, 0), baby = st.babies[0];
  baby.ilhaDeco = { map: 2, said: 99, items: [] };
  st.babies.push({ ...baby, id: 'b2', name: 'Luz', birth: '2025-11-25' });
  return st;
};
module.exports = async ({ browser, base }) => {
  for (const [lang, width, height] of cases) {
    const p = await open(browser, base, {
      st: fixture(lang), time: new Date('2026-12-14T14:10:00Z'), wait: 220,
      ctx: { viewport: { width, height }, reducedMotion: 'reduce' },
      init: "localStorage.setItem('pn-frase-dia','2026-12-14');"
    });
    try {
      p.setDefaultTimeout(7500);
      const tap = sel => p.locator(sel).tap();
      const shot = async name => {
        if (lang === 'pt' && process.env.RETOMA_SHOTS) {
          await p.waitForTimeout(900);
          await p.screenshot({ path: process.env.RETOMA_SHOTS + '/' + name + '.png', scale: 'css' });
        }
      };
      const draft = () => p.evaluate(() => JSON.parse(localStorage.getItem('pn-cozinha')));
      const clean = async () => (await saved(p)).babies.every(b => !b.log.length);
      const reload = async () => { await p.reload(); await p.locator('.walkStart').waitFor(); };
      const resume = async () => { await reload(); await tap('.kitchenResume'); await tap('.kitchenContinue'); };
      const visible = sel => p.locator(sel).isVisible();
      const book = p.locator('#sheet[open] .basketBook');
      const btn = p.locator('.kitchenResume');
      ok(!await btn.isVisible() && !await draft(), lang + ' · sem convites antes da primeira colheita');
      await tap('.walkStart');
      await p.locator('#isleWorld button[data-z=horta] .isignb').first().tap();
      await tap('.inside .gardenList');
      await tap('#sheet[open] .gardenFind[data-food=carrot]');
      await p.locator('.insideCrop.near[data-food=carrot]').waitFor();
      await tap('.insideAction');
      await tap('#sheet[open] .gardenGather');
      await p.locator('.harvestTravel').waitFor();
      const raw = await draft();
      ok(same(raw[0].basket, ['carrot']) && raw[0].baby === 'b1' && !/Tomás|Luz|note|audio|birth|2026-03/.test(JSON.stringify(raw)) &&
        !(await saved(p)).kitchen && await clean(), lang + ' · só o cesto local, sem nomes, conversas ou registos');
      if (lang === 'en') await p.emulateMedia({ reducedMotion: 'no-preference' });
      await reload();
      await btn.waitFor();
      const hit = el => {
        const r = el.getBoundingClientRect();
        return r.width >= 44 && r.height >= 44 && r.right <= innerWidth && el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      };
      ok(await btn.evaluate(hit) && await p.locator('.walkStart').evaluate(hit), lang + ' · retomar e explorar cabem no ecrã');
      await tap('.kitchenResume');
      ok(await p.locator('.kitchenOffer').evaluate((n, code) => n.scrollWidth <= n.clientWidth + 1 &&
        n.innerText.includes(window.DiaryI18n[code].kitchenDraft.note) && !/undefined|null|€/.test(n.innerText), lang),
      lang + ' · o convite traduzido explica a duração e o diário intacto');
      if (lang !== 'pt') {
        if (lang === 'en') {
          await tap('.kitchenContinue');
          await p.locator('.inside[data-place=horta] .harvestReview').waitFor();
          ok(await visible('.harvestTravel'), 'com animações, a retoma aguarda o fecho do painel');
          await reload();
          await tap('.kitchenResume');
        }
        await tap('.kitchenDiscard');
        await reload();
        ok(!await draft() && !await btn.isVisible() && await clean(), lang + ' · descartar é definitivo e mantém o diário vazio');
        continue;
      }
      await tap('.kitchenContinue');
      await p.locator('.inside[data-place=horta] .harvestReview').waitFor();
      ok(await visible('.harvestTravel') && await clean(), 'a colheita volta ao cesto na Horta');
      await tap('.harvestTravel');
      await p.locator('.inside[data-place=cozinha] .tasteSpot.near').waitFor();
      if (!await book.isVisible()) await tap('.insideAction');
      await book.waitFor();
      if (!await book.locator('.basketPreview[data-recipe="7"]').count()) {
        await book.locator('.basketMore summary').tap();
        await book.locator('button.basketChoice[data-recipe="7"]').tap();
      }
      await book.locator('.cookStart').tap();
      await tap('.cookFood[data-food=carrot]');
      await tap('.cookPanel .marketTrip');
      await tap('.marketPick[data-food=oliveoil]');
      await resume();
      await p.locator('.marketPick[data-food=oliveoil][aria-pressed=true]').waitFor();
      ok(await p.locator('.marketReturn').isEnabled() && await clean(), 'a banca mantém o azeite escolhido');
      await tap('.marketReturn');
      await p.locator('.cookPanel .cookFood[data-food=oliveoil]').waitFor();
      await resume();
      await p.locator('.cookPanel[data-recipe="7"] .cookFood[data-food=carrot][aria-pressed=true]').waitFor();
      ok(await p.locator('.cookNext').isDisabled() && await visible('.cookFood[data-food=oliveoil][aria-pressed=false]'),
        'a taça mantém a cenoura e o cesto mantém o azeite');
      await tap('.cookFood[data-food=oliveoil]');
      await tap('.cookNext');
      await tap('.cookNext');
      const text = await p.locator('.cookStep').innerText();
      const cooking = await draft();
      await reload();
      await btn.waitFor();
      await shot('Depois');
      await tap('.kitchenResume');
      await shot('Retomar');
      await tap('.kitchenContinue');
      ok(await p.locator('.cookStep').innerText() === text && await clean(), 'a Cozinha abre no passo exato');
      await shot('Passo');
      const steps = await p.evaluate(() => window.DiaryRecipes.list[7].passos.length);
      for (let i = 0; i < steps; i++) await tap('.cookNext');
      await resume();
      await tap('.cookCarry');
      await p.locator('.serveStart').waitFor();
      ok(!await draft() && await clean(), 'a entrega à Casinha encerra a preparação sem criar uma refeição');
      const inject = async data => {
        await p.evaluate(rows => localStorage.setItem('pn-cozinha', JSON.stringify(rows)), data);
        await reload();
      };
      await inject([{ ...cooking[0], baby: 'b2' }]);
      ok(!await btn.isVisible() && (await draft())[0].baby === 'b2', 'outro perfil não vê o cesto');
      await inject([{ ...cooking[0], baby: 'removido' }]);
      ok(!await btn.isVisible() && !await draft(), 'um perfil removido não deixa um rascunho');
      await inject([{ ...cooking[0], date: '2026-12-13' }]);
      ok(!await btn.isVisible() && !await draft(), 'o cesto não atravessa a mudança do dia');
      await inject([{ ...cooking[0], page: 900 }]);
      ok(!await btn.isVisible() && !await draft() && !p.errs.length, 'passos inválidos são rejeitados sem erros');
      const other = { ...cooking[0], baby: 'b2', page: 0, recipe: 44, choice: 'soycream',
        basket: ['peas', 'salmon', 'pasta'], bowl: ['soycream'] };
      // Conta fictícia com acesso à receita dos 12 meses.
      await p.evaluate(() => localStorage.setItem('pn-account', JSON.stringify({ paymentVerified: true, until: Date.now() + 864e5 * 400 })));
      await inject([cooking[0], other]);
      const switchTo = async name => {
        await tap('.babypick');
        await p.locator('#sheet[open] .chip', { hasText: name }).tap();
        await p.locator('#sheet[open]').waitFor({ state: 'hidden' });
      };
      await switchTo('Luz');
      await tap('.kitchenResume');
      await tap('.kitchenContinue');
      await p.locator('.cookPanel[data-recipe="44"] .cookFood[data-food=soycream][aria-pressed=true]').waitFor();
      ok((await draft()).length === 2 && await clean(), 'cada perfil retoma a sua receita e as natas de soja continuam só na taça');
      await reload();
      await switchTo('Tomás');
      await tap('.kitchenResume');
      ok((await p.locator('.kitchenOffer').innerText()).includes('Puré de cenoura'), 'voltar ao primeiro perfil recupera a receita original');
      await tap('.kitchenDiscard');
      ok(same((await draft()).map(r => r.baby), ['b2']), 'descartar só apaga o cesto deste perfil');
      await switchTo('Luz');
      await p.locator('#tabs button').last().tap();
      await p.locator('.card button.danger').first().tap();
      await tap('#sheet[open] .danger');
      ok(!await draft() && (await saved(p)).babies.length === 1 && await clean() && !p.errs.length,
        'remover um perfil elimina também o seu cesto');
      await inject(cooking);
      await tap('.kitchenResume');
      await p.clock.setFixedTime(new Date('2026-12-15T00:00:04Z'));
      await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      ok(!await draft() && !await btn.isVisible() && !await visible('#sheet[open] .kitchenOffer') && !p.errs.length,
        'voltar à app depois da meia-noite fecha o convite e elimina o cesto');
    } catch (e) {
      throw Error(lang + ' · ' + (p.errs[0] || e.message.split('\n').slice(0, 3).join(' ')) + ' · ' +
        (e.stack.match(/retoma-mundo.test.js:\d+/g) || []).join(' '));
    } finally { await p.context().close(); }
  }
};
