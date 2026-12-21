/* Tüccar Meydanı: boss sonrası açılan güvenli pazar haritası. Savaş yok.
   Nesneler props3d.js ile aynı yaklaşımla (gradyan + yumuşak gölge, piksel art değil) çizilir.
   NPC modelleri kullanıcının gönderdiği görsellerdir (js/npcimg.js). */
(function(){
const D=window.D,L=window.L,{iso,dist}=window.ISO;
const HN=30,HB=2.2,S=(window.MOB&&MOB.on)?1:2;                     // hub 30x30 karo, kenar şeridi 2.2 yürünemez
const hex=h=>{h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const css=(c,a)=>'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+(a==null?1:a)+')';
const lit=(c,t)=>css(mix(c,[255,245,220],t)),dk=(c,t)=>css(mix(c,[8,6,18],t));
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function mk(w,h){const c=document.createElement('canvas');c.width=w*S;c.height=h*S;const x=c.getContext('2d');x.scale(S,S);x.lineJoin='round';x.lineCap='round';return[c,x];}
function shadow(x,bx,by,rx,ry,a){x.save();x.translate(bx+rx*.25,by+1);x.scale(1,ry/rx);const g=x.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,'rgba(0,0,0,'+(a||.5)+')');g.addColorStop(.6,'rgba(0,0,0,'+(a||.5)*.5+')');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,rx,0,7);x.fill();x.restore();}
function poly(x,pts,fill,stroke){x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=fill;x.fill();if(stroke){x.strokeStyle=stroke;x.lineWidth=.9;x.stroke();}}
function ball(x,cx,cy,r,col,sq){x.save();x.translate(cx,cy);x.scale(1,sq||1);const g=x.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r*1.05);g.addColorStop(0,lit(col,.35));g.addColorStop(.45,css(col));g.addColorStop(1,dk(col,.6));x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill();x.restore();}
function cyl(x,cx,y0,y1,w0,w1,col){const g=x.createLinearGradient(cx-w0,0,cx+w0,0);g.addColorStop(0,lit(col,.28));g.addColorStop(.4,css(col));g.addColorStop(1,dk(col,.65));x.fillStyle=g;x.beginPath();x.moveTo(cx-w0,y0);x.lineTo(cx-w1,y1);x.lineTo(cx+w1,y1);x.lineTo(cx+w0,y0);x.closePath();x.fill();}
function glow(x,cx,cy,r,col,a){x.save();x.globalCompositeOperation='lighter';const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,css(col,a));g.addColorStop(1,css(col,0));x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.restore();}
function slab(x,cx,by,w,h,col){const hw=w/2,d=w*.28;poly(x,[[cx-hw,by],[cx,by+d],[cx,by+d-h],[cx-hw,by-h]],lit(col,.12),'rgba(0,0,0,.35)');poly(x,[[cx+hw,by],[cx,by+d],[cx,by+d-h],[cx+hw,by-h]],dk(col,.5),'rgba(0,0,0,.35)');poly(x,[[cx-hw,by-h],[cx,by+d-h],[cx+hw,by-h],[cx,by-d-h]],lit(col,.3),'rgba(0,0,0,.3)');}
function wood(x,x0,y0,x1,y1,w,col){col=col||hex('#6a4a2a');x.strokeStyle=dk(col,.55);x.lineWidth=w+1.6;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.strokeStyle=css(col);x.lineWidth=w;x.stroke();x.strokeStyle=lit(col,.28);x.lineWidth=Math.max(.6,w*.28);x.beginPath();x.moveTo(x0-w*.22,y0);x.lineTo(x1-w*.22,y1);x.stroke();}
const WOOD=hex('#6a4a2a'),DARK=hex('#3c2a1a');
const TH={pet:{c:hex('#a8323a'),emb:'bag'},armor:{c:hex('#3a5a9a'),emb:'helm'},weapon:{c:hex('#66723e'),emb:'swords'}};
const GOLD='#d9b66a';
function emblem(x,kind,cx,cy,s){x.save();x.translate(cx,cy);x.scale(s,s);x.fillStyle=GOLD;x.strokeStyle='rgba(60,40,10,.6)';x.lineWidth=.8;
  if(kind==='bag'){x.beginPath();x.ellipse(0,5,10,9,0,0,7);x.fill();x.stroke();poly(x,[[-4,-3],[4,-3],[6,-9],[-6,-9]],GOLD,'rgba(60,40,10,.6)');x.fillStyle='rgba(60,40,10,.7)';x.fillRect(-1.2,2,2.4,7);}
  else if(kind==='helm'){x.beginPath();x.arc(0,2,10,Math.PI,0);x.lineTo(10,12);x.lineTo(4,12);x.lineTo(4,6);x.lineTo(-4,6);x.lineTo(-4,12);x.lineTo(-10,12);x.closePath();x.fill();x.stroke();x.fillStyle='rgba(60,40,10,.7)';x.fillRect(-4,-2,8,3);}
  else{x.lineWidth=2.6;x.strokeStyle=GOLD;for(const d of[-1,1]){x.beginPath();x.moveTo(-9*d,-10);x.lineTo(9*d,10);x.stroke();}x.lineWidth=2;x.beginPath();x.moveTo(-9,6);x.lineTo(-3,2);x.moveTo(9,6);x.lineTo(3,2);x.stroke();}
  x.restore();}
/* ---- tezgah: gölgelik, arka raf, direkler, afiş, fener ve ürünler (taban = alt orta) ---- */
function stall(type){
  const W=360,H=300,bx=180,by=272,[c,x]=mk(W,H),th=TH[type],cl=th.c;x.translate(bx,by);
  shadow(x,0,0,125,30,.5);
  /* arka duvar + raflar */
  const g=x.createLinearGradient(0,-150,0,-10);g.addColorStop(0,'#1c130b');g.addColorStop(1,'#34261a');x.fillStyle=g;x.fillRect(-104,-152,208,140);
  for(const y of[-118,-82,-46])wood(x,-104,y,104,y,5,mix(WOOD,[0,0,0],.15));
  const R=rng(type.length*31+7);
  if(type==='pet'){for(let i=0;i<5;i++)ball(x,-88+i*22+R()*6,-126,9+R()*3,hex(['#c8a878','#a88858','#d8bd8c'][i%3]),.9);
    for(let i=0;i<4;i++){cyl(x,-70+i*34,-84,-100,5,5,hex('#e2d3a8'));ball(x,-70+i*34,-100,5,hex('#e2d3a8'),.5);}
    for(let i=0;i<5;i++){ball(x,-86+i*20,-52,8,hex(['#7a5aa0','#3a7a8a','#a0603a'][i%3]),1);cyl(x,-86+i*20,-52,-62,3,3,hex('#d8d0c0'));}}
  else if(type==='armor'){for(let i=0;i<4;i++){const cx=-80+i*50;x.save();x.translate(cx,-118);ball(x,0,-9,12,hex('#a9b3c0'),.9);poly(x,[[-12,-8],[12,-8],[10,2],[-10,2]],dk(hex('#8a96a6'),.2));x.restore();}
    for(let i=0;i<3;i++){const cx=-60+i*60;poly(x,[[cx-16,-80],[cx+16,-80],[cx+13,-50],[cx,-44],[cx-13,-50]],css(mix(hex('#97a2b2'),[255,255,255],.12)),'rgba(0,0,0,.45)');x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1.4;x.beginPath();x.moveTo(cx,-78);x.lineTo(cx,-48);x.stroke();}}
  else{for(let i=0;i<9;i++){const cx=-90+i*22.5,h=48+R()*16;x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=4.2;x.beginPath();x.moveTo(cx,-20);x.lineTo(cx,-20-h);x.stroke();x.strokeStyle=i%3===2?'#8a6a3a':'#cfd6de';x.lineWidth=2.6;x.beginPath();x.moveTo(cx,-34);x.lineTo(cx,-20-h);x.stroke();
      x.strokeStyle='#6a4a2a';x.lineWidth=3.2;x.beginPath();x.moveTo(cx,-20);x.lineTo(cx,-34);x.stroke();x.strokeStyle=GOLD;x.lineWidth=2;x.beginPath();x.moveTo(cx-5,-34);x.lineTo(cx+5,-34);x.stroke();}}
  /* arka direkler */
  wood(x,-108,-4,-108,-186,8);wood(x,108,-4,108,-186,8);
  /* gölgelik: eğimli kumaş */
  const top=[[-132,-146],[-104,-206],[112,-212],[140,-146]];
  let gr=x.createLinearGradient(0,-212,0,-140);gr.addColorStop(0,css(mix(cl,[255,255,255],.22)));gr.addColorStop(1,css(mix(cl,[0,0,0],.42)));
  poly(x,top,gr,'rgba(0,0,0,.45)');
  x.save();x.clip();for(let i=1;i<9;i++){const t=i/9,ax=-118+t*246,ay=-209+t*-2;x.strokeStyle='rgba(0,0,0,'+(.1+(i%2)*.1)+')';x.lineWidth=2.4;x.beginPath();x.moveTo(ax,ay);x.lineTo(-132+t*272,-146);x.stroke();}x.restore();
  /* ön saçak (dalgalı) */
  x.beginPath();x.moveTo(-132,-146);for(let i=0;i<=8;i++){const px=-132+i*34;x.quadraticCurveTo(px-17,-146+ (i%2?10:-3),px,-146+(i%2?4:14));}x.lineTo(140,-146);x.closePath();
  gr=x.createLinearGradient(0,-150,0,-124);gr.addColorStop(0,css(mix(cl,[0,0,0],.2)));gr.addColorStop(1,css(mix(cl,[0,0,0],.55)));x.fillStyle=gr;x.fill();x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=1;x.stroke();
  x.strokeStyle=GOLD;x.globalAlpha=.55;x.lineWidth=1.6;x.beginPath();x.moveTo(-124,-148);x.lineTo(136,-148);x.stroke();x.globalAlpha=1;
  emblem(x,th.emb,4,-178,1.5);
  /* ön direkler */
  wood(x,-124,6,-124,-136,7.5);wood(x,128,6,128,-136,7.5);
  /* afiş */
  wood(x,-158,6,-158,-236,6);wood(x,-176,-226,-120,-226,5);
  const bg=x.createLinearGradient(-182,0,-134,0);bg.addColorStop(0,css(mix(cl,[255,255,255],.12)));bg.addColorStop(1,css(mix(cl,[0,0,0],.45)));
  poly(x,[[-180,-222],[-136,-222],[-136,-140],[-158,-124],[-180,-140]],bg,'rgba(0,0,0,.5)');
  x.strokeStyle=GOLD;x.globalAlpha=.7;x.lineWidth=1.4;x.strokeRect(-176,-218,36,70);x.globalAlpha=1;emblem(x,th.emb,-158,-184,1.5);
  /* fener */
  x.strokeStyle='#2a1c10';x.lineWidth=1.6;x.beginPath();x.moveTo(140,-132);x.lineTo(140,-112);x.stroke();
  glow(x,140,-100,46,hex('#ffb84a'),.55);poly(x,[[133,-112],[147,-112],[145,-88],[135,-88]],'#ffd27a','#3a2410');ball(x,140,-100,4.5,hex('#fff0b0'),1);
  const o=document.createElement('canvas');o.width=c.width;o.height=c.height;o.getContext('2d').drawImage(c,0,0);
  return{c,ox:bx*S,oy:by*S};}
function table(type){
  const W=150,H=120,bx=75,by=92,[c,x]=mk(W,H);shadow(x,bx,by,56,16,.5);
  for(const[dx,dy]of[[-30,-4],[30,-4],[0,12]])wood(x,bx+dx,by+dy,bx+dx,by+dy-24,5);
  slab(x,bx,by-22,92,7,mix(WOOD,[255,255,255],.04));
  const t=by-34;
  if(type==='pet'){ball(x,bx-24,t-4,8,hex('#c8a878'),.9);cyl(x,bx+4,t+2,t-12,6,6,hex('#e2d3a8'));ball(x,bx+4,t-12,6,hex('#e2d3a8'),.5);ball(x,bx+26,t-3,7,hex('#7a5aa0'),1);}
  else if(type==='armor'){ball(x,bx-22,t-8,11,hex('#a9b3c0'),.9);poly(x,[[bx-4,t+2],[bx+30,t],[bx+26,t-14],[bx+2,t-16]],css(hex('#8a96a6')),'rgba(0,0,0,.4)');}
  else{x.strokeStyle='#cfd6de';x.lineWidth=3;x.beginPath();x.moveTo(bx-34,t+1);x.lineTo(bx+6,t-9);x.stroke();x.strokeStyle='#8a6a3a';x.lineWidth=3.4;x.beginPath();x.moveTo(bx-38,t+2);x.lineTo(bx-30,t);x.stroke();poly(x,[[bx+12,t],[bx+34,t-6],[bx+30,t-14],[bx+14,t-12]],css(hex('#b8c0ca')),'rgba(0,0,0,.4)');}
  return{c,ox:bx*S,oy:by*S};}
function crate(){const[c,x]=mk(80,80);shadow(x,40,62,32,10,.5);slab(x,40,62,46,34,mix(WOOD,[0,0,0],.1));x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1;for(const y of[-12,-24])x.strokeRect(0,0,0,0);
  x.strokeStyle='rgba(20,10,0,.45)';x.beginPath();x.moveTo(40,62+13);x.lineTo(40,62+13-34);x.moveTo(17,62-2);x.lineTo(17,62-30);x.moveTo(63,62-2);x.lineTo(63,62-30);x.stroke();return{c,ox:40*S,oy:62*S};}
function barrel(){const[c,x]=mk(70,86);shadow(x,35,72,28,9,.5);const col=hex('#7a5430');cyl(x,35,70,18,19,19,col);x.fillStyle=css(mix(col,[0,0,0],.1));x.beginPath();x.ellipse(35,70,19,6.5,0,0,Math.PI);x.fill();
  const g=x.createLinearGradient(16,0,54,0);g.addColorStop(0,lit(col,.28));g.addColorStop(.45,css(col));g.addColorStop(1,dk(col,.65));x.fillStyle=g;x.beginPath();x.moveTo(16,70);x.quadraticCurveTo(10,44,16,18);x.lineTo(54,18);x.quadraticCurveTo(60,44,54,70);x.quadraticCurveTo(35,78,16,70);x.fill();
  for(const y of[28,44,60]){x.strokeStyle='#2a2218';x.lineWidth=3;x.beginPath();x.ellipse(35,y,18.5,5.5,0,0,Math.PI);x.stroke();}
  x.fillStyle=lit(col,.12);x.beginPath();x.ellipse(35,18,19,6.5,0,0,7);x.fill();x.strokeStyle='rgba(0,0,0,.45)';x.stroke();x.fillStyle='rgba(20,10,0,.55)';x.beginPath();x.ellipse(35,18,15,4.6,0,0,7);x.fill();return{c,ox:35*S,oy:72*S};}
function chestp(){const[c,x]=mk(84,70);shadow(x,42,56,34,10,.5);slab(x,42,56,52,22,hex('#5a4026'));poly(x,[[16,34],[42,42],[68,34],[68,26],[42,18],[16,26]],lit(hex('#6a4a2a'),.1),'rgba(0,0,0,.4)');
  x.strokeStyle='#8a8a92';x.lineWidth=3;x.beginPath();x.moveTo(42,18);x.lineTo(42,56);x.stroke();ball(x,42,36,3.2,hex('#d9b66a'),1);return{c,ox:42*S,oy:56*S};}
function sacks(){const[c,x]=mk(90,70);shadow(x,45,58,34,10,.45);ball(x,32,44,17,hex('#bfa070'),.95);ball(x,62,48,14,hex('#cdb080'),.95);ball(x,46,30,14,hex('#b09062'),.95);x.strokeStyle='rgba(60,40,10,.6)';x.lineWidth=2;x.beginPath();x.moveTo(40,20);x.lineTo(52,20);x.stroke();return{c,ox:45*S,oy:58*S};}
function scrolls(){const[c,x]=mk(100,60);shadow(x,50,48,38,9,.45);for(let i=0;i<3;i++){const y=40-i*10,w=40+(i%2)*6;x.save();cyl(x,0,0,0,0,0,WOOD);x.restore();const g=x.createLinearGradient(0,y-8,0,y+8);g.addColorStop(0,'#efe0b8');g.addColorStop(1,'#a89060');x.fillStyle=g;x.beginPath();x.roundRect(50-w/2,y-7,w,14,7);x.fill();x.strokeStyle='rgba(60,40,10,.55)';x.stroke();x.strokeStyle='rgba(90,60,20,.6)';x.beginPath();x.arc(50-w/2+3,y,4,0,7);x.stroke();}return{c,ox:50*S,oy:48*S};}
function armorstand(){const[c,x]=mk(80,150);shadow(x,40,138,28,8,.5);wood(x,40,138,40,40,5);wood(x,22,138,58,138,4);poly(x,[[22,50],[58,50],[54,92],[40,100],[26,92]],css(mix(hex('#97a2b2'),[255,255,255],.1)),'rgba(0,0,0,.5)');poly(x,[[22,50],[40,50],[40,100],[26,92]],'rgba(255,255,255,.18)');ball(x,40,40,11,hex('#a9b3c0'),.95);x.fillStyle='rgba(20,20,30,.8)';x.fillRect(32,38,16,3);return{c,ox:40*S,oy:138*S};}
function shield(){const[c,x]=mk(70,100);shadow(x,35,88,26,7,.5);const col=hex('#3a5a9a');poly(x,[[10,12],[60,12],[56,54],[35,86],[14,54]],lit(col,.05),'#1a2438');poly(x,[[35,12],[60,12],[56,54],[35,86]],'rgba(0,0,0,.28)');x.strokeStyle=GOLD;x.lineWidth=2.4;x.beginPath();x.moveTo(35,22);x.lineTo(35,72);x.moveTo(20,38);x.lineTo(50,38);x.stroke();return{c,ox:35*S,oy:88*S};}
function lamp(){const[c,x]=mk(90,230);shadow(x,45,214,24,7,.5);wood(x,45,214,45,26,8);wood(x,45,40,45,40,1);wood(x,24,50,66,50,5);wood(x,24,50,24,70,3);wood(x,66,50,66,70,3);
  for(const lx of[24,66]){glow(x,lx,84,40,hex('#ffb84a'),.55);poly(x,[[lx-6,72],[lx+6,72],[lx+5,94],[lx-5,94]],'#ffd27a','#3a2410');ball(x,lx,83,4,hex('#fff0b0'),1);}return{c,ox:45*S,oy:214*S};}
function signpost(){const[c,x]=mk(80,130);shadow(x,40,116,20,6,.5);wood(x,40,116,40,24,6);poly(x,[[40,30],[76,24],[78,46],[40,52]],lit(WOOD,.1),'rgba(0,0,0,.5)');x.strokeStyle='rgba(30,16,4,.7)';x.lineWidth=1.8;x.beginPath();x.moveTo(48,38);x.lineTo(66,36);x.stroke();poly(x,[[40,56],[6,52],[4,72],[40,76]],css(mix(WOOD,[255,255,255],.04)),'rgba(0,0,0,.5)');return{c,ox:40*S,oy:116*S};}
function board(){const[c,x]=mk(170,170);shadow(x,85,150,64,14,.5);wood(x,34,150,34,50,8);wood(x,136,150,136,50,8);
  poly(x,[[22,40],[148,40],[148,112],[22,112]],'#4a3320','#1a0e06');poly(x,[[30,48],[140,48],[140,104],[30,104]],'#7a5a36');
  poly(x,[[20,34],[150,34],[146,44],[24,44]],lit(WOOD,.1),'rgba(0,0,0,.5)');x.fillStyle='rgba(70,120,50,.7)';x.beginPath();x.ellipse(60,36,24,5,0,0,7);x.fill();
  const R=rng(5);for(let i=0;i<5;i++){const px=38+i*20+R()*4,py=54+R()*18,w=14+R()*6,h=18+R()*10;poly(x,[[px,py],[px+w,py+R()*2],[px+w,py+h],[px,py+h+R()*2]],css(mix([240,228,190],[200,190,150],R())),'rgba(60,40,10,.5)');x.strokeStyle='rgba(60,40,20,.6)';x.lineWidth=1;for(let k=1;k<4;k++){x.beginPath();x.moveTo(px+2,py+k*4);x.lineTo(px+w-2,py+k*4);x.stroke();}ball(x,px+w/2,py+1.5,1.6,hex('#a02020'),1);}
  return{c,ox:85*S,oy:150*S};}
function well(){const[c,x]=mk(150,170);shadow(x,75,142,56,14,.5);
  const st=hex('#8a8a84');x.fillStyle=dk(st,.35);x.beginPath();x.ellipse(75,132,38,15,0,0,7);x.fill();cyl(x,75,132,92,38,38,st);x.fillStyle=css(mix(st,[255,255,255],.25));x.beginPath();x.ellipse(75,92,38,14,0,0,7);x.fill();x.fillStyle='#1a2a3a';x.beginPath();x.ellipse(75,92,29,10,0,0,7);x.fill();
  x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=1.2;for(let i=0;i<5;i++){x.beginPath();x.moveTo(40+i*17.5,124);x.lineTo(40+i*17.5,98);x.stroke();}x.beginPath();x.moveTo(37,114);x.lineTo(113,114);x.stroke();
  wood(x,42,100,42,30,6);wood(x,108,100,108,30,6);wood(x,38,34,112,34,5);
  poly(x,[[28,40],[75,6],[122,40],[75,50]],lit(hex('#7a5a36'),.08),'rgba(0,0,0,.5)');poly(x,[[75,6],[122,40],[75,50]],'rgba(0,0,0,.3)');
  x.strokeStyle='rgba(20,10,0,.5)';x.lineWidth=1;for(let i=1;i<6;i++){x.beginPath();x.moveTo(28+i*8,40-i*5.5);x.lineTo(75+i*1,50-i*0);x.stroke();}
  x.strokeStyle='#d8c8a0';x.lineWidth=1.4;x.beginPath();x.moveTo(75,44);x.lineTo(75,76);x.stroke();cyl(x,75,76,92,6,5,hex('#6a4a2a'));return{c,ox:75*S,oy:132*S};}
function fence(dir){const[c,x]=mk(170,100);const sx=dir==='X'?1:-1,x0=dir==='X'?18:152,y0=66,x1=x0+64*sx,y1=y0+32;
  shadow(x,(x0+x1)/2,(y0+y1)/2,70,9,.3);
  for(const k of[0,1]){const px=x0+(x1-x0)*k,py=y0+(y1-y0)*k;wood(x,px,py,px,py-34,5.5,mix(WOOD,[0,0,0],.05));}
  for(const h of[14,27])wood(x,x0,y0-h,x1,y1-h,3.6,hex('#7a5a36'));return{c,ox:x0*S,oy:y0*S};}
function rug(type,n){const[c,x]=mk(190,100);const cl=TH[type].c,bx=95,by=52;x.translate(bx,by);x.transform(32,16,-32,16,0,0);
  const w=2.7,h=1.9;x.fillStyle='rgba(0,0,0,.35)';x.fillRect(-w/2+.08,-h/2+.08,w,h);
  x.fillStyle=css(mix(cl,[0,0,0],.55));x.fillRect(-w/2,-h/2,w,h);x.fillStyle=css(mix(cl,[0,0,0],.15));x.fillRect(-w/2+.12,-h/2+.12,w-.24,h-.24);
  x.strokeStyle='rgba(217,182,106,.8)';x.lineWidth=.045;x.strokeRect(-w/2+.22,-h/2+.22,w-.44,h-.44);x.strokeStyle='rgba(217,182,106,.5)';x.lineWidth=.03;
  x.beginPath();x.moveTo(-w/2+.4,0);x.lineTo(0,-h/2+.4);x.lineTo(w/2-.4,0);x.lineTo(0,h/2-.4);x.closePath();x.stroke();x.fillStyle='rgba(217,182,106,.55)';x.beginPath();x.arc(0,0,.22,0,7);x.fill();
  x.strokeStyle='rgba(230,210,150,.7)';x.lineWidth=.03;for(let i=0;i<14;i++){const t=-h/2+.1+i*(h-.2)/13;x.beginPath();x.moveTo(-w/2,t);x.lineTo(-w/2-.1,t);x.moveTo(w/2,t);x.lineTo(w/2+.1,t);x.stroke();}
  return{c,ox:bx*S,oy:by*S};}
const MAKE={stallpet:()=>stall('pet'),stallarmor:()=>stall('armor'),stallweapon:()=>stall('weapon'),tablepet:()=>table('pet'),tablearmor:()=>table('armor'),tableweapon:()=>table('weapon'),
  crate,barrel,chestp,sacks,scrolls,armorstand,shield,lamp,signpost,board,well,fenceX:()=>fence('X'),fenceY:()=>fence('Y'),rugpet:()=>rug('pet'),rugarmor:()=>rug('armor'),rugweapon:()=>rug('weapon')};
const cache={};
function make(kind){return cache[kind]||(cache[kind]=MAKE[kind]());}
window.HUBART={make,HN,HB,kinds:Object.keys(MAKE)};

/* ---- NPC modeli (ART.npc) ---- */
const NIMG={};
window.NPCART={load(){return Promise.all(Object.keys(window.NPCIMG||{}).map(k=>new Promise(res=>{const i=new Image();i.onload=()=>{NIMG[k]=i;res();};i.onerror=res;i.src=window.NPCIMG[k];})));},
  ready:t=>!!NIMG[t],
  canvas(t){const c=document.createElement('canvas');c.width=120;c.height=180;const x=c.getContext('2d'),i=NIMG[t];if(!i)return null;
    const h=132,w=i.width*h/i.height;x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
    const g=x.createRadialGradient(60,150,2,60,150,40);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.save();x.translate(0,150);x.scale(1,.3);x.translate(0,-150);x.fillStyle=g;x.beginPath();x.arc(60,150,40,0,7);x.fill();x.restore();
    x.drawImage(i,60-w/2,150-h,w,h);return c;}};

/* ---- sahne ---- */
const P=window.World.prototype;
P.createHub=function(){
  const s=APP.save,tr=this.tier,T=window.TERRAIN,N=HN;this.N=N;
  this.hard=s.mode==='hard';this.map=Object.assign({},D.MAPS[tr],{name:'Tüccar Meydanı',sub:'Güvenli pazar',amb:'firefly'});this.portal=null;this.chests=[];this.bchests=[];
  if(C.flushGround(s)){L.save(s);this.time.delayedCall(1200,()=>UI.message('Yerde kalan boss sandığı envanterine eklendi.',4));}
  for(const k of this.bakedKeys||[])this.textures.remove(k);this.bakedKeys=[];this.baked={};
  this.dropGround();
  this.cameras.main.setBackgroundColor('#0b0a10');
  const gd=T.ground(10,N,MOB.on?2.2:1.5,4242);this.ground={x:gd.x0,y:gd.y0,w:gd.w,h:gd.h,ds:gd.ds};
  this.groundImg('groundHub',gd);
  this.blocks=[];
  const put=(kind,x,y,o)=>{o=o||{};const m=HUBART.make(kind),p=iso(x,y);
    const im=this.add.image(p.x,p.y,this.tex('h_'+kind,()=>m.c)).setOrigin(m.ox/m.c.width,m.oy/m.c.height).setScale((o.sc||1)/S).setDepth(o.flat?-80000:p.y+(o.dz||0));
    if(o.flip)im.setFlipX(true);if(o.r)this.blocks.push({x,y,r:o.r});return im;};
  const PR=window.PROPS;
  const prop=(kind,x,y,sc,solid,v)=>{const p=iso(x,y);const im=this.add.image(p.x,p.y,this.tex('p'+kind+'0_'+(v||0),()=>PR.make(kind,0,v||0))).setOrigin(PR.BX/PR.W,PR.BY/PR.H).setScale((sc||1)/PR.S).setDepth(p.y);if(solid)this.blocks.push({x,y,r:(PR.R[kind]||.5)*(sc||1)});return im;};
  /* NPC konumları (referans harita: sol=Yoldaş, üst=Ekipman, sağ=Silah) */
  const SP={pet:{x:7.8,y:22.2,label:'Yoldaş Tüccarı'},armor:{x:7.8,y:7.8,label:'Ekipman Tüccarı'},weapon:{x:22.2,y:7.8,label:'Silah Tüccarı'}};
  this.hubNpcs=SP;
  for(const t of['pet','armor','weapon']){const n=SP[t],bx=n.x-2.3,by=n.y-2.3;
    put('rug'+t,n.x+.4,n.y+.4,{flat:1});
    put('stall'+t,bx,by,{sc:.8});for(const k of[-1.5,0,1.5])this.blocks.push({x:bx+k,y:by-k,r:.85});
    put('table'+t,n.x+2.1,n.y-1.9,{r:.7});}
  /* tezgah çevresi: sandık, varil, çuval, raf, kalkan, zırh mankeni, fener */
  put('crate',5.0,24.6,{r:.5});put('crate',4.2,23.6,{r:.5});put('chestp',5.6,26.0,{r:.5});put('sacks',9.6,24.7,{r:.5});put('scrolls',10.2,20.0,{flat:0});put('barrel',3.4,20.6,{r:.4});put('chestp',9.8,23.0,{r:.4});
  put('barrel',4.6,6.4,{r:.4});put('barrel',3.6,7.9,{r:.4});put('crate',10.8,5.2,{r:.5});put('armorstand',5.3,10.4,{r:.4});put('armorstand',9.3,5.0,{r:.4});put('shield',11.2,9.0,{r:.4});put('lamp',12.4,3.2,{r:.3});
  put('crate',20.2,4.4,{r:.5});put('crate',19.4,5.6,{r:.5});put('barrel',25.6,9.6,{r:.4});put('barrel',26.9,10.7,{r:.4});put('barrel',27.4,8.4,{r:.4});put('crate',24.4,2.8,{r:.5});put('lamp',18.4,3.4,{r:.3});
  /* meydan nesneleri: pano (GB), kuyu (GD), tabela, fener direği, kayalar, çalılar, ağaçlar */
  this.hubBoard={x:14.4,y:25.0};put('board',14.4,25.0,{r:.9});put('barrel',17.2,25.6,{r:.4});
  put('well',26.6,14.8,{r:1.1});put('signpost',25.0,17.4,{r:.3});put('lamp',22.0,18.6,{r:.3});
  prop('rock',24.0,22.0,1.05,true,1);prop('rock',3.0,4.4,1.25,true,0);prop('rock',2.6,6.4,.9,true,2);prop('rock',20.4,2.6,.9,true,1);
  /* çitler: kenar boyunca */
  for(let i=3;i<N-4;i+=2){put('fenceX',i,N-1.4,{});}
  for(let i=1.4;i<N-3;i+=2){if(i<12||i>16)put('fenceY',N-1.6,i+1.5,{});}
  for(let i=2;i<=12;i+=2)put('fenceY',1.2,N-i-.2,{});for(let i=5;i<=11;i+=2)put('fenceX',i+8,1.2,{});
  /* NPC'ler */
  this.npcs=[];
  for(const t of['weapon','armor','pet']){const n=SP[t],p=iso(n.x,n.y);const o={type:t,x:n.x,y:n.y,label:n.label};
    if(t!=='pet')o.stock=L.hubShop(s,t).stock;
    o.img=this.add.image(p.x,p.y,this.tex('npc'+t,()=>ART.npc(t))).setOrigin(.5,150/180).setDepth(p.y+2);
    o.name=this.add.text(p.x,p.y-158,n.label,{fontFamily:'Georgia',fontSize:'13px',color:'#ffd877',stroke:'#000',strokeThickness:3}).setOrigin(.5).setDepth(90000);
    this.blocks.push({x:n.x,y:n.y,r:.45});this.npcs.push(o);}
  /* bölge çıkışı: güney tabela */
  this.hubGate={x:HN/2+4,y:HN/2+8.5};
  const gp=iso(this.hubGate.x,this.hubGate.y);this.add.text(gp.x,gp.y-100,'↩ Haritayı aç',{fontFamily:'Georgia',fontSize:'13px',color:'#9ff4ff',stroke:'#000',strokeThickness:3}).setOrigin(.5).setDepth(90000);
  put('signpost',this.hubGate.x,this.hubGate.y,{r:.3});
  const bp=iso(this.hubBoard.x,this.hubBoard.y);this.add.text(bp.x,bp.y-125,'İlan Panosu',{fontFamily:'Georgia',fontSize:'12px',color:'#ffd877',stroke:'#000',strokeThickness:3}).setOrigin(.5).setDepth(90000);
  /* oyuncu */
  if(!window.HEROCV){window.HEROCV=document.createElement('canvas');HEROCV.width=HEROCV.height=200;}
  if(!this.textures.exists('hero'))this.textures.addCanvas('hero',HEROCV);
  const st=L.stats(s);
  this.player={x:N/2,y:N/2+4.2,anim:new ANIM.Animator((s.equip.weapon||{}).cat||'dagger'),front:true,flip:false,hp:st.hp,mana:st.mana,cd:0,cds:{},face:{x:1,y:0},buffs:{},inv:1.5,poison:0,slow:0,dead:false};
  if(this.carry)Object.assign(this.player,this.carry);
  this.player.img=this.add.image(0,0,'hero').setOrigin(.5,160/200);
  this.player.shadow=this.add.ellipse(0,0,34,14,0x000000,.45);
  this.player.aura=this.add.image(0,0,this.tex('aura',()=>ART.dot(48,'rgba(255,190,90,.35)'))).setBlendMode('ADD');
  this.fxg=this.add.graphics().setDepth(-50000);this.fxInit();this.petInit();this.bars=this.add.graphics().setDepth(95000);
  this.enemies=[];this.shots=[];this.drops=[];this.zones=[];this.hazards=[];this.arcs=[];this.pool=[];this.textPool=[];
  this.keys=this.input.keyboard.addKeys('W,A,S,D,SHIFT');
  this.input.mouse&&this.input.mouse.disableContextMenu();
  this.input.on('pointerdown',p=>{SND.init();if(p.rightButtonDown())this.secondary();});
  this.input.keyboard.on('keydown',e=>window.UI.key(e));
  this.cameras.main.setZoom(MOB.on?MOB.zoom:1);
  this.makeAmbient();this.makeDark();
  this.scale.on('resize',this.makeDark,this);this.events.once('shutdown',()=>this.scale.off('resize',this.makeDark,this));
  this.cameras.main.setBounds(this.ground.x-40,this.ground.y-40,this.ground.w*this.ground.ds+80,this.ground.h*this.ground.ds+80);
  const p=iso(this.player.x,this.player.y);this.cameras.main.centerOn(p.x,p.y);this.cameras.main.startFollow(this.player.img,false,.09,.09,0,20);
  this.waveList=[[]];this.wave=-1;this.queue=[];this.waveTimer=null;this.boss=null;this.cleared=true;
  UI.message('Tüccar Meydanı — F ile tüccarlarla konuş, güneydeki tabelayla haritayı aç',4);this.drawHero(0);SND.music(this.tier,false);UI.hud(true);
};
P.hubTick=function(time){for(const n of this.npcs||[]){if(n.img)n.img.setScale(1,1+Math.sin(time/700+n.x)*.012);}};
})();
