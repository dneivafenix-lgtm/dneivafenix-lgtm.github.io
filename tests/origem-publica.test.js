// Origem HTTPS fictícia. A página chega sempre pelo servidor de teste local.
const { open, state, ok } = require('./lib');
module.exports = async ({browser,base}) => {
  const mock='https://familia.invalid/', outside=[];
  const mirror={newContext:async opts=>{
    const ctx=await browser.newContext(opts);
    await ctx.route('**/*',async r=>{
      const u=r.request().url();
      if (!u.startsWith(mock)){ outside.push(new URL(u).hostname);return r.abort(); }
      const resource=new URL(u);
      const response=await ctx.request.get(base+resource.pathname.slice(1)+resource.search);
      return r.fulfill({response});
    });
    return ctx;
  }};
  const init=`
    localStorage.setItem('pn-nuvem','1');localStorage.setItem('pn-nuvem-key','ensaio');
    window.uses=0;
    window.SpeechRecognition=window.webkitSpeechRecognition=class {start(){++window.uses;}};
    HTMLMediaElement.prototype.play=()=>Promise.resolve();
  `;
  const p=await open(mirror,mock,{init,st:state({nuvemVoice:false},1),health:false,path:'?nuvem=1',wait:600,ctx:{reducedMotion:'reduce'}});
  p.setDefaultTimeout(5800);
  try{
    ok(await p.evaluate(()=> !localStorage.getItem('pn-nuvem-key')&&!localStorage.getItem('pn-nuvem')),'origem pública ignora o atalho e retira a chave de teste antiga');
    if(await p.locator('#isleWorld button.islenv').count())await p.locator('#isleWorld button.islenv').dispatchEvent('click');
    else await p.locator('.nvdock').click();
    const input=p.locator('.nvtype input');
    await input.waitFor({state:'attached'});
    if (!await input.isVisible())await p.locator('.nvwrite, .montewrite').first().click();
    ok(await input.isVisible()&&!await p.locator('.nvai').count(),'conversa por escrito sem painel de IA');
    await input.fill('Só quero desabafar');await input.press('Enter');await p.waitForTimeout(1200);
    ok(!await p.locator('.nvmic:visible').count()&&await p.evaluate(()=>uses===0),'reconhecedor sem garantia de ditado local indisponível');
    ok(!outside.length&&!p.errs.length,'sem pedidos externos nem erros ao escrever numa origem pública simulada');
  }finally{await p.context().close();}
};
