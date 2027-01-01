// Só diários fictícios. Exercita a UI sem expor o estado da app no window.
const fs = require('fs');
const { open, state, saved, ok, sheet } = require('./lib');
const diary = state({}, 3);
diary.babies[0].journal = [{ id: 'm1', date: '2026-09-11', photo: true, audio: true }];
diary.babies[0].ilhaDeco = { map: 2, name: 'Ilha de teste', items: [{ id: 'c1', kind: 'flores', x: .23, y: .49 }] };
diary.babies.push({ id: 'b2', name: 'B', log: [], journal: [{ id: 'm2', date: '2026-09-12', photo: true }] });
const media = async (p, write) => p.evaluate(entries => new Promise((resolve, reject) => {
  const request = indexedDB.open('pn-diary-audio', 1);
  request.onupgradeneeded = () => request.result.createObjectStore('audio');
  request.onsuccess = () => {
    const db = request.result, tx = db.transaction('audio', 'readwrite'), store = tx.objectStore('audio');
    if (entries) for (const [k, text] of entries) store.put(new Blob([text], { type: String(k).endsWith(':photo') ? 'image/jpeg' : 'audio/webm' }), k);
    const all = store.getAll();
    tx.oncomplete = () => { db.close(); resolve(Promise.all(all.result.map(x => x.text()))); };
    tx.onabort = () => reject(tx.error);
  };
  request.onerror = () => reject(request.error);
}), write);
const settings = p => p.locator('#tabs button', { hasText: 'Definições' }).click();
const click = (p, text) => p.locator('#sheet button', { hasText: text }).first().click();
const seen = (p, text) => p.locator('#sheet[open]').getByText(text).first().waitFor({ state: 'visible', timeout: 5000 });
const close = async p => { await p.keyboard.press('Escape'); await p.locator('#sheet[open]').waitFor({ state: 'detached' }); };
const upload = (p, buffer, ext = 'zip') => p.locator('main input[type=file][accept*=".zip"]').setInputFiles({
  name: 'copia.' + ext, mimeType: 'application/octet-stream', buffer
});
const password = 'Exemplo local 123';
const exportFile = async (p, secure) => {
  await p.locator('main button', { hasText: 'Exportar cópia' }).first().click();
  if (secure) {
    await click(p, 'Proteger com palavra-passe');
    for (const field of await p.locator('#sheet input[type=password]').all()) await field.fill(password);
    await click(p, 'Criar cópia protegida');
  } else await click(p, 'Criar ZIP sem proteção');
  const next = p.waitForEvent('download');
  await click(p, 'Descarregar ficheiro');
  const download = await next, bytes = fs.readFileSync(await download.path());
  await click(p, 'Já guardei');
  await p.locator('#sheet[open]').waitFor({ state: 'detached' });
  return bytes;
};
module.exports = async ({ browser, base }) => {
  const openTest = async st => {
    const p = await open(browser, base, { st, wait: 150 });
    p.setDefaultTimeout(5000);
    await settings(p);
    return p;
  };
  let p = await openTest(diary);
  try {
    await media(p, [['m1', 'audio'], ['m1:photo', 'fotoA']]);
    await p.locator('main button', { hasText: 'Exportar cópia' }).first().click();
    await click(p, 'Criar ZIP sem proteção');
    await seen(p, /Falta 1 anexo/);
    ok(!(await sheet(p)).includes('Descarregar ficheiro'), 'anexo ausente não produz uma falsa cópia completa');
    await close(p);
    await media(p, [['m2:photo', 'fotoB']]);
    const original = await exportFile(p, false);
    const encrypted = await exportFile(p, true);
    ok(original.includes('dados.json') && !original.includes('mediaSlot') && !original.includes('pn-account'), 'ZIP inclui diário e não leva sessão nem chave interna de anexos');
    ok(encrypted.slice(0, 4).toString() === 'PNB1' && !encrypted.includes('dados.json') && !encrypted.includes('fotoB'), 'cópia protegida com cabeçalho versionado');
    await p.context().close();
    const previous = state({}, 1);
    previous.babies[0].journal = [{ id: 'm1', date: '2026-09-12', audio: true }];
    p = await openTest(previous);
    await media(p, [['m1', 'anterior']]);
    const intact = async () => (await saved(p)).babies[0].log.length === 1 && (await media(p)).join() === 'anterior';
    const orphan = '0123456789abcdef0123456789abcdef';
    await media(p, [[[orphan, 'm1'], 'descartar']]);
    await p.evaluate(to => localStorage.setItem('pn-backup-switch-v1', JSON.stringify({ from: '', to })), orphan);
    await p.reload(); await settings(p);
    await p.waitForFunction(() => !localStorage.getItem('pn-backup-switch-v1'));
    ok(await intact(), 'interrupção antes da ativação remove só a geração incompleta');
    await upload(p, Buffer.from(JSON.stringify({ babies: [{ log: [{ food: 'nao-existe', date: '2026-09-11' }] }] })), 'json');
    await seen(p, /inválido/i);
    ok(await intact(), 'bloqueia um ficheiro que perderia registos durante a conversão');
    await close(p);
    const broken = Buffer.from(original); broken[42] ^= 1;
    await upload(p, broken); await seen(p, /inválido/i);
    ok(await intact(), 'CRC incorreto bloqueia a substituição');
    await close(p);
    await upload(p, Buffer.from(JSON.stringify(diary)), 'json');
    await seen(p, /Faltam 3 anexos/);
    ok(await intact(), 'referências sem ficheiros são identificadas, diário anterior intacto');
    await close(p);
    await upload(p, original); await seen(p, /Cópia verificada/);
    ok(/2 bebés.*2 fotografias.*1 gravação/.test(await sheet(p)) && await intact(), 'resumo antes de substituir inclui os dois bebés e anexos');
    await click(p, 'Cancelar'); await p.locator('#sheet[open]').waitFor({ state: 'detached' });
    ok(await intact(), 'cancelar não altera os dados');
    for (const failure of ['media','save']) {
      await upload(p, original); await seen(p, /Cópia verificada/);
      await p.evaluate(kind => {
        if (kind === 'media') {
          const add = IDBObjectStore.prototype.add;
          let n = 0;
          IDBObjectStore.prototype.add = function(...args) {
            if (++n === 2) throw new DOMException('sem espaço', 'QuotaExceededError');
            return add.apply(this, args);
          };
        } else {
          const set = Storage.prototype.setItem;
          Storage.prototype.setItem = function(k, v) {
            if (k === 'pn-food-diary') throw new DOMException('sem espaço', 'QuotaExceededError');
            return set.call(this, k, v);
          };
        }
      }, failure);
      await click(p, 'Substituir o diário'); await seen(p, /diário anterior/);
      ok(await intact(), 'falha ' + failure + ' conserva diário e anexos');
      await close(p);
      await p.locator('main button', { hasText: 'Exportar cópia' }).first().click();
      ok(/1 bebé.*1 gravação/.test(await sheet(p)), 'falha ' + failure + ' repõe o diário também em memória');
      await p.reload(); await settings(p);
      ok(await intact(), 'reabrir após falha ' + failure + ' mantém os dados originais');
    }
    await upload(p, encrypted, 'petitnuvem');
    const pass = p.locator('#sheet input[type=password]');
    await pass.fill('erro'); await click(p, 'Verificar cópia'); await seen(p, /Não foi possível abrir/);
    ok(await intact(), 'palavra-passe errada preserva o diário');
    await pass.fill(password); await click(p, 'Verificar cópia');
    for (let i=0; i<2; i++) {
      if (i) await upload(p, original);
      await seen(p, /Cópia verificada/); await click(p, 'Substituir o diário'); await seen(p, /Diário recuperado/);
      await p.reload(); await settings(p);
      const st = await saved(p);
      ok(st.babies.length === 2 && st.babies[0].log.length === 3 && st.babies[0].ilhaDeco.items[0].x === .23 &&
        (await media(p)).sort().join() === 'audio,fotoA,fotoB', 'recuperação ' + (i ? 'repetida sem duplicados' : 'protegida conserva anexos, refeições e ilha'));
      ok(await p.evaluate(() => JSON.parse(localStorage.getItem('pn-account') || '{}').sync !== true && !localStorage.getItem('pn-backup-switch-v1')), 'cópia automática desligada e limpeza concluída');
    }
    await media(p, [['m1', 'antigo']]);
    await p.evaluate(() => {
      const to = JSON.parse(localStorage.getItem('pn-food-diary')).mediaSlot;
      localStorage.setItem('pn-backup-switch-v1', JSON.stringify({ from: '', to }));
    });
    await p.reload(); await settings(p);
    await p.waitForFunction(() => !localStorage.getItem('pn-backup-switch-v1'));
    ok((await media(p)).sort().join() === 'audio,fotoA,fotoB', 'interrupção depois da ativação deixa só a geração nova');
    await upload(p, Buffer.from(JSON.stringify({ baby: { name: 'A' }, log: previous.babies[0].log })), 'json');
    await seen(p, /Cópia verificada/); await click(p, 'Substituir o diário'); await seen(p, /Diário recuperado/);
    ok((await saved(p)).babies[0].log.length === 1 && !(await media(p)).length, 'aceita o formato JSON antigo e só remove os anexos após confirmação');
    ok(!p.errs.length, 'sem erros de página na recuperação');
  } finally { await p.context().close(); }
};
