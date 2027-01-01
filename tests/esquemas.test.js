// A simulação retira só as fotografias ausentes no ensaio móvel.
const { open, state, saved, ok } = require('./lib');
module.exports = async ({browser,base}) => {
  for (const [lang,width] of [['pt',390],['es',375],['en',390],['fr',320]]) {
    const st=state({lang,nuvemVoice:false},0);
    st.babies[0].birth='2026-06-01';
    const p=await open(browser,base,{st,time:new Date('2026-12-30T12:15:00Z'),wait:200,
      ctx:{reducedMotion:'reduce',viewport:{width,height:700}}});
    try {
      const names=await p.evaluate(lang=>{
        const labels=['carrot','blueberry','rosemary','honey','tuna'];
        for(const i of [6,9,12]) delete DiaryServePhotos['carrot-'+i];
        return labels.map(id=>DiaryFoods.name(DiaryFoods.byId.get(id),lang));
      },lang);
      const old=(await saved(p)).babies;
      await p.locator('#tabs button').nth(1).click();
      const sheet=p.locator('#sheet[open]');
      const read=async n=>{
        await p.locator('input.search').first().fill(names[n]);
        await p.locator('.tile').filter({has:p.getByText(names[n],{exact:true})}).first().click();
        await sheet.locator('.facts').waitFor();
      };
      const close=async()=>{await p.keyboard.press('Escape');await sheet.waitFor({state:'hidden'});};
      await read(0);
      const sketches=sheet.locator('.serveSketch svg');
      ok(await sketches.count()===3,lang+' · três etapas da cenoura com ilustração local');
      const zoom=sheet.locator('.srow[data-stage="6"] .serveZoom');
      await zoom.click();
      ok(await zoom.getAttribute('aria-expanded')==='true' && await zoom.evaluate(e=>e.scrollWidth<=e.clientWidth+1&&e.getAttribute('aria-label').includes(e.querySelector('.sketchTitle').textContent)),lang+' · ampliar com rótulo acessível');
      await close();
      await read(1);
      ok(await sketches.count()===2 && await sheet.locator('.srow[data-stage="9"] svg g[transform^=rotate]').count()===4,lang+' · quatro quartos e sem alterar a primeira etapa');
      await close();
      await read(2);
      ok(await sketches.count()===1 && await sheet.locator('[data-stage="9"] .sketchTitle').count()===1,lang+' · alecrim moído');
      await close();
      await read(3);
      ok(!await sketches.count()&&!await sheet.locator('.srow[data-stage="6"] img').count(),lang+' · mel sem proposta visual antes dos 12 meses');
      await close();
      await read(4);
      ok(!await sheet.locator('.serveGuide').count(),lang+' · sem criar etapas para o atum');
      await close();
      ok(!p.errs.length && JSON.stringify((await saved(p)).babies)===JSON.stringify(old),lang+' · leitura sem alterar o diário');
    } finally {await p.context().close();}
  }
};
