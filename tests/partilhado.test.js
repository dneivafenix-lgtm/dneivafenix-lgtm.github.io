// Dispositivo partilhado. Tudo fictício e local, incluindo os ficheiros.
const { open, state, saved, ok } = require('./lib');
const settings = p => p.locator('#tabs button').last().click();
const sheet = (p, label) => p.locator('#sheet[open] button', { hasText: label }).first().click();
const profile = (lang = 'pt') => {
  const st = state({ lang }, 1);
  for (const id of ['a','b']) {
    const b = id === 'a' ? st.babies[0] : state({}, 1).babies[0];
    b.id = b.name = id;
    const date = b.log[0].date;
    Object.assign(b.log[0], { reaction: true, note: 'reacao-' + id });
    b.notes = { [date]: 'dia-' + id };
    b.journal = [
      { date, id: 'm' + id, text: 'livro-' + id, photo: true, audio: true },
      { date, id: 'p' + id, text: 'privado-' + id, book: 'parents' }
    ];
    if (id === 'b') st.babies.push(b);
  }
  st.current = 'a';
  return st;
};
const account = "if (!localStorage.getItem('pn-account')) localStorage.setItem('pn-account', JSON.stringify({paymentVerified: true, until: Date.now()+864e5}));";
const media = (p, seed) => p.evaluate(seed => new Promise((resolve, reject) => {
  const req = indexedDB.open('pn-diary-audio', 1);
  req.onupgradeneeded = () => req.result.createObjectStore('audio');
  req.onerror = () => reject(req.error);
  req.onsuccess = () => {
    const db = req.result, tx = db.transaction('audio', seed ? 'readwrite' : 'readonly');
    const files = tx.objectStore('audio');
    if (seed) for (const k of ['ma', 'ma:photo', 'mb', 'mb:photo']) files.put(new Blob(['teste'], { type: k.endsWith(':photo') ? 'image/jpeg' : 'audio/webm' }), k);
    const keys = files.getAllKeys();
    tx.oncomplete = () => { db.close(); resolve(keys.result.join(',')); };
    tx.onabort = () => reject(tx.error);
  };
}), seed);
module.exports = async ({ browser, base }) => {
  const visit = async (st, init, test) => {
    const local = { newContext: async opts => {
      const ctx = await browser.newContext(opts);
      await ctx.route('**/*', r => r.request().url().startsWith(base) ? r.fallback() : r.abort());
      return ctx;
    }};
    const p = await open(local, base, { st, init, wait: 150, ctx: { reducedMotion: 'reduce' } });
    try {
      p.setDefaultTimeout(7500);
      await test(p);
      ok(!p.errs.length, 'sem erros de página no dispositivo partilhado');
    } finally { await p.context().close(); }
  };
  for (const lang of ['pt','es','en','fr']) await visit(profile(lang), account, async p => {
    const labels = await p.evaluate(() => {
      const t = window.DiaryI18n[document.documentElement.lang];
      return [t.reportOpen, t.reportReactionNotes, t.reportNotesToggle];
    });
    const report = p.locator('.report'), text = () => report.textContent();
    const show = async () => {
      await p.locator('#tabs button').nth(-2).click();
      await p.locator('main button', { hasText: labels[0] }).click();
      await report.waitFor();
    };
    await show();
    const checks = report.locator('input[type=checkbox]');
    ok(labels.every(Boolean) && !(await report.locator(':checked').count()) &&
      !/reacao-|livro-|dia-|privado-/.test(await text()), lang + ' · o relatório começa sem texto livre');
    await checks.first().check();
    ok((await text()).includes('reacao-a') && !/livro-|dia-|privado-/.test(await text()), lang + ' · só o texto das reações');
    await checks.first().uncheck(); await checks.last().check();
    const body = await text();
    ok(body.includes('livro-a') && body.includes('dia-a') && !/reacao-|privado-/.test(body),
      lang + ' · só o calendário e o diário do bebé, sem o diário dos pais');
    await checks.first().check();
    await show();
    ok(!(await report.locator(':checked').count()) && !/reacao-|livro-|dia-|privado-/.test(await text()),
      lang + ' · reabrir o relatório do mesmo bebé exige nova escolha');
    await checks.last().check();
    await settings(p); await p.locator('main .chips .chip').nth(1).click();
    await show();
    ok((await saved(p)).current === 'b' && !(await report.locator(':checked').count()) &&
      !/reacao-|livro-|dia-|privado-/.test(await text()), lang + ' · as escolhas não passam para o outro bebé');
  });
  await visit(profile(), `
    localStorage.setItem('pn-account', JSON.stringify({ access:'teste', expires:Date.now()+36e5,
      api:'https://conta-ficticia.invalid/graphql', checked: Date.now(), sync:false, syncLater:Date.now() }));
    localStorage.setItem('pn-nuvem-me',JSON.stringify({name:'Nome local',off:true}));
    for (const key of ['key','mem','chat','times']) localStorage.setItem('pn-nuvem-'+key,'{}');
  `, async p => {
    await settings(p); await p.locator('main button').filter({ hasText: /^Sair$/ }).click();
    await sheet(p, 'Sair e manter aqui');
    ok(await p.evaluate(() => ['key','chat','mem','times'].every(k => !localStorage.getItem('pn-nuvem-'+k)) &&
      !JSON.parse(localStorage.getItem('pn-account')).access), 'a saída limpa a sessão e a IA de teste');
    ok((await saved(p)).babies.length === 2 && await p.evaluate(() => JSON.parse(localStorage.getItem('pn-nuvem-me')).name === 'Nome local'),
      'a opção de conservar o diário e o Caderno é respeitada');
  });
  await visit(profile(), account, async p => {
    await media(p, true);
    await p.evaluate(() => {
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key.startsWith('pn-drop-media-')) throw new DOMException('ensaio', 'QuotaExceededError');
        return set.call(this, key, value);
      };
    });
    await settings(p);
    await p.locator('main button', { hasText: 'Remover este bebé' }).click();
    await sheet(p, 'Remover este bebé');
    ok((await saved(p)).babies.length === 2 && (await media(p, false)) === 'ma,ma:photo,mb,mb:photo',
      'sem espaço para o pedido de limpeza, o perfil e todos os anexos são conservados');
  });
  await visit(profile(), account, async p => {
    await media(p, true);
    await p.evaluate(() => {
      IDBObjectStore.prototype.delete = function () { throw Error('falha simulada'); };
    });
    await settings(p);
    await p.locator('main button', { hasText: 'Remover este bebé' }).click();
    await sheet(p, 'Remover este bebé');
    await p.waitForFunction(() => document.querySelector('#toast').textContent.includes('remover ficheiros'));
    ok((await saved(p)).babies.length === 1 && (await media(p, false)) === 'ma,ma:photo,mb,mb:photo',
      'uma falha de remoção fica assinalada sem apagar ficheiros do outro bebé');
    await p.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('pn-food-diary'));
      s.babies[0].journal.push({ id:'ma', date:s.babies[0].log[0].date, audio:true });
      localStorage.setItem('pn-food-diary', JSON.stringify(s));
    });
    await p.reload();
    await p.waitForFunction(() => !Object.keys(localStorage).some(k => k.startsWith('pn-drop-media-')));
    ok((await media(p, false)) === 'ma,mb,mb:photo', 'ao reabrir só se apaga o anexo que continua sem referência');
  });
};
