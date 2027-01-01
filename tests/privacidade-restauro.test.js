// Só perfis fictícios. A escolha sobre o Caderno pertence ao aparelho, fora do ficheiro.
const { open, state, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  const st = state({ nuvemVoice: false }, 0);
  st.babies[0].avoid = ['egg'];
  const p = await open(browser, base, { st, wait: 450, ctx: { reducedMotion: 'reduce' } });
  p.setDefaultTimeout(5500);
  const settings = () => p.locator('#tabs button').last().click();
  const read = () => p.evaluate(() => JSON.parse(localStorage.getItem('pn-nuvem-me') || '{}'));
  const consent = () => p.evaluate(() => localStorage.getItem('pn-health-v1-b1'));
  const labels = await p.evaluate(() => {
    const t = DiaryI18n.pt;
    return { profile:t.profOpen, restore:t.bkRestore, done:t.bkDone, cancel:t.cancel, failed:t.bkFailed };
  });
  const button = name => p.getByRole('button', { name, exact: true }).first();
  const preview = async name => {
    const d = state({ nuvemVoice:false }, 0);
    d.babies[0].name = name;
    d.babies[0].avoid = ['egg'];
    await p.locator('main input[accept*=".zip"]').first().setInputFiles({
      name:'local.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(d))
    });
    await button(labels.restore).waitFor();
  };
  const cancel = async () => {
    await p.keyboard.press('Escape');
    await p.locator('#sheet[open]').waitFor({state:'hidden'});
  };
  const done = async () => {
    await button(labels.restore).click();
    await p.getByText(labels.done, {exact:true}).first().waitFor();
    await cancel();
  };
  try {
    await settings();
    await button(labels.profile).click();
    await p.locator('#health-choice').uncheck();
    await cancel();
    await p.locator('#tabs button').nth(1).click();
    ok(await p.locator('.healthPause').isVisible() && (await saved(p)).babies[0].avoid[0] === 'egg',
      'retirar pausa as sugestões, mantendo as restrições');
    await p.locator('.healthPause button').click();
    await p.locator('#health-choice').check();
    await cancel();
    ok(!await p.locator('.healthPause').count() && !!await consent(), 'nova autorização retoma as sugestões');
    await settings();
    await p.evaluate(() => {
      const now = new Date().toISOString().slice(0,10);
      localStorage.setItem('pn-nuvem-me',JSON.stringify({name:'NomePrivadoQA',days:[now],moods:{[now]:'tired'},
        choice:{version:1,at:1,lang:'pt'},wishes:[{baby:'b1'}],family:[{baby:'b1'}]}));
    });
    const first = await read(), original = await saved(p), grant = await consent();
    await preview('B');
    ok(await button(labels.restore).isDisabled() && !await p.locator('#sheet input:checked').count() &&
      !(await p.locator('#sheet').innerText()).includes(first.name), 'restauro sem escolha predefinida nem exposição do nome');
    await p.locator('#bk-forget').check();
    await button(labels.cancel).click();
    ok(JSON.stringify(await read()) === JSON.stringify(first) && await consent() === grant &&
      JSON.stringify(await saved(p)) === JSON.stringify(original), 'cancelar conserva o diário, o Caderno e a autorização');
    await preview('B');
    await p.locator('#bk-forget').check();
    await p.evaluate(() => {
      const prior = Storage.prototype.setItem;
      Storage.prototype.setItem = function(k,v) {
        if (k === 'pn-food-diary') { Storage.prototype.setItem = prior; throw new DOMException('Quota','QuotaExceededError'); }
        return prior.call(this,k,v);
      };
    });
    await button(labels.restore).click();
    await p.locator('#sheet [role=alert]').waitFor();
    ok(JSON.stringify(await read()) === JSON.stringify(first) && await consent() === grant &&
      JSON.stringify(await saved(p)) === JSON.stringify(original), 'falha de gravação repõe o Caderno e a autorização');
    await cancel();
    await preview('B');
    await p.locator('#bk-forget').check();
    await p.evaluate(() => {
      const m = JSON.parse(localStorage.getItem('pn-nuvem-me'));
      localStorage.setItem('pn-nuvem-me',JSON.stringify({...m,name:'OutraJanelaQA'}));
    });
    await button(labels.restore).click();
    await p.locator('#sheet [role=alert]').waitFor();
    ok((await read()).name === 'OutraJanelaQA' && (await saved(p)).babies[0].name === original.babies[0].name,
      'uma decisão antiga não apaga um Caderno entretanto alterado');
    await cancel();
    await preview('B');
    await p.locator('#bk-keep').check();
    await done();
    const kept = await read();
    ok(kept.off && kept.name === 'OutraJanelaQA' && kept.days.length === 1 && Object.keys(kept.moods).length === 1 &&
      !kept.choice && !kept.family && !kept.wishes && !await consent(), 'manter em pausa conserva o conteúdo pessoal sem autorizações nem ligações ao bebé anterior');
    await settings();
    await preview('C');
    await p.locator('#bk-forget').check();
    await done();
    await p.reload();
    await p.locator('#tabs button').first().waitFor();
    const removed = await read();
    ok(removed.off && !removed.name && !removed.days?.length && !Object.keys(removed.moods || {}).length &&
      (await saved(p)).babies[0].name === 'C' && !await consent(), 'esquecer sobrevive à reabertura e conserva o novo perfil');
    await p.locator('#tabs button').nth(1).click();
    ok(await p.locator('.healthPause').isVisible() && !p.errs.length, 'perfil importado com restrições começa em pausa e sem erros');
  } finally { await p.context().close(); }
};
