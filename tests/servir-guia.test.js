// Fichas por idade em quatro idiomas, troca local e leitura sem fotografias.
const { open, state, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  for (const [lang, width, height, birth, stage] of [
    ['pt',390,844,'2026-06-18',6], ['es',375,667,'2026-03-18',9],
    ['en',390,664,'2025-12-18',12], ['fr',320,568,'',0]
  ]) {
    const st = state({ lang, nuvemVoice:false }, 0);
    st.babies[0].birth = birth;
    const p = await open(browser, base, {
      st, time: new Date('2026-12-18T12:15:00Z'), wait: 220,
      ctx: { reducedMotion:'reduce', viewport:{width,height} }
    });
    try {
      p.setDefaultTimeout(6000);
      const requests = [];
      await p.context().route('https://**/*', r => { requests.push(r.request().url()); return r.abort(); });
      await p.locator('#tabs button').nth(1).click();
      const names = await p.evaluate(l=>['courgette','apple','honey','tuna'].map(id=>DiaryFoods.name(DiaryFoods.byId.get(id),l)),lang);
      const sheet = p.locator('#sheet[open]');
      const read = async name => {
        await p.locator('input.search').first().fill(name);
        await p.locator('.tile').filter({has:p.getByText(name,{exact:true})}).first().click();
        await sheet.locator('.facts').waitFor();
      };
      const quit = async () => { await p.keyboard.press('Escape'); await sheet.waitFor({state:'hidden'}); };
      const pick = i => sheet.locator('.serveStages [data-stage="'+i+'"]');
      const now = sheet.locator('.srow.now');
      const fits = () => sheet.locator('.serveGuide').evaluate(el=>el.scrollWidth <= el.clientWidth+1 && !el.innerText.includes('undefined'));
      await read(names[0]);
      const before = (await saved(p)).babies;
      ok(await pick(stage).getAttribute('aria-pressed')==='true' && await sheet.locator('.srow:visible').count()===(stage ? 1 : 3) &&
        await fits(), lang+' · só destaca a fase conhecida, sem presumir idade');
      await pick(6).focus(); await p.keyboard.press('Enter');
      const zoom = sheet.locator('.srow[data-stage="6"] .serveZoom'), img = zoom.locator('img');
      await img.scrollIntoViewIfNeeded();
      await p.waitForFunction(()=>document.querySelector('.serveZoom .sphoto')?.naturalWidth > 0);
      const sz = await img.evaluate(n=>n.clientWidth);
      await zoom.click();
      ok(await zoom.getAttribute('aria-expanded')==='true' && await img.evaluate(n=>n.clientWidth)>sz &&
        await sheet.locator('.serveLength').isVisible() && await fits(), lang+' · ampliação e referência de comprimento');
      await zoom.click(); await pick(9).click();
      ok(await zoom.getAttribute('aria-expanded')==='false' && !await sheet.locator('.serveLength').isVisible() &&
        (stage ? await now.getAttribute('data-stage')===String(stage) : !await now.count()), lang+' · consultar outra idade preserva a etapa');
      await pick(0).click();
      ok(await sheet.locator('.srow:visible').count()===3 && await fits() &&
        JSON.stringify((await saved(p)).babies)===JSON.stringify(before), lang+' · comparar sem alterar o diário');
      await sheet.locator('.serveSources').click();
      ok(await sheet.locator('.healthSources[open] summary').evaluate(n=>n===document.activeElement) &&
        !!await sheet.locator('.healthSources a[href*="babys-first-solid-foods"]').count(), lang+' · fontes com foco sem abrir sites');
      await quit();
      if (lang==='pt') {
        await p.context().route('**/img/servir/apple-6.jpg',r=>r.abort());
        await read(names[1]);
        await sheet.locator('.serveUnavailable').first().waitFor();
        ok(!await sheet.locator('.serveLength').count() && !!await sheet.locator('.serveReading p').first().innerText(), 'imagem em falta mantém texto e dispensa referência alheia');
        await quit();
        await read(names[2]);
        ok(!await now.count() && !await sheet.locator('.srow[data-stage="6"] img').count() && !await sheet.locator('.serveLength').count(), 'mel sem imagem nem destaque aos seis meses');
        await quit();
        await read(names[3]);
        ok(!await sheet.locator('.serveGuide').count(), 'atum continua sem guia etário');
        await quit();
      }
      ok(!p.errs.length && !requests.length, lang+' · sem erros nem pedidos a fontes externas');
    } finally { await p.context().close(); }
  }
};
