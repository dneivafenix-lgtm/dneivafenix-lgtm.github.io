// A ilha de ensaio só utiliza o perfil fictício. O tempo das deslocações é o do navegador.
const {open,ok,state,saved}=require('./lib');
const {isDeepStrictEqual:same}=require('node:util');
const ator='#isleWorld .islenv';
const iniciar=async(browser,base,lang,hora=13,reduzir=false)=>{
  const st=state({lang,nuvemVoice:false},0);
  st.babies[0].ilhaDeco={map:2,said:99,items:[]};
  const p=await open(browser,base,{st,wait:280,time:new Date('2026-12-21T'+hora+':00:00Z'),
    init:`localStorage.setItem('pn-frase-dia','2026-12-21');
      window.chamadas=0;HTMLMediaElement.prototype.play=async()=>{chamadas++};
      if(navigator.mediaDevices) navigator.mediaDevices.getUserMedia=async()=>{chamadas++;throw Error()};`,
    ctx:{viewport:{width:390,height:844},reducedMotion:reduzir?'reduce':'no-preference'}});
  p.setDefaultTimeout(7500);
  await p.locator(ator).waitFor();
  return p;
};
const ver = async (p,antes) => same(await saved(p),antes) && !p.errs.length && !await p.evaluate(()=>chamadas);
const imagem = p=>p.locator(ator).evaluate(n=>{
  const r=n.getBoundingClientRect(), c=n.querySelector('.nvchar').getBoundingClientRect();
  return {x:r.x,y:r.y,w:r.width,escala:c.width/r.width,cam:n.closest('.wzoom').style.transform};
});
module.exports=async({browser,base})=>{
  const p=await iniciar(browser,base,'pt');
  try {
    const antes=await saved(p), inicial=await imagem(p);
    ok(Math.abs(inicial.escala-.9)<.005 && inicial.w>44,'redução visual de 10% conserva o botão grande da ilha');
    const tipos=await p.evaluate(()=>[8,12,16,20].map(h=>{
      const nomes=Array.from({length:7},()=>PNRotinas.escolher(h));
      const nove = [...nomes, PNRotinas.escolher(h), PNRotinas.escolher(h)];
      return [nomes[0],new Set(nomes).size, new Set(nove).size, nove.includes('ovos') && nove.includes('pasto')];
    }));
    ok(tipos.every(([,n])=>n===7),'sete primeiras visitas sem repetir');
    ok(tipos.every(([, , n, quinta])=>n===9 && quinta),'nove destinos por ciclo, incluindo a recolha de ovos e o pasto');
    ok([['casa','horta','pomar'],['pomar','cozinha','mercado'],['mercado','ponte','horta'],['arvore','casa','cozinha']].every((g,i)=>g.includes(tipos[i][0])),'primeiro destino de acordo com a hora');
    const tecido=await p.evaluate(()=>{
      // Sem WebGL o molde ainda acompanha as mãos em repouso. As seis
      // laranjas partilham a textura, sem depender de imagens externas.
      const nv=document.createElement('span'),art=document.createElement('span');
      nv.append(art);
      const visita=PNRotinas.criar(nv,art,'mercado',false);
      visita.desenhar(2.6,0,0,1);
      const telas=Array.from(nv.querySelectorAll('.nvProp-laranja canvas'));
      const quadro=telas[0].toDataURL();
      const mesmo=telas.every(c=>c.toDataURL()===quadro);
      const ctx=telas[0].getContext('2d'), pixels=ctx.getImageData(0,0,telas[0].width,telas[0].height).data;
      const tons=new Set();
      for(let j=0;j<pixels.length;j+=4)if(pixels[j+3]===255)tons.add(pixels[j+1]);
      visita.terminar(false);
      return telas.length===6 && mesmo && tons.size>64 && !nv.querySelector('.nvProps');
    });
    ok(tecido,'a textura tem relevo, mantém-se nas seis laranjas e funciona sem a malha 3D');
    await p.evaluate(()=>{
      PNRotinas.escolher=()=> 'horta';
      const cena=PNOlhar.cena;
      window.pegas=[];
      PNOlhar.cena=(art,g)=>{
        if(g){
          const dispor=g.dispor;
          g.dispor=apoios=>{
            dispor(apoios);
            const lata=art.querySelector('.nvProp-regador');
            if(!lata||Number(lata.style.opacity)<.95)return;
            const css=getComputedStyle(lata), m=new DOMMatrix(css.transform);
            const w=parseFloat(css.width),h=parseFloat(css.height);
            const x=.5*w+m.e,y=.5*h+m.f,a=(.095-.5)*w,b=(.34-.5)*h;
            const k=100/parseFloat(getComputedStyle(lata.parentElement).width);
            pegas.push([m.b,Math.hypot((x+m.a*a+m.c*b)*k-apoios.d[0],(y+m.b*a+m.d*b)*k-apoios.d[1])]);
          };
        }
        return cena(art,g);
      };
    });
    const atividade=p.locator(ator+'[data-rotina=horta][data-fase=atividade]');
    await atividade.waitFor({timeout:30000});
    const r=await imagem(p);
    ok(Math.abs(r.escala-.9)<.005 && r.cam!==inicial.cam,'chega à Horta mantendo as proporções');
    ok(await atividade.locator('.nvProp-gota').count()>10 && await atividade.locator('.nvProp-regador').count()===1,'o regador e as gotas pertencem à cena');
    await p.locator(ator+'[data-rotina]').waitFor({state:'detached',timeout:14500});
    const pegas=await p.evaluate(()=>window.pegas);
    ok(pegas.length>3 && pegas.some(([g])=>g>.45) && pegas.some(([g])=>g<.12) &&
      pegas.every(([,erro])=>erro<.15),'a pega fica na mão quando o regador inclina e volta ao repouso');
    const fim=await imagem(p);
    ok(fim.cam===inicial.cam && Math.abs(fim.x-inicial.x)<1 && Math.abs(fim.y-inicial.y)<1 &&
      !await p.locator('.nvProps, .nvPasseio').count(),'a câmara e a Nuvem regressam, sem objetos soltos');
    ok(await ver(p,antes),'sem alterações, som, microfone ou erros');
  } finally {await p.context().close();}
  const q=await iniciar(browser,base,'fr');
  try {
    const antes=await saved(q);
    await q.evaluate(()=>{window.PNRotinas.escolher=()=> 'pomar'});
    await q.locator(ator+'[data-rotina=pomar]').waitFor({timeout:24500});
    await q.emulateMedia({reducedMotion:'reduce'});
    await q.locator('.nvProps').waitFor({state:'detached'});
    ok(!await q.locator(ator+'[data-rotina]').count() && await ver(q,antes),'redução de movimento interrompe o passeio em francês');
  } finally {await q.context().close();}
  const m=await iniciar(browser,base,'en');
  try {
    const antes=await saved(m);
    await m.evaluate(()=>{window.PNRotinas.escolher=()=> 'pomar'});
    await m.locator(ator+'[data-rotina=pomar][data-fase=atividade]').waitFor({timeout:30000});
    const foco=await imagem(m);
    await m.mouse.move(110,265);
    await m.mouse.down();
    await m.mouse.move(214,315,{steps:7});
    await m.waitForTimeout(140);
    await m.mouse.up();
    await m.waitForTimeout(1650);
    const manual=await imagem(m);
    ok(foco.cam!==manual.cam && !await m.locator('.nvLonge,.nvProps').count(),'arrastar durante uma visita repõe as placas e tira os objetos');
    await m.locator('.nvPasseio').waitFor({state:'detached',timeout:19500});
    ok((await imagem(m)).cam===manual.cam && await ver(m,antes),'regressa a pé sem deslocar a vista escolhida pela família');
  } finally {await m.context().close();}
  const passeio=await iniciar(browser,base,'pt');
  try {
    const antes=await saved(passeio);
    await passeio.evaluate(()=>{PNRotinas.escolher=()=> 'pomar'});
    await passeio.locator(ator+'[data-rotina=pomar][data-fase=atividade]').waitFor({timeout:30000});
    await passeio.locator('.walkStart').tap();
    await passeio.locator('.nvProps').waitFor({state:'detached'});
    const naClareira=()=>passeio.evaluate(()=>{
      const nv=document.querySelector('#isleWorld .islenv').getBoundingClientRect();
      const placas=[...document.querySelectorAll('#isleWorld .isignb')];
      return nv.top>0 && nv.bottom<innerHeight && nv.left>0 && nv.right<innerWidth &&
        document.querySelector('.walkHome').hidden && document.activeElement.matches('.walkPad') &&
        placas.length===7 && placas.every(placa=>{
          const r=placa.getBoundingClientRect();
          return placa.closest('button').contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        });
    });
    await passeio.waitForFunction(()=>document.querySelector('#isleWorld').dataset.zoom==='0.74');
    ok(await naClareira(),'Explorar durante a apanha de fruta dá acesso às sete placas e ao comando');
    await passeio.emulateMedia({reducedMotion:'reduce'});
    await passeio.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    ok(await naClareira(),'reduzir o movimento mantém a Nuvem e a câmara juntas na clareira');
    await passeio.keyboard.press('Escape');
    ok(await passeio.locator('.walkStart:focus').count()===1 && await ver(passeio,antes),
      'sair devolve o foco sem alterar o diário, tocar som ou abrir o microfone');
  } finally {await passeio.context().close();}
  const sono=await iniciar(browser,base,'es',23);
  try {
    const antes=await saved(sono);
    await sono.waitForTimeout(5400);
    ok(!await sono.locator('.nvProps').count() && await sono.locator(ator+' .nvchar').getAttribute('data-mood')==='sleep' &&
      await ver(sono,antes),'à noite a Nuvem dorme em vez de passear');
  } finally {await sono.context().close();}
};
