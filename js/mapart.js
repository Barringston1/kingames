/* Haritaya özgü ek nesneler (kamp ateşi, raylar, barikat, harabe duvar, havuz, totem...). props3d.js ile aynı çizim stili:
   gradyan + yumuşak gölge, piksel art yok. Her nesne f.size=[W,H,BX,BY] ile kendi tuvalini ve taban noktasını tanımlar. */
(function(){
const P=window.PROPS,K=P.K,{ball,cyl,poly,glow,rockShape,hex,mix,css,lit,dk}=P.H_;
const sh=(x,bx,by,rx,ry,a)=>{x.save();x.translate(bx+rx*.25,by+1);x.scale(1,ry/rx);const g=x.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,'rgba(0,0,0,'+(a||.5)+')');g.addColorStop(.6,'rgba(0,0,0,'+(a||.5)*.5+')');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,rx,0,7);x.fill();x.restore();};
const wood=(x,x0,y0,x1,y1,w,col)=>{col=col||hex('#6a4a2a');x.strokeStyle=dk(col,.55);x.lineWidth=w+1.6;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.strokeStyle=css(col);x.lineWidth=w;x.stroke();x.strokeStyle=lit(col,.25);x.lineWidth=Math.max(.6,w*.26);x.beginPath();x.moveTo(x0-w*.22,y0);x.lineTo(x1-w*.22,y1);x.stroke();};
const WOOD=hex('#6a4a2a');
const def=(name,size,r,fn,flat)=>{fn.size=size;K[name]=fn;if(r!==undefined)P.R[name]=r;if(flat)P.FLAT[name]=1;};
/* izometrik zemin düzlemi çizimi: tile koordinatları (u: +x yönü, v: +y yönü) */
const flat=(x,bx,by,fn)=>{x.save();x.translate(bx,by);x.transform(32,16,-32,16,0,0);fn();x.restore();};

/* ---- kamp ve genel ---- */
def('campfire',[110,120,55,100],.45,(x,p,R)=>{sh(x,55,100,38,12,.5);
  for(let i=0;i<9;i++){const a=i/9*6.283;ball(x,55+Math.cos(a)*22,100+Math.sin(a)*8-3,6.5,hex('#8b8478'),.8);}
  wood(x,38,94,72,84,6);wood(x,72,96,40,84,6);
  glow(x,55,70,62,hex('#ff8a2a'),.5);
  for(const[s,c,dx]of[[1,'#ff6a1a',0],[.7,'#ffb43a',-6],[.5,'#ffe27a',5]]){const g=x.createLinearGradient(0,92-46*s,0,92);g.addColorStop(0,css(hex(c),.0));g.addColorStop(.35,css(hex(c),.95));g.addColorStop(1,css(hex('#c02a0a'),.9));x.fillStyle=g;x.beginPath();x.moveTo(55+dx-13*s,92);x.quadraticCurveTo(55+dx-14*s,70-22*s,55+dx,92-50*s);x.quadraticCurveTo(55+dx+14*s,70-22*s,55+dx+13*s,92);x.closePath();x.fill();}});
def('crate',[90,90,45,74],.5,(x,p,R,v)=>{sh(x,45,74,36,11,.5);const s=(bx,by,w,h)=>{const c=mix(WOOD,[0,0,0],.08);const hw=w/2,d=w*.28;poly(x,[[bx-hw,by],[bx,by+d],[bx,by+d-h],[bx-hw,by-h]],lit(c,.12),'rgba(0,0,0,.4)');poly(x,[[bx+hw,by],[bx,by+d],[bx,by+d-h],[bx+hw,by-h]],dk(c,.5),'rgba(0,0,0,.4)');poly(x,[[bx-hw,by-h],[bx,by+d-h],[bx+hw,by-h],[bx,by-d-h]],lit(c,.32),'rgba(0,0,0,.35)');x.strokeStyle='rgba(20,10,0,.45)';x.lineWidth=1.3;x.beginPath();x.moveTo(bx-hw,by-h*.5);x.lineTo(bx,by+d-h*.5);x.lineTo(bx+hw,by-h*.5);x.moveTo(bx,by+d);x.lineTo(bx,by+d-h);x.stroke();};
  s(45,74,44,34);if(v%2)s(48,40,34,28);});
def('barrel',[70,86,35,72],.4,(x,p,R)=>{sh(x,35,72,28,9,.5);const col=hex('#7a5430');cyl(x,35,70,18,19,19,col);const g=x.createLinearGradient(16,0,54,0);g.addColorStop(0,lit(col,.28));g.addColorStop(.45,css(col));g.addColorStop(1,dk(col,.65));x.fillStyle=g;x.beginPath();x.moveTo(16,70);x.quadraticCurveTo(10,44,16,18);x.lineTo(54,18);x.quadraticCurveTo(60,44,54,70);x.quadraticCurveTo(35,78,16,70);x.fill();
  for(const y of[28,44,60]){x.strokeStyle='#2a2218';x.lineWidth=3;x.beginPath();x.ellipse(35,y,18.5,5.5,0,0,Math.PI);x.stroke();}x.fillStyle=lit(col,.12);x.beginPath();x.ellipse(35,18,19,6.5,0,0,7);x.fill();x.fillStyle='rgba(20,10,0,.55)';x.beginPath();x.ellipse(35,18,15,4.6,0,0,7);x.fill();});
def('logs',[120,90,60,76],.5,(x,p,R)=>{sh(x,60,76,44,12,.5);const c=hex('#6a4a2a');
  const lg=(cx,cy,w)=>{const g=x.createLinearGradient(0,cy-12,0,cy+12);g.addColorStop(0,lit(c,.3));g.addColorStop(.5,css(c));g.addColorStop(1,dk(c,.6));x.fillStyle=g;x.beginPath();x.roundRect(cx-w/2,cy-11,w,22,10);x.fill();x.strokeStyle='rgba(0,0,0,.4)';x.stroke();x.fillStyle=lit(c,.45);x.beginPath();x.ellipse(cx+w/2-3,cy,7,10.5,0,0,7);x.fill();x.strokeStyle='rgba(60,30,10,.7)';for(let r=3;r<9;r+=3){x.beginPath();x.ellipse(cx+w/2-3,cy,r*.65,r,0,0,7);x.stroke();}};
  lg(52,66,72);lg(70,48,64);cyl(x,92,68,34,13,12,c);x.fillStyle=lit(c,.5);x.beginPath();x.ellipse(92,34,12,5.2,0,0,7);x.fill();});
def('totem',[90,190,45,176],.4,(x,p,R,v)=>{sh(x,45,176,24,8,.5);const w=hex('#5a4026'),ac=hex(p[2]);cyl(x,45,176,24,11,9,w);
  for(const y of[150,110,70]){ball(x,45,y,12,hex('#d8d0b8'),1.1);x.fillStyle='#1a0e08';x.beginPath();x.ellipse(40,y-2,2.6,3.6,0,0,7);x.ellipse(50,y-2,2.6,3.6,0,0,7);x.fill();x.fillRect(41,y+5,8,2.4);}
  poly(x,[[22,40],[68,40],[62,66],[45,58],[28,66]],css(mix(ac,[0,0,0],.35)),'rgba(0,0,0,.5)');wood(x,24,38,66,38,4);glow(x,45,30,26,ac,.35);});
def('lantern',[60,150,30,140],.25,(x,p,R)=>{sh(x,30,140,18,6,.5);const ac=hex(p[2]);wood(x,30,140,30,28,6,mix(WOOD,[0,0,0],.1));wood(x,30,30,50,30,4);glow(x,50,50,48,ac,.55);poly(x,[[44,38],[56,38],[55,60],[45,60]],css(mix(ac,[255,255,255],.5),.9),'#2a1a0a');ball(x,50,49,4.5,mix(ac,[255,255,255],.6),1);});
def('weaponrack',[130,120,65,104],.55,(x,p,R)=>{sh(x,65,104,46,13,.5);wood(x,30,104,30,36,6);wood(x,100,104,100,36,6);wood(x,22,44,108,44,5);wood(x,26,76,104,76,4);
  for(let i=0;i<5;i++){const cx=38+i*14,t=i%2;x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=4;x.beginPath();x.moveTo(cx,86);x.lineTo(cx+2,t?22:34);x.stroke();x.strokeStyle=t?'#8a6a3a':'#cfd6de';x.lineWidth=2.4;x.stroke();if(t)poly(x,[[cx-5,28],[cx+9,26],[cx+4,38]],'#cfd6de','rgba(0,0,0,.5)');}});
def('altar',[120,130,60,112],.8,(x,p,R)=>{sh(x,60,112,48,14,.55);const st=hex(p[1]),ac=hex(p[2]);const sl=(bx,by,w,h,c)=>{const hw=w/2,d=w*.28;poly(x,[[bx-hw,by],[bx,by+d],[bx,by+d-h],[bx-hw,by-h]],lit(c,.12),'rgba(0,0,0,.4)');poly(x,[[bx+hw,by],[bx,by+d],[bx,by+d-h],[bx+hw,by-h]],dk(c,.5),'rgba(0,0,0,.4)');poly(x,[[bx-hw,by-h],[bx,by+d-h],[bx+hw,by-h],[bx,by-d-h]],lit(c,.3),'rgba(0,0,0,.35)');};
  sl(60,112,92,14,mix(st,[0,0,0],.25));sl(60,98,66,36,st);glow(x,60,56,46,ac,.5);x.strokeStyle=css(ac,.95);x.lineWidth=2.4;x.beginPath();x.moveTo(60,70);x.lineTo(60,50);x.moveTo(50,60);x.lineTo(70,60);x.stroke();ball(x,60,40,6,mix(ac,[255,255,255],.5),1);});
def('menhir',[90,180,45,166],.45,(x,p,R,v)=>{sh(x,45,166,28,9,.5);const st=hex(p[1]),ac=hex(p[2]);const pts=[[25,166],[22,70],[34,26],[52,20],[66,64],[64,166]];poly(x,pts,'#000');x.beginPath();pts.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();const g=x.createLinearGradient(22,0,68,0);g.addColorStop(0,lit(st,.35));g.addColorStop(.5,css(st));g.addColorStop(1,dk(st,.7));x.fillStyle=g;x.fill();x.strokeStyle='rgba(0,0,0,.4)';x.stroke();
  glow(x,44,90,34,ac,.45);x.strokeStyle=css(ac,.95);x.lineWidth=2.2;x.beginPath();x.moveTo(44,60);x.lineTo(44,124);x.moveTo(34,84);x.lineTo(44,72);x.lineTo(54,84);x.moveTo(36,108);x.lineTo(52,108);x.stroke();});
def('minepost',[110,150,55,138],.4,(x,p,R)=>{sh(x,55,138,40,11,.5);wood(x,26,138,26,36,8);wood(x,84,138,84,36,8);wood(x,14,40,96,40,9);wood(x,26,100,48,60,4);wood(x,84,100,62,60,4);
  const ac=hex(p[2]);x.strokeStyle='#2a1a0a';x.lineWidth=1.6;x.beginPath();x.moveTo(55,48);x.lineTo(55,62);x.stroke();glow(x,55,72,36,hex('#ffb44a'),.5);poly(x,[[49,62],[61,62],[60,82],[50,82]],'#ffd27a','#3a2410');});
def('oresack',[90,80,45,66],.5,(x,p,R)=>{sh(x,45,66,34,10,.45);ball(x,34,52,16,hex('#bfa070'),.95);ball(x,58,54,14,hex('#cdb080'),.95);ball(x,46,38,13,hex('#b09062'),.95);rockShape(x,66,66,26,20,hex('#6a6a74'),R);x.fillStyle=css(hex(p[2]),.9);for(const[a,b]of[[60,56],[68,60],[72,52]]){x.beginPath();x.arc(a,b,2.2,0,7);x.fill();}});
/* ---- uzanan parçalar (2 karelik) ---- */
def('railsX',[170,100,25,70],0,(x,p,R)=>{flat(x,25,70,()=>{for(let i=0;i<=8;i++){x.fillStyle='#4a3420';x.fillRect(i*.25-.03,-.34,.1,.68);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(i*.25+.04,-.34,.03,.68);}
  for(const v of[-.2,.2]){x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,v-.02,2,.1);x.fillStyle='#8a8f98';x.fillRect(0,v-.05,2,.065);x.fillStyle='#d0d4da';x.fillRect(0,v-.05,2,.02);}});},1);
def('railsY',[170,100,145,70],0,(x,p,R)=>{flat(x,145,70,()=>{for(let i=0;i<=8;i++){x.fillStyle='#4a3420';x.fillRect(-.34,i*.25-.03,.68,.1);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(-.34,i*.25+.04,.68,.03);}
  for(const u of[-.2,.2]){x.fillStyle='rgba(0,0,0,.4)';x.fillRect(u-.02,0,.1,2);x.fillStyle='#8a8f98';x.fillRect(u-.05,0,.065,2);x.fillStyle='#d0d4da';x.fillRect(u-.05,0,.02,2);}});},1);
const barr=(dir)=>(x,p,R)=>{const bx=dir==='X'?25:145,sx=dir==='X'?1:-1;const pt=k=>[bx+64*sx*k,70+32*k];sh(x,(pt(0)[0]+pt(1)[0])/2,(pt(0)[1]+pt(1)[1])/2,70,9,.4);
  for(let i=0;i<=4;i++){const q=pt(i/4);wood(x,q[0],q[1],q[0],q[1]-46,6.4,hex('#5a3e24'));poly(x,[[q[0]-3.6,q[1]-45],[q[0]+3.6,q[1]-45],[q[0],q[1]-60]],'#cfc8b4','rgba(0,0,0,.5)');}
  for(const h of[16,32]){const a=pt(0),b=pt(1);wood(x,a[0],a[1]-h,b[0],b[1]-h,4.6,hex('#6a4a2a'));}};
def('barricadeX',[170,110,25,76],.5,barr('X'));def('barricadeY',[170,110,145,76],.5,barr('Y'));
const wall=(dir)=>(x,p,R)=>{const st=hex(p[1]),bx=dir==='X'?25:145,sx=dir==='X'?1:-1;sh(x,bx+32*sx,86,70,9,.4);
  for(let i=0;i<5;i++){const k=i/4,q=[bx+64*sx*k,76+32*k],h=18+R()*30*(i%2?1:.6),w=26;poly(x,[[q[0]-w/2,q[1]],[q[0],q[1]+7],[q[0],q[1]+7-h],[q[0]-w/2,q[1]-h]],lit(st,.12+R()*.1),'rgba(0,0,0,.4)');poly(x,[[q[0]+w/2,q[1]],[q[0],q[1]+7],[q[0],q[1]+7-h],[q[0]+w/2,q[1]-h]],dk(st,.5),'rgba(0,0,0,.4)');poly(x,[[q[0]-w/2,q[1]-h],[q[0],q[1]+7-h],[q[0]+w/2,q[1]-h],[q[0],q[1]-7-h]],lit(st,.3),'rgba(0,0,0,.35)');}};
def('wallX',[170,120,25,84],.55,wall('X'));def('wallY',[170,120,145,84],.55,wall('Y'));
def('fallencol',[170,100,25,64],.55,(x,p,R)=>{const st=hex(p[1]);sh(x,85,80,64,10,.4);const a=[25,64],b=[135,112];x.lineCap='butt';x.strokeStyle=dk(st,.5);x.lineWidth=24;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();x.strokeStyle=css(st);x.lineWidth=20;x.stroke();x.strokeStyle=lit(st,.35);x.lineWidth=6;x.beginPath();x.moveTo(a[0],a[1]-5);x.lineTo(b[0],b[1]-5);x.stroke();
  for(let i=1;i<6;i++){const t=i/6;x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=1.2;x.beginPath();x.moveTo(a[0]+(b[0]-a[0])*t-2,a[1]+(b[1]-a[1])*t-11);x.lineTo(a[0]+(b[0]-a[0])*t+2,a[1]+(b[1]-a[1])*t+11);x.stroke();}x.fillStyle=lit(st,.25);x.beginPath();x.ellipse(a[0],a[1],8,11,.4,0,7);x.fill();x.strokeStyle='rgba(0,0,0,.4)';x.stroke();rockShape(x,b[0]+8,b[1]+4,22,12,st,R);});
/* ---- zemin düzlemi: havuz, çiçek yaması ---- */
const PONDS=['#2f6f7a','#26333a','#6a2020','#4a2a1a','#3a8fa8','#bfe4f2','#2a1f3a','#5a0f10','#3a6a80','#1d1030'];
const POOLGLOW=[0,0,0,0,'#9ff4ff',0,'#9fffb0','#ff5a22',0,'#d080ff'];
def('pond',[230,130,115,70],0,(x,p,R,v)=>{const tier=P._tier||0,w=hex(PONDS[tier%10]);flat(x,115,70,()=>{
  const rim=(r,c)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<=24;i++){const a=i/24*6.283,rr=r*(1+.1*Math.sin(a*3+v)+.06*Math.sin(a*5));x.lineTo(Math.cos(a)*rr*1.15,Math.sin(a)*rr*.85);}x.closePath();x.fill();};
  rim(1.95,'rgba(20,14,10,.45)');rim(1.78,css(mix(hex(p[1]),[0,0,0],.2)));rim(1.55,css(mix(w,[0,0,0],.45)));rim(1.4,css(w));rim(.9,css(mix(w,[255,255,255],.14)));
  x.strokeStyle=css(mix(w,[255,255,255],.5),.45);x.lineWidth=.03;for(let i=0;i<3;i++){x.beginPath();x.ellipse(-.3+i*.3,-.1+i*.15,.35-i*.06,.18,0,0,7);x.stroke();}
  if(tier===5){x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=.025;for(let i=0;i<6;i++){x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(i*1.1+v)*1.3,Math.sin(i*1.1+v)*.95);x.stroke();}}});
  if(POOLGLOW[tier%10])glow(x,115,66,70,hex(POOLGLOW[tier%10]),.28);},1);
def('flowers',[130,80,65,50],0,(x,p,R,v)=>{const cols=[['#ffe36b','#ffffff'],['#c9a8ff','#a8c8ff'],['#ff9ab0','#ffffff'],['#9fe8ff','#ffffff']][v%4];flat(x,65,40,()=>{for(let i=0;i<26;i++){const a=R()*6.283,r=Math.sqrt(R())*1.5,fx=Math.cos(a)*r,fy=Math.sin(a)*r*.8;x.strokeStyle='#2f6a24';x.lineWidth=.04;x.beginPath();x.moveTo(fx,fy);x.lineTo(fx,fy);x.stroke();}});
  for(let i=0;i<22;i++){const a=R()*6.283,r=Math.sqrt(R())*52,fx=65+Math.cos(a)*r,fy=40+Math.sin(a)*r*.5;x.strokeStyle='#3a8a2a';x.lineWidth=1.6;x.beginPath();x.moveTo(fx,fy);x.lineTo(fx,fy-5-R()*4);x.stroke();x.fillStyle=cols[i%2];x.beginPath();x.arc(fx,fy-8-R()*3,2+R()*1.4,0,7);x.fill();}},1);
/* ---- ek yükseltiler ---- */
def('mound',[130,90,65,76],.7,(x,p,R)=>{const c=p.snow?hex('#e9f2f8'):mix(hex(p[1]),hex('#6a5a40'),.5);sh(x,65,76,50,12,.4);x.beginPath();x.moveTo(15,76);x.bezierCurveTo(25,24,105,24,115,76);x.quadraticCurveTo(65,88,15,76);const g=x.createLinearGradient(30,26,100,80);g.addColorStop(0,lit(c,.45));g.addColorStop(.5,css(c));g.addColorStop(1,dk(c,.55));x.fillStyle=g;x.fill();x.strokeStyle='rgba(0,0,0,.25)';x.stroke();});
def('cage',[100,190,50,176],.45,(x,p,R)=>{sh(x,50,176,26,8,.5);wood(x,34,176,34,24,8,hex('#3a2a22'));wood(x,30,28,84,28,6,hex('#3a2a22'));x.strokeStyle='#2a2a2e';x.lineWidth=2;x.beginPath();x.moveTo(78,28);x.lineTo(78,58);x.stroke();
  const cx=78,cy=100;glow(x,cx,cy,40,hex(p[2]),.25);for(let i=-2;i<=2;i++){x.strokeStyle='#4a4a52';x.lineWidth=2.2;x.beginPath();x.moveTo(cx+i*8,60);x.lineTo(cx+i*8,cy+34);x.stroke();}x.beginPath();x.ellipse(cx,60,18,6,0,0,7);x.stroke();x.beginPath();x.ellipse(cx,cy+34,18,6,0,0,7);x.stroke();ball(x,cx,cy+24,6,hex('#d8d0b8'),1);});
def('coffin',[130,90,65,72],.55,(x,p,R)=>{sh(x,65,74,50,11,.5);const c=hex('#4a3426');poly(x,[[22,62],[52,40],[104,60],[88,86],[40,86]],lit(c,.15),'rgba(0,0,0,.5)');poly(x,[[22,62],[52,40],[104,60],[88,86],[40,86]].map(q=>[q[0],q[1]-9]),lit(c,.3),'rgba(0,0,0,.5)');
  x.strokeStyle=css(hex(p[2]),.7);x.lineWidth=2;x.beginPath();x.moveTo(52,58);x.lineTo(84,64);x.moveTo(64,52);x.lineTo(68,72);x.stroke();});
})();
