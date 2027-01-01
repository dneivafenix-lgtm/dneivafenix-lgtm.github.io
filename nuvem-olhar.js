// Nuvem de feltro · movimentos, olhar e pálpebras. Sem ligação ao microfone ou aos dados do diário.
(() => {
'use strict';
// A posição do boneco é calculada em milímetros virtuais no referencial da peça de feltro.
const PI=Math.PI, sin=Math.sin, cos=Math.cos, rad=PI/180, sat=x=>Math.max(0,Math.min(1,x));
function suave(t){t=sat(t);return t*t*t*(10+t*(6*t-15))}
function intervalo(t,a,b,c,d){return suave((t-a)/(b-a))*(1-suave((t-c)/(d-c)))}
function curva(t,keys){
 let i=0;
 while(i<keys.length-1 && t>keys[i+1][0])i++;
 if(i===keys.length-1)return keys[i][1];
 const a=keys[i],b=keys[i+1];
 return a[1]+(b[1]-a[1])*suave((t-a[0])/(b[0]-a[0]));
}
function piscar(t,a,d=.18){
 return intervalo(t,a,a+d*.40,a+d*.49,a+d)
}
function posicao(t,gesto,olhar=[0,0],reducao=false){
 let pitch=0,yaw=0,roll=0,shift=0,bob=0,z=1,blink=0,smile=0,blush=0,wide=0,tail=0,
     wave=0,sweep=0,squeeze=0,bring=0,near=0,hand=0,listen=0;
 let [gx,gy]=olhar;
 if(gesto==='ola'){
   const rise=intervalo(t,.19,.68,1.53,2.38), prep=intervalo(t,0,.2,.205,.44);
   const swing=intervalo(t,.4,.76,1.66,2.03)*sin((t-.53)*PI*3.65);
   wave=intervalo(t,.18,.63,1.77,2.32);sweep=swing;
   roll=curva(t,[[0,0],[.21,3.8],[.65,-8.6],[1.12,-4.9],[1.62,-7.2],[2.25,2.2],[2.72,0]]);
   pitch=prep*6-3*rise; yaw=-3.8*rise;
   shift=-26*rise; bob=13*prep-39*rise+sin(t*8)*3.2*rise+7*intervalo(t,1.99,2.26,2.27,2.65);
   z+=rise*.041;blink=Math.max(piscar(t,.102),piscar(t,1.91,.198));
   smile=intervalo(t,.27,.54,1.49,2.03);blush=.6*rise;
   wide=.9*rise; hand=rise*.95;gx+=intervalo(t,.3,.46,.54,.86)*.77;gy-=.4*rise;
   tail=curva(t,[[0,0],[.34,-3],[.76,8.5],[1.21,-4.8],[1.72,4],[2.21,-8],[2.58,2.7],[2.96,0]]);
 }else if(gesto==='ouvir'){
   listen=intervalo(t,.08,.72,2.2,2.95);
   const nod=intervalo(t,1.11,1.4,1.43,1.88),little=intervalo(t,1.76,1.99,2.01,2.30);
   const e=intervalo(t,.04,.32,.49,.95);
   yaw=listen*5.2;pitch=-4*listen+12*nod+5.2*little;
   roll=10.4*listen-3.2*nod-1.6*little;
   bob=-8*listen+17*nod+8*little;shift=listen*17;z+=.088*listen-.017*nod;
   blink=Math.max(piscar(t,.044),piscar(t,1.288,.216));
   wide=.85*listen;gx+=.87*e-.42*listen;gy-=.5*listen-.4*nod;
   tail=curva(t,[[0,0],[.58,-6],[1.04,2],[1.57,-1.7],[2.1,1.2],[2.65,5],[3,0]]);
   near=intervalo(t,.27,.89,2.04,2.78);
 }else if(gesto==='festa'){
   const rub=-sin((t-.24)*4*PI/1.38);
   const weight=intervalo(t,.26,.7,1.74,2.59);
   const wiggle=rub*intervalo(t,.24,.64,1.48,1.8);
   blink=intervalo(t,.32,.5,2.09,2.28);
   blush=weight; squeeze=weight;bring=intervalo(t,.33,.94,1.87,2.55);
   shift=weight*(-12+wiggle*14);
   roll=-8.5*weight+4.4*wiggle+2*intervalo(t,2.23,2.57,2.62,3);
   pitch=-6*weight; yaw=-5*weight+wiggle*3;
   z+=.051*weight;
   bob=14*weight+6*weight*cos((t-.74)*6.5)-8*intervalo(t,2.28,2.54,2.59,2.98);
   tail=3*weight+2.8*wiggle;
   gy-=.88*intervalo(t,0,.19,.35,.54);gx+=.7*wiggle;
 }else if(gesto==='livre'){
   yaw=gx*7;pitch=gy*6;roll=3.1*gx;shift=5*gx;tail=-gx*3;
   blink=Math.max(piscar(t%6.3,1.2,.19),piscar(t%6.3,5.1,.2));
 }
 const breath=reducao?0:sin(t*2*PI/3);
 if(reducao){
   pitch=yaw=roll=shift=bob=tail=gx=gy=sweep=0;z=1;
 }
 const paw=side=>{
   const salute=side===1?wave:0;
   const lift=side===-1?hand:0;
   const hear=side===1?near:0;
   const hug=bring;
   const ax=331.5+side*213,ay=398;
   const x=331.5+side*(268+salute*(52+39*sweep)+lift*40-hug*100-hear*54+breath*2);
   const y=440-salute*(162-17*sweep)-lift*26-hug*86-hear*56+3*breath;
   const zz=145+salute*55+hug*103+hear*104+lift*11;
   return [[ax,ay,79],[331.5+side*(259+salute*66+lift*22+hug*8+hear*10),420-salute*(36-15*sweep)-lift*10-hug*5-hear*4,136+salute*36+hug*81+hear*64],[x,y,zz]];
 };
 return {roll:roll*rad,pitch:pitch*rad,yaw:yaw*rad,x:shift,y:bob-6*breath,scale:z+.005*breath,
   gx,gy,blink,smile,blush,wide,tail:tail*rad,squeeze,listen,left:paw(-1),right:paw(1)};
}
function surface(x,y,scarf){
  const vol=(cx,cy,w,h)=>Math.sqrt(Math.max(0,1-((x-cx)/w)**2-((y-cy)/h)**2));
  let z=40+Math.max(112*vol(331,294,335,316),154*vol(322,263,251,154),95*vol(380,225,171,160),98*vol(332,114,141,132));
  if(scarf)z=211+16*vol(446,456,89,181);
  return [x,y,z,0,0,1,x,y];
}
// A mesma projeção do vertex shader, incluindo a margem vertical do canvas.
// Os adereços recebem posições locais, sem zoom nem a escala CSS do corpo.
function apoios(o){
  function ponto([X,Y,Z]){
    const f=sat((Y-325)/185), topo=1-f*f*(3-2*f);
    const t=-o.pitch*(.47+.53*topo), p=-o.yaw*(.55+.45*topo);
    let x=X-331.5,y=Y-315,z=Z-90;
    [y,z]=[y*cos(t)-z*sin(t),y*sin(t)+z*cos(t)];
    [x,z]=[x*cos(p)-z*sin(p),x*sin(p)+z*cos(p)];
    const k=o.scale*(1+z*.000028);
    return [(331.5+(x*cos(o.roll)-y*sin(o.roll))*k+o.x)/6.63,
      (325+(y*cos(o.roll)+x*sin(o.roll))*k+o.y)/6.63];
  }
  return {e:ponto(o.left[2]),d:ponto(o.right[2]),nariz:ponto(surface(323,273,false)),
    peito:ponto(surface(331,431,false)),cabeca:ponto(surface(459,113,false)),graus:o.roll/rad};
}
// A malha frontal segue os volumes da lã. O cachecol e os braços têm juntas próprias.
function nuvem3D(canvas,base){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'low-power'});
 if(!gl)throw Error('WebGL 2');
 const vert=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 point;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec2 uv0;
 uniform vec4 body,turn;
 uniform int part;
 out vec2 uv;
 out vec3 N;
 mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 void main(){
  vec3 p=point,n=normal;uv=uv0;
  if(part==2){
    float pull=smoothstep(368.,577.,p.y);
    p.xy=vec2(455.,392.)+rot(turn.w*pull)*(p.xy-vec2(455.,392.));
  }
  p-=vec3(331.5,315.,90.);
  float upper=1.-smoothstep(325.,510.,point.y);
  float tilt=turn.x*(.47+.53*upper);
  float pan=turn.y*(.55+.45*upper);
  p.yz=rot(-tilt)*p.yz;p.xz=rot(-pan)*p.xz;
  p.xy=rot(turn.z)*p.xy;n.xy=rot(turn.z)*n.xy;
  n.yz=rot(-tilt)*n.yz;n.xz=rot(-pan)*n.xz;
  p.xy*=body.z*(1.+p.z*.000028);
  p.xy+=body.xy;
  gl_Position=vec4(p.x/480.,-p.y/430.,-p.z/550.,1.);
  N=n;
 }`;
 const frag=`#version 300 es
 precision highp float;
 precision highp int;
 uniform sampler2D wool;
 uniform int part;
 uniform vec4 face,mood,turn;
 uniform vec3 L,R;
 in vec2 uv;
 in vec3 N;
 out vec4 color;
 const vec2 sz=vec2(663.,629.);
 float sq(float x){return x*x;}
 float oval(vec2 p,vec2 c,vec2 radius){return length((p-c)/radius);}
 float disk(float r,float rim){return 1.-smoothstep(1.-rim,1.+rim,r);}
 vec4 pel(vec2 p){return texture(wool,p/sz);}
 float shadow(vec2 p,vec3 hand){
  return exp(-sq(oval(p,hand.xy+vec2(-4.,14.),vec2(64.,60.))))*smoothstep(118.,220.,hand.z);
 }
 vec3 eye(vec3 col,vec2 xy,float side){
  vec2 q=xy-vec2(323.0+94.5*side,247.);
  // A lã mantém-se contínua até à margem oval, mesmo nos níveis de zoom mais baixos.
  float socket=length(q/vec2(65.,61.));
  if(socket>=1.)return col;
  float wide=mood.y;
  float blink=face.z;
  float r=27.8+2.35*wide;
  vec2 v=q/vec2(r,r*1.04);
  vec2 aim=face.xy*vec2(.157,.135);
  v-=aim*.64;
  float rim=length(v);
  float x=clamp(v.x,-1.,1.);
  float seam=.462-.32*x*x;
  float y0=mix(-1.22,seam,blink),y1=mix(1.16,seam,blink);
  y0+=.53*x*x*sin(blink*3.14159);
  float cut=max(v.y-y1,y0-v.y);
  float open=disk(rim,.042)*(1.-smoothstep(-.048,.048,cut))*(1.-smoothstep(.63,.91,blink));
  vec3 dark=vec3(.153,.087,.067);
  float occl=exp(-sq(rim)*.91)*(1.-blink)*.41;
  vec3 fur=col;
  vec2 lidCoord=v;
  col*=1.-occl*vec3(.67,.84,1.);
  // A pálpebra acompanha a cara. Só a íris e os reflexos seguem o olhar.
  if(mood.z>.5){
   vec2 radius=vec2(27.5,31.)+wide*vec2(1.25,1.15);
   v=(q+vec2(1.55*side,-.25))/radius-aim*.83;
   rim=length(v);
  }
  vec2 a=v-aim*.48;
  float rad=length(a);
  float z=sqrt(max(.0,1.-rim*rim));
  vec3 n=vec3(v,z);
  float fil=.015*cos(atan(a.y,a.x)*32.);
  vec3 iris=mix(vec3(.11,.062,.047),vec3(.46,.305,.212),smoothstep(.0,1.,v.y*.67+.38))+fil;
  iris=mix(vec3(.055,.032,.024),iris,smoothstep(.625,.725,rad));
  iris=mix(iris,dark,smoothstep(.86,.99,rim));
  float gloss=pow(max(0.,dot(n,normalize(vec3(-.25,-.68,.74)))),8.)*.26;
  vec2 l=vec2(-.37,-.41)+aim*.25;
  float spot=length(v-l)/.241, glint=length(v-vec2(.44,.39)-aim*.11)/.099;
  float white=disk(spot,max(.085,.6*fwidth(spot)))+.92*disk(glint,max(.16,.6*fwidth(glint)));
  iris+=gloss+vec3(.075)*pow(1.-z,2.);
  iris=mix(iris,vec3(1.,.992,.966),min(1.,white));
  if(mood.z<.5){
   col=mix(col,iris,open);
  }else{
   vec2 eyeUV=(q-vec2(.65*side,-1.7))/vec2(38.1+1.6*wide,33.6+1.7*wide);
   float pupil=length(v-aim*.08);
   float xx=clamp(eyeUV.x,-1.,1.);
   float arch=sqrt(max(0.,1.-xx*xx));
   float seamY=(seam*r*1.04+1.7)/(33.6+1.7*wide);
   float top=mix(-arch-.012,seamY,blink);
   float bottom=mix(arch*.993+.012,seamY,blink);
   // A distância radial evita o degrau dos cantos do arco quando o olho está aberto.
   float outer=length(eyeUV);
   float lids=max(max(eyeUV.y-bottom,top-eyeUV.y),abs(eyeUV.x)-1.);
   float aperture=mix(outer-1.,lids,smoothstep(.0,.22,blink));
   float fade=1.-smoothstep(.59,.89,blink);
   float edge=clamp(.65*fwidth(aperture),.023,.18);
   float area=(1.-smoothstep(-edge,edge,aperture))*fade;
   float shade=(.115*smoothstep(.70,1.05,outer)+.16*exp(-max(eyeUV.y-top,0.)*4.4));
   vec3 sclera=vec3(1.,.989,.963)-shade*vec3(.79,.90,1.);
   sclera*=1.-.058*exp(-max(pupil-1.,0.)*11.);
   vec3 glossEye=mix(sclera,iris,disk(pupil,max(.019,.63*fwidth(pupil))));
   vec3 cushion=fur*(1.-vec3(.14,.18,.21)*disk(outer/1.055,.23)*fade);
   vec3 painted=mix(cushion,glossEye,area);
   float hem=abs(outer-1.);
   float width=.021+.059*smoothstep(.01,.84,-eyeUV.y);
   float thread=max(.02,.6*fwidth(outer));
   float line=(1.-smoothstep(width-thread,width+thread,hem))*smoothstep(-.47,.56,-eyeUV.y);
   float lid=1.-smoothstep(.026,.085,abs(top-eyeUV.y)*max(.23,arch));
   lid*=1.-smoothstep(.79,1.,abs(eyeUV.x));
   line=mix(line,lid,smoothstep(.04,.40,blink));
   painted=mix(painted,vec3(.20,.112,.084),line*fade);
   col=mix(painted,col,smoothstep(.72,.96,blink));
  }
  float curve=length(vec2(max(abs(lidCoord.x)-1.,0.),lidCoord.y-seam));
  float lash=disk(curve/.181,.31)*smoothstep(.45,.84,blink);
  col*=1.-.24*disk(curve/.27,.59)*smoothstep(.6,.9,blink);
  col=mix(col,dark+vec3((pel(xy-vec2(0.,74.)).r-.83)*.6),lash);
  return mix(col,fur,smoothstep(.82,1.,socket));
 }
 vec3 expression(vec3 col,vec2 p){
   if(p.y<178.||p.y>353.||p.x<100.||p.x>556.)return col;
   // A expressão de repouso é um arco de linha de lã.
   float side=p.x<324.?-1.:1.;
   // Reconstruir apenas o arco da costura fechada com as fibras da própria testa.
   // As amostras seguem a curva e o relevo da lã, sem esticar colunas da bochecha.
   float dx=p.x-(323.+side*90.);
   float seam=272.-14.*sq(clamp(dx/32.,-1.,1.));
   float stitch=length(vec2(max(abs(dx)-29.,0.),p.y-seam));
   vec2 woolUV=p-vec2(0.,39.);
   vec3 cotton=textureLod(wool,woolUV/sz,0.).rgb;
   vec3 local=textureLod(wool,vec2(p.x,seam-23.)/sz,1.7).rgb;
   vec3 shade=textureLod(wool,woolUV/sz,2.1).rgb;
   col=mix(col,local+(cotton-shade)*.86,1.-smoothstep(10.,23.,stitch));
   col=eye(col,p,side);
   float warm=exp(-sq(oval(p,vec2(324.+side*135.,301.),vec2(40.,31.))));
   col=mix(col,vec3(1.,.45,.42),warm*(mood.x*.323+.028));
   // Boca bordada. A curva de baixo abre só no sorriso de boas-vindas.
   vec2 q=p-vec2(323.,295.);
   float s=face.w;
   if(abs(q.x)<57.&&abs(q.y)<48.){
     float f=clamp(q.x/28.,-1.,1.);
     float seam=10.4-10.4*f*f;
     float border=length(vec2(max(abs(q.x)-28.,0.),q.y-seam));
     float w=28.+s*8.;
     float h=1.-sq(clamp(q.x/w,-1.,1.));
     float sd=max(abs(q.x)-w,max((10.-s*3.1)*h-q.y,q.y-(10.+s*28.)*sqrt(h)));
     sd=max(sd,length(vec2(max(0.,abs(q.x)-w+4.),min(q.y-4.,0.)))-4.5);
     float dist=min(sd,border-.24*s);
     vec3 thread=vec3(.223,.103,.08);
     vec3 lip=mix(thread,vec3(.351,.105,.087),s)+.03*(pel(p+vec2(0.,-85.)).r-.85);
     float tongue=disk(oval(q,vec2(2.,35.),vec2(27.,13.)),.12);
     lip=mix(lip,vec3(.92,.552,.505),tongue*smoothstep(0.,2.2,(10.+s*28.)*sqrt(h)-q.y));
     col=mix(col,lip,smoothstep(.0,.28,s)*(1.-smoothstep(1.3,3.8,dist)));
   }
   return col;
 }
 float hash(vec2 p){return fract(sin(dot(p,vec2(112.9898,48.233)))*23731.875);}
 void main(){
   vec2 p=uv;vec4 outc;
   if(part==0||part==2){
    vec4 tex=pel(p);
    if(part==0){
      float y=p.y;
      float left=abs(p.x-331.5);
      if(y>352.&&y<547.){
       float edge=262.-45.*smoothstep(349.,419.,y)+29.*smoothstep(439.,493.,y)+43.*smoothstep(480.,547.,y);
       tex.a*=1.-smoothstep(edge-6.,edge+2.,left);
      }
      if(p.x>367.&&p.x<552.&&y>428.){
       float k=smoothstep(428.,455.,y)*smoothstep(394.,403.,p.x)*(1.-smoothstep(510.+.13*(y-451.),532.+.06*(y-451.),p.x));
       if(y>558.)k=max(k,smoothstep(558.,573.,y)*smoothstep(385.,399.,p.x)*(1.-smoothstep(529.,544.,p.x)));
       tex=mix(tex,pel(vec2(652.-p.x,y)),k);
       if(y>544.&&p.x>368.)tex.a*=(1.-smoothstep(543.,580.,y)*smoothstep(368.,389.,p.x));
      }
      tex.rgb=expression(tex.rgb,p);
      float shade=shadow(p,L)+shadow(p,R);
      tex.rgb*=1.-vec3(.25,.275,.327)*shade;
    }else{
      float y=p.y;
      if(y<364.)discard;
      float a=397.+.047*(y-370.)-17.*(1.-smoothstep(363.,401.,y))-20.*smoothstep(564.,616.,y);
      float b=486.+.201*(y-364.)+6.*sin((y-364.)*.018);
      if(y>550.)b+=10.*smoothstep(571.,623.,y);
      float mask=smoothstep(a-2.,a+5.,p.x)*(1.-smoothstep(b-3.,b+4.,p.x))*smoothstep(365.,393.,y);
      if(y<582.)mask*=smoothstep(.045,.127,tex.b-tex.r);
      tex.a*=mask;
    }
    outc=tex;
   }else{
     vec3 n=normalize(N);
     float lam=max(0.,dot(n,normalize(vec3(-.51,-.82,.52))));
     float directional=.457+.234*n.z+lam*.290-.118*n.y;
     float tip=smoothstep(.18,.83,p.y);
     float soft=clamp(directional+.058*tip,0.,.986);
     vec3 c=mix(vec3(.41,.279,.17),vec3(1.,.986,.93),soft);
     vec2 u=p*vec2(214.,131.);
     vec2 fuv=vec2(209.,81.)+u;
     fuv+=vec2(3.*sin(u.y*.25),3.*cos(u.x*.23));
     vec3 sample0=textureLod(wool,fuv/sz,.16).rgb;
     vec3 sample1=textureLod(wool,fuv/sz,2.4).rgb;
     float noise=hash(floor(u*1.35))-.5;
     c+=(sample0-sample1)*1.02+noise*.053;
     c*=.82+.18*smoothstep(0.,.62,p.y);
     if(part==3)c*=vec3(.895,.86,.814);
     c+=.066*pow(1.-abs(n.z),2.);
     outc=vec4(c,1.);
   }
   if(outc.a<.036)discard;
   color=vec4(outc.rgb*outc.a,outc.a);
 }`;
 const program=gl.createProgram();
 function shader(src,k){
  const s=gl.createShader(k);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);
 }
 shader(vert,gl.VERTEX_SHADER);shader(frag,gl.FRAGMENT_SHADER);gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const loc=Object.fromEntries(['body','turn','face','mood','part','L','R'].map(k=>[k,gl.getUniformLocation(program,k)]));
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,base);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 function mesh(cols,rows,fn){
   const v=gl.createVertexArray();gl.bindVertexArray(v);
   const vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
   const data=new Float32Array((cols+1)*(rows+1)*8),idx=new Uint16Array(cols*rows*6);
   gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,fn?gl.STATIC_DRAW:gl.DYNAMIC_DRAW);
   for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,32,i*12)}
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=j*(cols+1)+i,b=a+cols+1;
    idx.set([a,b,a+1,b,b+1,a+1],6*(j*cols+i));
   }
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
   function make(gen){
    gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++)data.set(gen(i/cols,j/rows),8*(j*(cols+1)+i));
    gl.bufferSubData(gl.ARRAY_BUFFER,0,data);
   }
   if(fn)make(fn);
   return (kind,gen)=>{gl.bindVertexArray(v);if(gen)make(gen);gl.uniform1i(loc.part,kind);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0)};
 }
 const torso=mesh(76,74,(u,v)=>surface(663*u,629*v,false));
 const fringe=mesh(24,33,(u,v)=>surface(365+190*u,358+271*v,true));
 const arms=[mesh(30,20),mesh(30,20)];
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),norm=a=>{let l=Math.hypot(...a)||1;return a.map(x=>x/l)};
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
 function paw([a,b,c]){
   // A secção é a mesma para todos os vértices deste anel do braço.
   let center,d,ra,rb,r,rad,ax,st;
   return (u,v)=>{
     const ang=u*PI*2;
     if(u===0){
       const t=sat((v-.30)/.40),theta=PI*.5*(sat(v/.30)+sat((v-.70)/.30)),bend=.73;
       ax=-cos(theta);st=sin(theta);
       rad=42+14.5*suave(t);
       r=st*rad;
       center=a.map((x,i)=>x+(c[i]-x)*t+(b[i]-(x+c[i])*.5)*2*bend*t*(1-t));
       d=norm(sub(c,a).map((x,i)=>x+2*bend*(1-2*t)*(b[i]-(a[i]+c[i])*.5)));
       ra=norm(cross(d,[0,0,1]));rb=norm(cross(d,ra));
     }
     const normal=norm(ra.map((x,i)=>(x*cos(ang)+rb[i]*sin(ang))*st+d[i]*(ax-.12*st)));
     const p=ra.map((x,i)=>center[i]+d[i]*ax*rad+(x*cos(ang)+rb[i]*sin(ang))*r);
     return [...p,...normal,u,v]
   };
 }
 const filled=[-1,1].map(side=>mesh(38,28,(u,v)=>{
   const a=u*2*PI,x=cos(a)*sin(v*PI),z=sin(a)*sin(v*PI),y=-cos(v*PI);
   return [331.5+side*191+75*x,451+85*y,7+54*z,x,y,z,u,v]
 }));
 return function render(o){
   gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform4f(loc.body,o.x,o.y,o.scale,0);gl.uniform4f(loc.turn,o.pitch,o.yaw,o.roll,o.tail);
   gl.uniform4f(loc.face,o.gx,o.gy,o.blink,o.smile);gl.uniform4f(loc.mood,o.blush,o.wide,1,0);
   gl.uniform3fv(loc.L,o.left[2]);gl.uniform3fv(loc.R,o.right[2]);
   filled[0](3);filled[1](3);torso(0);fringe(2);arms[0](1,paw(o.left));arms[1](1,paw(o.right));
 };
}

// A mesma superfície serve todas as representações visíveis. O desenho fica parado entre
// gestos. Os ícones, a respiração guiada e o abraço conservam a composição de origem.
const media = window.matchMedia('(prefers-reduced-motion: reduce)');
const quiet = () => media.matches || document.documentElement.hasAttribute('data-rest');
const views = new Map();
let glCanvas, paint, disabled = false, frame = 0, last = 0, filme = false;
const neutral = new Map();
const restore = (v, remove = false) => {
  v.action = ''; v.blink = null; v.dirty = true;
  v.art.removeAttribute('data-olhar');
  v.art.removeAttribute('data-gesto-vivo');
  if (remove) {
    v.observer.disconnect(); visibility?.unobserve(v.art);
    v.canvas.remove(); views.delete(v.art);
  }
};
const fail = () => {
  disabled = true;
  cancelAnimationFrame(frame); frame = 0;
  views.forEach(v => restore(v, true));
  neutral.clear(); glCanvas = null; paint = null;
};
function init(img) {
  glCanvas = document.createElement('canvas');
  glCanvas.width = 208; glCanvas.height = 186;
  glCanvas.addEventListener('webglcontextlost', fail, { once: true });
  paint = nuvem3D(glCanvas, img);
}
// O recorte do feltro ocupa 144,8% da largura da personagem. Mudar de
// superfície apenas quando o zoom passa para o patamar de detalhe seguinte.
function pixels(px) {
  const ideal=px*1.448*Math.min(3,window.devicePixelRatio || 1)*1.1;
  return [384,512,672,896,1024].find(n=>n>=ideal) || 1280;
}
function schedule(v) {
  if (v) v.dirty = true;
  if (!frame && !filme && !disabled && !document.hidden) frame = requestAnimationFrame(tick);
}
function act(v, name) {
  if (document.hidden || quiet() || v.art.dataset.mood === 'sleep') return false;
  if (v.art.hasAttribute('data-confide') && name !== 'ouvir') return false;
  // Um cumprimento atrasado não interrompe quem está a escrever ou a fazer festinhas.
  if (name === 'ola' && (v.action === 'festa' || v.action === 'ouvir' || v.listen)) return true;
  v.blink = null;
  if (v.action === name && (name === 'ouvir' || (name === 'festa' && performance.now()-v.start < 100))) return true;
  v.action = name; v.start = performance.now();
  schedule(v); return true;
}
function update(v) {
  const {art} = v, data = art.dataset;
  if (!art.isConnected) { restore(v, true); return; }
  const listen = data.mood === 'listen' || 'dictating' in data;
  const pet = 'petted' in data;
  if (data.mood === 'sleep' || 'embrace' in data || 'snuggle' in data ||
      art.classList.contains('breath') || 'held' in data || 'pose' in data ||
      data.mood === 'calm' || 'moment' in data || document.hidden) {
    restore(v);
  } else if (pet && !v.pet) act(v, 'festa');
  else if (listen && !v.listen) act(v, 'ouvir');
  else if (!listen && v.listen && v.action === 'ouvir') v.action = '';
  else if ('confide' in data && v.action !== 'ouvir') v.action = '';
  else if (data.mood === 'care' && v.action === 'ola') v.action = '';
  const blink = art.classList.contains('blink');
  if (blink && !v.shut && !quiet() && !v.action && data.mood !== 'sleep') v.blink = performance.now();
  v.shut = blink; v.listen = listen; v.pet = pet;
  schedule(v);
}
function draw(v, now) {
  const {art, img, ctx} = v, d = art.dataset, calm = quiet();
  if (!art.isConnected) { restore(v, true); return false; }
  if (!v.visible || !img.naturalWidth || !img.complete || d.mood === 'sleep' || d.mood === 'calm' ||
      'snuggle' in d || 'embrace' in d || 'moment' in d || 'pose' in d ||
      art.classList.contains('breath') || art.classList.contains('clipping')) {
    if (art.hasAttribute('data-olhar')) restore(v);
    return false;
  }
  if (!paint) init(img);
  let t = (now - v.start) / 1000;
  if (calm || t >= 3) v.action = '';
  const looking = v.action || (v.listen ? 'ouvir' : 'livre');
  if (!v.action) t = v.listen ? 2.15 : 0;
  const o = posicao(Math.max(0, t), looking, calm ? [0,0] : v.aim, calm);
  if (!v.action && !v.listen && d.mood === 'happy') {
    o.smile = 1; o.blush = .8;
  }
  if (!v.action && (d.mood === 'care' || 'confide' in d)) {
    o.blush = .4; o.roll *= .4; o.yaw *= .45;
  }
  if (!v.action && d.mood === 'think') o.gy = -.7;
  if (!v.action && d.mood === 'talk' && d.tone !== 'care' && !calm) {
    const volume = Number(art.style.getPropertyValue('--amp')) || 0;
    o.smile = .19 + Math.min(.81,volume);
  }
  if (v.blink != null) {
    const elapsed = (now - v.blink) / 1000;
    if (elapsed >= .18 || calm) v.blink = null;
    else o.blink = Math.max(o.blink,piscar(Math.max(0,elapsed),0));
  }
  if (v.pet) o.blink = Math.max(o.blink, v.action === 'festa' ? suave(t/.4) : 1);
  // A cena dá alvos ao olhar e às juntas dos braços em centésimos do corpo.
  const cena = !calm && !v.action && !v.listen && v.cena;
  if (cena) {
    o.gx=cena.gx; o.gy=cena.gy; o.yaw=cena.gx*7*rad; o.pitch=cena.gy*5*rad;
    o.roll=cena.roll*rad; o.tail=(-cena.roll*.65+cena.tail)*rad;
    o.x=cena.dx*6.63; o.y=cena.dy*6.63;
    o.smile=cena.smile; o.blush=cena.smile*.62;
    o.blink=Math.max(o.blink,cena.blink);
    for (const [mao,x,y] of [[o.left,cena.lx,cena.ly],[o.right,cena.rx,cena.ry]]) {
      mao[1][0]+=x*3; mao[1][1]+=y*3;
      mao[2][0]+=x*6.63; mao[2][1]+=y*6.63;
    }
  }
  const simple = !cena && !v.action && !v.listen && !v.pet && !o.blink && !o.gx && !o.gy && !o.smile && !o.blush;
  const large = art.classList.contains('big') || document.body.classList.contains('zoning');
  const detail = Math.max(large ? 672 : cena ? 560 : 384, v.width || pixels(art.getBoundingClientRect().width));
  // Só aliviar um gesto que esteja a perder fotogramas. No fim, repor o detalhe completo.
  if (!v.action) { v.late = false; v.step = 0; }
  else {
    if (v.step && now - v.step > 54) v.late = true;
    v.step = now;
  }
  const w = v.late ? Math.min(detail,672) : detail;
  const h = Math.round(w * 502/560);
  let source = neutral.get(w);
  if (!simple || !source) {
    if (glCanvas.width !== w) { glCanvas.width=w; glCanvas.height=h; }
    paint(o);
    source = glCanvas;
    if (simple) {
      const copy = document.createElement('canvas');
      copy.width = w; copy.height = h;
      copy.getContext('2d').drawImage(source,0,0); neutral.set(w,copy);
      if (neutral.size>3) neutral.delete(neutral.keys().next().value);
    }
  }
  if (v.canvas.width !== w) { v.canvas.width=w; v.canvas.height=h; }
  ctx.globalCompositeOperation = 'copy';
  const copyStart = performance.now();
  ctx.drawImage(source,0,0);
  // A cópia WebGL → 2D também pode bloquear a escrita, mesmo a 30 fps.
  if (v.action && performance.now()-copyStart > 23) v.late = true;
  if (cena) cena.dispor?.(apoios(o));
  if (!art.hasAttribute('data-olhar')) art.setAttribute('data-olhar','');
  if ((d.gestoVivo || '') !== v.action) {
    if (v.action) d.gestoVivo = v.action; else delete d.gestoVivo;
  }
  v.dirty = false;
  return !!v.action || v.blink != null;
}
function tick(now) {
  frame = 0;
  if (document.hidden || disabled || filme) return;
  if (last && now-last < 32) { schedule(); return; }
  last = now;
  try {
    for (const v of views.values()) {
      if (!v.art.isConnected) { restore(v,true); continue; }
      if ((v.dirty || v.action || v.blink != null) && draw(v,now)) schedule();
    }
  } catch { fail(); }
}
const visibility = window.IntersectionObserver && new IntersectionObserver(entries => {
  for (const e of entries) {
    const v = views.get(e.target); if (!v) continue;
    v.visible = e.isIntersecting;
    if (v.visible) update(v);
    else if (!v.art.isConnected) restore(v, true);
    else restore(v);
  }
});
function ligar(art) {
  if (disabled || views.has(art) || !art.classList.contains('felt')) return;
  const img = art.querySelector('.nvimg'), canvas = document.createElement('canvas');
  canvas.className = 'nvOlhar'; canvas.setAttribute('aria-hidden','true');
  canvas.width = 208; canvas.height = 186;
  const ctx=canvas.getContext('2d'); if (!ctx) return;
  const v = { art, img, canvas, ctx, action:'', start:0, blink:null, aim:[0,0], dirty:true, visible:!visibility };
  v.observer = new MutationObserver(() => update(v));
  v.observer.observe(art,{attributes:true,attributeFilter:['class','data-mood','data-pose','data-expression',
    'data-moment','data-dictating','data-confide','data-petted','data-held','data-embrace','data-snuggle','data-tone']});
  views.set(art,v);
  art.querySelector('.nvgest').append(canvas);
  if (!img.complete) img.addEventListener('load', () => { if (views.has(art)) schedule(v); }, {once:true});
  visibility?.observe(art);
  schedule(v);
}
const refresh=()=>{
  cancelAnimationFrame(frame); frame=0;
  for (const v of views.values()) {
    if (!v.art.isConnected) {restore(v,true);continue;}
    v.blink=null; v.action=''; v.aim=[0,0]; schedule(v);
    v.art.removeAttribute('data-gesto-vivo');
  }
};
window.addEventListener('pn-rest',refresh);
media.addEventListener?.('change',refresh);
document.addEventListener('visibilitychange',refresh);
window.PNOlhar = {
  ligar,
  escala(art,px) {
    const v=views.get(art);
    if (!v || disabled || !(px>0)) return;
    const width=pixels(px);
    if (v.width!==width) { v.width=width; schedule(v); }
  },
  cena(art,alvos) {
    const v=views.get(art);
    if(!v || disabled)return false;
    v.cena=alvos; schedule(v);
    return v.visible && !filme && !quiet() && v.img.complete && !!v.img.naturalWidth;
  },
  // Deixar o descodificador trabalhar sozinho e guardar o aceno para a chegada à ilha.
  entrada(aberta) {
    filme = aberta;
    if (!filme) for (const v of views.values()) {
      if (v.action) v.start = performance.now();
      schedule(v);
    }
  },
  gesto(art,key) { const v=views.get(art);return !!v && !disabled && act(v,key); },
  olhar(art,x,y) {
    const v=views.get(art);if (!v || !v.visible || quiet() || document.hidden) return;
    const clamp=n=>Math.min(1,Math.max(-1,n));
    const a=clamp(x/4), b=clamp(y/6);
    if (Math.abs(v.aim[0]-a)+Math.abs(v.aim[1]-b)<.05 && (a || b)) return;
    if (v.aim[0]===a && v.aim[1]===b) return;
    v.aim=[a,b];schedule(v);
  },
  falar(art){const v=views.get(art);if(v?.visible && !quiet() && art.dataset.mood==='talk')schedule(v);},
  parar(art){const v=views.get(art);if(v){v.action='';v.blink=null;v.aim=[0,0];schedule(v);}}
};
})();
