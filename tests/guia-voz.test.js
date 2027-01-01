// O mesmo reconhecedor simulado que nos testes da chamada. Nenhum áudio da família.
const { open, state, saved, ok } = require('./lib');
const { session, say, log, clips } = require('./voz-lib');

module.exports = async ({ browser, base }) => {
  const profile = () => {
    const st = state({ nuvemVoice: true }, 0);
    st.babies[0].birth = '2025-03-15';
    return st;
  };
  const draft = p => p.evaluate(() => JSON.parse(localStorage.getItem('pn-cozinha') || '[]')[0]);
  const room = p => p.locator('#isleWorld').getAttribute('data-cv-room');
  const words = p => p.locator('.cvsay > p').textContent();
  const p = await session(browser, base, { st: profile(), ctx: { reducedMotion: 'reduce' } });
  try {
    const speak = text => say(p, text);
    await speak('Entra no Pomar');
    await speak('Colhe maçã');
    await speak('O que falta?');
    ok(/falta no cesto aveia/i.test(await words(p)), 'a Nuvem identifica a aveia em falta');
    await speak('Vai buscar o que falta');
    ok(await room(p) === 'mercado' && (await draft(p)).basket.join() === 'apple,oats', 'a compra deixa a canela de fora');
    await speak('Começa a receita');
    ok(await room(p) === 'cozinha' && /Passo 1 de 3/.test(await words(p)), 'o mesmo cesto chega à Cozinha');
    await speak('Próximo passo');
    const second = await words(p);
    await speak('Nuvem, chega aqui');
    await speak('Repete');
    ok(/Passo 2/.test(second) && await words(p) === second, 'repetir em grande plano não avança a receita');
    await speak('Volta ao mundo');
    await speak('Leva o prato à Casinha');
    ok(await room(p) === 'cozinha' && await words(p) === second, 'não se serve antes de acabar a receita');
    await speak('Próximo passo');
    ok(/Passo 3/.test(await words(p)) && !/canela/i.test(await words(p)), 'último passo sem a canela que ficou no Mercadinho');
    await speak('Próximo passo');
    await speak('Leva o prato à Casinha');
    await speak('Serve ao bebé');
    ok(await room(p) === 'casa' && !await p.locator('.cvcard.up').count() && !(await log(p)).length, 'servir não escreve nem propõe provas automáticas');
    await speak('Provou maçã ou aveia');
    await speak('Provou banana');
    ok(!await p.locator('.cvcard.up').count(), 'frase ambígua e alimento de fora do prato pedem esclarecimento');
    await speak('Só provou maçã e gostou');
    ok(await p.locator('.cvcard.up .nvsave').isDisabled() && !/\bsave\b/.test(await clips(p)),
      'falta responder se houve reação à maçã antes de confirmar');
    await speak('Não teve reação');
    ok(/food-apple like save/.test(await clips(p)) && await p.locator('.cvcard.up .nvitems li').count() === 1, 'a proposta e o resumo incluem apenas a maçã e o gosto');
    await speak('Afinal foi ao almoço');
    await speak('Sim, guarda');
    await speak('Sim, guarda');
    const entries = await log(p);
    ok(entries.length === 1 && entries[0].recipe === 0 && entries[0].food === 'apple' && entries[0].meal === 'lunch' &&
      entries[0].like === 1 && entries[0].checked && !entries[0].reaction && !await draft(p), 'confirmar duas vezes mantém uma única entrada corrigida e encerra a preparação');
    await speak('Entra na árvore dos marcos');
    ok(await p.locator('.cvflowers i').count() === 1 && await p.locator('.cvflowers i.fresh[data-food=apple]').isVisible(), 'uma só flor nova visível na árvore');
    ok(await p.evaluate(() => !window.__call.overlap && window.__call.taps === 1) && !p.errs.length, 'uma chamada, um microfone simulado e nenhum erro ' + p.errs);
  } finally { await p.context().close(); }

  const q = await open(browser, base, { st: profile(), wait: 450, ctx: { reducedMotion: 'reduce' },
    init: "delete window.SpeechRecognition;delete window.webkitSpeechRecognition;localStorage.setItem('pn-account', JSON.stringify({paymentVerified: true, until: Date.now()+864e5*400}));" });
  try {
    q.setDefaultTimeout(5800);
    const enter = async () => {
      await q.locator('#isleWorld .islenv').dispatchEvent('click');
      await q.locator('.cvpanel .nvtype input').waitFor();
    };
    const write = async (...lines) => {
      const field = q.locator('.cvpanel .nvtype input');
      for (const text of lines) { await field.fill(text); await field.press('Enter'); }
    };
    const touch = label => q.locator('.cvguide button').filter({ hasText: label }).click();
    await enter();
    await write('Escolho a receita Massa com salmão e ervilhas');
    ok(await q.locator('.cvguide button').count() === 2, 'a decisão entre queijo e natas cabe à família');
    await touch(/soja/i);
    await write('Vai buscar o que falta', 'Começa a receita', 'Próximo passo');
    const d = await draft(q);
    ok(d.choice === 'soycream' && d.page === 3 && !d.basket.includes('freshcheese'), 'o segundo passo guarda a escolha sem queijo');
    await q.reload(); await enter();
    await write('Retoma a receita');
    ok(await room(q) === 'cozinha' && /Passo 2/.test(await words(q)), 'retoma explícita no passo guardado');
    await write('Próximo passo');
    ok(/natas de soja/i.test(await words(q)) && !/queijo/.test(await words(q)), 'a escolha sobrevive ao recarregamento');
    await write('Próximo passo', 'Leva o prato à Casinha', 'Serve ao bebé', 'Provou tudo');
    const list = await q.locator('.cvcard.up .nvitems').innerText();
    ok(/salmão/i.test(list) && !/queijo|tofu|natas/i.test(list), 'a alternativa sem ficha não inventa um alimento');
    await write('Cancela', 'Não provou nada');
    ok(!await draft(q) && !(await log(q)).length, 'não provar deixa o diário vazio');
    await write('Entra na Horta', 'Colhe pepino', 'O que falta?');
    await touch('Prova simples'); await touch('Servir');
    await write('Não provou pepino');
    ok(!await q.locator('.cvcard.up').count(), 'uma negação não apresenta proposta');
    await write('Provou pepino');
    await q.locator('.cvcard.up .nvtaste button').first().click();
    await q.locator('.cvcard.up .nvreaction button').last().click();
    await write('Sim, guarda');
    const [one] = (await saved(q)).babies[0].log;
    ok(one?.recipe === null && one.food === 'cucumber', 'prova simples confirmada sem inventar receita');
    // No catálogo completo a combinação mais curta usa maçã e alperce.
    await write('Entra no Pomar', 'Colhe maçã', 'Vai buscar o que falta', 'Inclui o opcional', 'Começa a receita');
    const fruit = await draft(q);
    ok(fruit.recipe === 56 && fruit.bowl.join() === 'apple,apricot', 'o pedido de opcional não inventa canela no prato de fruta');
    await write('Cancela a receita');
    await write('Entra no Pomar', 'Colhe maçã', 'Escolho a receita Papas de aveia com maçã', 'Vai buscar o que falta');
    const porridge = await draft(q);
    ok(porridge.recipe === 0 && porridge.basket.join() === 'apple,oats', 'a receita indicada pelo nome mantém a canela de fora');
    await write('Inclui o opcional', 'Começa a receita');
    ok((await draft(q)).bowl.includes('cinnamon'), 'só entra canela quando pedida');
    await write('Cancela a receita');
    ok(!await draft(q) && (await log(q)).length === 1 && !q.errs.length, 'descartar a receita mantém a prova anterior, sem erros ' + q.errs);
  } finally { await q.context().close(); }
};
