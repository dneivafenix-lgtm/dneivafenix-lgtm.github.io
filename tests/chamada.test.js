// Os únicos sinais do microfone são transcrições fictícias. Sem permissões, contas ou chamadas externas.
const fs = require('node:fs');
const path = require('node:path');
const { state, saved, ok } = require('./lib');
const { session, ready, say, send, log, clips } = require('./voz-lib');

module.exports = async ({ browser, base }) => {
  const p = await session(browser, base);
  try {
    const card = p.locator('.cvcard.up');
    const words = () => p.locator('.cvsay > p').textContent();
    const catalogue = await p.evaluate(() => window.DiaryFoods.foods.map(({ id }) => [id, window.DiaryNuvem.summaryClips({
      daysAgo: 0, meal: 'lunch', items: [{ id, like: 1 }] }, false)]));
    ok(catalogue.length === 100 && catalogue.filter(([, seq]) => !seq).map(([id]) => id).sort().join(' ') === 'bulgur watermelon',
      'as únicas leituras excluídas são as duas pronúncias pendentes');
    const pack = fs.readFileSync(path.resolve(__dirname, '../audio/nuvem/resumo.pt.mp3'));
    const bounds = await p.evaluate(ids => ids.map(id => window.DiaryNuvem.summaryRange(id.slice(7))), catalogue.flatMap(([, seq]) => seq || []));
    ok(bounds.every(([a,b]) => a < b && b <= pack.length && pack[a] === 255),
      'as sequências da Zara usam apenas ficheiros locais existentes');
    await say(p, 'Nuvem, chega aqui');
    await say(p, 'ao jantar comeu abóbora e gostou');
    ok(await clips(p) === 'today dinner food-pumpkin like' && /Abóbora/.test(await words()), 'a Zara lê cada detalhe da proposta, pela ordem do cartão');
    await say(p, 'Não teve reação');
    ok(await clips(p) === 'today dinner food-pumpkin like save', 'só pede confirmação após a resposta sobre reações');
    await say(p, 'afinal foi ao almoço');
    ok(await clips(p) === 'today lunch food-pumpkin like save' && await card.locator('.nvmeals [aria-pressed=true]').innerText() === 'Almoço',
      'a correção troca apenas a refeição e atualiza o som');
    await say(p, 'Entra na Cozinha');
    await say(p, 'Volta ao mundo');
    await say(p, 'repete');
    ok(await clips(p) === 'today lunch food-pumpkin like save' && !(await log(p)).length, 'repete o cartão atualizado após entrar e sair, sem guardar');
    await say(p, 'sim, guarda');
    ok(/^saved-[13]$/.test(await clips(p)) && /Mais uma descoberta/.test(await words()),
      'primeira prova com confirmação PT-PT e celebração no balão, sem a gravação suspensa');
    await say(p, 'sim');
    const entries = await log(p);
    ok(entries.length === 1 && entries[0].food === 'pumpkin' && entries[0].meal === 'lunch' && entries[0].like === 1,
      'após duas confirmações há apenas uma entrada correta');
    await say(p, 'ao jantar comeu banana');
    await say(p, 'acrescenta cenoura');
    await say(p, 'afinal não gostou');
    await say(p, 'sim');
    ok(await card.count() === 1 && (await log(p)).length === 1, 'a correção ambígua bloqueia a confirmação');
    await say(p, 'afinal não gostou da banana');
    await say(p, 'foi ontem');
    await say(p, 'troca a cenoura por pera');
    ok(await clips(p) === 'yesterday dinner food-banana dislike food-pear', 'data, troca e gosto ficam juntos no resumo');
    await say(p, 'espera');
    await say(p, 'cancela');
    ok(!await card.count() && (await log(p)).length === 1, 'a pausa permite cancelar sem quaisquer alterações');
    await say(p, 'ao jantar comeu melancia, gostou e não teve reação');
    ok(await clips(p) === 'check' && /Revê o cartão/.test(await card.innerText()), 'uma fala indisponível não dá um resumo truncado');
    await say(p, 'sim, guarda');
    ok((await log(p)).length === 1 && await card.count() === 1, 'se faltar uma gravação, confirmar no cartão em vez de aceitar um sim às cegas');
    await say(p, 'cancela');
    await p.evaluate(() => { window.__one = ['.cvpanel', '.cvsay', '.islenv .nvchar'].map(s => document.querySelector(s)); });
    for (const [command, room] of [['Entra no Pomar','pomar'], ['Entra na Horta','horta'], ['Entra no Mercadinho','mercado'],
      ['Entra na Árvore dos marcos','arvore'], ['Entra no Monte','monte'], ['Entra na Quinta','quinta'], ['Entra na Casinha','casa']]) {
      await say(p, command);
      ok(await p.locator('#isleWorld[data-cv-room="' + room + '"] .cvroom').count() === 1 &&
        await p.evaluate(() => window.__one.every(n => n?.isConnected)), command + ' mantém a conversa e a Nuvem');
    }
    await say(p, 'Entra no Pomar');
    await say(p, 'colhe maçã, já não aguento');
    ok(await p.locator('.cvsay a[href="tel:112"]').count() === 1, 'um pedido de ajuda tem prioridade sobre a colheita');
    ok(!await card.count(), 'uma referência a um alimento num pedido de ajuda não abre um registo de refeição');
    await say(p, 'Põe uma maçã no cesto');
    ok(!await card.count(), 'uma ordem para o cesto não propõe uma prova');
    await say(p, 'Entra na Cozinha');
    await say(p, 'O que falta?');
    const recipe = await words();
    await say(p, 'Vem para perto de mim');
    await say(p, 'O que falta?');
    ok(/falta no cesto/i.test(recipe) && await words() === recipe, 'ao chamar a Nuvem a receita e os ingredientes em falta conservam-se');
    await say(p, 'Volta ao mundo');
    await say(p, 'O que tenho no cesto?');
    ok(/maçã/i.test(await words()) && !await p.locator('.cvroom').count() && (await log(p)).length === 1, 'o cesto mantém-se ao sair, sem contar a colheita como prova');
    ok(await p.evaluate(() => window.__call.taps === 1 && !window.__call.overlap), 'um único toque e uma única escuta de cada vez');
    // O pedido repetido não deve fazer regressar uma variante excluída para evitar repetir a anterior.
    for (const [msg, id, text] of [
      ['obrigada', 'chat-thanks-2', 'Eu é que agradeço'], ['obrigada', 'chat-thanks-2', 'Eu é que agradeço'],
      ['boa noite', 'chat-night-2', 'Descansa o que puderes'], ['boa noite', 'chat-night-2', 'Descansa o que puderes'],
      ['repete', 'chat-night-2', 'Descansa o que puderes'], ['estou feliz', 'proud-2', 'Adoro ouvir isto']
    ]) {
      await say(p, msg);
      ok(await clips(p) === id && (await words()).includes(text), 'PT-PT · «' + msg + '» usa o som e o texto de ' + id);
    }
    await say(p, 'o bebé já tem um dentinho');
    ok(/dentinho/i.test(await words()) && !(await clips(p)), 'a resposta ao dentinho mantém o sentido no balão, sem trocar por outra vitória');
    await send(p, 'Termina a conversa');
    await p.locator('.cvpanel').waitFor({ state: 'detached' });
    ok(!p.errs.length, 'percurso com voz sem erros ' + p.errs.join(' | '));
  } finally { await p.context().close(); }
  const q = await session(browser, base);
  try {
    await q.evaluate(() => { window.__call.slow = true; });
    await send(q, 'ao jantar comeu cenoura, gostou e não teve reação');
    await q.waitForFunction(() => window.__call.active?.interimResults === false);
    await send(q, 'sim, guarda', true);
    ok(!(await log(q)).length && await q.locator('.cvcard.up').count() === 1, 'o eco de «sim» durante a leitura não confirma a refeição');
    await send(q, 'Nuvem, espera', true);
    await ready(q);
    ok(await q.evaluate(() => window.__call.stopped && !window.__call.overlap), '«espera» interrompe a Zara e devolve a palavra à mãe');
    await q.evaluate(() => { window.__call.slow = false; });
    await say(q, 'afinal foi ao almoço');
    ok(await clips(q) === 'today lunch food-carrot like save', 'o cartão sobrevive à interrupção');
    await q.evaluate(() => { window.__call.slow = true; });
    await send(q, 'repete');
    await q.waitForFunction(() => window.__call.active?.interimResults === false);
    await q.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await q.waitForFunction(() => !window.__call.active);
    ok(!(await log(q)).length && !q.errs.length, 'ao ocultar a app durante a leitura, silêncio sem guardar');
  } finally { await q.context().close(); }
  const offline = await session(browser, base);
  try {
    let count = 0;
    await offline.route('**/audio/nuvem/resumo.pt.mp3', route => { count++; return route.abort(); });
    await say(offline, 'ao almoço comeu pera, gostou e não teve reação');
    ok(count === 2 && /O som falhou/.test(await offline.locator('.cvcard.up').innerText()),
      'indisponibilidade da gravação tenta de novo uma vez e avisa no cartão');
    await say(offline, 'sim, guarda');
    ok(!(await log(offline)).length && !offline.errs.length, 'depois da falha de som não se confirma com «sim»');
    await offline.locator('.cvcard.up .nvedit').click();
    await offline.locator('.nvcorrection input').fill('afinal foi ao jantar');
    await offline.locator('.nvcorrection input').press('Enter');
    await offline.locator('.nvmeals button[aria-pressed=true]').filter({hasText:'Jantar'}).waitFor();
    await offline.locator('.cvcard.up .btnrow button.primary').click();
    ok((await log(offline))[0]?.meal === 'dinner', 'no cartão a correção por escrito e a confirmação manual continuam disponíveis');
  } finally { await offline.context().close(); }
  const st = state({ nuvemVoice: true }, 0);
  st.babies.push({ ...st.babies[0], id: 'b2', name: 'Luz', log: [], journal: [] });
  const siblings = await session(browser, base, { st });
  try {
    await say(siblings, 'ao lanche comeu banana, gostou e não teve reação');
    ok((await clips(siblings)).endsWith('food-banana like check'), 'com dois perfis a Zara pede verificação do bebé sem dizer nomes');
    await say(siblings, 'sim');
    ok((await saved(siblings)).babies.every(b => !b.log.length), 'com dois bebés a confirmação é feita no cartão do perfil');
    await siblings.locator('.cvcard.up .btnrow button.primary').click();
    const [a,b] = (await saved(siblings)).babies;
    ok(a.log.length === 1 && !b.log.length && !siblings.errs.length, 'só o bebé mostrado recebe a entrada confirmada');
  } finally { await siblings.context().close(); }
};
