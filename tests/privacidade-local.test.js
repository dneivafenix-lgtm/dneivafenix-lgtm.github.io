// Versão distribuída, sem substituir o config.js. Todas as respostas de conta são locais.
const { open, state, saved, ok, sheet } = require('./lib');
module.exports = async ({ browser, base }) => {
  const settings = p => p.locator('#tabs button').last().click();
  const context = { reducedMotion: 'reduce' };
  const key = 'pn-health-v1-b1';
  const p = await open(browser, base, { st: state({ nuvemVoice:false }, 0), health:false, ctx:context, wait:350,
    init: "localStorage.setItem('pn-nuvem-me',JSON.stringify({name:'Lua',days:['2026-01-02']}));" });
  p.setDefaultTimeout(4500);
  try {
    await settings(p);
    const profile = await p.evaluate(()=>DiaryI18n.pt.profOpen);
    await p.getByRole('button',{name:profile,exact:true}).click();
    const box = p.locator('#health-choice');
    const risk = p.locator('#sheet input[type=checkbox]:not(#health-choice)').first();
    ok(!await box.isChecked(), 'nenhuma autorização presumida para um perfil anterior');
    let question = '';
    p.once('dialog',async d=>{question=d.message();await d.dismiss();});
    await risk.click();
    ok(question.includes('autorizo') && !await risk.isChecked() && !(await saved(p)).babies[0].premature, 'recusa cancela a alteração');
    p.once('dialog',d=>d.accept());
    await risk.click();
    const record = await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    ok(record?.version===1 && record.at>0 && record.lang==='pt' && await box.isChecked(),'decisão expressa separada do diário');
    await box.uncheck();
    await p.reload(); await settings(p);
    await p.getByRole('button',{name:profile,exact:true}).click();
    ok(!await box.isChecked() && await risk.isChecked(),'retirada sobrevive ao recarregamento, preserva a informação anterior');
    await risk.uncheck();
    ok(!await risk.isChecked() && !await box.isChecked(),'é possível remover a informação sem consentir em novos registos');
    await p.reload(); await settings(p);
    await p.locator('.cdopen').click();
    const memory=p.locator('.cdswitch input');
    ok(!await memory.isChecked(),'as lembranças antigas não ativam memória');
    await memory.check();
    ok(await p.evaluate(()=> JSON.parse(localStorage.getItem('pn-nuvem-me')).choice?.version===1),'ativação explícita e versionada');
    await memory.uncheck();
    ok(!await p.evaluate(()=> JSON.parse(localStorage.getItem('pn-nuvem-me')).choice),'retirar desativa a memória');
    ok(!p.errs.length,'escolhas sem erros');
  } finally { await p.context().close(); }
  const remote=state({nuvemVoice:false},2);
  remote.babies[0].name='Exemplo';
  const init = `
    if(!sessionStorage.getItem('simulado')) {
      localStorage.setItem('pn-account',JSON.stringify({api:'https://test.invalid/graphql',cid:'a',access:'a',sync:true,
       expires:Date.now()+36e5,checked:Date.now()}));sessionStorage.setItem('simulado','1');
    }
    window.reads=0;window.writes=[];window.copy={compareDigest:'rev',value:JSON.stringify({v:1,at:Date.now(),d:${JSON.stringify(remote)}})};
    const normal=window.fetch;
    window.fetch=async (url, opts)=>{
      if(url!=='https://test.invalid/graphql')return normal(url,opts);
      const {query,variables}=JSON.parse(opts.body);
      let data;
      if(query.includes('metafieldsSet')){
        const f=variables.m[0];writes.push(f);window.copy={value:f.value,compareDigest:'depois'};
        data={metafieldsSet:{metafields:[{compareDigest:'depois'}],userErrors:[]}};
      }else{
        if(query.includes('diario'))window.reads++;
        data={customer:{id:'a',metafield:window.copy,orders:{nodes:[],pageInfo:{hasNextPage:false}}}};
      }
      return new Response(JSON.stringify({data}),{status:200});
    };`;
  const a=await open(browser,base,{st:state({nuvemVoice:false},0),init,ctx:context,wait:550});
  a.setDefaultTimeout(5500);
  try {
    await settings(a);
    const check=a.locator('#check-old-copy');
    ok(await check.isVisible() && !await a.locator('#sync-box').count(),'a conta disponibiliza a recuperação sem adesão à cópia');
    ok(await a.evaluate(()=>!reads&&!writes.length&&!JSON.parse(localStorage.getItem('pn-account')).sync),'a sessão antiga não lê ou envia o diário em segundo plano');
    await a.evaluate(()=>localStorage.setItem('pn-nuvem-me',JSON.stringify({name:'NomeLocalQA',off:true})));
    await check.click();
    await a.locator('#bk-forget').waitFor();
    ok(await a.locator('#sheet .primary').isDisabled() && !(await sheet(a)).includes('NomeLocalQA'),
      'a recuperação da conta também exige uma decisão sem expor o Caderno');
    await a.locator('#bk-forget').check();
    await a.locator('#sheet .primary').click();
    await a.waitForFunction(()=>JSON.parse(localStorage.getItem('pn-food-diary')).babies[0].name==='Exemplo');
    await a.waitForTimeout(550);await settings(a);
    ok(await a.evaluate(()=>!JSON.parse(localStorage.getItem('pn-nuvem-me')).name),
      'a recuperação da conta respeita a decisão de esquecer');
    ok((await saved(a)).babies[0].log.length===2 && await a.evaluate(k=>!writes.length&&!localStorage.getItem(k),key),'recuperação só no dispositivo sem reaproveitar permissões');
    await check.click();
    const remove=a.locator('#sheet .danger');
    await remove.click();
    ok(await a.evaluate(()=>writes.length===0),'apagar requer segunda confirmação');
    await remove.click();
    await a.waitForFunction(()=>writes.length===1 && !JSON.parse(localStorage.getItem('pn-account')).deletePending);
    const items=await a.evaluate(()=>writes);
    ok(items.length===1 && items[0].compareDigest==='rev' && /^\{"revoked":"[\w-]{22}"\}$/.test(items[0].value),'única escrita é o marcador de eliminação da versão confirmada');
    ok((await saved(a)).babies[0].log.length===2&&!a.errs.length,'eliminação remota preserva a recuperação local');
  } finally { await a.context().close(); }
};
