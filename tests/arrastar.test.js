// O painel de Progresso no tablet, os restantes livros das salas e uma folha por cima de outro painel.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok, tapMap } = require('./lib');

module.exports = async ({ browser, base }) => {
  for (const [lang, width, height, zone] of [
    ['pt', 540, 554, 'arvore'], ['es', 390, 664, 'cozinha'],
    ['en', 375, 667, 'casa'], ['fr', 320, 568, 'arvore']
  ]) {
    const st = state({ lang }, 0);
    Object.assign(st.babies[0], { birth: lang === 'pt' ? '2025-01-01' : '', ilhaDeco: { map: 2, said: 99, items: [] } });
    const p = await open(browser, base, {
      st, wait: 220, ctx: { viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce' },
      init: "localStorage.setItem('pn-frase-dia', new Date().toLocaleDateString('sv-SE'));"
    });
    try {
      p.setDefaultTimeout(5000);
      const tap = sel => p.locator(sel).first().tap();
      const book = p.locator('main .roombody');
      const dialog = p.locator('#sheet[open]');
      const room = () => p.evaluate(kind => document.body.dataset.zone === kind &&
        !document.querySelector('.roompages') && !document.getElementById('isleWorld').inert &&
        !document.querySelector('.zui[inert]'), zone);
      // O Chromium injeta o movimento no navegador. No WebKit exercitamos os eventos da sequência por JS.
      const ctx = p.context();
      const cdp = ctx.browser().browserType().name() === 'chromium' ? await ctx.newCDPSession(p) : null;
      const drag = async (target, dy = 150, dx = 0, cancel = false) => {
        await target.waitFor();
        const r = await target.boundingBox();
        const x = r.x + r.width / 2, y = r.y + r.height / 2;
        if (cdp) {
          const send = (type, fraction) => cdp.send('Input.dispatchTouchEvent', {
            type, touchPoints: fraction == null ? [] : [{ x: x + dx * fraction, y: y + dy * fraction }]
          });
          await send('touchStart', 0);
          for (const part of [.15, .45, .8, 1]) await send('touchMove', part);
          await send(cancel ? 'touchCancel' : 'touchEnd');
        } else {
          await target.evaluate((node, { x, y, dx, dy, cancel }) => {
            const send = (type, part, last = false) => {
              const point = { identifier: 1, clientX: x + dx * part, clientY: y + dy * part, target: node };
              const event = new Event(type, { bubbles: true, cancelable: true });
              const touches = last ? [] : [point];
              node.dispatchEvent(Object.assign(event, { touches, targetTouches: touches, changedTouches: [point] }));
            };
            send('touchstart', 0);
            for (const part of [.15, .45, .8, 1]) send('touchmove', part);
            send(cancel ? 'touchcancel' : 'touchend', 1, true);
          }, { x, y, dx, dy, cancel });
        }
        await p.waitForTimeout(300);
      };

      if (lang === 'pt') {
        // Um arrasto que começa no enfeite e termina no mapa não é um clique na caixa.
        await tap('.decopill');
        const tile = p.locator('.dtile[data-kind=flores]');
        await tile.waitFor();
        const entered = (await saved(p)).babies;
        const r = await tile.boundingBox();
        await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
        await p.mouse.down();
        await p.mouse.move(r.x + r.width / 2, 100, { steps: 8 });
        await p.mouse.up();
        ok(same(entered, (await saved(p)).babies) && !await p.locator('#isleWorld .isledeco').count() && !await p.locator('.decotray .liftPanel').count(),
          'Decorar · largar fora da caixa não coloca um enfeite nem recolhe o painel');
        await tap('.dtdone');
      }
      const before = (await saved(p)).babies;
      await tapMap(p, zone);
      if (zone === 'arvore') {
        if (lang === 'pt') {
          const tray = p.locator('.arvtray'), lift = tray.locator('.liftPanel');
          await drag(tray.locator('.arvline'), 78);
          ok(await lift.isVisible() && !await tray.locator('.zall').isVisible(), 'A bandeja da Árvore recolhe sem sair da ilha');
          if (await lift.isVisible()) await drag(lift, -70);
          ok(await tray.locator('.zall').isVisible(), 'Puxar para cima volta a abrir a bandeja');
          if (await lift.isVisible()) await lift.tap();
        }
        await tap('.arvtray .zall');
        const title = book.locator('h1').first();
        const score = book.locator('.scard');
        if (lang === 'pt') {
          await drag(title, 16);
          await drag(title, 20, 96);
          ok(await score.isVisible(), 'Progresso · um toque curto ou quase horizontal não fecha a folha');
          await drag(title, 140, 0, true);
          ok(await score.isVisible(), 'Progresso · interromper um arrasto longo mantém a folha aberta');
          await book.evaluate(n => { n.scrollTop = 90; });
          const down = await book.evaluate(n => n.scrollTop > 0);
          await drag(score.locator('h2'));
          ok(down && await score.isVisible(), 'Progresso · voltar ao topo da leitura não fecha a folha no mesmo gesto');
          await book.evaluate(n => { n.scrollTop = 0; });
          const path = await p.evaluate(() => window.DiaryI18n.pt.pathTitle);
          await book.getByRole('button', { name: path, exact: true }).tap();
          await book.locator('.cats').waitFor();
          await drag(title);
          ok(await score.isVisible() && !await book.locator('.cats').count(),
            'Plano guiado · descer o título regressa apenas ao Progresso');
          if (!await score.isVisible() && await book.isVisible()) await p.locator('.bookreturn').tap();
          await book.evaluate(n => { n.scrollTop = 0; });
        }
        await drag(lang === 'pt' ? score.locator('h2') : title);
        ok(await room(), lang + ' · puxar o Progresso para baixo regressa à Árvore dentro do mundo');
      } else if (zone === 'cozinha') {
        await tap('.roomall');
        await book.locator('.recipe').first().tap();
        await drag(dialog.locator('.sheethead h2'), 155, 0, true);
        ok(await dialog.isVisible(), 'es · cancelar um arrasto mantém a receita visível');
        await drag(dialog.locator('.sheethead h2'));
        ok(!await dialog.count() && await book.locator('.recipe').first().isVisible(),
          'es · fechar a receita deixa o painel de Receitas aberto na Cozinha');
        await book.evaluate(n => { n.scrollTop = 0; });
        await drag(book.locator('h1'));
        ok(await room(), 'es · o segundo gesto desce a lista e regressa à Cozinha');
      } else {
        await p.locator('.casashelf').press('Enter');
        await book.locator('.jwriter textarea').fill('Rascunho de ensaio');
        await book.evaluate(n => { n.scrollTop = 0; });
        await drag(book.locator('.jcover'));
        ok(await room(), 'en · puxar a capa do diário regressa à Casinha sem guardar uma página');
      }
      ok(same(before, (await saved(p)).babies) && !p.errs.length && p.url() === base,
        lang + ' · gesto sem registos, alterações ao perfil ou erros ' + p.errs.join(' '));
    } finally { await p.context().close(); }
  }
};
