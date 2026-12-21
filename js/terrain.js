/* Yüksek çözünürlüklü, pürüzsüz izometrik zemin üretici.
   Karo sistemi yalnızca koordinat/yerleşim içindir; görsel piksel art değildir: gürültü tabanlı malzemeler, ışık (sol-üstten),
   bevel/gölge, parlayan çatlaklar, çatı kenarında kaya katmanları ve merkezde yükseltilmiş meydan çizilir. */
(function(G){
const PI=Math.PI;
function rng(seed){let s=(seed>>>0)||1;return()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);}
function makeNoise(seed){
  const r=rng(seed),P=new Uint8Array(512),V=new Float32Array(256);
  for(let i=0;i<256;i++){P[i]=i;V[i]=r();}
  for(let i=255;i>0;i--){const j=Math.floor(r()*(i+1)),t=P[i];P[i]=P[j];P[j]=t;}
  for(let i=0;i<256;i++)P[i+256]=P[i];
  const n=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,X=xi&255,Y=yi&255,
      a=V[P[P[X]+Y]],b=V[P[P[X+1]+Y]],c=V[P[P[X]+Y+1]],d=V[P[P[X+1]+Y+1]],u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
    return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;};
  const f=(x,y,o)=>{let t=0,a=.5,fr=1,s=0;for(let i=0;i<o;i++){t+=a*n(x*fr+i*17.3,y*fr+i*9.1);s+=a;a*=.5;fr*=2.03;}return t/s;};
  return{n,f};
}
const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255];};
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const css=(c,a)=>'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+(a===undefined?1:a)+')';

/* tema tablosu: malzeme parametreleri */
const THEMES=[
 /*0 Yeşilvadi*/{style:'grass',c1:'#2d6428',c2:'#55943a',c3:'#8a6a3e',path:1,rim:'#3b2c1c',glow:'#ffcf7a',plaza:'#8d8a80',fire:1},
 /*1 Karadamar*/{style:'paver',c1:'#66625f',c2:'#8c8782',grout:'#1f1d1c',pave:2,moss:1,rim:'#2b2826',glow:'#ffb15a',plaza:'#7d7873',fire:1},
 /*2 Kanlıbozkır*/{style:'dirt',c1:'#86592f',c2:'#bb8a52',crack:'#3d2410',rim:'#4a2f1a',glow:'#ff8a3a',plaza:'#8a6a48',fire:1},
 /*3 Külkapanı*/{style:'paver',c1:'#2b2221',c2:'#4d3a35',grout:'#0c0807',pave:2,crack:'#ff6a1a',cw:.022,rim:'#1b1210',glow:'#ff7a2a',plaza:'#4a3a36',fire:1},
 /*4 Ayışığı*/{style:'moss',c1:'#14403f',c2:'#2c7468',c3:'#2b8ca3',glow:'#7ffcff',rim:'#10282a',plaza:'#6f8a88',orb:'#9ffcff'},
 /*5 Donmuş Lanet*/{style:'snow',c1:'#c0d6ea',c2:'#f1f8ff',c3:'#8eb4d6',grout:'#7d9bb8',pave:2,rim:'#46607a',glow:'#bfe8ff',plaza:'#a7bdd0',orb:'#bfe8ff'},
 /*6 Gölge Diyarı*/{style:'paver',c1:'#2a2040',c2:'#4a3764',grout:'#0f0a19',pave:2,crack:'#a05cff',cw:.012,rim:'#150f22',glow:'#b070ff',plaza:'#54447a',orb:'#c08cff'},
 /*7 Kızıl Uçurum*/{style:'dirt',c1:'#481a18',c2:'#7c2e25',crack:'#ff5a22',cw:.02,glowcrack:1,rim:'#220b0a',glow:'#ff5a22',plaza:'#5a2a26',fire:1},
 /*8 Unutulmuş Krallık*/{style:'paver',c1:'#a38b58',c2:'#d3bb80',grout:'#6a5430',pave:1,rune:1,rim:'#5a4a2c',glow:'#7fe8ff',plaza:'#b8a272',orb:'#7fe8ff'},
 /*9 BarringstoN*/{style:'paver',c1:'#171325',c2:'#2d2142',grout:'#07050d',pave:2,crack:'#b050ff',cw:.014,rim:'#0c0916',glow:'#c060ff',plaza:'#3a2d55',orb:'#d080ff'},
 /*10 Tüccar Meydanı*/{style:'hub',hub:1,c1:'#68635a',c2:'#9b9482',grout:'#25211d',pave:2,rim:'#3b2a1a',glow:'#ffcf7a',plaza:'#8f8878',plazaR:3.3}
];

/* Zemini üretir. Dönüş: {canvas,x0,y0,ds} — x0,y0 dokunun sol-üst köşesinin oyun-piksel konumu */
function ground(tier,N,ds,seed){
  ds=ds||1.5;seed=seed||(tier*7919+13);
  const T=THEMES[tier%THEMES.length],noise=makeNoise(seed),nz2=makeNoise(seed+99),R=rng(seed+5);
  const c1=hex(T.c1),c2=hex(T.c2),c3=hex(T.c3||T.c2),grout=hex(T.grout||T.c1),crack=T.crack?hex(T.crack):null,glow=hex(T.glow);
  const thick=70,pad=44,GW=64*N,gx0=-32*N-pad,gy0=-pad-40,gx1=32*N+pad,gy1=32*N+thick+pad;
  const W=Math.ceil((gx1-gx0)/ds),H=Math.ceil((gy1-gy0)/ds);
  const gc=document.createElement('canvas');gc.width=W;gc.height=H;const g=gc.getContext('2d');
  const out=document.createElement('canvas');out.width=W;out.height=H;const x=out.getContext('2d');
  const img=g.createImageData(W,H),d=img.data,cx=N/2,cy=N/2,plazaR=T.plazaR||4.6;
  const pave=T.pave||0,style=T.style;
  const segD=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy)));return Math.hypot(px-ax-dx*t,py-ay-dy*t);};
  const hubSeg=[[.2,.8],[.2,.2],[.8,.2],[.8,.8]].map(a=>[a[0]*N,a[1]*N]);
  /* meydan: taş yollar merkezden üç tezgaha ve güneye gider; aralar ve kenarlar çim */
  const hubG=T.hub?(tx,ty)=>{let dp=99;for(const q of hubSeg)dp=Math.min(dp,segD(tx,ty,cx,cy,q[0],q[1]));
    const patch=sm(.5,.64,noise.f(tx*.17+5,ty*.17+9,3)),de=Math.min(tx,ty,N-tx,N-ty),edge=1-sm(.8,2.6,de+(noise.n(tx*.8,ty*.8)-.5)*1.6);
    return Math.max(patch*sm(2.4,4.2,dp)*sm(plazaR+.6,plazaR+1.8,Math.hypot(tx-cx,ty-cy)),edge*.95);}:null;
  for(let v=0;v<H;v++){
    const gy=gy0+(v+.5)*ds;
    for(let u=0;u<W;u++){
      const gx=gx0+(u+.5)*ds,tx=(gx/32+gy/16)/2,ty=(gy/16-gx/32)/2;
      if(tx<0||ty<0||tx>=N||ty>=N)continue;
      const i=(v*W+u)*4,ix=Math.floor(tx),iy=Math.floor(ty),fx=tx-ix,fy=ty-iy;
      const L=noise.f(tx*.09,ty*.09,3),M=noise.f(tx*.45,ty*.45,3),F=noise.n(tx*5.5,ty*5.5);
      let c=mix(c1,c2,sm(.28,.72,L*.65+M*.35));
      const th=((ix*73856093)^(iy*19349663))>>>0,tr=(th%1000)/1000;
      let lit=1,emit=0,ec=null,r2=.5;
      if(style==='grass'||style==='moss'){
        const bl=noise.n(tx*16+ty*3,ty*16-tx*3);                       // yön lekeli çim telleri
        c=mix(c,c2,sm(.5,.9,bl)*.35);lit*=.92+.16*bl+(((ix+iy)&1)?.045:-.02);
        lit*=.96+.08*M;
        if(T.path){const p=Math.abs(noise.f(tx*.075+3,ty*.075,2)-.5);if(p<.075){const e=1-p/.075,pc=mix(c3,mix(c3,[190,160,110],.4),F);c=mix(c,pc,sm(0,.8,e));lit*=.94+.12*F;}}
        if(style==='moss'){const w=noise.f(tx*.16+9,ty*.16,3);if(w>.63){const e=sm(.63,.7,w);c=mix(c,[22,92,112],e*.9);lit=lit*(1-e*.2)+e*.28*sm(.45,.9,nz2.n(tx*9,ty*9));}}
      }else if(style==='snow'){
        const dr=noise.f(tx*.2,ty*.2,4);c=mix(c3,c2,sm(.3,.7,dr));c=mix(c,c1,sm(.55,.9,M)*.5);lit*=.96+.08*F;
        const ic=noise.f(tx*.13+40,ty*.13,3);if(ic>.62){const e=sm(.62,.7,ic);c=mix(c,[150,205,238],e*.85);lit*=1+e*.1*Math.sin((tx*3+ty*2)*3+nz2.n(tx,ty)*6);}
      }else if(style==='dirt'){
        c=mix(c,c1,sm(.4,.8,M)*.5);lit*=.9+.2*F;
        const dry=noise.f(tx*.3+7,ty*.3,3);if(dry>.6)c=mix(c,mix(c2,[255,255,255],.1),sm(.6,.75,dry)*.6);
      }
      if(pave){
        const k=pave===2?2:1,px=tx*k,py=ty*k,pxi=Math.floor(px),pyi=Math.floor(py),qx=px-pxi,qy=py-pyi;
        const h2=((pxi*374761393)^(pyi*668265263))>>>0;r2=(h2%1000)/1000;
        const ed=Math.min(qx,1-qx,qy,1-qy),gw=.045,bw=.16;
        c=mix(c,mix(c1,c2,r2),.55);lit*=.88+.2*r2;
        if(style!=='snow'){c=mix(c,[c[0]*.82,c[1]*.82,c[2]*.88],noise.n(px*3.1,py*3.1)*.5);}
        if(ed<gw){const e=1-ed/gw;c=mix(c,grout,Math.min(1,e*1.4));lit*=1-.15*e;}
        else if(ed<bw){const e=1-(ed-gw)/(bw-gw);                                  // bevel: sol-üst parlak, sağ-alt koyu
          const tl=(qx<qy?qx:qy)<(1-qx<1-qy?1-qx:1-qy)?1:-1;lit*=1+tl*.22*e*e;}
        if(style==='snow')c=mix(c,[236,246,255],.35*(1-ed*2));
      }
      if(hubG){const gg0=hubG(tx,ty);if(gg0>.02){const bl=noise.n(tx*16+ty*3,ty*16-tx*3),gcol=mix([38,84,32],[92,142,54],sm(.3,.8,L*.6+bl*.4));c=mix(c,gcol,Math.min(1,gg0*1.15));lit=lit*(1-gg0)+gg0*(.9+.2*bl);}}
      if(crack){
        const rg=Math.abs(noise.f(tx*.55+21,ty*.55-8,4)-.5),cw=T.cw||.018;
        if(rg<cw*2.6){const e=1-rg/(cw*2.6);
          if(T.glow&&(T.crack&&T.cw)){emit=Math.pow(e,2.2);ec=crack;}else{c=mix(c,crack,e*.85);}}
      }
      if(T.rune){const rr=Math.abs(noise.f(tx*.9+4,ty*.9,2)-.5);if(rr<.012){c=mix(c,[88,70,40],.55);}}
      if(T.moss){const ms=noise.f(tx*.22+11,ty*.22,3);if(ms>.6){const e=sm(.6,.72,ms)*(.5+.5*F);c=mix(c,[64,96,48],e*.7);}}
      // kenar iç gölgesi (çevre ambient occlusion) + büyük ölçekli ışık havuzları
      const de=Math.min(tx,ty,N-tx,N-ty);lit*=.78+.22*sm(0,3.2,de);
      lit*=.94+.12*sm(.35,.75,noise.f(tx*.05+70,ty*.05,2));
      const dp=Math.hypot(tx-cx,ty-cy);
      if(dp<plazaR+.15&&(T.plaza)){const pc=hex(T.plaza),e=sm(plazaR+.15,plazaR-.3,dp);c=mix(c,mix(pc,mix(c1,c2,r2||.5),.25),e);lit*=.9+.2*F;}
      let r=c[0]*lit,gg=c[1]*lit,b=c[2]*lit;
      if(emit>0){r+=ec[0]*emit*1.1;gg+=ec[1]*emit*1.1;b+=ec[2]*emit*1.1;}
      d[i]=r>255?255:r;d[i+1]=gg>255?255:gg;d[i+2]=b>255?255:b;d[i+3]=255;
    }
  }
  g.putImageData(img,0,0);
  const S=1/ds,P=(tx,ty)=>[((tx-ty)*32-gx0)*S,((tx+ty)*16-gy0)*S];
  const inside=(tx,ty,m)=>tx>m&&ty>m&&tx<N-m&&ty<N-m&&Math.hypot(tx-cx,ty-cy)>plazaR+.3;
  // ---- kaya katmanlı çatı kenarı (3B kalınlık) ----
  const rim=hex(T.rim),Lp=P(0,N),Bp=P(N,N),Rp=P(N,0),th=thick*S;
  x.save();
  x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.moveTo(Lp[0]-10,Lp[1]+th*.6);x.lineTo(Bp[0],Bp[1]+th+26*S);x.lineTo(Rp[0]+10,Rp[1]+th*.6);x.lineTo(Rp[0],Rp[1]);x.lineTo(Bp[0],Bp[1]);x.lineTo(Lp[0],Lp[1]);x.closePath();x.fill();
  const face=(a,b,col1,col2)=>{const gr=x.createLinearGradient(0,Math.min(a[1],b[1]),0,Math.max(a[1],b[1])+th);gr.addColorStop(0,css(col1));gr.addColorStop(1,css(col2));
    x.fillStyle=gr;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.lineTo(b[0],b[1]+th);x.lineTo(a[0],a[1]+th);x.closePath();x.fill();
    // tabakalar
    x.save();x.clip();for(let k=0;k<9;k++){const yy=k/9;x.strokeStyle='rgba(0,0,0,'+(.18+R()*.15)+')';x.lineWidth=1+R()*1.6;x.beginPath();
      for(let s=0;s<=24;s++){const t=s/24,px=a[0]+(b[0]-a[0])*t,py=a[1]+(b[1]-a[1])*t+th*yy+(noise.n(t*14+k*3,k)-.5)*th*.12;s?x.lineTo(px,py):x.moveTo(px,py);}x.stroke();
      x.strokeStyle='rgba(255,255,255,.05)';x.beginPath();for(let s=0;s<=24;s++){const t=s/24,px=a[0]+(b[0]-a[0])*t,py=a[1]+(b[1]-a[1])*t+th*yy+2*S+(noise.n(t*14+k*3,k)-.5)*th*.12;s?x.lineTo(px,py):x.moveTo(px,py);}x.stroke();}
    for(let k=0;k<70;k++){const t=R(),yy=R();x.fillStyle='rgba(0,0,0,'+(.1+R()*.15)+')';x.beginPath();x.ellipse(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+th*yy,2+R()*6,1+R()*3,0,0,7);x.fill();}
    x.restore();};
  face(Lp,Bp,mix(rim,[255,255,255],.1),mix(rim,[0,0,0],.55));   // sol yüz (ışık alır)
  face(Bp,Rp,mix(rim,[0,0,0],.18),mix(rim,[0,0,0],.7));         // sağ yüz (gölgede)
  // kenar parlaması
  x.lineWidth=2.2;x.strokeStyle='rgba(255,255,255,.28)';x.beginPath();x.moveTo(Lp[0],Lp[1]);x.lineTo(Bp[0],Bp[1]);x.stroke();
  x.strokeStyle='rgba(255,255,255,.12)';x.beginPath();x.moveTo(Bp[0],Bp[1]);x.lineTo(Rp[0],Rp[1]);x.stroke();
  x.restore();
  x.drawImage(gc,0,0);
  // ---- zemin üstü ayrıntılar: çim tutamları, çiçek, çakıl, kar ışıltısı, kor ----
  const det=(n,fn)=>{for(let i=0;i<n;i++){const tx=R()*N,ty=R()*N;if(!inside(tx,ty,.6))continue;fn(P(tx,ty),tx,ty);}};
  if(T.style==='grass'||T.style==='moss'){
    det(N*N*2.2,(p,tx,ty)=>{const h=4+R()*8,gcol=T.style==='grass'?[40+R()*50,100+R()*70,30+R()*30]:[30+R()*30,110+R()*70,100+R()*40];
      for(let k=0;k<5;k++){const a=-1.57+(R()-.5)*1.1,ox=(k-2)*1.4*S*ds*.5;x.strokeStyle=css(gcol,.85);x.lineWidth=1.1;x.beginPath();x.moveTo(p[0]+ox,p[1]);x.quadraticCurveTo(p[0]+ox+Math.cos(a)*h*.3,p[1]+Math.sin(a)*h*.6,p[0]+ox+Math.cos(a)*h*.8,p[1]+Math.sin(a)*h);x.stroke();}});
    det(N*N*.5,(p)=>{const cols=T.style==='grass'?['#ffe36b','#ffffff','#ff9ad0','#a8c8ff']:['#9ffcff','#d8a8ff','#ffffff'],cc=cols[(R()*cols.length)|0];
      x.fillStyle=cc;x.shadowColor=T.style==='moss'?cc:'transparent';x.shadowBlur=T.style==='moss'?8:0;x.beginPath();x.arc(p[0],p[1]-3,1.5+R()*1.2,0,7);x.fill();x.shadowBlur=0;});
  }
  if(T.hub){
    det(N*N*3.2,(p,tx,ty)=>{if(hubG(tx,ty)<.55)return;const h=4+R()*8,gcol=[40+R()*50,100+R()*70,30+R()*30];
      for(let k=0;k<5;k++){const a=-1.57+(R()-.5)*1.1,ox=(k-2)*.7;x.strokeStyle=css(gcol,.85);x.lineWidth=1.1;x.beginPath();x.moveTo(p[0]+ox,p[1]);x.quadraticCurveTo(p[0]+ox+Math.cos(a)*h*.3,p[1]+Math.sin(a)*h*.6,p[0]+ox+Math.cos(a)*h*.6,p[1]+Math.sin(a)*h);x.stroke();}});
    det(N*N*.9,(p,tx,ty)=>{if(hubG(tx,ty)<.6)return;const cols=['#ffe36b','#ffffff','#c9a8ff','#a8c8ff'],cc=cols[(R()*cols.length)|0];x.fillStyle=cc;x.beginPath();x.arc(p[0],p[1]-3,1.4+R()*1.1,0,7);x.fill();});
  }
  if(T.style!=='snow'){
    det(N*N*.45,(p)=>{const r=1.4+R()*3,base=mix(c1,[130,130,130],.45+R()*.3);const gr=x.createRadialGradient(p[0]-r*.4,p[1]-r*.5,0,p[0],p[1],r*1.5);gr.addColorStop(0,css(mix(base,[255,255,255],.35)));gr.addColorStop(1,css(mix(base,[0,0,0],.4)));
      x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.ellipse(p[0]+r*.7,p[1]+r*.35,r*1.2,r*.55,0,0,7);x.fill();x.fillStyle=gr;x.beginPath();x.ellipse(p[0],p[1],r*1.2,r*.8,0,0,7);x.fill();});
  }else{
    det(N*N*1.5,(p)=>{x.fillStyle='rgba(255,255,255,'+(.4+R()*.5)+')';x.shadowColor='#cfeaff';x.shadowBlur=5;x.beginPath();x.arc(p[0],p[1],.8+R()*1.1,0,7);x.fill();x.shadowBlur=0;});
  }
  if(T.fire&&T.crack){det(N*N*.5,(p)=>{x.fillStyle='rgba(255,'+(120+R()*80|0)+',40,'+(.4+R()*.5)+')';x.shadowColor='#ff6a1a';x.shadowBlur=8;x.beginPath();x.arc(p[0],p[1],1+R()*1.4,0,7);x.fill();x.shadowBlur=0;});}
  // ---- merkez meydan: yükseltilmiş taş zemin, halkalar, tema ışığı ----
  const pc=P(cx,cy),rx=plazaR*45.25*S,ry=plazaR*22.6*S,rim2=hex(T.plaza);
  x.save();
  const lift=9*S;
  x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(pc[0]+6*S,pc[1]+lift+4*S,rx*1.02,ry*1.06,0,0,7);x.fill();
  let gr=x.createLinearGradient(0,pc[1]-ry,0,pc[1]+ry+lift);gr.addColorStop(0,css(mix(rim2,[0,0,0],.25)));gr.addColorStop(1,css(mix(rim2,[0,0,0],.7)));
  x.fillStyle=gr;x.beginPath();x.ellipse(pc[0],pc[1]+lift,rx,ry,0,0,7);x.fill();
  x.fillRect(pc[0]-rx,pc[1],rx*2,lift);
  x.fillStyle=gr;x.beginPath();x.ellipse(pc[0],pc[1]+lift,rx,ry,0,0,PI);x.lineTo(pc[0]-rx,pc[1]);x.fill();
  gr=x.createRadialGradient(pc[0]-rx*.3,pc[1]-ry*.4,rx*.1,pc[0],pc[1],rx);gr.addColorStop(0,css(mix(rim2,[255,255,255],.35)));gr.addColorStop(1,css(mix(rim2,[0,0,0],.2)));
  x.fillStyle=gr;x.beginPath();x.ellipse(pc[0],pc[1],rx,ry,0,0,7);x.fill();
  x.lineWidth=2.4;x.strokeStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(pc[0],pc[1],rx,ry,0,PI*1.02,PI*1.98);x.stroke();
  for(const[f,col,w]of[[.84,'rgba(0,0,0,.4)',2.6],[.62,'rgba(0,0,0,.35)',2.2],[.4,'rgba(0,0,0,.3)',2]]){x.lineWidth=w;x.strokeStyle=col;x.beginPath();x.ellipse(pc[0],pc[1],rx*f,ry*f,0,0,7);x.stroke();x.lineWidth=1;x.strokeStyle='rgba(255,255,255,.18)';x.beginPath();x.ellipse(pc[0],pc[1]+1.5,rx*f,ry*f,0,0,7);x.stroke();}
  for(let k=0;k<24;k++){const a=k/24*PI*2;x.strokeStyle='rgba(0,0,0,.28)';x.lineWidth=1.6;x.beginPath();x.moveTo(pc[0]+Math.cos(a)*rx*.42,pc[1]+Math.sin(a)*ry*.42);x.lineTo(pc[0]+Math.cos(a)*rx*.84,pc[1]+Math.sin(a)*ry*.84);x.stroke();}
  // merkez ışığı
  const gl=x.createRadialGradient(pc[0],pc[1],0,pc[0],pc[1],rx*.9);gl.addColorStop(0,css(glow,.75));gl.addColorStop(.35,css(glow,.28));gl.addColorStop(1,css(glow,0));
  x.save();x.translate(pc[0],pc[1]);x.scale(1,ry/rx);x.translate(-pc[0],-pc[1]);x.fillStyle=gl;x.beginPath();x.arc(pc[0],pc[1],rx*.9,0,7);x.fill();x.restore();
  if(T.hub){ // pusula gülü
    const star=(R1,R2,fill,line)=>{x.beginPath();for(let k=0;k<16;k++){const a=k/16*PI*2-PI/2,r=k%2?R2:R1*(k%4===0?1:.62);x.lineTo(pc[0]+Math.cos(a)*rx*r,pc[1]+Math.sin(a)*ry*r);}x.closePath();x.fillStyle=fill;x.fill();x.lineWidth=1.4;x.strokeStyle=line;x.stroke();};
    star(.8,.14,'rgba(201,168,92,.55)','rgba(40,28,10,.7)');star(.5,.1,'rgba(240,214,140,.7)','rgba(40,28,10,.6)');
    x.fillStyle='rgba(255,235,170,.9)';x.beginPath();x.ellipse(pc[0],pc[1],rx*.07,ry*.07,0,0,7);x.fill();
  }
  if((T.orb||!T.fire)&&!T.hub){ // rün çemberi
    x.strokeStyle=css(glow,.9);x.shadowColor=T.glow;x.shadowBlur=14;x.lineWidth=2;x.beginPath();x.ellipse(pc[0],pc[1],rx*.32,ry*.32,0,0,7);x.stroke();
    for(let k=0;k<6;k++){const a=k/6*PI*2,x1=pc[0]+Math.cos(a)*rx*.18,y1=pc[1]+Math.sin(a)*ry*.18,x2=pc[0]+Math.cos(a+1.05)*rx*.3,y2=pc[1]+Math.sin(a+1.05)*ry*.3;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();}
    x.shadowBlur=0;
  }
  x.restore();
  return{canvas:out,x0:gx0,y0:gy0,ds,w:W,h:H,theme:T,plaza:plazaR};
}
G.TERRAIN={ground,THEMES,rng,makeNoise};
})(typeof window!=='undefined'?window:globalThis);
