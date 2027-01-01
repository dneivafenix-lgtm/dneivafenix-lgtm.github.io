// Medir as animações diretamente, sem depender da velocidade do computador.
const { open, state, ok } = require('./lib');

module.exports = async ({ browser, base }) => {
  const p = await open(browser, base, {
    st: state({ nuvemVoice: false }, 4), wait: 650,
    init: "sessionStorage.setItem('pn-gaveta','mid'); HTMLMediaElement.prototype.play = async function () { this.muted = true; };"
  });
  try {
    const drawer = await p.evaluate(() => {
      const el = document.querySelector('.wsheet'), handle = el.querySelector('.whandle');
      const offset = () => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42;
      const start = offset();
      handle.click();
      const up = el.getAnimations().find(a => a.transitionProperty === 'transform');
      up.pause();
      const samples = [0, .25, .5, .75, .99].map(t => {
        up.currentTime = t * up.effect.getTiming().duration;
        return offset();
      });
      up.finish(); void el.offsetWidth;
      handle.click();
      const down = el.getAnimations().find(a => a.transitionProperty === 'transform');
      down.finish();
      return { samples, start, end: offset(), up: up.effect.getTiming().duration, down: down.effect.getTiming().duration };
    });
    ok(drawer.up === 400 && drawer.down === 350 && Math.abs(drawer.end - drawer.start) < 1, 'Hoje abre e recolhe sem mudar a sua posição de repouso');
    ok(drawer.samples.every((y, i, a) => y >= 0 && (!i || y <= a[i - 1])), 'a gaveta abranda sem ultrapassar o topo');
    const tab = n => p.locator('#tabs button').nth(n).evaluate(el => el.click());
    await tab(1);
    ok(await p.locator('main.enter').count() === 1, 'a mudança de separador anima a entrada');
    await tab(1);
    ok(await p.locator('main.enter').count() === 0, 'atualizar o separador aberto não repete a entrada');
    if (!await p.locator('main .tile').count()) await p.locator('main .cathead').first().click();
    const tile = p.locator('main .tile').first();
    await tile.evaluate(el => el.click());
    const info = await p.evaluate(() => {
      const sheet = document.querySelector('#sheet');
      sheet.dispatchEvent(new Event('cancel', { cancelable: true }));
      const close = sheet.getAnimations().find(a => !a.animationName && !a.effect.pseudoElement);
      document.querySelector('main .tile').click();
      return [close?.effect.getTiming().duration, close?.playState, sheet.open];
    });
    ok(info[0] === 150 && info[1] === 'idle' && info[2], 'reabrir a ficha cancela a saída anterior');
    await p.waitForTimeout(330);
    ok(await p.locator('#sheet').evaluate(s => s.open && getComputedStyle(s).opacity === '1' &&
      getComputedStyle(s, '::backdrop').opacity === '1'), 'a ficha e o fundo recuperam a opacidade');
    await p.keyboard.press('Escape');
    await p.locator('#sheet').waitFor({ state: 'hidden', timeout: 1800 });
    await tab(0);
    await p.locator('.decopill').first().click({ timeout: 3500 });
    await p.locator('.nvdock').first().waitFor({ timeout: 3500 });
    const talk = await p.evaluate(() => {
      document.querySelector('.nvdock').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      const stage = document.querySelector('.nvstage');
      const zoom = stage.getAnimations().find(a => a.animationName === 'nvgrow');
      return [zoom?.effect.getTiming().duration, zoom?.effect.getKeyframes()[0].transform, getComputedStyle(stage.querySelector('.nvsky')).animationName];
    });
    ok(talk[0] === 250 && talk[1] === 'scale(0.96)' && talk[2] === 'none', 'a conversa abre com uma só aproximação suave');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    ok(await p.evaluate(() => {
      const stage = document.querySelector('.nvstage');
      stage.querySelector('.nvtop > button').click();
      return !stage.open;
    }), 'ativar a redução de movimento durante a conversa torna o fecho imediato');
    await tab(1);
    ok(await p.locator('main > :first-child').evaluate(el => getComputedStyle(el).animationName === 'none'), 'a redução de movimento dispensa a animação do separador');
    ok(!p.errs.length, 'sem erros nos gestos e nas interrupções');
  } finally { await p.context().close(); }
};
