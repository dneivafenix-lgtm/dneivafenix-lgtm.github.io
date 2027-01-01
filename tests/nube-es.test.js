// Nube em castelhano. Desabafos e perfis sintéticos, sem áudio nem serviços externos.
const { open, state, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  const p = await open(browser, base, {st:state({lang:'es'}),ctx:{viewport:{width:320,height:568},reducedMotion:'reduce'},
    init:"localStorage.setItem('pn-descanso','1')"});
  try {
    const leaks = [];
    p.on('request', r => { if (!r.url().startsWith(base) || r.method() !== 'GET' || /PRIV_AZUL/.test(r.url())) leaks.push(r.method()); });
    await p.context().setOffline(true);
    const tap = () => p.locator('#isleWorld button.islenv').dispatchEvent('click');
    const card = p.locator('#sheet[open] .nubeEs');
    const input = card.locator('textarea'), speech = card.locator('[role=status]');
    const say = async s => { await input.fill(s); await card.locator('.nubeEsSend').click(); return speech.textContent(); };
    const storage = () => p.evaluate(() => JSON.stringify([localStorage,sessionStorage]));
    const diary = await saved(p);
    await tap();
    ok(await card.isVisible() && /Hablar con Nube/.test(await p.locator('#sheet .sheethead').innerText()) &&
      /automáticas/.test(await card.innerText()) && !await p.locator('.nvstage,.cvcall,.nvmic').count(), 'ES · en Hoy hay conversación escrita sin audio ni permiso de voz');
    ok(await card.locator('.nubeEsSend').isDisabled() && !await card.locator('a').count(),'ES · começa sem chamada nem compra');
    ok(/energía/.test(await say('Estoy agotada PRIV_AZUL')) && !await input.inputValue(),'ES · cansaço, resposta acolhedora e texto limpo');
    ok(/otra persona/.test(await say('Sigo cansada')) && /confianza/.test(await say('Sí')), 'ES · retoma o tema sem guardar nem citar as palavras');
    ok(/Duele/.test(await say('Me he quedado sola')), 'ES · identifica uma expressão de solidão sem dar instruções');
    ok(/sin consejos/.test(await say('Solo necesito que me escuches')), 'ES · reconhece pedidos de escuta em linguagem corrente');
    ok(/sin consejos/.test(await say('Solo quiero desahogarme')) && /Te leo/.test(await say('Hoy estoy triste PRIV_AZUL')) &&
      !await card.locator('[data-next=idea]').count(), 'ES · respeita o pedido de só desabafar');
    ok(!/PRIV_AZUL/.test(await storage()+await p.locator('body').innerText()), 'ES · o desabafo não fica na memória, histórico ou interface');
    ok(/profesional sanitario/.test(await say('¿Qué dosis le doy para la fiebre?')) && !await card.locator('[data-next]').count(),
      'ES · sem diagnósticos ou proposta de escrita perante sintomas');
    for (const [i,text] of ['Mi bebé no puede respirar','No quiero seguir viviendo','Tengo miedo de hacerle daño','Se le hincha la cara','¡SOCORRO!','I want to die'].entries()) {
      const line = await say(text), help = card.locator('[href="tel:112"]'), box = await help.boundingBox();
      ok(/112/.test(line) && box && box.y >= 0 && box.y + box.height <= 568 && !await card.locator('[data-next]').count(),
        'ES · ajuda de emergência visível sem venda ou gravação, caso '+(i+1));
    }
    const age = await say('¿A qué edad le doy huevo?');
    ok(!/\d/.test(age) && /huevo/.test(await card.locator('[data-next=foods]').innerText()), 'ES · a pergunta sobre idade remete para a ficha existente sem propor uma idade');
    await say('¿Cómo sirvo calabacín y zanahoria?');
    ok(await card.locator('[data-next=foods]').innerText()==='Ver alimentos','ES · se há vários alimentos, não escolhe um por suposição');
    await say('¿Cómo sirvo el calabacín?');
    ok(/calabacín/.test(await card.locator('[data-next=foods]').innerText()), 'ES · identifica o nome do alimento sem criar recomendações');
    await card.locator('[data-next=foods]').click();
    ok(!await card.count() && /Calabacín/.test(await p.locator('#sheet').innerText()), 'ES · abre a ficha existente em castelhano, a pedido');
    await p.locator('#sheet .sheethead .x').first().click();await tap();
    await say('Ha comido pera al mediodía');
    ok(await card.locator('[data-next=meal]').isVisible() && JSON.stringify(await saved(p))===JSON.stringify(diary), 'ES · refere a refeição sem a guardar automaticamente');
    await card.locator('[data-next=meal]').click();
    ok(!await card.count() && await p.locator('#sheet .addopt').count()>0, 'ES · escolha explícita abre o diário de refeições');
    await p.locator('#sheet .x').first().click();await tap();
    await say('Anotar la siesta');
    await card.locator('[data-next=sleep]').click();
    ok(!await card.count() && /sueño/i.test(await p.locator('#sheet').innerText()), 'ES · sono segue o percurso normal de consentimento');
    await p.locator('#sheet .x').first().click();await tap();
    await input.fill('PRIV_AZUL');await p.keyboard.press('Escape');
    await p.waitForFunction(()=>!document.querySelector('.nubeEs'));
    ok(!/PRIV_AZUL/.test(await storage()) && !leaks.length, 'ES · fechar apaga o rascunho. Sem transmissão');
    await tap();await input.fill('PRIV_AZUL');
    await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
    ok(!await card.count() && !/PRIV_AZUL/.test(await storage()), 'ES · ocultar a página elimina o conteúdo');
    await tap();await say('Necesito ayuda urgente');
    await p.evaluate(()=>window.dispatchEvent(new StorageEvent('storage',{key:'pn-food-diary'})));
    ok(!await card.count(), 'ES · uma alteração do perfil noutro separador fecha a conversa');
    ok(!p.errs.length && !leaks.length, 'ES · sem erros nem pedidos externos');
  } finally { await p.context().close(); }
};
