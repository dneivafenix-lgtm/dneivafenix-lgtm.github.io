// Dados fictícios. Os intervalos pertencem ao diário. A memória e os consentimentos ficam no aparelho.
const fs = require('node:fs');
const { open, state, saved, ok } = require('./lib');

const profile = () => {
  const start = Math.floor(Date.now() / 86400000) * 86400000 - 27 * 3600000, end = start + 630 * 60000;
  const night = { id: 'noite_A', start, end, fromOffset: 0, toOffset: 0 };
  const nap = { ...night, id: 'sesta_B', end: start + 45 * 60000 };
  const st = state({ current: 'a', nuvemVoice: false, sleepGrants: [{ baby: 'a', version: 1, at: start }] }, 1);
  st.babies = [ { ...st.babies[0], id: 'a', name: 'Luz', sleep: [night] },
    { ...state({}, 0).babies[0], id: 'b', name: 'Tomé', sleep: [nap] } ];
  return st;
};
const family = p => p.evaluate(() => JSON.parse(localStorage.getItem('pn-nuvem-me') || '{}').family || []);
const settings = p => p.locator('#tabs button').last().click();
const act = (p, label) => p.locator('#sheet[open] button', { hasText: label }).first().click();
const pick = (p, index) => p.locator('main .chips .chip').nth(index).click();
const memory = p => p.locator('main .familySettings').click();
const remember = async (p, value, recall = false) => {
  await p.locator('#family-ritual').selectOption(value);
  if (recall) await p.locator('#family-recall').check();
  await p.locator('#family-consent').check();
  await p.locator('.familySave').click();
  await p.locator('#sheet[open]').waitFor({ state: 'hidden' });
};
const intact = st => st.babies.length === 2 && st.babies[0].sleep?.[0]?.id === 'noite_A' &&
  st.babies[1].sleep?.[0]?.id === 'sesta_B' && st.babies[0].log.length === 1;

module.exports = async ({ browser, base }) => {
  const visit = async (init, test) => {
    const local = { newContext: async opts => {
      const ctx = await browser.newContext(opts);
      await ctx.route('**/*', r => r.request().url().startsWith(base) ? r.fallback() : r.abort());
      return ctx;
    } };
    const p = await open(local, base, { st: profile(), init, wait: 180, ctx: { reducedMotion: 'reduce' } });
    try {
      p.setDefaultTimeout(7500);
      await settings(p);
      await test(p);
      ok(!p.errs.length, 'sono e memória sem erros de página');
    } finally { await p.context().close(); }
  };
  await visit('', async p => {
    await memory(p);
    await p.locator('#family-ritual').selectOption('story');
    await p.locator('.familySave').click();
    ok(!(await family(p)).length && !!await p.locator('.sleepError').innerText(), 'autorizar o sono não autoriza a memória');
    await remember(p, 'story', true);
    await pick(p, 1);
    await memory(p);
    ok(await p.locator('#family-ritual').inputValue() === 'none' && !await p.locator('#family-consent').isChecked() &&
      !await p.locator('#family-recall').count(), 'o segundo bebé não herda preferências nem acesso ao sono');
    await remember(p, 'hug');
    await pick(p, 0);
    await memory(p);
    ok(await p.locator('#family-ritual').inputValue() === 'story' && await p.locator('#family-recall').isChecked(),
      'o primeiro bebé mantém as suas escolhas');
    await p.locator('.familyPause').click();
    const paused = await family(p);
    ok(paused.find(f => f.baby === 'a')?.active === false && paused.find(f => f.baby === 'b')?.active &&
      intact(await saved(p)), 'pausar um bebé conserva o diário e a memória ativa do outro');
    await p.locator('main .cdopen').click();
    await act(p, 'Esquecer tudo');
    ok((await family(p)).length === 2, 'esquecer tudo espera pela confirmação');
    await act(p, 'Sim, esquecer tudo');
    const after = await saved(p);
    ok(!(await family(p)).length && intact(after) && after.sleepGrants?.[0]?.baby === 'a',
      'esquecer toda a memória familiar preserva o sono e o consentimento do diário');
    await p.keyboard.press('Escape');
    await memory(p);
    await remember(p, 'story', true);

    await p.locator('main button', { hasText: 'Exportar cópia' }).first().click();
    await act(p, 'Criar ZIP sem proteção');
    const download = p.waitForEvent('download');
    await act(p, 'Descarregar ficheiro');
    const zip = fs.readFileSync(await (await download).path());
    await act(p, 'Já guardei');
    ok(['dados.json', 'noite_A', 'sesta_B'].every(s => zip.includes(s)) &&
      !['sleepGrants', 'pn-nuvem-me', '"family"', '"ritual"', '"recall"', '"grant"'].some(s => zip.includes(s)),
      'a cópia em ficheiro guarda a noite e a sesta sem consentimentos nem memória familiar');
    const input = p.locator('main input[type=file][accept*=".zip"]');
    const jsonFile = obj => input.setInputFiles({ name: 'sono.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(obj)) });
    const baseline = JSON.stringify([await saved(p), await family(p)]);
    for (const [label, change] of [
      ['id repetido', r => ({ ...r, start: r.end, end: r.end + 60000 })],
      ['sobreposição', r => ({ ...r, id: 'outro', start: r.start + 60000 })],
      ['intervalo inválido', r => ({ ...r, id: 'invalido', start: r.end })],
      ['desvio inválido', r => ({ ...r, id: 'fuso', fromOffset: 999, start: r.end, end: r.end + 60000 })],
      ['fim no futuro', r => ({ ...r, id: 'futuro', start: r.start + 4 * 86400000, end: r.end + 4 * 86400000 })]
    ]) {
      const raw = profile(), rows = raw.babies[1].sleep;
      rows.push(change(rows[0]));
      await jsonFile(raw);
      await p.locator('#sheet[open] [role=alert]').waitFor();
      ok(!await p.locator('#sheet button.danger').count() && JSON.stringify([await saved(p), await family(p)]) === baseline,
        'ficheiro recusado sem alterar diário ou memória por ' + label + ' no segundo bebé');
      await p.keyboard.press('Escape');
    }
    await input.setInputFiles({ name: 'sono.zip', mimeType: 'application/zip', buffer: zip });
    await p.locator('#sheet').getByText(/Cópia verificada/).first().waitFor();
    ok((await family(p))[0]?.recall && (await saved(p)).sleepGrants?.length === 1,
      'pré-visualizar a cópia conserva as autorizações');
    await act(p, 'Substituir o diário');
    await p.locator('#sheet').getByText(/Diário recuperado/).first().waitFor();
    const restored = await saved(p);
    ok(intact(restored) && !restored.sleepGrants?.length && !(await family(p)).length,
      'restaurar os mesmos identificadores conserva o sono sem reativar a memória nem a autorização');
    await p.reload();
    await settings(p);
    await memory(p);
    ok(intact(await saved(p)) && !await p.locator('#family-recall').count() && !await p.locator('#family-consent').isChecked(),
      'reabrir mantém os períodos e exige novas autorizações');
    await p.keyboard.press('Escape');
    const imported = profile();
    imported.family = [{ baby: 'a', version: 1, active: true, at: Date.now(), ritual: 'story', welcome: 'night', recall: true, grant: imported.sleepGrants[0].at }];
    await jsonFile(imported);
    await act(p, 'Substituir o diário');
    await p.locator('#sheet').getByText(/Diário recuperado/).first().waitFor();
    const checked = await saved(p);
    ok(intact(checked) && !checked.sleepGrants?.length && !checked.family && !(await family(p)).length,
      'um ficheiro com permissões e memória injetadas não as pode ativar');
  });
  await visit('', async p => {
    await memory(p);
    await remember(p, 'light', true);
    await pick(p, 1);
    await memory(p);
    await remember(p, 'hug');
    await pick(p, 0);
    await p.locator('main button', { hasText: 'Remover este bebé' }).click();
    await act(p, 'Remover este bebé');
    const left = await saved(p), prefs = await family(p);
    ok(left.babies.length === 1 && left.babies[0].sleep?.[0]?.id === 'sesta_B' && !left.sleepGrants?.length &&
      prefs.length === 1 && prefs[0].baby === 'b' && prefs[0].ritual === 'hug',
      'remover um bebé apaga o sono, as autorizações e a memória desse perfil e conserva o outro');
  });
  await visit(`localStorage.setItem('pn-account', JSON.stringify({ access:'teste', expires:Date.now()+36e5,
    api:'https://conta-ficticia.invalid/graphql', checked: Date.now(), sync:false, syncLater:Date.now() }));`, async p => {
    await memory(p);
    await remember(p, 'song', true);
    await p.locator('main button').filter({ hasText: /^Sair$/ }).click();
    await act(p, 'Sair e manter aqui');
    ok(intact(await saved(p)) && !(await family(p)).length &&
      await p.evaluate(() => !JSON.parse(localStorage.getItem('pn-account') || '{}').access),
      'sair e manter o diário apaga as preferências familiares de sessão e mantém os registos');
  });
};
