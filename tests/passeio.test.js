// A mesma Nuvem vai a pé às oito entradas e regressa pelo mesmo mapa.
const fs = require('fs'), path = require('path');
const { ROOT, open, state, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  const w = {};
  new Function('window', fs.readFileSync(path.join(ROOT, 'ilha.js'), 'utf8'))(w);
  const I = w.DiaryIsle, doors = Object.values(I.DOORS);
  const safe = (a, b) => {
    const path = I.route(a, b);
    if (!path.length || I.span(path.at(-1), b) > .001) return false;
    for (const p of path) {
      for (let j = 0; j <= 100; j++) if (!I.footing(...a.map((v, i) => v + (p[i] - v) * j / 100))) return false;
      a = p;
    }
    return true;
  };
  ok(doors.length === 8 && doors.every(a => doors.every(b => safe(a, b))), 'há chão ou ponte em todos os caminhos entre as oito entradas');
  const { a, b } = I.BRIDGES.pomar, mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  ok(I.DOORS.quinta[1] < 1 && I.DOORS.pomar[1] > 1 && I.footing(...mid) &&
    !I.footing(mid[0] - .07, mid[1]) && !I.footing(mid[0] + .07, mid[1]) &&
    safe(I.NUVEM.slice(0, 2), mid) && safe(mid, I.DOORS.pomar) && safe(mid, I.DOORS.cozinha),
    'a ponte sul liga a clareira ao Pomar e permite parar a meio e voltar à Cozinha, sem andar no vazio');
  ok(!I.route(I.NUVEM, [.705, .79]).length && !I.route(I.NUVEM, [.75, .23]).length &&
    safe([.5, .79], [.918, .79]), 'a Nuvem contorna o lago e não sobe para o telhado');
  for (const [k, x, y] of [['cozinha', -1, 0], ['mercado', 1, 0], ['arvore', 0, -1], ['pomar', 0, 1]]) {
    let p = I.NUVEM.slice(0, 2);
    for (let i = 0; i < 228; i++) p = I.stride(p, x * .004, y * .004);
    ok(I.span(p, I.DOORS[k]) < .12, k + ' · atravessa mantendo a direção');
    for (let i = 0; i < 228; i++) p = I.stride(p, -x * .004, -y * .004);
    ok(I.span(p, I.NUVEM) < .1, k + ' · também consegue atravessar no sentido contrário');
  }
  const p = await open(browser, base, { st: state(), ctx: { reducedMotion: 'reduce' } });
  try {
    p.setDefaultTimeout(5000);
    const before = await saved(p);
    await p.locator('.walkStart').click();
    const scene = await p.locator('.wstage').elementHandle(), nv = p.locator('.world .islenv').first();
    const at = () => nv.evaluate(n => n.style.transform);
    const start = await at();
    await p.keyboard.down('ArrowLeft');
    await p.waitForFunction(t => document.querySelector('.world .islenv').style.transform !== t, start);
    await p.keyboard.down('Control'); await p.keyboard.up('ArrowLeft'); await p.keyboard.up('Control');
    const end = await at();
    await p.waitForTimeout(100);
    ok(end !== start && await at() === end, 'as setas guiam a Nuvem e largar a tecla fá-la parar');
    const pad = await p.locator('.walkPad').boundingBox();
    await p.mouse.move(pad.x + pad.width * .5, pad.y + pad.height * .5);
    await p.mouse.down(); await p.mouse.move(pad.x + pad.width, pad.y + pad.height * .5);
    await p.waitForFunction(t => document.querySelector('.world .islenv').style.transform !== t, end);
    await p.mouse.move(pad.x + pad.width * .5, pad.y + pad.height * .5);
    await p.waitForTimeout(100);
    const middle = await at();
    await p.mouse.move(pad.x + 2, pad.y + pad.height * .5);
    await p.waitForFunction(t => document.querySelector('.world .islenv').style.transform !== t, middle);
    await p.mouse.up();
    ok(middle !== end && await at() !== middle, 'a roda inverte o sentido após uma pausa sem levantar o dedo');
    for (const k of Object.keys(I.ISLANDS)) {
      // A ponte pode estar fora da janela, mas é acessível com o teclado no mapa.
      await p.locator('.islebridge[data-i=' + k + ']').evaluate(b => b.click());
      await p.locator('.walkHome:visible').waitFor();
      const p1 = await at();
      await p.locator('.walkDoor').click();
      const zone = k === 'pomar' ? 'horta' : k;
      await p.locator('body[data-zone=' + zone + '] .zui .zback').first().waitFor();
      if (k === 'pomar') {
        await p.locator('.inside[data-place=pomar][data-garden=pomar] .insidePad').waitFor();
        ok(await p.locator('.insideCrop[data-food=apple]').count() === 1 && !await p.locator('.insideCrop[data-food=carrot]').count(),
          'depois da ponte sul, a Nuvem entra nos caminhos do Pomar e encontra a macieira, sem o canteiro de cenouras');
      }
      await p.locator('.zui .zback').first().click();
      await p.locator('body:not(.zoning) .walkHome:visible').waitFor();
      ok(await at() === p1 && await scene.evaluate(n => n === document.querySelector('.wstage')), k + ' · ao sair está no mesmo mapa, à porta da sala');
      await p.locator('.walkHome').click();
      await p.waitForFunction(t => document.querySelector('.world .islenv').style.transform === t, start);
      ok(await at() === start, k + ' · o regresso termina na clareira');
    }
    await p.locator('.walkExit').click();
    ok(await p.locator('.walkStart').isVisible() && !await p.locator('.walkPad').isVisible(), 'sair do passeio repõe a gaveta');
    ok(JSON.stringify((await saved(p)).babies) === JSON.stringify(before.babies), 'a viagem não altera os diários ou as ilhas dos bebés');
    const add = p.locator('.wdock .wadd');
    ok(await add.isVisible() && await p.locator('.walkStart').isVisible(), 'registar e explorar estão disponíveis em simultâneo');
    await add.click();
    await p.locator('body[data-zone=horta] .zui .zback').first().waitFor();
    ok(await p.locator('.hortascroll').isVisible(), 'depois de passear, o atalho + continua a abrir a Horta');
    ok(p.errs.length === 0, 'passeio sem erros ' + p.errs.join(' '));
  } finally { await p.context().close(); }
};
