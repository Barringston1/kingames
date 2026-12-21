/* Efekt sistemi: havuzlu parçacıklar, tek grafik nesnesinde çizilen şekiller, element efektleri. */
(function(){
const D=window.D,L=window.L,{iso,dist,N,clamp}=window.ISO,P=window.World.prototype;
const ease=t=>t*t*(3-2*t),R=(a,b)=>a+Math.random()*(b-a);
const mkc=(w,h,f)=>()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';f(x);return c;};
const poly=(x,p)=>{x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill();};
const TEX={p_spark:()=>ART.dot(6,'#ffffff'),p_glow:()=>ART.dot(32,'#ffffff'),p_smoke:()=>ART.dot(18,'#ffffff'),
 p_shard:mkc(12,26,x=>poly(x,[6,0,12,13,6,26,0,13])),p_cross:mkc(18,18,x=>poly(x,[7,0,11,0,11,7,18,7,18,11,11,11,11,18,7,18,7,11,0,11,0,7,7,7])),
 p_rock:mkc(12,12,x=>poly(x,[1,4,5,0,11,3,10,10,3,11])),p_arrow:mkc(34,8,x=>{x.fillRect(2,3,26,2);poly(x,[26,0,34,4,26,8]);poly(x,[0,0,5,3,5,5,0,8])}),
 p_dagger:mkc(26,10,x=>{poly(x,[8,2,24,5,8,8]);x.fillRect(0,4,8,2);x.fillRect(7,0,2,10)}),p_hammer:mkc(26,26,x=>{x.fillRect(11,6,4,20);x.fillRect(2,0,22,10)})};
P.fxInit=function(){this.allies=[];this.hazards=[];
  const q=APP.save.fxq===undefined?(MOB.on?0:1):APP.save.fxq;
  this.fx={parts:[],free:[],shapes:[],gg:this.add.graphics().setDepth(-49000),ag:this.add.graphics().setDepth(96600),q:[.4,1,1.6][q],cap:[110,250,420][q]};
  for(const k in TEX)this.tex(k,TEX[k]);
};
P.part=function(o){
  const f=this.fx;if(f.parts.length>=f.cap)return null;let p=f.free.pop();
  if(!p)p={img:this.add.image(0,0,o.tex)};else p.img.setTexture(o.tex);
  Object.assign(p,{sx:o.sx,sy:o.sy,vx:o.vx||0,vy:o.vy||0,g:o.g||0,drag:o.drag||0,life:o.life,max:o.life,s0:o.s0===undefined?1:o.s0,s1:o.s1===undefined?(o.s0===undefined?1:o.s0):o.s1,a0:o.a0===undefined?1:o.a0,rot:o.rot||0,vr:o.vr||0,upd:o.upd||null});
  p.img.setVisible(true).setTint(o.col===undefined?0xffffff:o.col).setBlendMode(o.add?'ADD':'NORMAL').setDepth(o.depth).setAlpha(p.a0).setScale(p.s0).setPosition(p.sx,p.sy).setAngle(p.rot);
  f.parts.push(p);return p;
};
P.addShape=function(o){const s=Object.assign({t:0,layer:'g',dur:1,delay:0},o);this.fx.shapes.push(s);return s;};
P.fxUpdate=function(dt){
  const f=this.fx;this.updateAllies(dt);
  for(let i=f.parts.length-1;i>=0;i--){const p=f.parts[i];p.life-=dt;
    if(p.life<=0){p.img.setVisible(false);f.free.push(p);f.parts.splice(i,1);continue;}
    if(p.upd)p.upd(p,dt);p.vx*=Math.max(0,1-p.drag*dt);p.vy+=p.g*dt;p.sx+=p.vx*dt;p.sy+=p.vy*dt;p.rot+=p.vr*dt;
    const k=1-p.life/p.max;p.img.setPosition(p.sx,p.sy).setScale(p.s0+(p.s1-p.s0)*k).setAlpha(p.a0*(1-k*k)).setAngle(p.rot);}
  f.gg.clear();f.ag.clear();
  for(let i=f.shapes.length-1;i>=0;i--){const s=f.shapes[i];
    if(s.delay>0){s.delay-=dt;continue;}
    s.t+=dt;if(s.tick)s.tick(dt,s);const k=Math.min(1,s.t/s.dur);if(s.draw)s.draw(s.layer==='a'?f.ag:f.gg,k,s);
    if(s.t>=s.dur){f.shapes.splice(i,1);if(s.onEnd)s.onEnd(s);}}
  if(this.updateHazards)this.updateHazards(dt,f.gg);
};
/* element parçacıkları */
P.emit=function(kind,wx,wy,n,o){
  o=o||{};n=Math.max(1,Math.round(n*this.fx.q));const p=iso(wx,wy),z=o.z===undefined?26:o.z,d=p.y+70,sp=o.spread||14;
  const mk=(tex,x,y,vx,vy,life,s0,s1,col,add,ex)=>this.part(Object.assign({tex,sx:x,sy:y,vx,vy,life,s0,s1,col,add,depth:d},ex));
  for(let i=0;i<n;i++){const x=p.x+R(-sp,sp),y=p.y-z+R(-sp*.5,sp*.5);
    switch(kind){
    case'fire':mk('p_spark',x,y,R(-40,40),R(-170,-60),R(.35,.8),R(.5,1),.1,[0xff6a1f,0xffc13a,0xff3a10][i%3],true);if(i%2)mk('p_smoke',x,y-8,R(-20,20),R(-60,-25),R(.7,1.2),.5,1.5,0x3a302c,false,{a0:.4});break;
    case'ice':mk('p_shard',x,y,R(-110,110),R(-190,-60),R(.5,.95),R(.6,1),.5,[0x7fdcff,0xdff7ff,0x4a8dff][i%3],true,{g:420,vr:R(-300,300),rot:R(0,360)});if(i%3===0)mk('p_spark',x,y-20,R(-30,30),R(10,50),R(.8,1.4),.5,.3,0xffffff,true);break;
    case'light':{const a=R(0,6.283),v=R(150,380);mk('p_spark',x,y,Math.cos(a)*v,Math.sin(a)*v*.6,R(.15,.35),.7,.1,[0xfff27a,0xffffff,0x8ab4ff][i%3],true,{drag:4});break;}
    case'poison':mk('p_smoke',x,y,R(-25,25),R(-50,-15),R(.9,1.5),.4,1.4,[0x6aca3a,0x3a8a2a,0x9aff5a][i%3],false,{a0:.55});if(i%3===0)mk('p_spark',x,y,R(-40,40),R(-120,-40),R(.5,.9),.5,.2,0x8cff4a,true,{g:360});break;
    case'dark':{const a=R(0,6.283);mk('p_smoke',x,y,Math.cos(a)*40,Math.sin(a)*24-20,R(.7,1.2),.5,1.6,[0x2a1040,0x6a2aa0,0x0c0614][i%3],false,{a0:.65});if(i%2)mk('p_glow',x,y,R(-30,30),R(-60,-10),R(.5,.9),.6,.1,0xb25cff,true);break;}
    case'holy':mk('p_spark',x,y,R(-25,25),R(-130,-50),R(.7,1.3),.9,.2,[0xffd96a,0xffffff,0xfff0b0][i%3],true);if(i%4===0)mk('p_cross',x,y,R(-15,15),R(-70,-30),R(.9,1.4),.9,1.1,0xffe08a,true,{a0:.9});break;
    case'dust':mk('p_smoke',x,y+8,R(-90,90),R(-20,-8),R(.5,1),.5,1.8,[0xb8a88c,0x8a7a60][i%2],false,{a0:.5,drag:2});if(i%3===0)mk('p_rock',x,y,R(-130,130),R(-260,-110),R(.5,.9),.9,.8,[0x6a5a48,0x8a7a68][i%2],false,{g:700,vr:R(-400,400),rot:R(0,360)});break;
    case'smoke':mk('p_smoke',x,y,R(-30,30),R(-30,-5),R(1,1.8),.8,2.4,[0x6a6070,0x4a4058,0x8a8296][i%3],false,{a0:.5});break;
    case'blood':{const a=R(0,6.283),v=R(40,150);mk('p_spark',x,y,Math.cos(a)*v,Math.sin(a)*v-40,R(.25,.55),.6,.2,[0xb3121c,0x6a0a10,0xff4040][i%3],false,{g:300});break;}
    default:{const a=R(0,6.283),v=R(40,150);mk('p_spark',x,y,Math.cos(a)*v,Math.sin(a)*v*.6-30,R(.25,.55),.7,.2,o.col||0xffffff,true,{g:200});}}}
};
/* eski çağrıları aynı imzayla havuzlu sisteme taşır */
P.burst=function(x,y,color,n){const p=iso(x,y);for(let i=0,m=Math.max(1,Math.round(n*this.fx.q));i<m;i++){const a=R(0,6.283),v=R(40,140);this.part({tex:'p_spark',sx:p.x,sy:p.y-30,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8-20,g:200,life:R(.25,.55),s0:.8,s1:.2,col:color,add:true,depth:p.y+50});}};
P.ring=function(x,y,r,color,dur){const p=iso(x,y);this.addShape({dur:(dur||350)/1000,draw:(g,k)=>{const e=.2+.8*ease(k);g.lineStyle(Math.max(1,5*(1-k)),color,1-k*k);g.strokeEllipse(p.x,p.y,r*90*e,r*45*e);}});};
P.slash=function(o,f,r,color){const base=Math.atan2(f.y,f.x),pts=[];for(let i=0;i<=10;i++){const a=base-1.1+i*.22,q=iso(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r);pts.push(q.x,q.y-26);}
  this.addShape({layer:'a',dur:.18,draw:(g,k)=>{g.lineStyle(5*(1-k)+1,color,.85*(1-k));g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.strokePath();}});};
P.bolt=function(a,b,col,dur,w){this.addShape({layer:'a',dur:dur||.2,draw:(g,k)=>{for(let pass=0;pass<2;pass++){g.lineStyle(pass?2:(w||5)*(1-k)+2,pass?0xffffff:col,1-k);g.beginPath();g.moveTo(a.x,a.y);for(let i=1;i<7;i++){const t=i/7;g.lineTo(a.x+(b.x-a.x)*t+R(-12,12),a.y+(b.y-a.y)*t+R(-12,12));}g.lineTo(b.x,b.y);g.strokePath();}}});};
P.pillar=function(wx,wy,col,dur,wid,core){const p=iso(wx,wy);this.addShape({layer:'a',dur,draw:(g,k)=>{const w=wid*(k<.2?k/.2:1-(k-.2)/.8);g.fillStyle(col,.35);g.fillRect(p.x-w/2,p.y-700,w,700);g.fillStyle(core||0xffffff,.8);g.fillRect(p.x-w/6,p.y-700,w/3,700);g.fillStyle(col,.5);g.fillEllipse(p.x,p.y,w*1.6,w*.8);}});};
P.drop=function(wx,wy,delay,fall,drawFn,land){const p=iso(wx,wy);this.addShape({layer:'a',delay,dur:fall,draw:(g,k)=>drawFn(g,p,k,wx,wy),onEnd:land});};
P.marker=function(wx,wy,r,col,delay,dur){const p=iso(wx,wy);this.addShape({delay,dur,draw:(g,k)=>{g.lineStyle(2,col,.35+.5*Math.sin(k*20)**2);g.strokeEllipse(p.x,p.y,r*90,r*45);g.fillStyle(col,.1+.15*k);g.fillEllipse(p.x,p.y,r*90*k,r*45*k);}});};
P.cloud=function(wx,wy,r,dur,cols,tickT,fn,kind){const p=iso(wx,wy);let acc=0;
  this.addShape({dur,draw:(g,k)=>{const a=(k<.1?k*10:k>.85?(1-k)/.15:1);for(let i=0;i<7;i++){const t=this.time0/900+i*1.7,rx=r*90*(.45+.1*Math.sin(t*1.3+i)),x=p.x+Math.cos(t+i)*r*28,y=p.y+Math.sin(t*.8+i)*r*13;g.fillStyle(cols[i%cols.length],.2*a);g.fillEllipse(x,y,rx*1.1,rx*.55);}g.lineStyle(2,cols[0],.5*a);g.strokeEllipse(p.x,p.y,r*90,r*45);},
    tick:dt=>{acc+=dt;if(acc>=tickT){acc=0;fn();this.emit(kind,wx+R(-r*.6,r*.6),wy+R(-r*.6,r*.6),2,{z:10,spread:6});}}});};
P.hitArea=function(cx,cy,r,mult,opt){let n=0;for(const e of this.enemies.slice())if(!e.dead&&Math.hypot(e.x-cx,e.y-cy)<r+e.r){this.hitEnemy(e,mult,opt);n++;}return n;};
P.nearEnemies=function(x,y,r,skip){return this.enemies.filter(e=>!e.dead&&!(skip&&skip.has(e))&&Math.hypot(e.x-x,e.y-y)<r).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));};
P.handScr=function(which,tip){const pl=this.player,j=pl.joints;if(!j)return{x:0,y:0};const p=iso(pl.x,pl.y),m=pl.flip?-1:1,h=which==='B'?j.armB[2]:j.armF[2];let x=h.x,y=h.y;
  if(tip){const a=j.wang*Math.PI/180,len=GEAR.tipLen(pl.anim.cat);x+=Math.sin(a)*len;y+=Math.cos(a)*len;}return{x:p.x+x*m,y:p.y+y};};
/* ekran noktasından dünya koordinatına parçacık: eller için */
P.emitScr=function(kind,s,n,col){const w=ISO.unIso(s.x,s.y);this.emit(kind,w.x,w.y,n,{z:0,spread:4,col});};
const clampAim=(sc,c,max)=>{const pl=sc.player,dx=c.aim.x-pl.x,dy=c.aim.y-pl.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,max/d);return{x:pl.x+dx*k,y:pl.y+dy*k};};
const charge=(sc,kind,rate,which)=>(c,k)=>{};
/* ---- mermiler ---- */
P.shoot=function(from,dir,speed,dmg,color,opt){
  opt=opt||{};const tex=opt.tex||this.tex('shot',()=>ART.dot(9,'#ddd'));
  const img=this.add.image(0,0,tex).setTint(color).setBlendMode(opt.tex&&!opt.add?'NORMAL':'ADD').setScale(opt.scale||1);
  this.shots.push(Object.assign({x:from.x,y:from.y,vx:dir.x*speed,vy:dir.y*speed,life:opt.life||1.8,dmg,img,color,hit:new Set()},opt));
};
P.updateShots=function(dt){
  for(let i=this.shots.length-1;i>=0;i--){const b=this.shots[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;let end=b.life<=0||this.blocked(b.x,b.y),target=null;
    if(b.mine){for(const e of this.enemies){if(e.dead||b.hit.has(e)||Math.hypot(e.x-b.x,e.y-b.y)>=e.r+.2)continue;b.hit.add(e);target=e;
        if(!b.splash){this.hitEnemy(e,b.dmg,b);if(b.onHit)b.onHit(e,b);}if(!b.pierce){end=true;break;}}}
    else if(Math.hypot(this.player.x-b.x,this.player.y-b.y)<.45){end=true;this.hurt(b.dmg,b.el);}
    const p=iso(b.x,b.y),v=iso(b.vx,b.vy);b.img.setPosition(p.x,p.y-30).setDepth(p.y+10);
    if(b.spin)b.img.setAngle((b.img.angle||0)+b.spin*dt);else if(b.tex)b.img.setAngle(Math.atan2(v.y,v.x)*57.3);
    if(b.trail&&Math.random()<.8)this.emit(b.trail,b.x,b.y,1,{z:30,spread:3});
    if(end){if(b.mine&&b.splash){this.ring(b.x,b.y,b.splash,b.color);for(const e of this.enemies.slice())if(!e.dead&&Math.hypot(e.x-b.x,e.y-b.y)<b.splash+e.r)this.hitEnemy(e,b.dmg,b);}
      if(b.onEnd)b.onEnd(b,target);b.img.destroy();this.shots.splice(i,1);}}
};
/* ---- skill uygulamaları ---- */
const SKFX={};window.SKFX=SKFX;
const glowHand=(kind,n,tip)=>(sc,c,k,dt)=>{if(k<(ANIM.SKT[c.id].w)&&Math.random()<.7)sc.emitScr(kind,sc.handScr('F',tip),n);};
const move=(sc,c,k,a,b,max)=>{const pl=sc.player;if(k<a||k>b)return;if(!c.p0){c.p0={x:pl.x,y:pl.y};c.p1=c.dest||{x:pl.x+c.face.x*max,y:pl.y+c.face.y*max};pl.inv=Math.max(pl.inv,.9);}
  const u=(k-a)/(b-a),tx=c.p0.x+(c.p1.x-c.p0.x)*u,ty=c.p0.y+(c.p1.y-c.p0.y)*u;sc.move(pl,tx-pl.x,ty-pl.y);pl.lift=Math.sin(u*Math.PI)*46;};
const cracks=(sc,x,y,r,col)=>{const p=iso(x,y),ls=Array.from({length:7},(_,i)=>[i/7*6.283+R(-.3,.3),R(.6,1)]);sc.addShape({dur:.9,draw:(g,k)=>{g.lineStyle(3,col,1-k);for(const[a,l]of ls){const e=Math.min(1,k*4)*l*r;g.lineBetween(p.x,p.y,p.x+Math.cos(a)*e*64,p.y+Math.sin(a)*e*32);}}});};
const X=(sc,x,y,col)=>{const p=iso(x,y);sc.addShape({layer:'a',dur:.35,draw:(g,k)=>{const e=Math.min(1,k*4)*46,a=1-k;g.lineStyle(7*a+1,col,a);g.lineBetween(p.x-e,p.y-30-e,p.x+e,p.y-30+e);g.lineBetween(p.x+e,p.y-30-e,p.x-e,p.y-30+e);}});};
// ---------- Savaşçı
SKFX.power={start(sc,c){const pl=sc.player,t=sc.nearEnemies(c.aim.x,c.aim.y,4)[0],d=t?Math.max(0,Math.hypot(t.x-pl.x,t.y-pl.y)-1.3):3;const l=Math.min(4,d);c.dest={x:pl.x+c.face.x*l,y:pl.y+c.face.y*l};sc.emit('dust',pl.x,pl.y,6,{z:4});},upd:(sc,c,k)=>{move(sc,c,k,.12,.5);if(k>.12&&k<.5&&Math.random()<.5)sc.emit('dust',sc.player.x,sc.player.y,1,{z:4,spread:8});},
 fire(sc,c){const pl=sc.player,fx=pl.x+c.face.x*1.7,fy=pl.y+c.face.y*1.7;sc.slash(pl,c.face,2.6,0xffc23a);sc.ring(fx,fy,1.8,0xffd23f);cracks(sc,fx,fy,1.8,0xd8c8a8);sc.emit('dust',fx,fy,16,{z:8,spread:20});sc.player.lift=0;sc.cameras.main.shake(140,.008);
  for(const e of sc.inArc(2.7,.25)){e.stun=.7;sc.hitEnemy(e,2.8*c.m);}}};
SKFX.whirl={start:(sc,c)=>{sc.ring(sc.player.x,sc.player.y,2.5,0xb3121c,500);c.ang=0;c.last=0;},
 fire(sc,c){sc.cameras.main.shake(100,.005);sc.emit('blood',sc.player.x,sc.player.y,14,{z:20,spread:30});},
 tick(sc,c){const pl=sc.player;c.ang+=.32;const p=iso(pl.x,pl.y),a0=c.ang;
  sc.addShape({layer:'a',dur:.16,draw:(g,k)=>{g.lineStyle(10*(1-k)+2,0xd0182a,.8*(1-k));g.beginPath();for(let i=0;i<=8;i++){const a=a0-i*.16,q=iso(Math.cos(a)*1.9,Math.sin(a)*1.9);i?g.lineTo(p.x+q.x,p.y+q.y-30):g.moveTo(p.x+q.x,p.y+q.y-30);}g.strokePath();}});
  sc.emitScr('blood',sc.handScr('F',true),1);
  if(sc.time0-c.last>140){c.last=sc.time0;sc.hitArea(pl.x,pl.y,2.5,1.1*c.m,{knock:0});}}};
SKFX.quake={start(sc,c){const pl=sc.player,d=Math.min(4.5,Math.hypot(c.aim.x-pl.x,c.aim.y-pl.y));c.dest={x:pl.x+c.face.x*d,y:pl.y+c.face.y*d};},
 upd:(sc,c,k)=>move(sc,c,k,.15,.62),
 fire(sc,c){const pl=sc.player;pl.lift=0;sc.ring(pl.x,pl.y,3.6,0xd8c8a8,500);sc.time.delayedCall(140,()=>sc.ring(pl.x,pl.y,2.2,0xffd23f,400));cracks(sc,pl.x,pl.y,3.4,0xe8d8b0);sc.emit('dust',pl.x,pl.y,34,{z:6,spread:60});sc.cameras.main.shake(260,.014);
  for(const e of sc.enemies.slice())if(!e.dead&&Math.hypot(e.x-pl.x,e.y-pl.y)<3.5+e.r){e.stun=1;sc.hitEnemy(e,3*c.m);}}};
SKFX.warcry={start:(sc,c)=>{sc.emit('dust',sc.player.x,sc.player.y,6,{z:4});},
 fire(sc,c){const pl=sc.player;[0,170,340].forEach((t,i)=>sc.time.delayedCall(t,()=>{sc.ring(pl.x,pl.y,2.4+i*1.2,[0xffa028,0xffd23f,0xff6a1f][i],450);sc.emit('light',pl.x,pl.y,8,{z:40,spread:30});}));
  sc.cameras.main.shake(300,.01);pl.buffs.rage=8+c.rank;sc.floatText(pl.x,pl.y,'Öfke!','#ffb347',20);
  for(const e of sc.enemies.slice())if(!e.dead&&Math.hypot(e.x-pl.x,e.y-pl.y)<5.5){e.stun=1.1;const dx=e.x-pl.x,dy=e.y-pl.y,n=Math.hypot(dx,dy)||1;if(!e.boss)sc.move(e,dx/n*.9,dy/n*.9);sc.hitEnemy(e,.8*c.m,{knock:0});}}};
SKFX.execute={start(sc,c){const pl=sc.player,t=sc.nearEnemies(c.aim.x,c.aim.y,5)[0],d=t?{x:t.x,y:t.y}:clampAim(sc,c,5),dx=d.x-pl.x,dy=d.y-pl.y,n=Math.hypot(dx,dy)||1,len=Math.min(6,Math.max(0,n-.9));c.dest={x:pl.x+dx/n*len,y:pl.y+dy/n*len};sc.marker(c.dest.x,c.dest.y,1.6,0xff3030,0,.6);},
 upd:(sc,c,k)=>move(sc,c,k,.18,.58),
 fire(sc,c){const pl=sc.player;pl.lift=0;sc.ring(pl.x+c.face.x*1.2,pl.y+c.face.y*1.2,2.4,0xff2a2a,450);X(sc,pl.x+c.face.x*1.3,pl.y+c.face.y*1.3,0xff3a3a);sc.emit('blood',pl.x+c.face.x*1.3,pl.y+c.face.y*1.3,24,{z:20,spread:30});sc.emit('dust',pl.x,pl.y,10,{z:6,spread:30});sc.cameras.main.shake(220,.012);
  for(const e of sc.enemies.slice())if(!e.dead&&Math.hypot(e.x-(pl.x+c.face.x*1.2),e.y-(pl.y+c.face.y*1.2))<2.2+e.r)sc.hitEnemy(e,(e.hp<e.max*.35?10:5)*c.m,{knock:0});}};
// ---------- Okçu
const arrow=(sc,c,o)=>{const pl=sc.player;const h=sc.handScr('F');const col=o.col;sc.shoot(pl,{x:Math.cos(o.a),y:Math.sin(o.a)},o.speed||16,o.m*c.m,col,Object.assign({mine:true,tex:'p_arrow',add:true,life:1.1,scale:1},o));};
const rot=(f,a)=>Math.atan2(f.y,f.x)+a;
SKFX.volley3={upd:glowHand('dust',1),fire(sc,c){[-.2,0,.2].forEach((a,i)=>sc.time.delayedCall(i*65,()=>{arrow(sc,c,{a:rot(c.face,a),m:1,col:0xf2e8c8,speed:17});sc.emitScr('dust',sc.handScr('F'),2);}));}};
SKFX.poisonarrow={upd:glowHand('poison',2),fire(sc,c){arrow(sc,c,{a:rot(c.face,0),m:1.5,col:0x8cff4a,speed:15,trail:'poison',el:'p',onEnd:(b)=>{sc.emit('poison',b.x,b.y,16,{z:10,spread:24});sc.ring(b.x,b.y,1.8,0x8cff4a,400);sc.cloud(b.x,b.y,2.2,3.5,[0x6aca3a,0x3a8a2a,0x1d3a14],.5,()=>sc.enemies.slice().forEach(e=>{if(!e.dead&&Math.hypot(e.x-b.x,e.y-b.y)<2.2+e.r){sc.hitEnemy(e,.35*c.m,{el:'p',magic:true,knock:0});e.slow=.8;}}),'poison');}});}};
SKFX.icearrow={upd:glowHand('ice',1),fire(sc,c){arrow(sc,c,{a:rot(c.face,0),m:2,col:0x7fdcff,speed:19,life:1.4,pierce:true,trail:'ice',el:'i',onHit:e=>{e.slow=3.5;e.stun=.6;sc.emit('ice',e.x,e.y,12,{z:30,spread:12});sc.ring(e.x,e.y,1,0x7fdcff,300);},onEnd:b=>sc.emit('ice',b.x,b.y,8,{z:20})});}};
SKFX.lightarrow={upd:(sc,c,k)=>{if(k<.5)sc.emitScr('light',sc.handScr('F'),1);},fire(sc,c){arrow(sc,c,{a:rot(c.face,0),m:1.5,col:0xfff27a,speed:24,trail:'light',el:'l',onHit:(e,b)=>{const seen=new Set([e]);let from=e;sc.emit('light',e.x,e.y,14,{z:30});
  for(let n=0;n<3;n++){const t=sc.nearEnemies(from.x,from.y,5,seen)[0];if(!t)break;seen.add(t);const A=iso(from.x,from.y),B=iso(t.x,t.y),tt=t;sc.time.delayedCall(90*(n+1),()=>{if(tt.dead)return;sc.bolt({x:A.x,y:A.y-30},{x:B.x,y:B.y-30},0xfff27a,.25);sc.hitEnemy(tt,.9*c.m,{el:'l',magic:true,knock:0});sc.emit('light',tt.x,tt.y,10,{z:30});});from=t;}}});}};
SKFX.arrowrain={start(sc,c){c.ctr=clampAim(sc,c,9);sc.marker(c.ctr.x,c.ctr.y,3.2,0xe8d8a8,0,2.2);},upd:(sc,c,k)=>{if(k<.55&&Math.random()<.5)sc.emitScr('dust',sc.handScr('F'),1);},
 fire(sc,c){const o=c.ctr;for(let i=0;i<26;i++){const a=R(0,6.283),r=Math.sqrt(Math.random())*3.1,x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r;
  sc.drop(x,y,i*.06,.35,(g,p,k)=>{const yy=p.y-480*(1-k);g.lineStyle(2,0xf2e8c8,1);g.lineBetween(p.x-4*(1-k),yy-30,p.x,yy);},()=>{sc.emit('dust',x,y,2,{z:4,spread:6});sc.emit('spark',x,y,2,{z:6,col:0xffe8a0});sc.hitArea(x,y,.9,.55*c.m,{knock:0});});}
  sc.cameras.main.shake(1500,.0025);}};
// ---------- Büyücü
SKFX.legion={upd:(sc,c,k)=>{if(k<.5)sc.emitScr('dark',sc.handScr('F'),1);if(k>.15&&k<.5&&Math.random()<.5)sc.emit('dark',sc.player.x+c.face.x*1.6+R(-1,1),sc.player.y+c.face.y*1.6+R(-1,1),1,{z:2,spread:6});},
 fire(sc,c){const pl=sc.player,n=3+Math.min(3,c.rank),life=8+c.rank*1.5;sc.allies=sc.allies.filter(a=>{if(a.dead)return false;return true;});
  while(sc.allies.length+n>7){const o=sc.allies.shift();sc.killAlly(o);}
  for(let i=0;i<n;i++){const a=c.face.x?Math.atan2(c.face.y,c.face.x)+(i-(n-1)/2)*.7:i,x=pl.x+Math.cos(a)*1.8,y=pl.y+Math.sin(a)*1.8;sc.summonAlly(x,y,life,c.m);}
  sc.ring(pl.x+c.face.x*1.7,pl.y+c.face.y*1.7,2.6,0x6a2aa0,600);sc.emit('dark',pl.x+c.face.x*1.7,pl.y+c.face.y*1.7,34,{z:6,spread:40});sc.emit('dust',pl.x+c.face.x*1.7,pl.y+c.face.y*1.7,10,{z:4,spread:30});sc.cameras.main.shake(180,.007);}};
/* çağrılan müttefikler: iskelet çerçeveleriyle çizilir, en yakın düşmana saldırır */
P.summonAlly=function(x,y,life,m){const def=D.ENEMIES['İskelet Savaşçı'],baked=this.bake(def,1);
  const a={def,baked,x,y,r:.35,life,max:life,m,cd:.4,face:{x:1,y:0},flip:false,front:true,clock:Math.random()*3,act:0,dead:false,spd:3.1,boss:false};
  a.img=this.add.image(0,0,this.frame(a,'idle',0,true)).setOrigin(.5,140/170).setTint(0x9a6aff).setAlpha(0).setScale(.1);
  a.shadow=this.add.ellipse(0,0,34,14,0x2a1040,.5);this.tweens.add({targets:a.img,alpha:.9,scale:1,duration:350,ease:'Back.Out'});this.allies.push(a);this.emit('dark',x,y,8,{z:4,spread:10});return a;};
P.killAlly=function(a){if(a.dead)return;a.dead=true;this.emit('dark',a.x,a.y,10,{z:30,spread:12});a.img.destroy();a.shadow.destroy();};
P.updateAllies=function(dt){
  for(let i=this.allies.length-1;i>=0;i--){const a=this.allies[i];if(a.dead){this.allies.splice(i,1);continue;}
    a.life-=dt;if(a.life<=0){this.killAlly(a);this.allies.splice(i,1);continue;}
    a.clock+=dt;a.cd-=dt;let t=null,bd=14;for(const e of this.enemies){if(e.dead)continue;const d=Math.hypot(e.x-a.x,e.y-a.y);if(d<bd){bd=d;t=e;}}
    let an='idle',fi=Math.floor(a.clock*3)%4;
    if(t){const dx=t.x-a.x,dy=t.y-a.y,d=Math.hypot(dx,dy)||1;a.face={x:dx/d,y:dy/d};
      if(d>1.1+t.r){this.move(a,dx/d*a.spd*dt,dy/d*a.spd*dt);an='walk';fi=Math.floor(a.clock*10)%8;}
      else if(a.cd<=0){a.cd=.8;a.act=.35;this.hitEnemy(t,.7*a.m,{el:'d',knock:0,magic:true});this.emit('dark',t.x,t.y,4,{z:30,spread:8});}}
    else{const pl=this.player,d=Math.hypot(pl.x-a.x,pl.y-a.y);if(d>3){const dx=(pl.x-a.x)/d,dy=(pl.y-a.y)/d;this.move(a,dx*a.spd*dt,dy*a.spd*dt);an='walk';fi=Math.floor(a.clock*10)%8;a.face={x:dx,y:dy};}}
    if(a.act>0){a.act-=dt;an='attack';fi=Math.min(7,Math.floor((1-a.act/.35)*8));}
    const v=iso(a.face.x,a.face.y);if(Math.abs(v.x)>3)a.flip=v.x<0;if(Math.abs(v.y)>2)a.front=v.y>-6;
    const p=this.place(a,0);const wv=this.cameras.main.worldView,off=wv&&(p.x<wv.x-160||p.x>wv.right+160||p.y<wv.y-200||p.y>wv.bottom+200);a.img.setVisible(!off);a.shadow.setVisible(!off);
    if(!off){a.img.setTexture(this.frame(a,an,fi,a.front)).setFlipX(a.flip);a.img.setAlpha(Math.min(.9,a.life*.8));}}
};
SKFX.frostnova={upd:glowHand('ice',1,true),fire(sc,c){const pl=sc.player,cr=[];sc.ring(pl.x,pl.y,4.2,0x7fdcff,600);sc.time.delayedCall(150,()=>sc.ring(pl.x,pl.y,2.6,0xdff7ff,500));
  for(let i=0;i<16;i++){const a=i/16*6.283+R(-.2,.2),r=R(1.4,3.8);cr.push({x:pl.x+Math.cos(a)*r,y:pl.y+Math.sin(a)*r,h:R(30,70)});}
  sc.addShape({layer:'a',dur:1.5,draw:(g,k)=>{const u=k<.25?ease(k/.25):1,al=k>.85?(1-k)/.15:1;for(const q of cr){const p=iso(q.x,q.y),h=q.h*u;g.fillStyle(0x7fdcff,.75*al);g.fillTriangle?g.fillTriangle(p.x-7,p.y,p.x+7,p.y,p.x,p.y-h):0;g.fillStyle(0xdff7ff,.6*al);g.fillTriangle?g.fillTriangle(p.x-2,p.y,p.x+7,p.y,p.x+1,p.y-h*.8):0;}},onEnd:()=>cr.forEach(q=>sc.emit('ice',q.x,q.y,3,{z:20}))});
  sc.emit('ice',pl.x,pl.y,26,{z:10,spread:60});sc.cameras.main.flash(120,120,200,255);
  for(const e of sc.enemies.slice())if(!e.dead&&Math.hypot(e.x-pl.x,e.y-pl.y)<4.2+e.r){sc.hitEnemy(e,1.8*c.m,{el:'i',magic:true,knock:0});e.slow=3.5;e.stun=.6;}}};
SKFX.chainbolt={upd:(sc,c,k)=>{if(k<.7&&k>.1&&sc.player.joints){const h=sc.handScr('F',true);sc.emitScr('light',h,1);if(c.first){const t=c.first;if(!t.dead)sc.bolt({x:h.x,y:h.y},{x:iso(t.x,t.y).x,y:iso(t.x,t.y).y-30},0x9ad0ff,.07,3);}}},
 fire(sc,c){const chain=()=>{const pl=sc.player,seen=new Set();let from={x:pl.x+c.face.x*1.5,y:pl.y+c.face.y*1.5},A=sc.handScr('F',true);
   for(let n=0;n<5;n++){const t=sc.nearEnemies(from.x,from.y,n?5:8,seen)[0];if(!t)break;seen.add(t);const B=iso(t.x,t.y),a0={x:A.x,y:A.y},tt=t;if(!c.first)c.first=t;
     sc.time.delayedCall(n*110,()=>{if(tt.dead)return;sc.bolt(a0,{x:B.x,y:B.y-30},0xfff27a,.26,6);sc.hitEnemy(tt,2*c.m,{el:'l',magic:true,knock:0});sc.emit('light',tt.x,tt.y,12,{z:30});});A={x:B.x,y:B.y-30};from=t;}};
  chain();sc.time.delayedCall(380,()=>{if(!sc.player.dead)chain();});sc.cameras.main.flash(80,200,220,255);}};
SKFX.voidvortex={start(sc,c){c.ctr=clampAim(sc,c,9);},upd:(sc,c,k)=>{if(k<.3)sc.emitScr('dark',sc.handScr('F',true),1);},
 fire(sc,c){const o=c.ctr,p=iso(o.x,o.y);let acc=0,acc2=0;
  sc.addShape({dur:1.7,draw:(g,k)=>{const u=k<.15?k/.15:1,al=k>.9?(1-k)/.1:1;g.fillStyle(0x0a0412,.7*al);g.fillEllipse(p.x,p.y,300*u*(1-k*.3),150*u*(1-k*.3));for(let a=0;a<4;a++){g.lineStyle(3,a%2?0xb25cff:0x6a2aa0,.85*al);g.beginPath();for(let n=0;n<=16;n++){const r=n/16,an=sc.time0/260+a*1.57+(1-r)*4.5;n?g.lineTo(p.x+Math.cos(an)*r*140*u,p.y+Math.sin(an)*r*70*u):g.moveTo(p.x+Math.cos(an)*r*140*u,p.y+Math.sin(an)*r*70*u);}g.strokePath();}},
   tick:dt=>{acc+=dt;acc2+=dt;for(const e of sc.enemies){if(e.dead||e.boss)continue;const dx=o.x-e.x,dy=o.y-e.y,d=Math.hypot(dx,dy);if(d<3.6&&d>.2)sc.move(e,dx/d*3.2*dt,dy/d*3.2*dt);}
    if(acc>.08){acc=0;const a=R(0,6.283);sc.part({tex:'p_glow',sx:p.x+Math.cos(a)*130,sy:p.y+Math.sin(a)*65-10,life:.7,s0:.6,s1:.1,col:0xb25cff,add:true,depth:p.y+60,upd:(q,d)=>{q.sx+=(p.x-q.sx)*d*3.5;q.sy+=(p.y-10-q.sy)*d*3.5;}});}
    if(acc2>.5){acc2=0;sc.hitArea(o.x,o.y,3,.3*c.m,{el:'d',magic:true,knock:0});}},
   onEnd:()=>{sc.ring(o.x,o.y,3.4,0xb25cff,500);sc.emit('dark',o.x,o.y,30,{z:10,spread:50});sc.cameras.main.shake(260,.011);sc.hitArea(o.x,o.y,3,4*c.m,{el:'d',magic:true,knock:0});}});}};
SKFX.hellstar={start(sc,c){c.ctr=clampAim(sc,c,9);const w=sc.scale.width,h=sc.scale.height,o=sc.fullRect(0x300500).setDepth(98500);sc.tweens.add({targets:o,alpha:.34,duration:900,yoyo:true,hold:900,onComplete:()=>o.destroy()});},
 upd:(sc,c,k)=>{if(k<.5)sc.emitScr('fire',sc.handScr('F',true),1);},
 fire(sc,c){const o=c.ctr;for(let i=0;i<7;i++){const a=R(0,6.283),r=i?R(.5,3.8):0,x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r,delay=i*.26,fall=.55;
  sc.marker(x,y,1.5,0xff4a1f,delay,fall);
  sc.drop(x,y,delay,fall,(g,p,k)=>{const yy=p.y-540*(1-k),xx=p.x-120*(1-k);g.lineStyle(14,0xff5a1f,.55);g.lineBetween(xx,yy,xx-70*(1-k),yy-90*(1-k));g.fillStyle(0xff7a1f,1);g.fillEllipse(xx,yy-20,34,34);g.fillStyle(0xffe27a,.95);g.fillEllipse(xx,yy-20,16,16);if(Math.random()<.6)sc.emit('fire',x,y,1,{z:540*(1-k)+20,spread:8});},()=>{
    sc.ring(x,y,2.2,0xff6a1f,450);sc.emit('fire',x,y,28,{z:10,spread:34});sc.emit('dust',x,y,6,{z:6});sc.cameras.main.shake(180,.009);sc.hitArea(x,y,2.1,3.2*c.m,{el:'f',magic:true,knock:0});
    let t2=0;sc.addShape({dur:3,draw:(g,k)=>{const p=iso(x,y);g.fillStyle(0xd9420c,.5*(1-k));g.fillEllipse(p.x,p.y,110,55);g.fillStyle(0xffb52e,.4*(1-k));g.fillEllipse(p.x,p.y,60,30);},tick:dt=>{t2+=dt;if(t2>.5){t2=0;sc.hitArea(x,y,1.6,.3*c.m,{el:'f',magic:true,knock:0});sc.emit('fire',x,y,2,{z:8,spread:20});}}});});}}};
// ---------- Hırsız
const stab=(sc,c,range)=>{const pl=sc.player;sc.trail();sc.slash(pl,c.face,range,0xdde4ff);const keep=pl.face;pl.face=c.face;for(const e of sc.inArc(range,.15))sc.hitEnemy(e,.85*c.m,{knock:0});pl.face=keep;};
SKFX.flurry={start(sc,c){c.stage=-1;},upd(sc,c,k){c.k=k;},fire(sc,c){c.stage=0;stab(sc,c,1.7);sc.emit('dust',sc.player.x,sc.player.y,2,{z:4});},
 tick(sc,c){const s=Math.floor((c.k-.12)/(.73/5));if(s>c.stage&&s<5){c.stage=s;stab(sc,c,1.7);sc.move(sc.player,c.face.x*.18,c.face.y*.18);sc.emitScr('spark',sc.handScr(s%2?'B':'F',true),3);}}};
SKFX.poisondagger={upd:glowHand('poison',1),fire(sc,c){[-.34,-.17,0,.17,.34].forEach((o,i)=>sc.time.delayedCall(i*40,()=>{const a=Math.atan2(c.face.y,c.face.x)+o;sc.shoot(sc.player,{x:Math.cos(a),y:Math.sin(a)},14,.8*c.m,0x8cff4a,{mine:true,tex:'p_dagger',add:false,spin:900,trail:'poison',life:1.1,el:'p',onHit:e=>{e.dot={t:4,d:sc.st.atk*.18*c.m};e.slow=2.5;sc.emit('poison',e.x,e.y,8,{z:30,spread:12});},onEnd:b=>sc.emit('poison',b.x,b.y,4,{z:12})});}));}};
SKFX.shadowstep={start(sc,c){const pl=sc.player,t=sc.nearEnemies(c.aim.x,c.aim.y,8)[0];c.tgt=t||null;c.dest=null;c.van=c.arr=false;},
 upd(sc,c,k){const pl=sc.player;
  if(k>=.3&&!c.van){c.van=true;pl.hidden=true;pl.inv=1.2;sc.emit('dark',pl.x,pl.y,26,{z:30,spread:20});sc.ring(pl.x,pl.y,1.6,0x6a2aa0,400);
    const t=c.tgt&&!c.tgt.dead?c.tgt:null;if(t){const dx=t.x-pl.x,dy=t.y-pl.y,n=Math.hypot(dx,dy)||1;c.dest={x:t.x+dx/n*1.0,y:t.y+dy/n*1.0};c.look={x:-dx/n,y:-dy/n};}else{const d=clampAim(sc,c,5);c.dest=d;c.look=c.face;}}
  if(k>=.5&&!c.arr){c.arr=true;pl.hidden=false;if(c.dest&&!sc.blocked(c.dest.x,c.dest.y)){pl.x=c.dest.x;pl.y=c.dest.y;}pl.face=c.look;c.face=c.look;sc.orient(pl,c.look.x,c.look.y);sc.emit('dark',pl.x,pl.y,26,{z:30,spread:20});sc.ring(pl.x,pl.y,1.8,0xb25cff,400);}},
 fire(sc,c){const pl=sc.player;sc.trail();sc.slash(pl,c.face,2,0xb25cff);sc.emit('dark',pl.x+c.face.x,pl.y+c.face.y,12,{z:30});const keep=pl.face;pl.face=c.face;for(const e of sc.inArc(2.1,0))sc.hitEnemy(e,3.2*c.m,{el:'d',knock:0});pl.face=keep;}};
SKFX.smokebomb={upd:glowHand('smoke',1),fire(sc,c){const pl=sc.player,o=clampAim(sc,c,6),A=sc.handScr('F'),B=iso(o.x,o.y);
  sc.addShape({layer:'a',dur:.32,draw:(g,k)=>{const x=A.x+(B.x-A.x)*k,y=A.y+(B.y-A.y)*k-Math.sin(k*3.14)*70-14*(1-k);g.fillStyle(0x222222,1);g.fillEllipse(x,y,14,14);g.fillStyle(0xff9a2a,1);g.fillEllipse(x+4,y-8,4,4);},onEnd:()=>{sc.emit('smoke',o.x,o.y,28,{z:14,spread:50});sc.ring(o.x,o.y,3,0x8a8296,500);sc.cameras.main.shake(100,.005);
    sc.cloud(o.x,o.y,3,4.5,[0x6a6070,0x4a4058,0x8a8296],.25,()=>{for(const e of sc.enemies)if(!e.dead&&Math.hypot(e.x-o.x,e.y-o.y)<3+e.r){e.slow=.6;e.conf=.6;}if(Math.hypot(pl.x-o.x,pl.y-o.y)<3)pl.buffs.smoke=.5;},'smoke');}});}};
SKFX.deathblossom={fire(sc,c){const pl=sc.player,seen=new Set(),list=[];let from={x:pl.x,y:pl.y};for(let i=0;i<5;i++){const t=sc.nearEnemies(from.x,from.y,i?5:8,seen)[0];if(!t)break;seen.add(t);list.push(t);from=t;}c.list=list;c.step=-1;c.t0=.1;},
 upd(sc,c,k){const pl=sc.player;if(!c.list||k<.1||k>.95)return;const s=Math.floor((k-.1)/.17);if(s<=c.step||s>=5)return;c.step=s;pl.inv=.5;
  const t=c.list[s],o={x:pl.x,y:pl.y};sc.emit('dark',o.x,o.y,10,{z:24,spread:12});
  if(t&&!t.dead){const dx=t.x-pl.x,dy=t.y-pl.y,n=Math.hypot(dx,dy)||1,nx=t.x-dx/n*.9,ny=t.y-dy/n*.9;if(!sc.blocked(nx,ny)){pl.x=nx;pl.y=ny;}pl.face={x:dx/n,y:dy/n};c.face=pl.face;sc.orient(pl,dx/n,dy/n);}
  const fx=pl.x+pl.face.x,fy=pl.y+pl.face.y;X(sc,fx,fy,0xc0183a);sc.ring(fx,fy,1.4,0xc0183a,300);sc.emit('blood',fx,fy,10,{z:26,spread:14});sc.emit('dark',fx,fy,5,{z:30});
  sc.hitArea(fx,fy,1.6,1.6*c.m,{knock:0});sc.time.delayedCall(70,()=>sc.hitArea(fx,fy,1.6,1.6*c.m,{knock:0}));}};
// ---------- Paladin
SKFX.smite={upd:glowHand('holy',1,true),fire(sc,c){const pl=sc.player,fx=pl.x+c.face.x*1.7,fy=pl.y+c.face.y*1.7;sc.slash(pl,c.face,2.6,0xffd96a);sc.pillar(fx,fy,0xffd96a,.45,36);sc.ring(fx,fy,1.8,0xffd96a,400);sc.emit('holy',fx,fy,22,{z:20,spread:26});sc.cameras.main.shake(120,.006);for(const e of sc.inArc(2.7,.25))sc.hitEnemy(e,2.4*c.m);}};
SKFX.healinglight={start(sc,c){const pl=sc.player;sc.pillar(pl.x,pl.y,0xffe08a,1.2,70,0xffffff);sc.ring(pl.x,pl.y,2,0xffd96a,600);},upd:(sc,c,k)=>{if(k<.9)sc.emit('holy',sc.player.x,sc.player.y,1,{z:10,spread:26});},
 fire(sc,c){const pl=sc.player,st=sc.st;pl.hp=Math.min(st.hp,pl.hp+st.hp*(.35+.05*c.rank));pl.poison=0;pl.slow=0;sc.emit('holy',pl.x,pl.y,36,{z:30,spread:30});sc.ring(pl.x,pl.y,3,0xffffff,500);sc.floatText(pl.x,pl.y,'Şifa','#fff0a0',20);}};
SKFX.holyshield={upd:(sc,c,k)=>{if(k>.4&&k<.7)sc.emit('holy',sc.player.x+c.face.x,sc.player.y+c.face.y,1,{z:30,spread:10});},
 fire(sc,c){const pl=sc.player;pl.buffs.shield=6+c.rank;sc.ring(pl.x,pl.y,2.8,0xffd96a,500);sc.emit('holy',pl.x,pl.y,26,{z:30,spread:30});
  sc.addShape({layer:'a',dur:6+c.rank,draw:(g,k,s)=>{const p=iso(pl.x,pl.y),al=(pl.buffs.shield>0?1:0)*(.6+.2*Math.sin(sc.time0/200));if(!al){s.t=s.dur;return;}g.lineStyle(3,0xffd96a,.8*al);g.strokeEllipse(p.x,p.y-30,96,118);g.fillStyle(0xffe08a,.12*al);g.fillEllipse(p.x,p.y-30,96,118);g.lineStyle(2,0xffffff,.6*al);g.strokeEllipse(p.x,p.y,70,26);}});
  for(const e of sc.enemies.slice())if(!e.dead&&Math.hypot(e.x-pl.x,e.y-pl.y)<2.4+e.r){e.stun=.5;const dx=e.x-pl.x,dy=e.y-pl.y,n=Math.hypot(dx,dy)||1;if(!e.boss)sc.move(e,dx/n*1.1,dy/n*1.1);sc.hitEnemy(e,.6*c.m,{knock:0});}}};
SKFX.holyhammer={upd:glowHand('holy',1),fire(sc,c){sc.shoot(sc.player,c.face,13,2.2*c.m,0xffd96a,{mine:true,tex:'p_hammer',add:true,spin:760,splash:2,trail:'holy',life:1.4,scale:1.3,onEnd:b=>{sc.pillar(b.x,b.y,0xffd96a,.4,40);sc.emit('holy',b.x,b.y,26,{z:20,spread:26});sc.cameras.main.shake(180,.009);for(const e of sc.enemies)if(!e.dead&&Math.hypot(e.x-b.x,e.y-b.y)<2+e.r)e.stun=.9;}});}};
SKFX.judgment={start(sc,c){c.ctr=clampAim(sc,c,9);const o=c.ctr,p=iso(o.x,o.y);
  sc.addShape({dur:1.3,draw:(g,k)=>{const a=Math.min(1,k*4)*(k>.9?(1-k)/.1:1),r=1.8+Math.sin(k*5)*.1;g.lineStyle(3,0xffd96a,a);g.strokeEllipse(p.x,p.y,r*2*90,r*2*45);g.strokeEllipse(p.x,p.y,r*1.3*90,r*1.3*45);for(let i=0;i<6;i++){const an=sc.time0/500+i*1.047;g.lineBetween(p.x+Math.cos(an)*r*90,p.y+Math.sin(an)*r*45,p.x+Math.cos(an+2.09)*r*90,p.y+Math.sin(an+2.09)*r*45);}g.fillStyle(0xffe08a,.18*a);g.fillEllipse(p.x,p.y,r*2*90,r*2*45);}});
  const w=sc.scale.width,h=sc.scale.height,ov=sc.fullRect(0xffe9a0).setDepth(98500);sc.tweens.add({targets:ov,alpha:.22,duration:700,yoyo:true,onComplete:()=>ov.destroy()});},
 upd:(sc,c,k)=>{if(k<.7&&Math.random()<.6)sc.emit('holy',sc.player.x,sc.player.y,1,{z:50,spread:16});},
 fire(sc,c){const o=c.ctr;sc.time.delayedCall(180,()=>{sc.pillar(o.x,o.y,0xffd96a,.7,110,0xffffff);sc.ring(o.x,o.y,3.6,0xffd96a,600);sc.time.delayedCall(120,()=>sc.ring(o.x,o.y,2.2,0xffffff,500));sc.emit('holy',o.x,o.y,44,{z:20,spread:50});
  sc.cameras.main.shake(380,.015);sc.cameras.main.flash(200,255,240,180);SND.fx('boss');for(const e of sc.enemies.slice())if(!e.dead&&Math.hypot(e.x-o.x,e.y-o.y)<3.5+e.r){e.stun=1.2;sc.hitEnemy(e,6*c.m,{knock:0});}});}};
/* ---- yetenek kullanımı ---- */
P.cast=function(i){
  const pl=this.player,s=APP.save,id=s.bar[i];if(!id||pl.dead||!this.st||UI.paused())return;
  const sk=D.SKILLS[id],rank=s.ranks[id];if(!rank)return UI.message('Bu yetenek Sv.'+sk[2]+' ile açılır',1.2);
  if(pl.cds[id]>0)return;if(pl.mana<sk[3])return UI.message('Yetersiz mana',.8);
  const meta=ANIM.SKT[id],fx=SKFX[id],a=this.aim(),n0=Math.hypot(a.x-pl.x,a.y-pl.y)||1,face={x:(a.x-pl.x)/n0,y:(a.y-pl.y)/n0},c={id,m:1+(rank-1)*.25,rank,face,aim:{x:a.x,y:a.y},k:0,stage:0,last:0};
  const ok=pl.anim.start('skill',meta.dur,{skill:id,w:meta.w,a:meta.a,onStart:()=>{this.orient(pl,face.x,face.y);fx.start&&fx.start(this,c);},
    onEvent:()=>{SND.sk(id);fx.fire(this,c);},onActive:()=>fx.tick&&fx.tick(this,c),onUpdate:(k,dt)=>{c.k=k;fx.upd&&fx.upd(this,c,k,dt);}});
  if(!ok)return;pl.face=face;pl.mana-=sk[3];pl.cds[id]=sk[4];this.skillUses=(this.skillUses||0)+1;
};
})();
