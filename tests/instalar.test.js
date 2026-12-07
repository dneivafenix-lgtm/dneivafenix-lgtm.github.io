// Pedido para pôr a app no ecrã principal e pedido de cópia de segurança.
const fs = require('fs');
const path = require('path');
const { ROOT, open, state, sheet, saved, ok } = require('./lib');

const STANDALONE = "Object.defineProperty(navigator, 'standalone', { get: () => true });";
const ask = (extra = {}, n = 9) => state({ installAsk: 0, backupAsk: 0, ...extra }, n);

module.exports = async ({ browser, base }) => {
  if (!fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8').includes('installRemind')) { console.log('  · o pedido para instalar ainda não está nesta versão (PR #103): saltei'); return; }
  let p = await open(browser, base, { st: ask() });
  let t = await sheet(p);
  ok(t.includes('Guarda o diário no ecrã principal'), 'iPhone no Safari com 9 registos: pede para instalar');
  ok(await p.locator('#sheet .installsteps li').count() === 3, 'com os 3 passos do Safari');
  const st = await saved(p);
  ok(st.installN === 1 && st.installAsk > 0, 'o pedido fica contado');
  await p.locator('#sheet button', { hasText: 'Já está' }).click();
  await p.reload(); await p.waitForTimeout(1500);
  ok(!(await sheet(p)), 'não volta a pedir no mesmo dia');
  ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  await p.context().close();

  p = await open(browser, base, { st: ask({}, 2) });
  ok(!(await sheet(p)), 'com menos de 3 registos não pede');
  await p.context().close();

  p = await open(browser, base, { st: ask({ installN: 3 }) });
  ok(!(await sheet(p)).includes('ecrã principal'), 'depois de 3 pedidos não volta a pedir');
  await p.context().close();

  p = await open(browser, base, { st: ask(), init: STANDALONE });
  ok(!(await sheet(p)), 'já instalada: não pede');
  await p.context().close();

  p = await open(browser, base, { st: ask({ installN: 3, backupAt: 0 }) });
  ok((await sheet(p)).includes('Guarda uma cópia do diário'), 'iPhone sem a app, 1.º registo há 9 dias: pede a cópia (7 dias)');
  await p.context().close();

  p = await open(browser, base, { st: ask({ installN: 3, backupAt: 0 }), init: STANDALONE });
  ok(!(await sheet(p)), 'iPhone com a app, 1.º registo há 9 dias: ainda não pede a cópia (30 dias)');
  await p.context().close();

  p = await open(browser, base, { device: 'Pixel 7', st: ask() });
  t = await sheet(p);
  ok(t.includes('Guarda o diário no ecrã principal') && t.includes('Android'), 'Android: pede com as instruções do menu');
  await p.context().close();

  p = await open(browser, base);
  await p.locator('#tabs button').last().click(); await p.waitForTimeout(500);
  ok((await p.locator('.card', { hasText: 'Instalar no telemóvel' }).innerText()).includes('Adicionar ao ecrã principal'), 'Definições: cartão «Instalar» com os passos');
  await p.context().close();
};
