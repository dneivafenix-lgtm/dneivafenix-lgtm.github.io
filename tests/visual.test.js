// Visual 2.0: o topo do «Hoje» (céu, nuvem, frase do dia, relance e registo à mão), a Gilda Display e o modo escuro.
const { open, state, sheet, ok } = require('./lib');

module.exports = async ({ browser, base }) => {
  // Português: a nuvem e a frase do dia no topo; a nuvem do canto espera e volta ao deslizar.
  const p = await open(browser, base, { st: state({}, 3) });
  ok(await p.locator('.sky .hello h1').count() === 1, 'o «Hoje» abre com o topo novo');
  const font = await p.evaluate(async () => { await document.fonts.ready; return { ok: document.fonts.check('20px "Gilda Display"'), h1: getComputedStyle(document.querySelector('.sky h1')).fontFamily }; });
  ok(font.ok && /Gilda Display/.test(font.h1), 'os títulos usam a Gilda Display (carregada da app)');
  ok(await p.evaluate(() => /nuvens-(700|1400)\.webp/.test(getComputedStyle(document.querySelector('.sky')).backgroundImage)), 'o topo tem o céu de nuvens');
  ok((await p.locator('.skysay').innerText()).trim().length > 10, 'a frase do dia está à vista');
  ok(await p.locator('.glance span').count() >= 2, 'o dia num relance: alimentos de hoje e próximo marco');
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.nvdock')).opacity === '0'), 'a nuvem do canto espera enquanto o topo está à vista');
  await p.evaluate(() => window.scrollTo(0, 900)); await p.waitForTimeout(700);
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.nvdock')).opacity === '1' && getComputedStyle(document.querySelector('.fab')).opacity === '1'), 'ao deslizar, a nuvem e o botão de adicionar voltam ao canto');
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
  await p.locator('.skyadd').click(); await p.waitForTimeout(600);
  ok((await sheet(p)).includes('O que queres registar?'), 'o botão do topo abre o registo');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sem deslizar para o lado');
  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();

  // Outros idiomas: o topo novo sem a nuvem (só fala português). Modo escuro: texto legível sobre o céu.
  for (const lang of ['en', 'es', 'fr']) {
    const q = await open(browser, base, { st: state({ lang }, 3), ctx: { colorScheme: 'dark' } });
    const r = await q.evaluate(() => ({ sky: !!document.querySelector('.sky .skyadd'), nv: !!document.querySelector('.skynv, .skysay'), txt: document.querySelector('.sky').innerText,
      ink: getComputedStyle(document.querySelector('.sky h1')).color, wide: document.documentElement.scrollWidth > innerWidth }));
    ok(r.sky && !r.nv && !/undefined/.test(r.txt) && !r.wide, `${lang}: topo novo sem a nuvem, sem «undefined» e sem deslizar para o lado`);
    ok(/rgb\(2[0-9]{2}, 2[0-9]{2}, 2[0-9]{2}\)/.test(r.ink), `${lang}: no modo escuro o título fica claro`);
    ok(!q.errs.length, `${lang}: sem erros ` + q.errs.join(' | '));
    await q.context().close();
  }

  // «Reduzir movimento»: as folhas e as entradas não animam.
  const m = await open(browser, base, { st: state({}, 3), ctx: { reducedMotion: 'reduce' } });
  await m.locator('.skyadd').click(); await m.waitForTimeout(300);
  ok(await m.evaluate(() => getComputedStyle(document.getElementById('sheet')).animationName === 'none'), 'com «reduzir movimento» a folha abre sem animação');
  await m.context().close();
};
