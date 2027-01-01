// Nenhum nome ou nascimento novo no armazenamento antes da confirmação do adulto.
const { open, state, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  const page = async st => {
    const p = await open(browser, base, { st, health:false, wait:350, ctx:{ reducedMotion:'reduce' } });
    p.setDefaultTimeout(6200);
    return p;
  };
  const p = await page(null);
  const next = () => p.locator('.obnav button.primary').click();
  const identify = async () => {
    await next(); await next();
    await p.locator('.obopt.big').first().click();
    await p.locator('.obopt').last().click();
    await p.locator('#baby-alias').waitFor();
  };
  const fill = async () => {
    await p.locator('#baby-alias').fill('NomeEnsaioQA');
    await p.locator('#baby-birth').fill('2026-03-07');
    await next();
  };
  const empty = () => p.evaluate(() => [localStorage,sessionStorage].every(s =>
    Object.values(s).every(v => !v.includes('NomeEnsaioQA') && !v.includes('2026-03-07'))));
  try {
    await identify();
    await fill();
    ok(await empty(),'avançar para o plano não persiste a identificação em nenhum armazenamento');
    await p.locator('.obplan').waitFor();
    await p.locator('.obnav button.ghost').click();
    ok(await p.locator('#baby-alias').inputValue() === 'NomeEnsaioQA' &&
      await p.locator('#baby-birth').inputValue() === '2026-03-07' && await empty(),'voltar no mesmo percurso conserva os campos apenas em memória');
    await next();
    await p.reload();
    await identify();
    ok(!await p.locator('#baby-alias').inputValue() && !await p.locator('#baby-birth').inputValue() &&
      await empty(),'interromper e recomeçar não revela o nome nem o nascimento');
    await fill();
    await p.locator('.obplan').waitFor();
    await next();
    const skip = p.getByRole('button',{name:await p.evaluate(()=>DiaryI18n.pt.accSkip),exact:true});
    if (await skip.isVisible()) await skip.click();
    const accept = p.locator('.welcome label.check input');
    await accept.waitFor();
    ok(!await accept.isChecked() && await empty(),'a confirmação final começa vazia e sem identificação persistente');
    await accept.check();
    await next();
    await p.locator('#tabs button').first().waitFor();
    const d = await saved(p);
    ok(d.onboarded && d.babies[0].name === 'NomeEnsaioQA' && d.babies[0].birth === '2026-03-07' &&
      !await p.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('pn-health-v1-'))) &&
      !p.errs.length,'confirmar guarda o perfil sem conceder autorização de saúde');
  } finally { await p.context().close(); }
  const old = state({onboarded:false},2);
  old.babies[0].name = 'AnteriorQA';
  old.babies.push({id:'b2',name:'OutroQA',log:[]});
  const q = await page(old);
  try {
    const forget = q.locator('#ob-discard');
    await forget.waitFor();
    ok(!(await q.locator('main').innerText()).includes('AnteriorQA') && !await q.locator('#baby-alias').count(),
      'configuração de versão anterior protegida antes de retomar');
    q.once('dialog',d=>d.dismiss());
    await forget.click();
    ok((await saved(q)).babies[0].name === 'AnteriorQA','cancelar preserva o perfil antigo');
    q.once('dialog',d=>d.accept());
    await forget.click();
    await q.reload();
    const d = await saved(q);
    ok(!d.babies[0].name && !d.babies[0].birth && d.babies[0].log.length === 2 &&
      d.babies[1].name === 'OutroQA' && !await forget.count() && !q.errs.length,
      'descartar só os dois campos preserva o histórico e o outro perfil');
  } finally { await q.context().close(); }
};
