// Conversa ES. Os dados privados só aparecem após uma escolha local da família.
const {open, state, saved, ok} = require('./lib');
module.exports = async ({browser,base}) => {
  const st=state({lang:'es'},0);
  st.babies[0].log.push({id:'m1',date:'2026-12-28',food:'pear',meal:'lunch',checked:true,like:1,note:'NOTA_OCULTA',reaction:false},
    {id:'m2',date:'2026-12-27',food:'apple',meal:'breakfast',checked:true,like:1,note:'OTRA_NOTA',reaction:false});
  const p=await open(browser,base,{st,time:new Date('2026-12-28T15:00:00Z'),init:"localStorage.setItem('pn-descanso','1')",
    ctx:{viewport:{width:320,height:568},reducedMotion:'reduce'}});
  try {
    p.setDefaultTimeout(7500);
    const dialog=p.locator('#sheet[open]'), panel=dialog.locator('.nubeEs'), input=panel.locator('textarea');
    const leaks=[];
    p.on('request',r=>{if(!r.url().startsWith(base)||r.method()!=='GET'||/NOTA_OCULTA|SILENCIO/.test(r.url()))leaks.push(r.method());});
    await p.context().setOffline(true);
    const start=async()=>{
      if(await dialog.count()) await dialog.locator('.sheethead .x').first().click();
      await p.locator('#isleWorld .islenv').dispatchEvent('click');await panel.waitFor();
    };
    const tell=async text=>{await input.fill(text);await panel.locator('.nubeEsSend').click();return panel.locator('.nubeEsReply').textContent();};
    const btn=k=>panel.locator('[data-next='+k+']');
    const tap=k=>btn(k).click();
    const snapshot=JSON.stringify(await saved(p));
    await start();
    ok(!await panel.locator('.pn-dictate').count(),'ES · o site mantém a escrita sem solicitar microfone');
    const req=await tell('¿Qué ha comido hoy?');
    ok(await btn('summary').isVisible() && !/pera|NOTA_OCULTA|Tomás/i.test(req),'ES · pede confirmação antes da consulta');
    await tap('summary');
    const result=await panel.innerText();
    ok(/pera/i.test(result) && !/manzana|NOTA_OCULTA|OTRA_NOTA|Tomás/i.test(result),'ES · só os alimentos de hoje, sem nome, reação ou notas');
    await tap('hide');
    ok(!/pera/i.test(await panel.innerText()),'ES · ocultar remove o resumo');
    await tell('¿Qué comió ayer?');await tap('summary');
    ok(/manzana/i.test(await panel.innerText()) && !/pera|OTRA_NOTA/i.test(await panel.innerText()),'ES · ontem não mistura refeições de hoje');
    await tell('No quiero que abras mi cuaderno.');
    ok(!await btn('book').count() && !await dialog.locator('.cdbody').count(),'ES · negação não abre o Caderno');
    await tell('Abre mi cuaderno');await tap('book');
    ok(await dialog.locator('.cdbody').isVisible() && /cuaderno/i.test(await dialog.innerText()),'ES · acesso voluntário ao Caderno traduzido');
    await start();await tap('tools');await tap('more');
    ok(await btn('plan').isVisible() && await btn('shop').isVisible() && await btn('care').isVisible(),'ES · atalhos para a semana, compras e últimas 24 horas');
    await tell('Resumen para la guardería');await tap('handoff');
    ok(await dialog.locator('.familySummary').isVisible() && !/NOTA_OCULTA/.test(await dialog.innerText()),'ES · prepara um resumo para rever sem o enviar');
    await start();await tell('Cena en familia en 15 minutos para 3 adultos');await tap('dinner');
    ok(await dialog.locator('.familyMealTime').inputValue()==='15' && await dialog.locator('.familyMealAdults').inputValue()==='3','ES · confirma o tempo e o número de adultos no jantar');
    await start();await tell('Siesta de 12:10 a 13:15');await tap('nap');
    ok(await dialog.locator('#sleep-start').inputValue()==='12:10' && await dialog.locator('#sleep-end').inputValue()==='13:15','ES · rever a sesta sem autorizar nem gravar automaticamente');
    await start();await tell('No ha merendado manzana');
    ok(!await btn('draft').count(),'ES · uma recusa não gera um registo');
    await tell('Ha merendado manzana');await tap('draft');
    ok(/manzana/i.test(await dialog.locator('.pickrow[aria-checked=true]').first().innerText()) &&
      !await dialog.locator('.pickbar .primary').isDisabled(),'ES · o lanche é apenas uma proposta editável');
    ok(snapshot===JSON.stringify(await saved(p)),'ES · nenhum registo gravado ao consultar ou preparar os formulários');
    await start();await tell('Solo quería desahogarme. SILENCIO');await tell('Abre el cuaderno, mi bebé no puede respirar');
    ok(await panel.locator('a[href="tel:112"]').isVisible() && !await btn('book').count(),'ES · a ajuda urgente tem prioridade sobre o Caderno');
    await tell('Ver comidas de hoy');await tap('summary');
    await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
    ok(!await panel.count() && !await p.evaluate(()=>JSON.stringify([localStorage,sessionStorage]).includes('SILENCIO')),
      'ES · sair da app remove dados consultados sem guardar conversa');
    ok(!leaks.length && !p.errs.length,'ES · sem rede, som ou erros de execução');
  } finally { await p.context().close(); }
};
