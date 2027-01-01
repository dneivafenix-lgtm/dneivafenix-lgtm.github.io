// Pequenas histórias no mapa. Só a cena em memória muda, nunca o diário.
(() => {
  'use strict';
  // Miniaturas de lã. O molde e os fios são calculados uma vez por tipo,
  // em coordenadas da própria peça. Só a pose muda durante o passeio.
  const amostras = new Map();
  function molde(tipo,ctx) {
    const tecido=(x,y,r,a,b,c)=>{
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'#'+a);g.addColorStop(.63,'#'+b);g.addColorStop(1,'#'+c);
      return g;
    };
    const tinta=c=>typeof c==='string'?'#'+c:c;
    function forma(c,d){ctx.fillStyle=tinta(c);ctx.fill(new Path2D(d))}
    function oval(c,x,y,a,b=a){
      ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,2*Math.PI);
      ctx.fillStyle=tinta(c);ctx.fill();
    }
    function fio(c,n,d,pontos=[]){
      ctx.strokeStyle=tinta(c);ctx.lineWidth=n;ctx.setLineDash(pontos);ctx.stroke(new Path2D(d));
    }
    function cordao(d,n,base,meio,luz){
      fio(base,n,d);ctx.save();ctx.translate(-.08*n,-.14*n);
      fio(meio,n*.78,d);fio(luz,n*.48,d,[n*.33,n*.78]);ctx.restore();
    }
    const creme=tecido(30,18,85,'fffaec','f5e6ca','caac88');
    const mel=tecido(46,27,73,'f6d79d','c28b56','815337');
    const verde=tecido(21,8,36,'c2ce78','80994e','495f35');
    switch(tipo){
      case 'cesto': {
        // Fundo e asa atrás da fruta. A malha da frente cobre a base das peras.
        const asa='M19 54C19 -7 110 -7 111 54';
        forma('8c5c3c','M5 46Q65 21 125 46L115 74C103 105 27 105 14 74Z');
        oval('55361f',65,49,56,13);
        cordao('M7 46Q65 21 123 46',9,'795031','b48558','dcba8c');
        cordao(asa,12,'855936','c99b69','efcc9a');
        break;
      }
      case 'frente': {
        for(let i=0;i<3;i++){
          const a=12+i*5, y=58+i*11;
          cordao('M'+a+' '+y+'Q65 '+(y+28-4*i)+' '+(130-a)+' '+y,13,'80502f',i===1?'be8d5f':'c99661','ebc697');
        }
        cordao('M6 48Q65 73 124 48',12,'76472b','c99b69','f6dab1');
        break;
      }
      case 'ovo': {
        forma(tecido(26,29,77,'fffeec','f5d6ac','b77e55'),'M39 2C58 2 76 41 76 62C76 111 2 111 2 62C2 39 19 2 39 2');
        for(const [x,y,r] of [[21,31,2],[32,20,1.3],[56,40,2],[23,68,2.4],[14,60,1.5],[58,75,1.9]])
          oval('d0a47b',x,y,r);
        break;
      }
      case 'ninho': {
        oval(mel,91,57,84,38);
        oval('785334',90,50,73,25);
        cordao('M11 53Q24 16 84 19T168 46',17,'8b5734','c18d53','f4da99');
        cordao('M10 55Q76 123 172 49',22,'885635','bf894f','e6bd77');
        cordao('M4 35Q62 91 169 66M40 89Q127 81 173 24',9,'876133','dbb168','f3cd81');
        break;
      }
      case 'feno': {
        // Caules e pontas de lã penteada, presos por duas voltas de fio.
        for(let i=0;i<5;i++){
          const y=9+i*20, a=33+i*9;
          const caminho='M10 '+a+'Q61 '+(79-a/2)+' 139 '+y;
          const claro=i%2===0;
          fio(claro?'92713b':'5c732e',16,caminho);
          fio(claro?'e1ba5a':'98b750',11,caminho);
          fio(claro?'ffdf8a':'d4d980',3,caminho,[9,3]);
        }
        forma(verde,'M48 51Q81 5 148 28Q100 56 48 51');
        forma(verde,'M43 57Q108 39 140 76Q87 83 43 57');
        fio('e3db8e',3,'M53 51Q100 29 128 30M59 57Q97 55 130 72');
        cordao('M46 26L46 79M56 27L56 80',11,'935637','cf8953','f8ca87');
        break;
      }
      case 'pera':
        fio('765132',6,'M42 25Q41 10 54 4');
        forma(verde,'M44 19Q20 24 11 4Q38 -2 44 19');
        forma(tecido(26,39,65,'f6e68e','cebf50','906f35'),'M41 16C61 16 59 32 72 49C96 78 75 99 42 99C4 99 -5 76 9 54C22 34 19 18 41 16');
        fio('f3e7ad',2.3,'M54 26C55 47 81 62 63 81',[3,5]);
        break;
      case 'laranja':
        oval(tecido(31,35,67,'ffca72','ec8d31','af4c1c'),50,55,47,44);
        fio('ffd794',2.3,'M85 46Q94 69 65 88',[3,5]);
        fio('67452c',5,'M49 21L42 6');
        forma(tecido(60,7,28,'a5b467','72924b','435931'),'M46 18Q62 -4 89 6Q73 32 46 18');
        break;
      case 'regador':{
        const azul=tecido(41,32,72,'c9dfe1','8caec2','52728a');
        const asa='M46 31C-5 -18 -9 63 36 66';
        fio('54768d',14,asa);fio('92b4c7',10,asa);
        fio('c3d7db',3,'M38 20C-4 -8 -2 48 23 56');
        forma('698da6','M78 56L125 23L135 34L88 82Z');
        fio('a7c7d3',12,'M82 61L127 28');
        cordao('M123 18L137 35',14,'43687e','8cadc1','c0d8dd');
        forma(azul,'M33 25Q62 8 91 25L101 72C103 108 20 107 22 71Z');
        oval('b5cfde',62,25,30,11);oval('415e72',62,25,20,7);
        fio('e3eced',2.8,'M33 75Q56 90 91 78',[4,6]);
        forma('f6e2ba','M62 65C39 51 58 42 62 51C74 38 86 53 62 65');
        break;
      }
      case 'folha':
        forma(tecido(74,21,88,'b5c77a','7e9f55','466636'),'M22 65C39 0 101 -12 168 19Q140 104 22 73Z');
        fio('c7d288',4,'M56 59L72 25M97 46L111 21M65 56L87 72M108 43L131 49');
        fio('d6d68d',6,'M6 91Q16 69 44 64Q121 51 155 23');
        break;
      case 'meia':
        forma(tecido(23,26,78,'f6b6a4','dc897b','a85550'),'M7 13L50 12L49 53Q79 67 72 85Q64 109 15 90Q4 86 5 65Z');
        forma(creme,'M7 60Q31 62 17 87Q3 86 7 60M58 62Q85 79 63 94L50 96Q43 79 58 62');
        fio('f9e3c9',3,'M13 30L13 56M36 58L43 63',[4,5]);
        cordao('M12 14H44',23,'c49784','efd7b9','ffefd5');
        for(let i=9;i<47;i+=9)fio('d7b29d',2.5,'M'+i+' 6v14');
        break;
      case 'livro':
        forma('795945','M2 14Q33 -1 72 11Q109 -1 143 14V94Q105 84 73 99Q39 84 2 94Z');
        forma(creme,'M6 8Q46 -3 72 13Q98 -3 139 8V82H6Z');
        forma(tecido(23,25,76,'91bbc5','608c9f','376074'),'M2 15Q36 6 72 19V97Q37 81 2 91Z');
        forma(tecido(101,37,61,'759faf','52798d','36586c'),'M72 19Q110 6 143 15V91Q103 81 72 97Z');
        fio('f7e4bf',2.2,'M9 75V23Q31 16 58 24M86 24Q112 16 134 23V75M11 83Q33 78 59 87M86 86Q117 77 132 83',[3,4]);
        cordao('M72 21V90',11,'7e5138','bb8856','f0ca96');
        const simbolos='M46 30C15 20 2 66 35 71Q54 73 59 54C33 67 25 36 46 30M112 29L118 44L132 47L118 53L110 70L105 54L90 48L105 43Z';
        ctx.save();ctx.translate(1,2.4);forma('3c6170',simbolos);ctx.restore();
        forma('f6d188',simbolos);
        oval(creme,50,42,3);oval(creme,28,30,2);oval(creme,125,34,2);
        break;
      case 'avental':
        forma(tecido(25,27,89,'c2d6d9','8cb0c4','486982'),'M27 5Q51 11 73 5C72 30 93 23 91 45L99 89Q52 108 1 89L9 45C7 24 28 30 27 5');
        fio('dcebf1',6,'M12 37Q50 44 87 37');fio('eff2df',3,'M11 81Q49 95 87 81',[5,6]);
        forma('547995','M28 51Q50 57 72 51Q72 83 50 82Q28 83 28 51');
        forma(creme,'M50 63C42 51 28 65 50 76C70 63 57 52 50 63');
        break;
      case 'farinha':
        forma(creme,'M33 62C6 54 30 22 48 36C57 4 95 17 85 43C116 35 122 73 80 67Q64 88 47 61Z');
        oval('fffdf4',117,23,9);oval('fffef6',10,77,8);oval('fff8e6',32,14,5);oval('fffffc',95,88,7);oval('fff8e6',131,54,4);
        break;
      case 'tigela':
        forma(tecido(45,34,95,'d2e3e3','90b8c2','50758d'),'M4 35Q13 105 76 98Q137 105 146 35Z');
        oval('43677b',75,36,73,23);oval('b88750',75,34,65,16);
        forma(tecido(50,22,90,'ffe4a8','e9bf85','c28248'),'M12 36Q18 9 47 16Q77 -8 98 14Q122 9 138 36Q125 53 75 54Q26 53 12 36');
        fio('fff1cc',6,'M26 30Q36 20 50 23Q68 5 86 14M75 36Q102 21 117 28');
        cordao('M4 35C15 63 136 63 146 35',8,'487385','8dafbd','d9e8e4');
        fio('f8ebce',3,'M32 64Q78 81 118 64',[4,7]);
        break;
      case 'colher':
        fio('90613c',14,'M20 31V92');fio('d4a467',10,'M19 31V90');
        oval(mel,20,24,19,23);oval('af7546',20,23,13,16);
        break;
      case 'gota':
        forma(tecido(32,43,56,'d5e7ee','85bdd6','52829b'),'M38 1 Q2 41 5 66 A33 32 0 0 0 71 66 Q74 42 38 1');
        break;
      case 'fio': cordao('M7 12Q300 75 593 12',17,'8e6c52','c6a47e','f4e3bf');break;
    }
  }
  function adereco(tipo) {
    if(!amostras.has(tipo)){
      const amostra=document.createElement('canvas');
      const h=tipo==='fio'?44:tipo==='gota'?48:tipo==='farinha'?80:tipo==='livro'?164:132;
      const w=Math.round(h*medidas[tipo]);
      amostra.width=w;amostra.height=h;
      const ctx=amostra.getContext('2d',{willReadFrequently:true});
      ctx.lineCap=ctx.lineJoin='round';
      ctx.setTransform(w/(110*medidas[tipo]),0,0,h/110,w/22,h/22);
      molde(tipo,ctx);
      ctx.resetTransform();
      // A distância até à orla dá o relevo da lã. A luz vem de cima e da esquerda.
      const tela=ctx.getImageData(0,0,w,h), p=tela.data, altura=new Float32Array(w*h);
      for(let i=0;i<altura.length;i++)altura[i]=p[4*i+3]>100?99:0;
      for(let i=w+1;i<altura.length-w-1;i++)if(altura[i])
        altura[i]=Math.min(altura[i-1]+1,altura[i-w]+1,altura[i-w-1]+1.414,altura[i-w+1]+1.414);
      for(let i=altura.length-w-2;i>w;i--)if(altura[i])
        altura[i]=Math.min(altura[i],altura[i+1]+1,altura[i+w]+1,altura[i+w+1]+1.414,altura[i+w-1]+1.414);
      // A mesma semente mantém a textura imóvel, mesmo com várias frutas em cena.
      let s=15237;
      const acaso=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
      const n=w*h, luz=new Float32Array(n);
      for(let i=0;i<n;i++)luz[i]=acaso()-.5;
      for(let i=w+1;i<n-w-1;i++){
        if(!altura[i])continue;
        const borda=Math.exp(-altura[i]/(h*.074));
        const alto=altura[i+w]-altura[i-w], lado=altura[i+1]-altura[i-1];
        const sombra=borda*(alto*.089+lado*.061-.105);
        const j=4*i;
        const fio=21*luz[i]+11*(luz[i-1]+luz[i+w]+luz[i-w+1])+7*(luz[i+w+1]+luz[i-w]);
        for(let c=0;c<3;c++)p[j+c]=p[j+c]*(1+sombra)+fio;
      }
      ctx.putImageData(tela,0,0);
      // Fibras curtas cruzadas, com alguns pelos a sair do contorno.
      ctx.lineWidth=h*.006;
      for(let i=0;i<n;i++){
        const d=altura[i];
        if(!d || (d>2 && acaso()>.105))continue;
        const x=i%w,y=Math.floor(i/w),a=acaso()*6.283,l=h*(.011+acaso()*.029);
        const j=4*i;
        if(d<=2)ctx.strokeStyle='rgba('+p[j]+','+p[j+1]+','+p[j+2]+',.58)';
        else ctx.strokeStyle=acaso()<.54?'rgba(255,251,227,.24)':'rgba(75,46,24,.14)';
        ctx.beginPath();ctx.moveTo(x,y);
        ctx.quadraticCurveTo(x+Math.cos(a+.46)*l*.52,y+Math.sin(a+.46)*l*.52,x+Math.cos(a)*l,y+Math.sin(a)*l);
        ctx.stroke();
      }
      amostras.set(tipo,amostra);
    }
    const original=amostras.get(tipo), p=original.cloneNode();
    p.getContext('2d').drawImage(original,0,0);
    return p;
  }
  const tipos = ['horta','casa','pomar','cozinha','ponte','mercado','arvore','ovos','pasto'];
  const horas = [ ['casa','horta','pomar'], ['pomar','cozinha','mercado'], ['mercado','ponte','horta'], ['arvore','casa','cozinha'] ];
  let fila = [], ultima = '', anterior = -1;
  function escolher(hora) {
    const faixa = hora < 10 ? 0 : hora < 14 ? 1 : hora < 18 ? 2 : 3;
    if (!fila.length || anterior !== faixa) {
      anterior = faixa;
      fila = tipos.slice();
      for (let i=fila.length-1;i>0;i--) {
        const j=Math.floor(Math.random()*(i+1));
        [fila[i],fila[j]]=[fila[j],fila[i]];
      }
      const i = fila.findIndex(k => horas[faixa].includes(k) && k !== ultima);
      fila.unshift(...fila.splice(i,1));
      // Uma visita aos animais no início do ciclo, sem desfazer a viagem da pera.
      const visita = fila.findIndex(k => k === 'ovos' || k === 'pasto');
      fila.splice(1, 0, ...fila.splice(visita, 1));
      // A pera que atravessa a ponte chega à tigela da Cozinha.
      if (fila.indexOf('pomar') < fila.indexOf('cozinha')) {
        fila.splice(fila.indexOf('cozinha'),1);
        fila.splice(fila.indexOf('pomar')+1,0,'cozinha');
      }
    }
    ultima = fila.shift();
    return ultima;
  }

  const limitar = x=>Math.max(0, Math.min(1,x));
  const suave = x=>{x=limitar(x);return x*x*(3-2*x)};
  const janela = (t,a,b,c,d)=>suave((t-a)/(b-a))*(1-suave((t-c)/(d-c)));
  const seno = Math.sin, pi = Math.PI;
  // Cada linha marca um instante e os valores do movimento nesse instante.
  function entre(t,linhas) {
    let i=0;
    while (i+1<linhas.length && linhas[i+1][0]<=t) i++;
    const a=linhas[i], b=linhas[i+1];
    if(!b) return a.slice(1);
    const f=suave((t-a[0])/(b[0]-a[0]));
    return a.slice(1).map((v,n)=>v+(b[n+1]-v)*f);
  }
  const medidas = {cesto:1.3,frente:1.3,ovo:.78,ninho:1.8,feno:1.5,pera:.85,regador:1.45,folha:1.7,laranja:1,meia:.75,livro:1.45,avental:1,farinha:1.4,tigela:1.5,colher:.4,gota:.77,fio:6};
  // Medidas locais em centésimos da largura da Nuvem.
  function criar(nv, art, nome, variante) {
    const props = document.createElement('span');
    props.className='nvProps';
    props.setAttribute('aria-hidden','true');
    const pecas = new Map();
    function por(k,tipo,w,x,y,ang=0,op=1,escala=1,z=1) {
      if(!pecas.has(k)) {
        const p = document.createElement('span');
        p.className='nvProp nvProp-'+tipo;
        p.style.width=w+'%';
        p.style.aspectRatio=String(medidas[tipo]);
        p.style.zIndex=z;
        p.append(adereco(tipo));
        pecas.set(k,p);
        props.append(p);
      }
      const p=pecas.get(k);
      p.style.opacity=limitar(op).toFixed(2);
      p.style.transform='translate3d('+((x/w-.5)*100).toFixed(2)+'%,'+((y*medidas[tipo]/w-.5)*100).toFixed(2)+'%,0) rotate('+ang.toFixed(2)+'deg) scale('+escala.toFixed(3)+')';
    }
    (art.querySelector('.nvgest')||nv).append(props);
    nv.dataset.rotina=nome;
    const fase=(k)=>{if(nv.dataset.fase!==k)nv.dataset.fase=k};
    // Uma pega é um ponto do molde. A rotação da peça tem de ocorrer nesse
    // ponto, não no centro da imagem. As coordenadas estão em larguras do corpo.
    function prender(k,tipo,w,mao,u,v,graus,op,z=1,escala=1) {
      const a=graus*pi/180, c=Math.cos(a), s=seno(a);
      function ponto(x,y){
        const dx=(x-u)*w*escala,dy=(y-v)*w*escala/medidas[tipo];
        return [mao[0]+dx*c-dy*s,mao[1]+dx*s+dy*c];
      }
      por(k,tipo,w,...ponto(.5,.5),graus,op,escala,z);
      return ponto;
    }
    // O mapa mede a partir dos pés. As peças usam centésimos da Nuvem,
    // que ocupa 15% do mapa e tem escala visual de 90% com a base fixa.
    function alvo(alvos,i,x,y){
      if(!alvos?.[i])return [x,y];
      const [px,py]=nome==='ovos'?[.424,.717]:[.536,.617];
      const [ax,ay]=alvos[i], passo=.15*.9/100;
      return [50+(ax-px)/passo,629/663*100*(.96-.1)/.9+(ay-py)/passo];
    }
    function dispor({e,d,nariz,peito,cabeca,graus},t,marcha,mostrar,visivel,alvos){
      props.style.opacity=visivel.toFixed(2);
      function peca(id,tipo,w,linhas,op=mostrar,z=1){
        const [x,y,a,s=1]=entre(t,linhas);
        por(id,tipo,w,x,y,a,op,s,z);
      }
      if(nome==='pomar'){
        const balanco=graus*.3+6*seno(t*3)*marcha;
        const c=prender('cesto','cesto',46,d,.32,.13,balanco,1);
        const [x,y]=c(.66,.36), [u,v]=c(.36,.36);
        const maoX=e[0]-4,maoY=e[1]-10;
        peca('pera','pera',18,[[0,108,-9,-18],[.65,103,10,9],[1.5,x,y,-9],[1.72,x,y-5,1],[1.98,x,y,14]],suave(t/.4),2);
        // A segunda pera sai da mão por cima da cabeça, longe dos olhos.
        peca('outra','pera',19,[[1.5,-4,-9,15],[2.12,maoX,maoY-7,-23],[2.36,maoX,maoY,15],
          [2.67,maoX,maoY-3,20],[3.14,maoX,maoY,-9],[3.5,-4,9,-20],[3.81,44,-12,28],
          [4.1,u,9,38],[4.53,u,v,28],[4.71,u,v-4,-12],[4.93,u,v,-13]],suave((t-1.6)/.32),2);
        prender('aro','frente',46,d,.32,.13,balanco,1,3);
      }else if(nome==='ovos'){
        // A pega fica na mão no caminho de ida e os ovos voltam no cesto.
        const ang=graus*.23+5*seno(t*3)*marcha;
        const c=prender('cesto','cesto',49,d,.63,.115,ang,1);
        const ninho=alvo(alvos,0,-43,81);
        por('ninho','ninho',48,ninho[0],ninho[1]+3,3,mostrar);
        for(let i=0;i<2;i++){
          const [a,b]=alvo(alvos,i,...ninho);
          const x=a+(i?-8:8), y=b-4;
          const [u,v]=c(i?.69:.345,.411);
          // O ovo passa por baixo dos olhos e pousa entre a asa e o aro.
          const h=i?3.35:1, dir=i?-1:1;
          const [X,Y,roda]=entre(t,[
            [h-.22,x,y,dir*12],[h,e[0]-7,e[1]-7,dir*17],
            [h+.41,e[0]+1,e[1]-8,-8],[h+.83,e[0]+8,e[1]-5,-13],
            [h+1.12,u,v-14,6],[h+1.42,u,v,dir*9+ang]
          ]);
          por('ovo'+i,'ovo',16,X,Y,roda,suave((t-.05-i*.09)/.34),1,2);
        }
        prender('aro','frente',49,d,.63,.115,ang,1,3);
      }else if(nome==='pasto'){
        // Um molho em cada mão. Passa o segundo pela frente do cachecol.
        // Cada animal recebe a erva no sítio onde o focinho baixa.
        for(let i=0;i<2;i++){
          const [x,y]=i?alvo(alvos,i,201,96):alvo(alvos,i,119,68);
          const troca=i?suave((t-2.02)/.7):1;
          const a=(e[0]+4)*(1-troca)+(d[0]+6)*troca;
          const b=(e[1]-6)*(1-troca)+(d[1]-6)*troca+48*troca*(1-troca);
          const fim=i?3.85:1.70, voo=i?.75:.62;
          const u=limitar((t-fim+voo)/voo);
          const petisco=suave((t-fim-.13)/(i?.57:.52));
          const ang=(1-u)*(graus-20-122*(1-troca))+u*(i?-5:13);
          por('molho'+i,'feno',35,a+(x-a)*u,b+(y-b)*u-(i?112:64)*u*(1-u),
            ang,1-petisco,(1-.24*u)*(1-petisco*.65),2);
        }
      }else if(nome==='horta'){
        const [ang]=entre(t,[[0,-9],[.93,42],[1.2,38],[1.54,52],[2.04,1],[2.28,7],[2.62,0]]);
        const ponta=prender('lata','regador',43,d,.095,.34,ang,mostrar);
        const gota=limitar((t-1.03)/.58), [x,y]=ponta(.94,.33);
        por('uma','gota',5,x+2*gota,y+2+22*gota*gota,0,janela(t,1,1.08,1.52,1.61));
        for(let i=0;i<13;i++){
          const a=2.32+i*.134, r=limitar((t-a)/.68);
          por('g'+i,'gota',4.8+(i%3)*.65,14+(i*29%72)+r*2,76+r*r*39,7,janela(t,a,a+.16,a+.49,a+.68));
        }
        const fim=limitar((t-4.45)/.55);
        por('nariz','gota',5.5,nariz[0],nariz[1]-36*(1-fim*fim),0,janela(t,4.48,4.63,5.08,5.23));
      }else if(nome==='ponte'){
        peca('folha','folha',31,[[0,e[0]-4,e[1],-28],[.48,e[0]-4,e[1],-21],[1.16,-21,91,7],
          [1.56,-24,87,-8],[2.4,2,92,3],[3.46,93,91,-5],[4.26,variante?108:123,88,11],[5.56,137,94,-8]],
          mostrar*(1-janela(t,1.95,2.32,3.16,3.52)));
      }else if(nome==='mercado'){
        for(let i=0;i<3;i++)por('base'+i,'laranja',20,86+18*i,84,8*i,mostrar*suave((t-i*.2)/.4));
        for(let i=0;i<2;i++){
          const a=.52+i*.5;
          peca('m'+i,'laranja',20,[[a,d[0],d[1]-3,-23],[a+.15,d[0]+3,d[1]-7,-10],
            [a+.45,95+i*18,53,24],[a+.72,95+i*18,69,8]],mostrar*suave((t-a)/.18),2);
        }
        peca('foge','laranja',21,[[1.68,d[0]-2,d[1]-3,0],[1.92,d[0],d[1]-8,12],[2.23,98,35,35],
          [2.57,104,52,15],[2.94,94,50,-16],[3.33,81,63,-74],[3.65,70,85,-141],
          [3.94,66,79,-180],[4.25,63,85,-196],[4.56,66,85,-176]],mostrar*suave((t-1.64)/.28),3);
      }else if(nome==='casa'){
        // A corda acaba à esquerda da cara. Os punhos mantêm-se na curva da corda.
        por('corda','fio',46,-12,53,0,mostrar);
        const [x,y,a]=entre(t,[[0,e[0],e[1],-8],[.54,e[0],e[1],10],[1.13,-24,51,13],
          [1.45,-24,52,-12],[1.94,-24,52,4],[4.8,-24,52,-5]]);
        prender('meia','meia',17,[x,y],.38,.13,a,mostrar,2);
        const [u,v,b]=entre(t,[[0,d[0],d[1],5],[1.38,d[0],d[1],-12],[1.84,97,32,-21],
          [2.22,cabeca[0]+4,cabeca[1]-12,17],[2.98,cabeca[0]+4,cabeca[1]-12,-17],
          [3.75,cabeca[0]+4,cabeca[1]-12,12],[4.14,d[0]+10,d[1]-12,4],
          [4.39,99,4,-47],[4.65,48,-16,-80],[4.93,-3,4,-25],[5.25,-3,52,10],[5.55,-3,52,-4]]);
        prender('perdida','meia',17,[u,v],.38,.13,b,mostrar*suave((t-.82)/.32),2);
      }else if(nome==='arvore'){
        const [girar]=entre(t,[[0,180],[4.14,180],[4.86,360]]);
        const volta=janela(t,4.13,4.44,4.58,4.91);
        const meioX=(e[0]+d[0])*.5,meioY=(e[1]+d[1])*.5;
        const ang=Math.atan2(d[1]-e[1],d[0]-e[0])*180/pi;
        const abertura=Math.hypot(d[0]-e[0],d[1]-e[1]);
        por('livro','livro',64,meioX,meioY+9+volta*3,ang+girar,mostrar,
          Math.min(1.05,(abertura+3+10*volta)/64)*(1-volta*.08));
      }else{
        const mexer=janela(t,.36,.78,3.2,3.67), onda=seno(t*8)*mexer;
        const x=e[0]+28,y=e[1]+13;
        prender('avental','avental',41,peito,.5,.28,graus,mostrar);
        // A mão segura a ponta do cabo e a concha entra na massa.
        const ang=Math.atan2(x+6+onda*6-d[0],d[1]-y+5)*180/pi;
        prender('colher','colher',15,d,.5,.91,ang,mostrar,2);
        por('bacia','tigela',57,x,y,0,mostrar,1,3);
        por('po','farinha',16,...nariz,graus,janela(t,3.54,3.84,5.55,6),1,4);
        for(let i=0;i<8;i++){
          const f=limitar((t-3.3)/.93);
          por('po'+i,'farinha',8,50+f*(i-3.5)*15,y-8-51*seno(f*pi)+i%3*8,90*i,janela(t,3.3,3.5,3.84,4.22),1,4);
        }
      }
    }
    function desenhar(t,marcha,direcao,visivel,alvos) {
      const ativo=janela(t,-.2,.58,5.25,6);
      const mostrar=janela(t,-.08,.38,5.55,5.98);
      const gesto={gx:0,gy:0,roll:0,blink:0,smile:0,dx:0,dy:0,lx:0,ly:0,rx:0,ry:0,tail:0};
      function corpo(linhas) {
        const [gx,gy,roll,dx,dy,lx,ly,rx,ry]=entre(t,linhas);
        Object.assign(gesto,{gx,gy,roll,dx,dy,lx,ly,rx,ry});
      }
      if (nome==='pomar') {
        corpo([[0,.8,-1,6,0,0,0,0,0,-6],[.88,1,-1,9,3,-8,2,2,1,-10],[1.5,.9,.4,-3,1,1,1,1,4,0],
          [2.28,-1,-1,-11,-4,-7,-6,-13,-2,2],[3.1,-.7,.45,-6,-2,1,-2,-4,-2,1],[4.12,.8,1,6,1,3,11,0,2,2],[5.3,0,0,-5,0,0,4,-2,1,-3]]);
        gesto.smile=janela(t,4.35,4.72,5.5,6);
      } else if (nome==='ovos') {
        corpo([[0,-1,.6,-5,0,0,0,0,0,0],[.54,-1,1,-9,-10,2,-7,4,0,0],
          [1,-1,1,-12,-23,4,-18,2,1,-2],[1.41,-.7,.78,-6,-12,-1,1,-2,-6,-1],
          [1.83,.12,.87,3,0,-1,15,-5,-19,0],[2.12,.6,.9,5,0,-1,17,-6,-20,-2],
          [2.46,.75,1,3,0,1,7,-4,-12,1],[2.78,-1,.75,-7,-9,1,-7,4,-1,0],
          [3.35,-1,1,-12,-26,4,-21,2,1,-3],[3.76,-.8,.8,-5,-13,-1,0,-2,-6,-1],
          [4.18,.2,.9,3,0,-1,16,-5,-21,-1],[4.51,.7,1,5,1,-1,17,-6,-21,-2],
          [4.89,.8,1,4,0,0,5,-2,-9,0],[5.40,.76,.76,5,0,-3,0,1,0,-7]]);
        gesto.blink=janela(t,2.38,2.46,2.5,2.63);
        gesto.smile=janela(t,1.52,2.09,2.58,2.94)+janela(t,4.35,4.71,5.6,6);
      } else if (nome==='pasto') {
        corpo([[0,.95,.6,3,1,0,1,0,2,1],[.6,1,.6,8,2,1,0,-3,1,2],
          [1.08,1,.3,7,6,-3,2,-2,9,-11],[1.67,1,.66,9,6,0,0,0,8,-2],
          [2.02,-.86,.8,-4,0,0,6,-5,-8,0],[2.52,0,.92,0,0,-1,20,-2,-19,-2],
          [2.72,.53,.76,3,0,0,14,-3,-16,0],[3.10,1,.16,9,7,-3,1,0,11,-14],
          [3.86,1,.9,10,5,1,0,1,6,-3],[4.58,1,.88,6,2,1,2,-3,0,0],
          [5.26,.85,.39,-4,-1,-3,-1,-4,2,-9]]);
        gesto.blink=janela(t,4.62,4.7,4.76,4.9);
        gesto.smile=janela(t,1.04,1.48,1.92,2.29)+janela(t,3.04,3.78,5.62,6);
      } else if (nome==='horta') {
        corpo([[0,1,.6,6,0,0,0,0,1,-8],[1.25,1,1,13,4,1,2,-4,4,-5],[1.85,.85,.7,7,3,1,0,0,0,-3],
          [2.4,0,-1,-6,-1,-4,-2,-7,2,-8],[3.3,0,1,2,0,-6,-3,-9,4,-10],[4.44,0,1,-3,0,-4,1,-5,0,-4],[5.2,.1,-1,3,0,0,1,0,0,0]]);
        gesto.blink=janela(t,5,5.08,5.19,5.42);
        gesto.smile=janela(t,2.1,2.36,3.8,4.36)+janela(t,5.14,5.36,5.66,6);
      } else if (nome==='ponte') {
        corpo([[0,-1,.7,-6,-3,0,-3,2,0,0],[1.24,-1,1,-11,-10,2,-5,3,-1,1],[2.2,-1,.7,-7,-8,0,0,0,2,-3],
          [2.92,1,.8,9,8,-4,2,-5,2,-4],[3.6,1,1,14,11,2,0,0,1,2],[4.33,1,.55,6,9,1,2,-4,0,-2],[5.2,1,.6,8,6,-3,0,-1,1,-5]]);
        gesto.smile=janela(t,4.5,4.98,5.62,6);
      } else if (nome==='mercado') {
        corpo([[0,.7,1,5,2,0,0,0,1,1],[.93,1,.5,8,3,2,-1,1,0,-8],[2.17,1,.8,-4,1,-1,3,0,1,-16],
          [2.91,1,1,7,3,2,1,0,4,-8],[3.53,-.35,1,-8,-2,3,1,2,-3,0],[4.22,-1,1,-6,-3,1,0,-3,0,1],[5,0,0,7,0,0,0,-4,-6,-1]]);
        gesto.tail=janela(t,3.35,3.87,4.2,4.61)*-13;
        gesto.smile=janela(t,4.3,4.85,5.41,6);
      } else if (nome==='casa') {
        corpo([[0,-.8,0,-7,-3,0,-2,-12,0,0],[1.32,-1,0,-9,-5,-3,-10,-20,0,1],[2.3,1,.4,6,1,2,2,0,6,-3],
          [2.96,-1,.2,-8,-3,1,2,0,-1,0],[3.71,1,.9,11,4,1,0,0,-2,1],[4.48,-1,.4,-8,-4,-1,0,-9,1,1],[5.2,-1,0,-7,-3,-2,-3,-11,0,0]]);
        gesto.smile=janela(t,4.2,4.69,5.55,6);
      } else if (nome==='arvore') {
        corpo([[0,0,.8,1,0,0,9,2,-9,2],[1.2,-.55,.6,-6,0,0,9,1,-9,1],[1.96,.6,.7,3,0,0,10,1,-10,1],
          [2.94,0,.8,12,2,4,13,3,-11,3],[3.56,0,.9,15,2,6,11,1,-12,2],[4.07,0,-1,-6,0,-5,12,0,-12,-4],[5.1,0,0,3,0,0,11,-1,-11,-1]]);
        // Ao rodar o livro, troca a pega das margens longas para as curtas.
        const volta=janela(t,4.13,4.44,4.58,4.91);
        gesto.lx+=5*volta;gesto.rx-=5*volta;
        gesto.ly+=4*volta;gesto.ry+=4*volta;
        gesto.blink=janela(t,1.8,2.7,3.72,3.99);
        gesto.smile=janela(t,4.5,4.92,5.52,5.94);
      } else {
        const mexer=janela(t,.36,.78,3.2,3.67), onda=seno(t*8)*mexer;
        corpo([[0,-.5,.7,-5,0,0,7,0,-12,-2],[1.25,.25,1,3,0,1,11,1,-14,-10],[3.18,0,1,-2,0,0,10,1,-15,-11],
          [3.65,0,-1,-7,-3,-6,4,-4,-3,-12],[4.5,-.4,-1,6,1,3,4,-3,-7,0],[5.17,0,0,5,0,0,7,0,-9,1]]);
        gesto.rx+=7*onda; gesto.ry+=mexer*2.7*Math.cos(t*8); gesto.roll+=onda*3;
        gesto.blink=janela(t,3.34,3.57,3.92,4.18);gesto.smile=janela(t,4.42,4.91,5.47,6);
      }
      for(const k of Object.keys(gesto)) gesto[k]*=ativo;
      gesto.gx+=direcao*(1-ativo);
      gesto.roll+=marcha*4;
      gesto.ly+=marcha*3;
      gesto.ry-=marcha*3;
      gesto.dispor=apoios=>dispor(apoios,t,marcha,mostrar,visivel,alvos);
      if(!window.PNOlhar?.cena(art,gesto))gesto.dispor({
        e:[9,66],d:[91,66],nariz:[49,43],peito:[50,66],cabeca:[69,18],graus:0
      });
    }
    function terminar(pousar) {
      delete nv.dataset.rotina; delete nv.dataset.fase;
      window.PNOlhar?.cena(art,null);
      if(pousar && props.animate) {
        const fim=props.animate([{transform:'none'},{transform:'translateY(16%) scale(.94)',opacity:0}],{duration:150,easing:'ease-out',fill:'forwards'});
        fim.finished.then(()=>props.remove(),()=>props.remove());
      } else props.remove();
    }
    return {desenhar,terminar,fase};
  }
  window.PNRotinas={escolher,criar};
})();
