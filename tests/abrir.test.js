// Subir uma bandeja abre a página da própria sala, sem executar a ação onde o dedo pousou.
const { isDeepStrictEqual: same } = require('node:util');
const { open, state, saved, ok, tapMap } = require('./lib');

module.exports = async ({ browser, base }) => {
  for (const [zone, lang, width, height] of [
    ['arvore', 'pt', 540, 554], ['cozinha', 'es', 390, 664],
    ['casa', 'en', 375, 667], ['horta', 'fr', 320, 568]
  ]) {
    const st = state({ lang }, 0);
    Object.assign(st.babies[0], { birth: '', ilhaDeco: { map: 2, said: 99, items: [] } });
    const p = await open(browser, base, {
      st, wait: 220, ctx: { viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce' },
      init: "localStorage.setItem('pn-frase-dia', new Date().toLocaleDateString('sv-SE'));"
    });
    try {
      p.setDefaultTimeout(5000);
      const before = (await saved(p)).babies;
      const ctx = p.context(), tap = s => p.locator(s).first().tap();
      const cdp = ctx.browser().browserType().name() === 'chromium' ? await ctx.newCDPSession(p) : null;
      // No WebKit simulamos a sequência. Também podemos verificar se ficou disponível para a leitura nativa.
      const drag = async (selector, dy = -132, dx = 0, cancel = false, probe = false) => {
        const node = p.locator(selector).first();
        await node.waitFor();
        const r = await node.boundingBox();
        const x = r.x + r.width / 2, y = r.y + r.height / 2;
        const steps = [0, .15, .45, .8, 1];
        let free;
        if (cdp && !probe) {
          for (const f of steps) await cdp.send('Input.dispatchTouchEvent', {
            type: f ? 'touchMove' : 'touchStart', touchPoints: [{ x: x + dx * f, y: y + dy * f }]
          });
          await cdp.send('Input.dispatchTouchEvent', { type: cancel ? 'touchCancel' : 'touchEnd', touchPoints: [] });
        } else {
          free = await node.evaluate((target, { x, y, dx, dy, steps, cancel }) => {
            const send = (type, f, last = false) => {
              const point = { identifier: 1, clientX: x + dx * f, clientY: y + dy * f, target };
              const touches = last ? [] : [point];
              return target.dispatchEvent(Object.assign(new Event(type, { bubbles: true, cancelable: true }),
                { touches, targetTouches: touches, changedTouches: [point] }));
            };
            const native = steps.map(f => send(f ? 'touchmove' : 'touchstart', f)).every(Boolean);
            send(cancel ? 'touchcancel' : 'touchend', 1, true);
            return native;
          }, { x, y, dx, dy, steps, cancel });
        }
        await p.waitForTimeout(220);
        return free;
      };
      const book = p.locator('main .roombody'), sheet = p.locator('#sheet[open]');
      await tapMap(p, zone);
      if (zone === 'arvore') {
        const line = '.arvtray .arvline', score = book.locator('.scard');
        await drag(line, -15);
        await drag(line, -26, 95);
        await drag(line, -126, 0, true);
        ok(!await book.count() && !await sheet.count(), 'Árvore · gestos curtos, laterais e cancelados não abrem o Progresso');
        await drag(line, 78);
        await drag('.arvtray .liftPanel');
        ok(await p.locator(line).isVisible() && !await book.count(), 'Árvore · subir a bandeja recolhida abre apenas a bandeja');
        await drag(line);
        ok(await score.isVisible() && await p.locator('.roompages').count() === 1,
          'Árvore · puxar o resumo para cima abre o Progresso sem tocar no botão');
        await drag('.roombody h1', 140);
        await tap('.arvtray .zall');
        ok(await score.isVisible(), 'Árvore · o botão continua a abrir o Progresso após baixar a página');
        await tap('.bookreturn');
        await tap('.insideStart');
        await drag('.insideAction');
        await score.waitFor();
        await tap('.bookreturn');
        ok(await p.locator('.inside[data-place=arvore] .insidePad').isVisible(),
          'Árvore · puxar para cima durante o passeio abre o Progresso e permite regressar ao passeio');
      } else if (zone === 'horta') {
        await drag('.zonetray .zbasket');
        ok(await sheet.locator('.pickrow').first().isVisible() && await sheet.locator('.pickbar .primary').isDisabled(),
          'Horta · subir o cesto abre a lista de alimentos sem escolher nenhum');
      } else {
        const room = p.locator('.casa');
        if (zone === 'cozinha') {
          ok(await p.locator('.roomcard .ageNotice').count() === 1 && await p.locator('.roomcard .recipe').count() > 0,
            'Cozinha · sem data, o catálogo continua acessível com aviso de consulta');
          const canScroll = await room.evaluate(n => n.scrollTop + n.clientHeight < n.scrollHeight - 1);
          const native = await drag('.roomcard h2', -132, 0, false, true);
          ok(canScroll && native && !await book.count(), 'Cozinha · antes do fim da lista o arrasto continua a deslocar a página');
          await drag('.roomcard .pullGrip');
          ok(await book.locator('.recipe').first().isVisible(), 'Cozinha · puxar pela pega abre as Receitas mesmo com mais conteúdo para ler');
          await tap('.bookreturn');
        } else {
          await p.locator('.casaarea').fill('Rascunho local');
          await p.locator('.casaarea').blur();
        }
        await room.evaluate(n => { n.scrollTop = n.scrollHeight; });
        if (zone === 'cozinha') {
          await drag('.roomall');
          ok(await book.locator('.recipe').first().isVisible() && !await sheet.count(),
            'Cozinha · no fim da lista o gesto abre o livro de Receitas');
        } else {
          const native = await drag('.casaarea', -132, 0, false, true);
          ok(native && !await book.count(), 'Casinha · o campo de escrita conserva o gesto para editar o rascunho');
          await drag('.casabook .jtools .primary');
          ok(await book.locator('.jcover').isVisible(), 'Casinha · subir a partir de Guardar abre o Diário sem guardar');
          await tap('.bookreturn');
          ok(await p.locator('.casaarea').inputValue() === 'Rascunho local', 'Casinha · o texto da mesa mantém-se ao voltar');
        }
      }
      ok(same(before, (await saved(p)).babies) && !p.errs.length && p.url() === base &&
        await p.evaluate(k => document.body.dataset.zone === k, zone),
        lang + ' · os gestos mantêm a sala e os dados do bebé sem erros ' + p.errs.join(' '));
    } finally { await p.context().close(); }
  }
};
