// O diário não carrega medição, mesmo em instalações que já deram autorização.
const { open, state, ok, saved } = require('./lib');
module.exports = async ({browser,base}) => {
  const net = [];
  const isolated = {newContext: async opts => {
    const ctx = await browser.newContext(opts);
    ctx.on('request',req=>{ if(!req.url().startsWith(base)) net.push(new URL(req.url()).hostname); });
    await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
    return ctx;
  }};
  const none = p=>p.evaluate(()=>!window.fbq && !window.goatcounter && !document.getElementById('visit-count') &&
    ['pn-device','pn-utm','pn-consent','pn-campaign-consent','pn-pix-first'].every(k=>!localStorage.getItem(k)));
  for (const consent of [null,'no','yes']) {
    net.length=0;
    const page=await open(isolated,base,{consent,wait:380,st:state({shopHide:0,nuvemVoice:false}),
      path:'?utm_source=teste&utm_medium=origem&utm_campaign=exemplo&utm_content=teste',
      init: "for(const k of ['pn-device','pn-pix-first','pn-utm','pn-campaign-consent'])localStorage.setItem(k,'yes');" });
    try {
      page.setDefaultTimeout(5800);
      ok(await none(page) && !new URL(page.url()).search,'limpa marcadores e endereço com decisão antiga '+consent);
      ok(!await page.locator('#consent').count() && !net.length,'sem pixel, contador ou imagem externa ao abrir');
      await page.locator('.foryou').first().evaluate(e=>e.click());
      const links=await page.locator('a.ptile').evaluateAll(all=>all.map(a=>[a.search,a.querySelector('img')?.getAttribute('src'),a.rel]));
      ok(links.length===3 && links.every(([q,src,rel])=>!q && src.startsWith('img/loja/') && rel.includes('noreferrer')),'três imagens locais, ligações sem fase e sem referência');
      await page.keyboard.press('Escape');
      await page.locator('#tabs button').last().click();
      await page.getByRole('button',{name:await page.evaluate(()=>DiaryI18n.pt.subSee),exact:true}).click();
      ok(await none(page) && !net.length,'abrir o Premium não comunica a visita');
      ok(await page.locator('#sheet .purchase-check').isVisible() && await page.getByRole('button',{name:'Entrar para verificar o acesso'}).isVisible(),'sem conta, primeiro é preciso verificar acesso');
      await page.reload();await page.waitForTimeout(350);
      ok(await none(page) && !net.length && !page.errs.length,'reabrir não reativa ferramentas externas');
    } finally { await page.context().close(); }
  }
  net.length=0;
  let p=await open(isolated,base,{consent:null,st:null,health:false});
  p.setDefaultTimeout(6500);
  ok(await p.locator('.welcome .legallinks').count()===1,'privacidade antes das escolhas');
  const nx = () => p.locator('.obnav .primary').click();
  const pause = ms => p.waitForTimeout(ms);
  await nx(); await pause(300);                                   // 0: «Sim»
  await nx(); await pause(300);                                   // 1: objetivos (opcional)
  await p.locator('.obopt.big').first().click(); await pause(300); // 2: já começou?
  await p.locator('.obopt').first().click(); await pause(300);     // 3: método
  await p.locator('main input[type=text]').fill('Tomás');          // 4: nome e data
  await p.locator('main input[type=date]').fill('2026-03-25');
  await p.locator('main input[type=date]').dispatchEvent('change');

  const before=await saved(p);
  ok(!before.babies[0].name && !before.babies[0].birth && !!await p.locator('.legallinks').count(),'não persiste nome nem data enquanto se escreve');
  await nx(); await pause(3200);                                  // 5: «a criar o plano» avança sozinho
  await nx(); await pause(300);                                   // 6: plano pronto
  if (await p.locator('main .linkish').count()) { await p.locator('main .linkish').last().click(); await pause(300); } // 7: conta (saltar)

  ok(await none(p) && !net.length,'sem eventos ao avançar');
  await p.locator('main input[type=checkbox]').check();
  await nx();await pause(500);
  ok(await p.locator('#tabs').isVisible() && await none(p) && !net.length,'fim do perfil sem divulgação');
  const logFood = async i => {
    await p.locator('#tabs button', { hasText: 'Alimentos' }).click(); await pause(300);
    if (!await p.locator('main .tile').count()) { await p.locator('main .cathead').first().click(); await pause(300); }
    await p.locator('main .tile').nth(i).click(); await pause(300);
    await p.locator('#sheet .primary').first().click(); await pause(300);
    await p.locator('#sheet .primary').last().click(); await pause(400);
  };

  for(let i=0;i<2;i++){
    await logFood(i);
    ok((await saved(p)).babies[0].log.length===i+1,'regista o alimento sem publicidade');
    ok(await none(p) && !net.length,'sem evento de utilização com '+(i+1)+' registos');
  }
  await p.reload();await pause(400);
  ok(await none(p) && !net.length && !p.errs.length,'ao regressar, sem rastreio nem erros');
  await p.context().close();
};
