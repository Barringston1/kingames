/* Yüksek çözünürlüklü (2x), pürüzsüz, gradyan/gölge/ışık ile çizilen harita nesneleri. Piksel art YOK:
   her nesne vektör+gradyan ile çizilir, yumuşak taban gölgesi ve sol-üstten ışık vardır. */
(function(){
const W=140,H=190,BX=70,BY=172,S=(window.MOB&&MOB.on)?1:2;
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const hex=h=>{h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const css=(c,a)=>'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+(a==null?1:a)+')';
const lit=(c,t)=>css(mix(c,[255,245,220],t)),dk=(c,t)=>css(mix(c,[8,6,18],t));
/* Tier paleti: a=ana yaprak/yüzey, b=taş, c=vurgu/parıltı */
const PAL=[['#3f8f2e','#8b8478','#ffd36b'],['#4a8a5a','#7a7f8a','#6ee0ff'],['#8a5a2e','#8a7a62','#ff5a3a'],['#4a3a36','#6a5a58','#ff7a2a'],['#5a8fb0','#8a96ac','#9fe8ff'],
 ['#2f6a55','#9aa8b8','#bfeaff'],['#4a4a3a','#6a6a6e','#9fffb0'],['#6a2a22','#5a3a34','#ff5a22'],['#6a6f86','#a09aa8','#d8c8ff'],['#3a2d55','#4a3d66','#d080ff']];
function mk(w,h){w=w||W;h=h||H;const c=document.createElement('canvas');c.width=w*S;c.height=h*S;const x=c.getContext('2d');x.scale(S,S);x.lineJoin='round';x.lineCap='round';return[c,x];}
function shadow(x,rx,ry,a){x.save();x.translate(BX+rx*.35,BY+2);x.scale(1,ry/rx);const g=x.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,'rgba(0,0,0,'+(a||.5)+')');g.addColorStop(.6,'rgba(0,0,0,'+(a||.5)*.55+')');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,rx,0,7);x.fill();x.restore();}
function ball(x,cx,cy,r,col,sq){x.save();x.translate(cx,cy);x.scale(1,sq||1);const g=x.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r*1.05);g.addColorStop(0,lit(col,.35));g.addColorStop(.45,css(col));g.addColorStop(1,dk(col,.62));x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill();x.restore();}
function cyl(x,cx,y0,y1,w0,w1,col){const g=x.createLinearGradient(cx-w0,0,cx+w0,0);g.addColorStop(0,lit(col,.28));g.addColorStop(.4,css(col));g.addColorStop(1,dk(col,.65));x.fillStyle=g;x.beginPath();x.moveTo(cx-w0,y0);x.lineTo(cx-w1,y1);x.lineTo(cx+w1,y1);x.lineTo(cx+w0,y0);x.closePath();x.fill();}
function poly(x,pts,fill,stroke){x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=fill;x.fill();if(stroke){x.strokeStyle=stroke;x.lineWidth=.8;x.stroke();}}
function glow(x,cx,cy,r,col,a){x.save();x.globalCompositeOperation='lighter';const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,css(col,a));g.addColorStop(1,css(col,0));x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.restore();}
function slab(x,cx,by,w,h,col){ // yan yüzleri ışıklı izometrik blok
  const hw=w/2,d=w*.28;poly(x,[[cx-hw,by],[cx,by+d],[cx,by+d-h],[cx-hw,by-h]],lit(col,.12));poly(x,[[cx+hw,by],[cx,by+d],[cx,by+d-h],[cx+hw,by-h]],dk(col,.5));poly(x,[[cx-hw,by-h],[cx,by+d-h],[cx+hw,by-h],[cx,by-d-h+d*0]],lit(col,.3));}
function rockShape(x,cx,by,w,h,col,R){const n=9,pts=[];for(let i=0;i<n;i++){const a=i/n*6.283,rr=.8+R()*.35;pts.push([cx+Math.cos(a)*w*.5*rr,by-h*.45+Math.sin(a)*h*.5*rr*(Math.sin(a)>0?.75:1)]);}
  x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();
  const g=x.createLinearGradient(cx-w*.5,by-h,cx+w*.5,by);g.addColorStop(0,lit(col,.4));g.addColorStop(.5,css(col));g.addColorStop(1,dk(col,.7));x.fillStyle=g;x.fill();
  x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1;x.stroke();
  for(let i=0;i<5;i++){const a=pts[(R()*n)|0],b=pts[(R()*n)|0];x.strokeStyle=R()<.5?'rgba(255,255,255,.14)':'rgba(0,0,0,.28)';x.lineWidth=.9;x.beginPath();x.moveTo(a[0]*.6+cx*.4,a[1]*.6+(by-h*.45)*.4);x.lineTo(b[0]*.6+cx*.4,b[1]*.6+(by-h*.45)*.4);x.stroke();}
  x.save();x.clip();const hg=x.createRadialGradient(cx-w*.2,by-h*.8,0,cx-w*.2,by-h*.8,w*.5);hg.addColorStop(0,'rgba(255,255,255,.28)');hg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=hg;x.fillRect(0,0,W,H);x.restore();}
function crystalShard(x,cx,by,h,w,col,tilt){const t=tilt||0;const top=[cx+t,by-h],l=[cx-w,by-h*.18],r=[cx+w,by-h*.18],b=[cx+w*.15,by];
  poly(x,[top,l,b],lit(col,.25));poly(x,[top,b,r],dk(col,.35));poly(x,[top,[cx-w*.1+t*.6,by-h*.5],[cx+w*.3,by-h*.55]],lit(col,.6));
  x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=.8;x.beginPath();x.moveTo(top[0],top[1]);x.lineTo(b[0],b[1]);x.stroke();}
const K={};
K.oak=(x,p,R,v)=>{shadow(x,46,17,.5);const bark=hex('#5a3d24');cyl(x,BX,BY,BY-62,7,5,bark);
  for(let i=0;i<4;i++)ball(x,BX+(R()-.5)*30,BY-80-R()*30,22+R()*7,mix(hex(p[0]),[10,40,10],i*.07),.92);
  ball(x,BX,BY-108,26,hex(p[0]),.9);for(let i=0;i<14;i++)ball(x,BX+(R()-.5)*50,BY-70-R()*58,3+R()*3,mix(hex(p[0]),[200,255,120],.35),1);};
K.bush=(x,p,R)=>{shadow(x,30,11,.45);for(let i=0;i<5;i++)ball(x,BX+(i-2)*11+(R()-.5)*5,BY-14-R()*10,13+R()*5,mix(hex(p[0]),[10,30,10],R()*.3),.85);
  for(let i=0;i<6;i++)ball(x,BX+(R()-.5)*50,BY-12-R()*22,2.2,hex('#ffd0e0'),1);};
K.pine=(x,p,R)=>{shadow(x,40,14,.5);cyl(x,BX,BY,BY-30,5,4,hex('#4a3320'));const g=hex(p[0]);
  for(let i=0;i<5;i++){const y=BY-24-i*24,w=40-i*7;const gr=x.createLinearGradient(BX-w,0,BX+w,0);gr.addColorStop(0,lit(mix(g,[10,50,30],i*.06),.18));gr.addColorStop(.5,css(mix(g,[10,50,30],i*.06)));gr.addColorStop(1,dk(g,.6));x.fillStyle=gr;x.beginPath();x.moveTo(BX,y-34);x.lineTo(BX-w,y);x.quadraticCurveTo(BX,y+9,BX+w,y);x.closePath();x.fill();
    if(p.snow){x.fillStyle='rgba(240,250,255,.85)';x.beginPath();x.moveTo(BX,y-34);x.lineTo(BX-w*.55,y-14);x.quadraticCurveTo(BX,y-6,BX+w*.55,y-14);x.closePath();x.fill();}}};
K.dead=(x,p,R)=>{shadow(x,34,12,.45);const c=hex('#3a3128');cyl(x,BX,BY,BY-84,9,4,c);
  const br=(x0,y0,a,l,w,d)=>{const x1=x0+Math.cos(a)*l,y1=y0+Math.sin(a)*l;const g=x.createLinearGradient(x0-w,0,x0+w,0);x.strokeStyle=css(mix(hex('#3a3128'),[90,80,70],.2));x.lineWidth=w;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();if(d>0){br(x1,y1,a-.5-R()*.4,l*.7,w*.7,d-1);br(x1,y1,a+.5+R()*.4,l*.65,w*.7,d-1);}};
  br(BX,BY-60,-2.2,38,5,2);br(BX,BY-72,-.9,40,5,2);br(BX,BY-84,-1.55,28,4,2);};
K.tent=(x,p,R)=>{shadow(x,52,18,.5);const c=hex('#a8855a');poly(x,[[BX-50,BY],[BX,BY-78],[BX,BY+12]],lit(c,.22));poly(x,[[BX+50,BY],[BX,BY-78],[BX,BY+12]],dk(c,.45));
  poly(x,[[BX-12,BY+8],[BX,BY-30],[BX+14,BY+6]],'rgba(20,12,8,.9)');x.strokeStyle='#3a2616';x.lineWidth=2.4;x.beginPath();x.moveTo(BX,BY-78);x.lineTo(BX,BY-92);x.stroke();poly(x,[[BX,BY-92],[BX+20,BY-86],[BX,BY-80]],css(hex(p[2])));};
K.crystal=(x,p,R)=>{shadow(x,36,13,.5);const c=hex(p[2]);glow(x,BX,BY-30,60,c,.35);crystalShard(x,BX-18,BY-2,52,11,c,-4);crystalShard(x,BX+17,BY,44,10,mix(c,[255,255,255],.1),5);crystalShard(x,BX,BY+3,86,16,c,0);glow(x,BX,BY-60,26,c,.4);};
K.rock=(x,p,R)=>{shadow(x,44,15,.55);const c=hex(p[1]);rockShape(x,BX+8,BY-2,46,40,mix(c,[0,0,0],.12),R);rockShape(x,BX-14,BY+2,60,52,c,R);if(R()<.7)rockShape(x,BX+22,BY+3,28,22,mix(c,[255,255,255],.06),R);
  x.fillStyle='rgba(60,110,40,.45)';x.beginPath();x.ellipse(BX-24,BY-30,12,4,-.3,0,7);x.fill();};
K.cart=(x,p,R)=>{shadow(x,50,16,.5);const w=hex('#6b4a2c');slab(x,BX,BY-12,68,26,w);x.fillStyle=css(mix(hex('#c8a040'),[0,0,0],.2));for(let i=0;i<6;i++)ball(x,BX-20+i*8,BY-42,6,hex('#c8a040'),.7);
  const wl=(cx)=>{x.strokeStyle=dk(hex('#4a3320'),.2);x.lineWidth=4;x.beginPath();x.arc(cx,BY-12,17,0,7);x.stroke();x.lineWidth=1.6;for(let i=0;i<4;i++){const a=i*.785;x.beginPath();x.moveTo(cx+Math.cos(a)*17,BY-12+Math.sin(a)*17);x.lineTo(cx-Math.cos(a)*17,BY-12-Math.sin(a)*17);x.stroke();}};wl(BX-26);wl(BX+26);};
K.banner=(x,p,R)=>{shadow(x,22,8,.45);cyl(x,BX,BY,BY-120,3.5,3,hex('#3a2a1c'));const c=hex(p[2]);const g=x.createLinearGradient(BX,0,BX+34,0);g.addColorStop(0,css(mix(c,[0,0,0],.2)));g.addColorStop(1,dk(c,.5));x.fillStyle=g;x.beginPath();x.moveTo(BX+3,BY-116);x.quadraticCurveTo(BX+20,BY-108,BX+36,BY-116);x.lineTo(BX+36,BY-62);x.lineTo(BX+20,BY-72);x.lineTo(BX+3,BY-62);x.closePath();x.fill();ball(x,BX,BY-122,5,hex('#e0c060'),1);
  x.strokeStyle='rgba(255,230,160,.7)';x.lineWidth=1.4;x.beginPath();x.arc(BX+19,BY-92,8,0,7);x.stroke();};
K.spikes=(x,p,R)=>{shadow(x,40,14,.5);const c=hex('#5a4a3a');for(let i=0;i<7;i++){const cx=BX+(i-3)*10+(R()-.5)*4,h=40+R()*34;const g=x.createLinearGradient(cx-4,0,cx+4,0);g.addColorStop(0,lit(c,.3));g.addColorStop(1,dk(c,.7));x.fillStyle=g;x.beginPath();x.moveTo(cx,BY-h);x.lineTo(cx-5,BY-(i%2)*4);x.lineTo(cx+5,BY-(i%2)*4);x.closePath();x.fill();}
  rockShape(x,BX,BY+4,70,18,mix(c,[0,0,0],.2),R);};
K.bones=(x,p,R)=>{shadow(x,34,12,.4);const c=hex('#d8d0b8');for(let i=0;i<4;i++){const a=R()*3,l=24+R()*14,cx=BX+(R()-.5)*30,cy=BY-6-R()*10;x.strokeStyle=dk(c,.35);x.lineWidth=6;x.beginPath();x.moveTo(cx-Math.cos(a)*l/2,cy-Math.sin(a)*l/4);x.lineTo(cx+Math.cos(a)*l/2,cy+Math.sin(a)*l/4);x.stroke();x.strokeStyle=css(c);x.lineWidth=4;x.stroke();}
  ball(x,BX+4,BY-22,15,c,.9);x.fillStyle='rgba(20,15,10,.9)';x.beginPath();x.ellipse(BX-1,BY-24,3.4,4.2,0,0,7);x.ellipse(BX+10,BY-24,3.4,4.2,0,0,7);x.fill();x.fillRect(BX+2,BY-17,5,5);};
K.pillar=(x,p,R)=>{shadow(x,34,12,.5);const c=hex(p[1]);slab(x,BX,BY,46,12,mix(c,[0,0,0],.15));cyl(x,BX,BY-12,BY-118,14,12,c);for(let i=0;i<4;i++){x.strokeStyle='rgba(0,0,0,.2)';x.lineWidth=1;x.beginPath();x.moveTo(BX-9+i*6,BY-14);x.lineTo(BX-8+i*6,BY-116);x.stroke();}
  slab(x,BX,BY-114,44,12,mix(c,[255,255,255],.04));const g=hex(p[2]);x.save();x.globalAlpha=.55;x.strokeStyle=css(g);x.lineWidth=1.6;x.beginPath();x.moveTo(BX-6,BY-90);x.lineTo(BX+2,BY-70);x.lineTo(BX-4,BY-48);x.stroke();x.restore();};
K.column=(x,p,R)=>{K.pillar(x,p,R);const c=hex(p[1]);x.fillStyle=lit(c,.1);x.beginPath();x.moveTo(BX-14,BY-100);x.lineTo(BX-2,BY-92);x.lineTo(BX-9,BY-70);x.closePath();x.fill();};
K.brazier=(x,p,R)=>{shadow(x,28,10,.5);const c=hex('#4a3d38');cyl(x,BX,BY,BY-34,10,6,c);cyl(x,BX,BY-34,BY-46,17,11,mix(c,[255,255,255],.05));const f=hex(p[2]);glow(x,BX,BY-70,70,f,.45);
  for(let i=0;i<3;i++){const g=x.createRadialGradient(BX+(i-1)*6,BY-52,1,BX+(i-1)*6,BY-62,20);g.addColorStop(0,'rgba(255,250,200,.95)');g.addColorStop(.4,css(mix(f,[255,220,120],.4),.9));g.addColorStop(1,css(f,0));x.fillStyle=g;x.beginPath();x.moveTo(BX+(i-1)*9-9,BY-46);x.quadraticCurveTo(BX+(i-1)*9-6,BY-70-i*3,BX+(i-1)*9,BY-84+i*5);x.quadraticCurveTo(BX+(i-1)*9+8,BY-66,BX+(i-1)*9+9,BY-46);x.fill();}};
K.lava=(x,p,R)=>{ // zemine yapışık parlayan kaynak havuzu (z-sırası zemin üstü)
  const f=hex(p[2]);x.save();x.translate(BX,BY-4);x.scale(1,.42);let g=x.createRadialGradient(0,0,4,0,0,44);g.addColorStop(0,'rgba(255,240,170,1)');g.addColorStop(.35,css(mix(f,[255,200,80],.4)));g.addColorStop(.75,css(f,.95));g.addColorStop(1,'rgba(30,8,4,.0)');x.fillStyle=g;x.beginPath();for(let i=0;i<=24;i++){const a=i/24*6.283,r=38+Math.sin(i*2.1+R()*3)*6;i?x.lineTo(Math.cos(a)*r,Math.sin(a)*r):x.moveTo(r,0);}x.closePath();x.fill();x.restore();glow(x,BX,BY-6,60,f,.35);};
K.silver=(x,p,R)=>{shadow(x,46,16,.5);cyl(x,BX,BY,BY-56,7,5,hex('#6a6f7a'));const c=hex('#a8c4e4');for(let i=0;i<4;i++)ball(x,BX+(R()-.5)*30,BY-80-R()*28,20+R()*6,mix(c,[90,120,190],R()*.5),.9);ball(x,BX,BY-104,24,mix(c,[130,160,220],.2),.9);glow(x,BX,BY-90,70,hex(p[2]),.25);};
K.mushroom=(x,p,R)=>{shadow(x,36,12,.45);const caps=[['#c8404a',0,30],['#8a5ad0',-24,20],['#e0a040',22,22]];for(const[cc,dx,r]of caps){const c=hex(cc);cyl(x,BX+dx,BY,BY-r*1.2,r*.2,r*.17,hex('#e8dcc4'));x.save();x.translate(BX+dx,BY-r*1.3);x.scale(1,.7);const g=x.createRadialGradient(-r*.3,-r*.4,2,0,0,r*1.1);g.addColorStop(0,lit(c,.4));g.addColorStop(.5,css(c));g.addColorStop(1,dk(c,.6));x.fillStyle=g;x.beginPath();x.arc(0,0,r,Math.PI,0);x.quadraticCurveTo(0,r*.45,-r,0);x.fill();x.restore();for(let i=0;i<4;i++)ball(x,BX+dx+(R()-.5)*r,BY-r*1.5-R()*r*.3,2,hex('#fff0e0'),.8);}glow(x,BX,BY-30,50,hex(p[2]),.18);};
K.shrine=(x,p,R)=>{shadow(x,42,15,.5);const c=hex(p[1]);slab(x,BX,BY,64,10,mix(c,[0,0,0],.15));slab(x,BX,BY-10,46,10,c);cyl(x,BX-14,BY-20,BY-70,5,5,c);cyl(x,BX+14,BY-20,BY-70,5,5,c);slab(x,BX,BY-70,60,8,c);const g=hex(p[2]);glow(x,BX,BY-46,44,g,.5);ball(x,BX,BY-46,9,mix(g,[255,255,255],.3),1);};
K.icespike=(x,p,R)=>{shadow(x,34,12,.4);const c=hex('#a8dcf4');for(const[dx,h,w]of[[-16,56,10],[16,48,9],[0,92,15],[-30,32,7]]){crystalShard(x,BX+dx,BY+(R()*4),h,w,mix(c,[255,255,255],R()*.2),(R()-.5)*6);}glow(x,BX,BY-40,56,hex('#bfeaff'),.22);};
K.grave=(x,p,R)=>{shadow(x,30,11,.45);const c=hex('#8a8a92');x.fillStyle=css(mix(hex('#3a2a20'),[0,0,0],.2));x.beginPath();x.ellipse(BX,BY-2,28,7,0,0,7);x.fill();const g=x.createLinearGradient(BX-16,0,BX+16,0);g.addColorStop(0,lit(c,.3));g.addColorStop(.5,css(c));g.addColorStop(1,dk(c,.65));x.fillStyle=g;x.beginPath();x.moveTo(BX-15,BY-4);x.lineTo(BX-15,BY-44);x.quadraticCurveTo(BX,BY-62,BX+15,BY-44);x.lineTo(BX+15,BY-4);x.closePath();x.fill();x.strokeStyle='rgba(0,0,0,.35)';x.stroke();
  x.strokeStyle='rgba(20,20,26,.6)';x.lineWidth=2.4;x.beginPath();x.moveTo(BX,BY-46);x.lineTo(BX,BY-24);x.moveTo(BX-6,BY-38);x.lineTo(BX+6,BY-38);x.stroke();};
K.horn=(x,p,R)=>{shadow(x,40,14,.5);const c=hex('#e4d8bc');for(const s of[-1,1]){x.save();x.translate(BX+s*10,BY);x.scale(s,1);const g=x.createLinearGradient(0,0,34,0);g.addColorStop(0,dk(c,.4));g.addColorStop(.5,css(c));g.addColorStop(1,lit(c,.4));x.fillStyle=g;x.beginPath();x.moveTo(-6,0);x.quadraticCurveTo(-4,-60,24,-92);x.quadraticCurveTo(10,-56,10,0);x.closePath();x.fill();x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=1;x.stroke();x.restore();}rockShape(x,BX,BY+3,44,18,hex('#5a4a40'),R);};
K.statue=(x,p,R)=>{shadow(x,34,12,.5);const c=hex(p[1]);slab(x,BX,BY,50,18,mix(c,[0,0,0],.1));cyl(x,BX,BY-18,BY-80,13,10,c);ball(x,BX,BY-92,12,c,1);poly(x,[[BX-24,BY-74],[BX-14,BY-84],[BX-12,BY-52]],lit(c,.15));poly(x,[[BX+24,BY-74],[BX+14,BY-84],[BX+12,BY-52]],dk(c,.45));x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=2;x.beginPath();x.moveTo(BX+16,BY-80);x.lineTo(BX+16,BY-118);x.stroke();poly(x,[[BX+16,BY-130],[BX+12,BY-118],[BX+20,BY-118]],lit(c,.4));};
K.obelisk=(x,p,R)=>{shadow(x,30,11,.55);const c=hex(p[1]),g=hex(p[2]);slab(x,BX,BY,40,10,mix(c,[0,0,0],.2));const t=BY-10;poly(x,[[BX-14,t],[BX-7,t-120],[BX,t-132],[BX,t+6]],lit(c,.12));poly(x,[[BX+14,t],[BX+7,t-120],[BX,t-132],[BX,t+6]],dk(c,.55));glow(x,BX-3,t-70,50,g,.3);x.save();x.globalAlpha=.9;x.strokeStyle=css(g);x.lineWidth=1.5;for(let i=0;i<4;i++){x.beginPath();x.moveTo(BX-8,t-20-i*22);x.lineTo(BX-3,t-28-i*22);x.lineTo(BX-9,t-34-i*22);x.stroke();}x.restore();};
K.throne=(x,p,R)=>{shadow(x,48,16,.55);const c=hex('#2e2440'),g=hex(p[2]);slab(x,BX,BY,76,14,c);slab(x,BX,BY-14,56,22,mix(c,[255,255,255],.04));poly(x,[[BX-28,BY-36],[BX-22,BY-120],[BX-10,BY-104],[BX,BY-132],[BX+10,BY-104],[BX+22,BY-120],[BX+28,BY-36],[BX,BY-28]],dk(c,.05),'rgba(0,0,0,.5)');poly(x,[[BX-28,BY-36],[BX-22,BY-120],[BX-10,BY-104],[BX-4,BY-30]],lit(c,.18));glow(x,BX,BY-80,50,g,.4);ball(x,BX,BY-92,6,mix(g,[255,255,255],.4),1);};
const cache={};
function make(kind,tier,variant){const key=kind+tier+'_'+variant;if(cache[key])return cache[key];const f=K[kind]||K.rock,d=dim(kind),[c,x]=mk(d.W,d.H),p=PAL[tier%10].slice();p.snow=(tier===5||tier===4);f(x,p,rng(1234+variant*77+tier*13+kind.length*7),variant);return cache[key]=c;}
/* her nesne türü kendi tuval boyutunu (f.size=[W,H,BX,BY]) ve taban noktasını tanımlayabilir */
function dim(kind){const s=K[kind]&&K[kind].size;return s?{W:s[0],H:s[1],BX:s[2],BY:s[3]}:{W,H,BX,BY};}
/* çarpışma yarıçapı (kare cinsinden) */
const R_={oak:.8,bush:.4,tent:1.0,crystal:.75,rock:.85,cart:.95,banner:.35,spikes:.8,bones:.3,pillar:.55,brazier:.45,lava:0,silver:.8,mushroom:.6,shrine:.9,pine:.55,icespike:.6,dead:.4,grave:.5,horn:.7,column:.55,statue:.6,obelisk:.55,throne:1.0};
window.PROPS={make,dim,K,R:R_,FLAT:{},W,H,S,BX,BY,PAL,H_:{shadow,ball,cyl,poly,glow,slab,rockShape,crystalShard,hex,mix,css,lit,dk,rng}};
})();
