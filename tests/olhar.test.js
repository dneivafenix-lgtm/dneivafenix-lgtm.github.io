// Exercitar a composição real, sem acesso ao microfone ou à rede exterior.
const { open, state, ok } = require('./lib');
module.exports = async ({browser,base}) => {
  const who = '#isleWorld .islenv .nvchar.felt';
  const options = { st:state({nuvemVoice:false},4), wait:680, time:new Date('2026-12-19T13:12:00Z'),
    init:"HTMLMediaElement.prototype.play=async function(){this.muted=true};localStorage.setItem('pn-frase-dia','2026-12-19')" };
  const p = await open(browser,base,options);
  try {
    p.setDefaultTimeout(5800);
    const art=p.locator(who);
    await p.locator(who+'[data-olhar]').waitFor({state:'attached'});
    const visible=()=>art.evaluate(el=>{
      const c=el.querySelector('canvas.nvOlhar'),ctx=c.getContext('2d');
      return c.getBoundingClientRect().width>0 && ctx.getImageData(c.width/2,c.height/2,1,1).data[3]>200 &&
        getComputedStyle(c).pointerEvents==='none' && getComputedStyle(el.querySelector('.nvimg')).visibility==='hidden';
    });
    ok(await visible(),'mundo · corpo de feltro visível, com toques no botão original');
    ok(await art.evaluate(el=>[...el.querySelectorAll('.nvface')].every(f=>getComputedStyle(f).visibility==='hidden')),
      'WebGL · só o rosto desenhado no canvas fica visível');
    // Dois movimentos no mesmo fotograma. Só o último aponta para a direita.
    await art.evaluate(a=>{
      for (const x of [6,innerWidth-6]) a.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:x,clientY:312}));
    });
    await p.waitForFunction(sel=>parseFloat(document.querySelector(sel).style.getPropertyValue('--ex'))>.12,who);
    ok(true,'o olhar acaba na última posição do dedo');
    const resized=await art.evaluate(a=>{
      const c=a.querySelector('canvas.nvOlhar'), before=c.width, initial=a.getBoundingClientRect().width;
      window.PNOlhar.escala(a,460);
      return {before,initial};
    });
    await p.waitForFunction(sel=>document.querySelector(sel+' .nvOlhar').width>=672,who);
    ok(resized.before>=384 && await visible(),'a aproximação aumenta a resolução da cara e conserva os toques');
    await art.evaluate((a,w)=>window.PNOlhar.escala(a,w),resized.initial);
    await p.locator('#isleWorld .islenv').tap();
    await p.locator(who+'[data-gesto-vivo=ola]').waitFor({state:'attached'});
    ok(await visible(),'o cumprimento anima a Nuvem da ilha');
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.locator(who+'[data-gesto-vivo]').waitFor({state:'detached'});
    ok(await visible(),'a redução de movimento interrompe o aceno e conserva o olhar');
    await p.emulateMedia({reducedMotion:'no-preference'});
    // O cumprimento pode começar depois do aceno. Esperar que termine
    // antes de simular a escuta e o sono, para não trocar a expressão a meio.
    await p.waitForFunction(sel=>document.querySelector('.cvsay p')?.textContent.trim() &&
      document.querySelector(sel)?.dataset.mood==='idle' && !matchMedia('(prefers-reduced-motion: reduce)').matches,
      who,{timeout:8500});
    await art.evaluate(el=>el.dataset.mood='listen');
    await p.locator(who+'[data-gesto-vivo=ouvir]').waitFor({state:'attached'});
    ok(await visible(),'escuta simulada sem captar áudio');
    await art.evaluate(el=>el.dataset.mood='sleep');
    await p.locator(who+'[data-olhar]').waitFor({state:'detached'});
    ok(await art.evaluate(el=>getComputedStyle(el.querySelector('.nvimg')).visibility==='visible'),'sono recupera o peluche com as pálpebras fechadas');
    ok(!p.errs.length,'sem erros de execução');
  } finally {await p.context().close();}
  const f=await open(browser,base,{...options,init:options.init+";const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:get.call(this,k,...a)}"});
  try {
    // O cumprimento de reserva usa a expressão feliz de olhos fechados, até voltar ao repouso.
    await f.locator(who+'[data-mood=idle]:not(.blink) .f-listen').waitFor({state:'attached',timeout:5500});
    await f.waitForFunction(sel=>getComputedStyle(document.querySelector(sel+' .f-listen')).opacity==='1',who,{timeout:3500});
    const fallback=await f.locator(who).evaluate(el=>!el.hasAttribute('data-olhar') &&
      getComputedStyle(el.querySelector('.nvimg')).visibility==='visible' && getComputedStyle(el.querySelector('.f-listen')).opacity==='1');
    if (!fallback || f.errs.length) console.log(f.errs,await f.locator(who).evaluate(el=>[el.className,{...el.dataset},...['.nvimg','.f-listen'].map(q=>{const s=getComputedStyle(el.querySelector(q));return [s.visibility,s.opacity,s.maskImage.slice(0,30)]})]));
    ok(fallback && !f.errs.length,'sem WebGL ficam visíveis o corpo e os olhos da escuta');
    const masks=await f.locator(who).evaluate(el=>['listen','open','talk','care'].map(name=>{
      const s=getComputedStyle(el.querySelector('.f-'+name));
      return ((s.maskImage || s.webkitMaskImage || '').match(/radial-gradient/g)||[]).length;
    }));
    ok(masks.join(',')==='2,1,1,1','sem WebGL · uma única camada para os dois olhos e recortes separados para a boca');
  } finally {await f.context().close();}
};
