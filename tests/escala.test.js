// Perfis fictícios. Leituras reais no IndexedDB local com a descodificação das fotos controlada.
const { open, state, ok, tapMap } = require('./lib');
module.exports = async ({ browser, base }) => {
  const st = state({ favFoods: ['carrot', 'pear'], mediaSlot: 'a'.repeat(32) }, 1);
  const baby = st.babies[0];
  Object.assign(baby, { birth: '', marcos: [], ilhaDeco: { map: 2, said: 99, items: [] } });
  baby.journal = Array.from({ length: 8 }, (_, i) => ({
    id: 'm' + i, book: 'baby', photo: true, date: '2025-04-04', at: '1' + i + ':00', text: 'Momento ' + (i + 1)
  }));
  const page = await open(browser, base, { st, wait: 220, ctx: { reducedMotion: 'reduce' },
    init: "localStorage.setItem('pn-account', JSON.stringify({paymentVerified:true,until:Date.now()+864e5}));localStorage.setItem('pn-frase-dia',new Date().toLocaleDateString('sv-SE'));" });
  try {
    page.setDefaultTimeout(7500);
    const foods = page.locator('#tabs button', { hasText: 'Alimentos' });
    await foods.click();
    ok(await page.locator('main .tile.tried').count() === 1, 'Favoritos com o histórico do bebé atual');
    const search = page.locator('main input.search');
    await search.fill('CENOURA');
    ok(await page.locator('main .tile.tried .tname').first().innerText() === 'Cenoura', 'Pesquisa sem distinguir maiúsculas');
    await search.fill('pera');
    ok(!await page.locator('main .tile.tried').count() && await page.locator('main .tile').count() > 0, 'A pesquisa seguinte refaz os totais');
    for (const [lang, word] of Object.entries({ en: 'Carrot', es: 'Zanahoria', fr: 'Carotte', pt: 'Cenoura' })) {
      await page.locator('#langQuick').selectOption(lang);
      await search.fill(word.toLowerCase());
      ok(await page.locator('main .tile.tried .tname').first().innerText() === word &&
        await page.locator('main .recipe').count() > 0, lang + ' · os alimentos e as receitas acompanham a língua');
    }
    await page.locator('#tabs button').first().click();
    await tapMap(page, 'casa');
    await page.locator('.casashelf').focus();
    await page.keyboard.press('Enter');
    const body = page.locator('main .roombody'), book = body.getByRole('button', { name: 'Ver o livro' }).first();
    await book.waitFor();
    await page.evaluate(async slot => {
      const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
      ctx.fillStyle = '#b7daca'; ctx.fillRect(0, 0, 300, 150);
      ctx.fillStyle = '#faf4d8'; ctx.beginPath(); ctx.arc(150, 75, 43, 0, 2 * Math.PI); ctx.fill();
      const photo = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.82));
      const db = await new Promise((resolve, reject) => {
        const r = indexedDB.open('pn-diary-audio', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('audio');
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
      });
      const write = db.transaction('audio', 'readwrite');
      for (let i = 0; i < 8; i++) write.objectStore('audio').put(photo, [slot, 'm' + i + ':photo']);
      await new Promise((resolve, reject) => { write.oncomplete = resolve; write.onabort = () => reject(Error(String(write.error))); });
      db.close();
      const get = IDBObjectStore.prototype.get, decode = HTMLImageElement.prototype.decode;
      window.reads = [];
      window.hold = () => { window.gate = new Promise(resolve => { window.release = resolve; }); };
      window.hold();
      IDBObjectStore.prototype.get = function (key) {
        if (this.name === 'audio') {
          window.reads.push(key);
          if (window.omit && key[1] === 'm2:photo') return get.call(this, [slot, 'ausente']);
        }
        return get.call(this, key);
      };
      HTMLImageElement.prototype.decode = async function () {
        if (this.matches('.bookday img.jphoto')) await window.gate;
        return decode.call(this);
      };
    }, st.mediaSlot);
    await book.click();
    const print = body.locator('.card.noprint button.primary'), back = page.locator('main .roompages .bookreturn');
    await page.waitForFunction(() => window.reads.length >= 3);
    ok(await print.isDisabled() && await print.getAttribute('aria-busy') === 'true', 'A impressão aguarda as fotos');
    ok(await page.evaluate(() => window.reads.length === 3 && !document.querySelector('.bookday .jpolaroid:not([hidden])')),
      'No máximo três leituras, sem molduras vazias enquanto a descodificação está parada');
    await page.evaluate(() => window.release());
    await body.locator('.bookday img.jphoto:not([hidden])').nth(7).waitFor({ state: 'attached' });
    ok(await print.isEnabled() && await print.innerText() === 'Imprimir ou guardar em PDF' &&
      await page.evaluate(slot => window.reads.length === 8 && window.reads.every(([s, k], i) => s === slot && k === 'm' + i + ':photo'), st.mediaSlot),
      'A impressão fica disponível com as oito fotos por ordem e da geração certa');
    await back.click();
    await page.evaluate(() => { window.omit = true; });
    await book.click();
    await body.locator('.card.noprint [role=status]').waitFor();
    ok(await print.isEnabled() && await body.locator('.bookday img.jphoto:not([hidden])').count() === 7 &&
      await body.locator('.bookday .jpolaroid:not([hidden])').count() === 7 &&
      (await body.locator('.card.noprint [role=status]').innerText()).includes('fotos'), 'Uma foto em falta gera um aviso e preserva as restantes');
    await back.click();
    await page.evaluate(() => { window.hold(); window.omit = false; window.reads = []; });
    await book.click();
    await page.waitForFunction(() => window.reads.length === 3 && document.querySelectorAll('.bookday img[src]').length === 3);
    await back.click();
    await page.evaluate(() => window.release());
    await page.waitForTimeout(100);
    ok(await page.evaluate(() => !document.querySelector('.bookday') && window.reads.length === 3), 'Sair do livro interrompe a fila');
    await page.evaluate(() => {
      window.hold(); window.reads = [];
      const timer = window.setTimeout;
      window.setTimeout = function (fn, delay, ...args) {
        if (delay === 15000) window.expire = fn;
        return timer.call(this, fn, delay, ...args);
      };
    });
    await book.click();
    await page.waitForFunction(() => window.reads.length === 3 && !!window.expire);
    await page.evaluate(() => { window.expire(); window.release(); });
    await body.locator('.card.noprint [role=status]').waitFor();
    ok(await print.isEnabled() && await page.evaluate(() => window.reads.length === 3 &&
      !document.querySelector('.bookday img.jphoto:not([hidden])')), 'Após o prazo há aviso, sem bloqueio nem fotos tardias');
    ok(!page.errs.length, 'Sem erros ao reabrir o livro ou sair durante a leitura');
  } finally { await page.context().close(); }
};
