#!/usr/bin/env node
// Corre os testes da app: `node tests/run.js` (todos) ou `node tests/run.js nuvem instalar` (só alguns).
// Precisa do Playwright com o Chromium (`npm i -D playwright && npx playwright install chromium`).
const fs = require('fs');
const path = require('path');
const { serve, result } = require('./lib');

(async () => {
  const only = process.argv.slice(2);
  const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.test.js'))
    .filter(f => !only.length || only.some(o => f.startsWith(o))).sort();
  const { srv, base } = await serve();
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const t0 = Date.now();
  for (const f of files) {
    console.log('\n' + f.replace('.test.js', ''));
    try { await require(path.join(__dirname, f))({ browser, base }); }
    catch (e) { result.fail++; result.failed.push(`${f}: ${e.message.split('\n')[0]}`); console.log('  ✗ parou: ' + e.message.split('\n')[0]); }
  }
  await browser.close();
  srv.close();
  console.log(`\n${result.ok} certos, ${result.fail} falhados (${Math.round((Date.now() - t0) / 1000)} s)`);
  if (result.fail) { console.log('Falhados:\n- ' + result.failed.join('\n- ')); process.exit(1); }
})();
