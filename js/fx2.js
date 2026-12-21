/* 50 ek skill: efekt + hasar + durum mekanikleri. Veri/poz: js/skills2.js. Her skill sc.cast() akışına takılır:
   start(sc,c) animasyon başlarken · upd(sc,c,k,dt) her kare · fire(sc,c) vuruş anı · tick(sc,c) etkin pencerede her kare. */
(function(){
const D=window.D,{iso}=window.ISO,SK=window.SKFX,P=window.World.prototype;
const R=(a,b)=>a+Math.random()*(b-a),ease=t=>t*t*(3-2*t),TAU=6.2832,sm=x=>Math.max(0,Math.min(1,x));
const NO=()=>{};
/* ---------- ortak yardımcılar ---------- */
const clampAim=(sc,c,max)=>{const pl=sc.player,dx=c.aim.x-pl.x,dy=c.aim.y-pl.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,max/d);return{x:pl.x+dx*k,y:pl.y+dy*k};};
const later=(sc,ms,fn)=>sc.time.delayedCall(ms,()=>{if(sc.player&&!sc.player.dead)fn();});
const pick=(sc,c,range)=>{const pl=sc.player;return sc.nearEnemies(c.aim.x,c.aim.y,5)[0]||sc.nearEnemies(pl.x,pl.y,range)[0]||null;};
const fail=(sc,c,msg)=>{const pl=sc.player;pl.mana+=D.SKILLS[c.id][3];pl.cds[c.id]=0;sc.floatText(pl.x,pl.y,msg||'Hedef yok','#bbbbbb',16);};
const rotv=(f,a)=>{const b=Math.atan2(f.y,f.x)+a;return{x:Math.cos(b),y:Math.sin(b)};};
const toward=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy)||1;return{x:dx/n,y:dy/n,n};};
const move=(sc,c,k,a,b)=>{const pl=sc.player;if(k<a||k>b||!c.dest)return;if(!c.p0){c.p0={x:pl.x,y:pl.y};pl.inv=Math.max(pl.inv,.9);}
  const u=(k-a)/(b-a),tx=c.p0.x+(c.dest.x-c.p0.x)*u,ty=c.p0.y+(c.dest.y-c.p0.y)*u;sc.move(pl,tx-pl.x,ty-pl.y);pl.lift=Math.sin(u*Math.PI)*(c.lift===undefined?46:c.lift);};
const cone=(sc,c,range,cos,mult,opt,dir)=>{const pl=sc.player,f=dir||c.face;let n=0;for(const e of sc.enemies.slice()){if(e.dead)continue;const dx=e.x-pl.x,dy=e.y-pl.y,d=Math.hypot(dx,dy);if(d<=range+e.r&&(d<.8||(dx*f.x+dy*f.y)/d>=cos)){sc.hitEnemy(e,mult,opt||{knock:0});n++;}}return n;};
const push=(sc,e,dx,dy,steps)=>{if(e.dead||e.boss)return;steps=steps||3;for(let i=0;i<steps;i++)sc.time.delayedCall(i*35,()=>{if(!e.dead)sc.move(e,dx/steps,dy/steps);});};
const cracks=(sc,x,y,r,col,n)=>{const p=iso(x,y),ls=Array.from({length:n||9},(_,i)=>[i/(n||9)*TAU+R(-.3,.3),R(.55,1)]);sc.addShape({dur:1.1,draw:(g,k)=>{g.lineStyle(3,col,1-k);for(const[a,l]of ls){const e=Math.min(1,k*4)*l*r;g.lineBetween(p.x,p.y,p.x+Math.cos(a)*e*64,p.y+Math.sin(a)*e*32);}}});};
const X=(sc,x,y,col,s)=>{const p=iso(x,y),z=s||46;sc.addShape({layer:'a',dur:.35,draw:(g,k)=>{const e=Math.min(1,k*4)*z,a=1-k;g.lineStyle(7*a+1,col,a);g.lineBetween(p.x-e,p.y-30-e,p.x+e,p.y-30+e);g.lineBetween(p.x+e,p.y-30-e,p.x-e,p.y-30+e);}});};
const overlay=(sc,col,al,ms)=>{const w=sc.scale.width,h=sc.scale.height,o=sc.fullRect(col).setDepth(98500);sc.tweens.add({targets:o,alpha:al,duration:ms,yoyo:true,hold:ms,onComplete:()=>o.destroy()});};
const shake=(sc,ms,i)=>sc.cameras.main.shake(ms,i);
const glowHand=(kind,n,tip,col)=>(sc,c,k)=>{if(k<(window.ANIM.SKT[c.id].w)&&Math.random()<.7)sc.emitScr(kind,sc.handScr('F',tip),n,col);};
/* oyuncuyu izleyen, oyuncunun hemen arkasında çizilen efekt (kanat, kubbe, aura) */
const follow=(sc,dur,fn,end)=>{const pl=sc.player,gf=sc.add.graphics();let alive=true;
  sc.addShape({dur,tick:()=>{if(!alive)return;gf.clear();const p=iso(pl.x,pl.y);gf.setDepth(p.y-1);fn(gf,p,sc.time0/1000,pl);},draw:NO,onEnd:()=>{alive=false;gf.destroy();if(end)end();}});};
const spark=(sc,x,y,n,col,z)=>sc.emit('spark',x,y,n,{z:z||26,spread:12,col});
const bolt2=(sc,ax,ay,bx,by,col,dur,w)=>{const A=iso(ax,ay),B=iso(bx,by);sc.bolt({x:A.x,y:A.y-30},{x:B.x,y:B.y-30},col,dur||.2,w||5);};
const arrow=(sc,c,o)=>{const pl=sc.player;sc.shoot(pl,{x:Math.cos(o.a),y:Math.sin(o.a)},o.speed||16,o.m*c.m,o.col,Object.assign({mine:true,tex:'p_arrow',add:true,life:1.1,scale:1},o));};
const ELC={f:0xff7a2a,i:0x7fdcff,l:0xfff27a};
/* ======================================================= SAVAŞÇI */
SK.w_steel={start(sc,c){const pl=sc.player;c.ang=0;c.last=0;sc.ring(pl.x,pl.y,3,0xdfe4ee,450);sc.emit('dust',pl.x,pl.y,8,{z:4,spread:20});},
 fire(sc,c){shake(sc,140,.006);},
 upd(sc,c,k,dt){if(k>.1&&k<.9&&dt)sc.move(sc.player,c.face.x*1.4*dt,c.face.y*1.4*dt);},
 tick(sc,c){const pl=sc.player;c.ang+=.42;const p=iso(pl.x,pl.y),a0=c.ang;
  for(const off of[0,Math.PI])sc.addShape({layer:'a',dur:.15,draw:(g,k)=>{g.lineStyle(9*(1-k)+2,off?0xaab4c8:0xf0f4fa,.85*(1-k));g.beginPath();for(let i=0;i<=8;i++){const a=a0+off-i*.17,q=iso(Math.cos(a)*2.1,Math.sin(a)*2.1);i?g.lineTo(p.x+q.x,p.y+q.y-30):g.moveTo(p.x+q.x,p.y+q.y-30);}g.strokePath();}});
  if(Math.random()<.5)sc.emit('steel',pl.x+Math.cos(a0)*2,pl.y+Math.sin(a0)*2,1,{z:26,spread:6,col:0xdde3ee});
  if(sc.time0-c.last>130){c.last=sc.time0;sc.hitArea(pl.x,pl.y,2.8,.8*c.m,{knock:0});}}};
SK.w_skull={start(sc,c){c.tg=pick(sc,c,6);if(c.tg)sc.marker(c.tg.x,c.tg.y,1.3,0xff2a2a,0,.6);},
 upd:(sc,c,k)=>{if(k>.3&&k<.6&&Math.random()<.4)sc.emit('dust',sc.player.x,sc.player.y,1,{z:4,spread:10});},
 fire(sc,c){const pl=sc.player,t=c.tg&&!c.tg.dead?c.tg:null,x=t?t.x:pl.x+c.face.x*1.8,y=t?t.y:pl.y+c.face.y*1.8;
  sc.ring(x,y,2.2,0xff2a2a,450);later(sc,110,()=>sc.ring(x,y,1.3,0xffffff,350));cracks(sc,x,y,2.2,0xe8d0c0,7);sc.emit('dust',x,y,22,{z:8,spread:22});sc.emit('blood',x,y,16,{z:24,spread:14});X(sc,x,y,0xff3030);shake(sc,240,.013);
  if(t){sc.hitEnemy(t,7.2*c.m,{knock:0});t.stun=1.2;sc.floatText(t.x,t.y,'Parçalandı!','#ff6a5a',18);}else sc.hitArea(x,y,1.6,3.4*c.m,{knock:0});}};
SK.w_charge={start(sc,c){const pl=sc.player;c.dest={x:pl.x+c.face.x*6,y:pl.y+c.face.y*6};c.hit=new Set();c.lift=8;sc.emit('dust',pl.x,pl.y,8,{z:4});},
 upd(sc,c,k){const pl=sc.player;move(sc,c,k,.15,.6);if(k>.15&&k<.62){sc.emit('dust',pl.x,pl.y,1,{z:4,spread:8});if(Math.random()<.6){const p=iso(pl.x,pl.y),f=iso(c.face.x,c.face.y),n=Math.hypot(f.x,f.y)||1,oy=R(-50,-8);sc.addShape({layer:'a',dur:.18,draw:(g,kk)=>{g.lineStyle(3,0xff2a3a,.8*(1-kk));g.lineBetween(p.x-f.x/n*10,p.y+oy,p.x-f.x/n*(60+R(0,40)),p.y+oy-f.y/n*30);}});}
  for(const e of sc.enemies.slice())if(!e.dead&&!c.hit.has(e)&&Math.hypot(e.x-pl.x,e.y-pl.y)<1.5+e.r){c.hit.add(e);sc.hitEnemy(e,2.4*c.m,{knock:0});e.stun=.6;push(sc,e,c.face.x*2.6,c.face.y*2.6,4);sc.emit('blood',e.x,e.y,8,{z:24,spread:10});sc.emit('dust',e.x,e.y,8,{z:6,spread:14});sc.ring(e.x,e.y,1.4,0xff3a3a,300);shake(sc,90,.006);}}},
 fire(sc,c){shake(sc,100,.004);}};
SK.w_axes={upd:glowHand('steel',1,true,0xdde3ee),
 fire(sc,c){const pl=sc.player,strike=(side)=>{const f=rotv(c.face,side*.45),fx=pl.x+f.x*1.9,fy=pl.y+f.y*1.9;sc.slash(pl,f,2.8,side>0?0xfff0d0:0xd0e4ff);sc.slash(pl,rotv(f,side*.2),2.4,0xffffff);X(sc,fx,fy,0xe8ecf4,52);sc.emit('steel',fx,fy,10,{z:26,spread:14,col:0xe8ecf4});sc.emit('dust',fx,fy,4,{z:8});cone(sc,c,3.1,.2,2.3*c.m,{knock:0});shake(sc,110,.006);};
  strike(1);later(sc,300,()=>strike(-1));}};
SK.w_fury={start(sc,c){sc.emit('dust',sc.player.x,sc.player.y,6,{z:4});},
 fire(sc,c){const pl=sc.player;pl.buffs.rage=11;pl.buffs.rapid=11;[0,150,320].forEach((t,i)=>later(sc,t,()=>sc.ring(pl.x,pl.y,2.2+i*1.3,[0xff2a2a,0xff6a2a,0xffa028][i],500)));shake(sc,280,.01);sc.floatText(pl.x,pl.y,'ÖFKE!','#ff4a3a',24);
  follow(sc,11,(g,p,t)=>{if(!(pl.buffs.rage>0)){return;}const a=.5+.25*Math.sin(t*9);for(let i=0;i<3;i++){const r=(.55+((t*1.4+i/3)%1)*1.1);g.lineStyle(3,0xff2a2a,a*(1-(r-.55)/1.1));g.strokeEllipse(p.x,p.y-26,r*80,r*100);}
    g.fillStyle(0xff1a1a,.9);g.fillEllipse(p.x-5,p.y-63,4,3);g.fillEllipse(p.x+5,p.y-63,4,3);g.fillStyle(0xff3030,.1+.06*Math.sin(t*9));g.fillEllipse(p.x,p.y-30,80,100);if(Math.random()<.5)sc.emit('blood',pl.x,pl.y,1,{z:40,spread:18});});}};
SK.w_shock={start(sc,c){sc.emit('dust',sc.player.x,sc.player.y,5,{z:4});},
 fire(sc,c){const pl=sc.player,x=pl.x+c.face.x*1.2,y=pl.y+c.face.y*1.2;pl.lift=0;[0,140,300].forEach((t,i)=>later(sc,t,()=>sc.ring(x,y,3+i*1.4,[0xd8c8a8,0xffd23f,0xb08a50][i],550)));cracks(sc,x,y,5.2,0xe8d8b0,14);sc.emit('dust',x,y,40,{z:6,spread:80});shake(sc,320,.015);
  for(const e of sc.enemies.slice())if(!e.dead&&Math.hypot(e.x-x,e.y-y)<5.4+e.r){sc.hitEnemy(e,2.5*c.m,{knock:0});e.slow=3.5;e.stun=.4;}
  for(let i=0;i<5;i++)later(sc,i*70,()=>sc.emit('dust',x+R(-3,3),y+R(-3,3),4,{z:10,spread:30}));}};
SK.w_ironarmor={upd:(sc,c,k)=>{if(k>.3&&k<.6&&Math.random()<.6)sc.emitScr('steel',sc.handScr('F',true),1,0xdde3ee);},
 fire(sc,c){const pl=sc.player;pl.buffs.ward=9;sc.ring(pl.x,pl.y,2.4,0xaab4c8,500);sc.emit('steel',pl.x,pl.y,18,{z:34,spread:26,col:0xdde3ee});sc.floatText(pl.x,pl.y,'Zırh!','#cfd8e8',20);
  follow(sc,9,(g,p,t)=>{if(!(pl.buffs.ward>0))return;const a=.55+.2*Math.sin(t*6);for(let i=0;i<6;i++){const an=t*1.4+i/6*TAU,x=p.x+Math.cos(an)*34,y=p.y-30+Math.sin(an)*44;g.fillStyle(i%2?0xc9d0de:0x8e98ac,a);g.fillTriangle(x-9,y+11,x+9,y+11,x,y-12);g.lineStyle(1.5,0xffffff,a);g.strokeTriangle?g.strokeTriangle(x-9,y+11,x+9,y+11,x,y-12):0;}
    g.lineStyle(3,0xdfe6f2,a*.8);g.strokeEllipse(p.x,p.y-30,80,100);g.fillStyle(0xaab4c8,.1);g.fillEllipse(p.x,p.y-30,80,100);});}};
SK.w_reaper={start(sc,c){const pl=sc.player,t=pick(sc,c,7);c.tg=t;c.st=0;if(t){const d=toward(pl,t),len=Math.max(0,d.n-1.2);c.dest={x:pl.x+d.x*len,y:pl.y+d.y*len};}},
 fire:NO,
 upd(sc,c,k){const pl=sc.player;move(sc,c,k,.02,.16);const t=c.tg&&!c.tg.dead?c.tg:null;
  if(t&&k<.9){const d=toward(pl,t);pl.face=d;c.face=d;}
  const hitOne=(m,col,ang,big)=>{const x=t?t.x:pl.x+c.face.x*1.6,y=t?t.y:pl.y+c.face.y*1.6,f=rotv(c.face,ang);sc.slash(pl,f,2.4,col);sc.slash(pl,rotv(f,ang*.3),2.1,0xffffff);X(sc,x,y,col,big?80:50);sc.emit('blood',x,y,big?30:12,{z:26,spread:big?26:12});
    if(t)sc.hitEnemy(t,m*c.m,{knock:0});else cone(sc,c,2.6,.1,m*c.m,{knock:0});shake(sc,big?300:110,big?.016:.006);if(big){sc.ring(x,y,3,0xff2a2a,500);sc.ring(x,y,1.8,0xffffff,350);sc.emit('dust',x,y,12,{z:6,spread:30});}};
  if(k>=.22&&c.st<1){c.st=1;hitOne(1.8,0xff5a5a,.9);}if(k>=.52&&c.st<2){c.st=2;hitOne(1.8,0xffffff,-.9);}if(k>=.78&&c.st<3){c.st=3;hitOne(4.4,0xff2a2a,0,true);}}};
SK.w_fist={start(sc,c){const pl=sc.player,t=pick(sc,c,6);c.tg=t;if(t){const d=toward(pl,t),len=Math.max(0,d.n-1.4);c.dest={x:pl.x+d.x*len,y:pl.y+d.y*len};c.lift=6;}},
 upd(sc,c,k){move(sc,c,k,.1,.44);if(k<.5&&Math.random()<.5)sc.emitScr('light',sc.handScr('B'),1);},
 fire(sc,c){const pl=sc.player,t=c.tg&&!c.tg.dead?c.tg:null,x=t?t.x:pl.x+c.face.x*1.5,y=t?t.y:pl.y+c.face.y*1.5;
  sc.ring(x,y,2.2,0xfff0a0,420);sc.ring(x,y,1.2,0xffffff,300);sc.emit('light',x,y,26,{z:30,spread:20});sc.emit('dust',x,y,8,{z:8});X(sc,x,y,0xffe070,60);shake(sc,220,.012);
  if(t){sc.hitEnemy(t,4.8*c.m,{knock:0});t.stun=.6;const d=toward(pl,t);push(sc,t,d.x*3.4,d.y*3.4,5);}else sc.hitArea(x,y,1.5,2.4*c.m,{knock:0});}};
SK.w_doom={start(sc,c){c.ctr=clampAim(sc,c,9);sc.marker(c.ctr.x,c.ctr.y,5,0xff2a2a,0,1.7);overlay(sc,0x300000,.3,800);},
 upd:(sc,c,k)=>{if(k<.7&&Math.random()<.5)sc.emitScr('blood',sc.handScr('F',true),1);},
 fire(sc,c){const o=c.ctr;later(sc,120,()=>{sc.pillar(o.x,o.y,0xff2a2a,.9,170,0xffffff);[0,120,260].forEach((t,i)=>later(sc,t,()=>sc.ring(o.x,o.y,2.6+i*1.6,[0xffffff,0xff3a3a,0xb3121c][i],600)));cracks(sc,o.x,o.y,5.5,0xff5a3a,16);
  sc.emit('blood',o.x,o.y,50,{z:24,spread:70});sc.emit('dust',o.x,o.y,40,{z:6,spread:80});shake(sc,520,.022);sc.cameras.main.flash(260,255,200,180);SND.fx('boss');
  for(const e of sc.enemies.slice())if(!e.dead&&Math.hypot(e.x-o.x,e.y-o.y)<5+e.r){sc.hitEnemy(e,10.5*c.m,{knock:0});e.stun=1.5;}
  later(sc,380,()=>{sc.ring(o.x,o.y,5.2,0xff6a3a,500);sc.hitArea(o.x,o.y,5,1.6*c.m,{knock:0});});});}};
/* ======================================================= SUİKASTÇI */
const ghostImg=(sc,col,al)=>{const pl=sc.player,im=pl.img,key=im&&im.texture&&im.texture.key;if(!key)return null;
  return sc.add.image(pl.x,pl.y,key).setOrigin(im.originX===undefined?.5:im.originX,im.originY===undefined?.8:im.originY).setScale(im.scaleX||1,im.scaleY||1).setFlipX(!!im.flipX).setTint(col).setAlpha(al);};
SK.a_phantom={start(sc,c){c.tg=pick(sc,c,9);c.van=c.arr=false;},
 upd(sc,c,k){const pl=sc.player;
  if(k>=.3&&!c.van){c.van=true;pl.hidden=true;pl.inv=1.4;sc.emit('dark',pl.x,pl.y,26,{z:30,spread:20});sc.ring(pl.x,pl.y,1.6,0x6a2aa0,400);
    const t=c.tg&&!c.tg.dead?c.tg:null;if(t){const d=toward(pl,t);c.dest={x:t.x+d.x*1.1,y:t.y+d.y*1.1};c.look={x:-d.x,y:-d.y};}else{const q=clampAim(sc,c,5);c.dest=q;c.look=c.face;}}
  if(k>=.5&&!c.arr){c.arr=true;pl.hidden=false;if(c.dest&&!sc.blocked(c.dest.x,c.dest.y)){pl.x=c.dest.x;pl.y=c.dest.y;}pl.face=c.look;c.face=c.look;sc.orient(pl,c.look.x,c.look.y);sc.emit('dark',pl.x,pl.y,26,{z:30,spread:20});sc.ring(pl.x,pl.y,1.8,0xb25cff,400);}},
 fire(sc,c){const pl=sc.player,t=c.tg&&!c.tg.dead?c.tg:null;sc.trail();const x=t?t.x:pl.x+c.face.x*1.4,y=t?t.y:pl.y+c.face.y*1.4;
  sc.slash(pl,rotv(c.face,.6),2.2,0xb25cff);later(sc,60,()=>sc.slash(pl,rotv(c.face,-.6),2.2,0xff5ad0));X(sc,x,y,0xd08aff,64);sc.emit('dark',x,y,16,{z:30,spread:14});
  const hit=()=>{if(t&&!t.dead)sc.hitEnemy(t,1.9*c.m,{el:'d',knock:0,cb:45});else cone(sc,c,2.2,.1,1.9*c.m,{knock:0,cb:45});};hit();later(sc,90,hit);}};
SK.a_needle={upd:glowHand('poison',1),
 fire(sc,c){const pl=sc.player;sc.shoot(pl,c.face,19,1.9*c.m,0x8cff4a,{mine:true,tex:'p_dagger',add:false,spin:1100,trail:'poison',life:1,scale:1.15,el:'p',
  onHit:e=>{e.dot={t:6,d:sc.st.atk*.34*c.m};e.slow=1.6;sc.emit('poison',e.x,e.y,14,{z:30,spread:14});sc.ring(e.x,e.y,1.4,0x8cff4a,350);sc.cloud(e.x,e.y,1.2,3,[0x6aca3a,0x3a8a2a],.6,()=>{if(!e.dead)sc.hitEnemy(e,.12*c.m,{el:'p',magic:true,knock:0});},'poison');},
  onEnd:b=>sc.emit('poison',b.x,b.y,5,{z:12})});}};
SK.a_clones={start(sc,c){c.tg=pick(sc,c,9);},
 upd(sc,c,k){if(k<.4&&Math.random()<.5)sc.emitScr('dark',sc.handScr('F'),1);},
 fire(sc,c){const pl=sc.player,t=c.tg&&!c.tg.dead?c.tg:null,perp={x:-c.face.y,y:c.face.x};sc.ring(pl.x,pl.y,2,0x8a3aff,450);sc.emit('dark',pl.x,pl.y,24,{z:30,spread:24});
  [-1,1].forEach((sd,i)=>{const gx=pl.x+perp.x*sd*1.4,gy=pl.y+perp.y*sd*1.4,img=ghostImg(sc,0x7a3aff,.6),st={x:gx,y:gy};let hit=false;
    sc.addShape({layer:'g',dur:.9,delay:i*.12,tick:(dt,s)=>{const tg=t&&!t.dead?t:null,k=s.t/s.dur;
      if(tg&&k<.45){const d=toward(st,{x:tg.x+perp.x*sd*.9,y:tg.y+perp.y*sd*.9});st.x+=d.x*Math.min(d.n,9*dt);st.y+=d.y*Math.min(d.n,9*dt);}
      else if(!tg&&k<.45){st.x+=c.face.x*5*dt;st.y+=c.face.y*5*dt;}
      if(k>=.45&&!hit){hit=true;const x=tg?tg.x:st.x+c.face.x,y=tg?tg.y:st.y+c.face.y;X(sc,x,y,0xb25cff,56);sc.ring(x,y,1.5,0xb25cff,300);sc.emit('dark',x,y,12,{z:30,spread:12});sc.slash({x:st.x,y:st.y},toward(st,{x,y}),2,0xb25cff);if(tg)sc.hitEnemy(tg,2.4*c.m,{el:'d',knock:0});else sc.hitArea(x,y,1.5,2.4*c.m,{knock:0});}
      const p=iso(st.x,st.y);if(img)img.setPosition(p.x,p.y).setDepth(p.y).setAlpha(.55*(1-sm((k-.7)/.3)));if(Math.random()<.4)sc.emit('dark',st.x,st.y,1,{z:30,spread:8});},
     draw:(g,k,s)=>{if(img)return;const p=iso(st.x,st.y),a=.5*(1-sm((k-.7)/.3));g.fillStyle(0x7a3aff,a);g.fillEllipse(p.x,p.y-26,22,46);g.fillEllipse(p.x,p.y-54,14,14);},onEnd:()=>{if(img)img.destroy();sc.emit('dark',st.x,st.y,10,{z:30});}});});}};
SK.a_combo={start(sc,c){const pl=sc.player,t=pick(sc,c,7);c.tg=t;c.st=0;if(t){const d=toward(pl,t),len=Math.max(0,d.n-1.2);c.dest={x:pl.x+d.x*len,y:pl.y+d.y*len};c.lift=6;}},fire:NO,
 upd(sc,c,k){const pl=sc.player,t=c.tg&&!c.tg.dead?c.tg:null;move(sc,c,k,.02,.14);if(t&&k<.9){const d=toward(pl,t);pl.face=d;c.face=d;}
  const hit=(m,ang,col,big)=>{const x=t?t.x:pl.x+c.face.x*1.5,y=t?t.y:pl.y+c.face.y*1.5;sc.trail();sc.slash(pl,rotv(c.face,ang),2.1,col);X(sc,x,y,col,big?76:44);sc.emit('dark',x,y,big?24:8,{z:28,spread:12});
    if(t)sc.hitEnemy(t,m*c.m,{knock:0,el:big?'d':undefined});else cone(sc,c,2.2,.1,m*c.m,{knock:0});if(big){sc.ring(x,y,2.6,0xb25cff,450);shake(sc,200,.011);sc.emit('blood',x,y,16,{z:26,spread:14});}};
  const S=[[.2,()=>hit(.95,.7,0xb25cff)],[.32,()=>hit(.95,-.7,0xd08aff)],[.46,()=>{hit(.8,.5,0x9a40ff);later(sc,60,()=>hit(.8,-.5,0xff5ad0));}],[.76,()=>hit(3.8,0,0xff3a8a,true)]];
  while(c.st<S.length&&k>=S[c.st][0]){S[c.st][1]();c.st++;}}};
SK.a_fog={upd:glowHand('dark',1),
 fire(sc,c){const pl=sc.player,x=pl.x,y=pl.y;sc.ring(x,y,4.4,0x6a2aa0,600);sc.emit('smoke',x,y,24,{z:12,spread:60});sc.emit('dark',x,y,16,{z:10,spread:50});
  sc.cloud(x,y,4.4,7,[0x2a1a3e,0x4a7a32,0x120a1c],.5,()=>{for(const e of sc.enemies.slice())if(!e.dead&&Math.hypot(e.x-x,e.y-y)<4.4+e.r){sc.hitEnemy(e,.5*c.m,{el:'p',magic:true,knock:0});e.slow=1;}sc.emit('poison',x+R(-3,3),y+R(-3,3),2,{z:8,spread:10});},'dark');}};
SK.a_mark={upd:glowHand('blood',1,true),
 start(sc,c){c.tg=pick(sc,c,14);},
 fire(sc,c){const t=c.tg&&!c.tg.dead?c.tg:null;if(!t)return fail(sc,c);t.mark=9;sc.hitEnemy(t,1.3*c.m,{knock:0});sc.ring(t.x,t.y,1.8,0xff2a2a,450);sc.emit('blood',t.x,t.y,16,{z:50,spread:12});sc.floatText(t.x,t.y,'İŞARETLENDİ','#ff4a4a',16);
  sc.addShape({layer:'a',dur:9.2,draw:(g,k,s)=>{if(t.dead||!(t.mark>0)){s.t=s.dur;return;}const p=iso(t.x,t.y),y=p.y-95*(t.scale||1)-6+Math.sin(sc.time0/180)*3,a=.7+.3*Math.sin(sc.time0/110);
    g.lineStyle(2,0xff2a2a,a);g.strokeEllipse(p.x,p.y,70,35);g.fillStyle(0xff1a1a,.12);g.fillEllipse(p.x,p.y,70,35);g.fillStyle(0xe8e0d8,a);g.fillEllipse(p.x,y,17,15);g.fillRect(p.x-5,y+4,10,7);g.fillStyle(0x300000,1);g.fillEllipse(p.x-4,y-1,4,4);g.fillEllipse(p.x+4,y-1,4,4);}});}};
SK.a_leap={start(sc,c){const pl=sc.player,q=clampAim(sc,c,7),d=toward(pl,q);c.dest=d.n<2.2?{x:pl.x+c.face.x*2.2,y:pl.y+c.face.y*2.2}:q;c.land=false;c.lift=70;sc.emit('dark',pl.x,pl.y,10,{z:6});},fire:NO,
 upd(sc,c,k){const pl=sc.player;move(sc,c,k,.15,.58);if(k>.15&&k<.58){sc.emit('dark',pl.x,pl.y,1,{z:30+pl.lift,spread:6});if(Math.random()<.5){const g0=ghostImg(sc,0x5a2aa0,.4);if(g0){const p=iso(pl.x,pl.y);g0.setPosition(p.x,p.y-pl.lift).setDepth(p.y-1);sc.tweens.add({targets:g0,alpha:0,duration:260,onComplete:()=>g0.destroy()});}}}
  if(k>=.58&&!c.land){c.land=true;pl.lift=0;const x=pl.x,y=pl.y;sc.ring(x,y,3,0x8a3aff,450);sc.ring(x,y,1.8,0xd08aff,350);cracks(sc,x,y,2.8,0xb25cff,10);sc.emit('dark',x,y,34,{z:8,spread:34});sc.emit('dust',x,y,10,{z:4,spread:24});shake(sc,170,.009);sc.hitArea(x,y,2.8,3.2*c.m,{el:'d',knock:0});}}};
SK.a_massacre={start(sc,c){c.tg=pick(sc,c,9);if(!c.tg)return;c.st=0;},
 fire(sc,c){const pl=sc.player;if(!c.tg)return fail(sc,c);pl.hidden=true;pl.inv=2.8;sc.emit('smoke',pl.x,pl.y,24,{z:20,spread:30});sc.ring(pl.x,pl.y,2,0x222222,400);},
 upd(sc,c,k){const pl=sc.player,t=c.tg;if(!t||c.st===undefined)return;
  const step=(final)=>{if(t.dead)return;const a=R(0,TAU),nx=t.x+Math.cos(a)*1.3,ny=t.y+Math.sin(a)*1.3;sc.emit('smoke',pl.x,pl.y,8,{z:30,spread:14});if(!sc.blocked(nx,ny)){pl.x=nx;pl.y=ny;}const d=toward(pl,t);pl.face=d;c.face=d;sc.orient(pl,d.x,d.y);
    sc.emit('smoke',pl.x,pl.y,8,{z:30,spread:14});sc.emit('dark',t.x,t.y,10,{z:30});sc.slash(pl,d,2,final?0xff2a2a:0xb25cff);X(sc,t.x,t.y,final?0xff2a2a:0xb25cff,final?90:50);
    if(final){sc.ring(t.x,t.y,2.6,0xff2a2a,500);sc.emit('blood',t.x,t.y,36,{z:26,spread:30});shake(sc,260,.014);sc.hitArea(t.x,t.y,2.2,3.2*c.m,{knock:0});}sc.hitEnemy(t,(final?2.6:1.5)*c.m,{knock:0,cb:final?60:25});};
  if(k>=.2&&c.st<1){c.st=1;step();}if(k>=.4&&c.st<2){c.st=2;step();}if(k>=.6&&c.st<3){c.st=3;step();}if(k>=.8&&c.st<4){c.st=4;step(true);pl.hidden=false;}
  if(k>=.9&&pl.hidden)pl.hidden=false;}};
SK.a_rain={start(sc,c){c.ctr=clampAim(sc,c,9);sc.marker(c.ctr.x,c.ctr.y,3.3,0xb25cff,0,1.6);},
 upd:(sc,c,k)=>{if(k<.8&&Math.random()<.6)sc.emitScr('dark',sc.handScr(Math.random()<.5?'F':'B'),1);},
 fire(sc,c){const o=c.ctr;for(let i=0;i<20;i++){const a=R(0,TAU),r=Math.sqrt(Math.random())*3.2,x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r;
  sc.drop(x,y,.1+i*.075,.32,(g,p,k)=>{const yy=p.y-500*(1-k);g.lineStyle(3,0xb25cff,1);g.lineBetween(p.x,yy-26,p.x,yy);g.fillStyle(0xe0d0ff,1);g.fillTriangle(p.x-4,yy,p.x+4,yy,p.x,yy+14);g.lineStyle(1,0xff2a5a,.7);g.lineBetween(p.x,yy-26,p.x,yy-70*(1-k));},
   ()=>{sc.emit('dark',x,y,3,{z:6,spread:6});sc.emit('blood',x,y,2,{z:8});sc.hitArea(x,y,1.1,.85*c.m,{knock:0});if(i%4===0)sc.ring(x,y,.9,0xb25cff,260);});}
  shake(sc,1600,.002);}};
SK.a_shade={start(sc,c){const pl=sc.player;c.ctr=clampAim(sc,c,8);const seen=new Set(),list=[];let from=c.ctr;for(let i=0;i<6;i++){const t=sc.nearEnemies(from.x,from.y,7,seen)[0];if(!t)break;seen.add(t);list.push(t);from=t;}c.list=list;c.st=0;c.fin=false;
  sc.marker(c.ctr.x,c.ctr.y,4,0x8a3aff,0,1.2);},
 fire(sc,c){const pl=sc.player;pl.hidden=true;pl.inv=3.5;sc.emit('dark',pl.x,pl.y,34,{z:30,spread:26});sc.ring(pl.x,pl.y,2.4,0x6a2aa0,500);},
 upd(sc,c,k){const pl=sc.player,n=Math.max(1,c.list.length);
  if(k>=.2&&k<.86){const s=Math.min(n-1,Math.floor((k-.2)/(.66/n)));
    if(c.list.length&&s>=c.st&&c.st<c.list.length){const t=c.list[c.st];c.st++;if(t&&!t.dead){const o={x:pl.x,y:pl.y};const d=toward(o,t),nx=t.x+d.x*1.2,ny=t.y+d.y*1.2;if(!sc.blocked(nx,ny)){pl.x=nx;pl.y=ny;}const A=iso(o.x,o.y),B=iso(pl.x,pl.y);
        sc.addShape({layer:'a',dur:.5,draw:(g,kk)=>{g.lineStyle(14*(1-kk)+2,0x1a0a2a,.8*(1-kk));g.lineBetween(A.x,A.y-30,B.x,B.y-30);g.lineStyle(5*(1-kk)+1,0xb25cff,.9*(1-kk));g.lineBetween(A.x,A.y-30,B.x,B.y-30);}});
        sc.emit('dark',t.x,t.y,12,{z:30,spread:14});X(sc,t.x,t.y,0xb25cff,54);sc.hitEnemy(t,3.4*c.m,{el:'d',knock:0});}}}
  if(k>=.88&&!c.fin){c.fin=true;pl.hidden=false;const x=pl.x,y=pl.y;sc.ring(x,y,4.2,0x8a3aff,600);sc.ring(x,y,2.4,0xe0c0ff,450);sc.emit('dark',x,y,44,{z:20,spread:50});shake(sc,300,.015);sc.cameras.main.flash(160,150,80,220);sc.hitArea(x,y,4.2,5.2*c.m,{el:'d',knock:0});}}};
/* ======================================================= BÜYÜCÜ */
SK.m_dragon={upd:glowHand('fire',2,true),
 fire(sc,c){const pl=sc.player,a=Math.atan2(c.face.y,c.face.x);arrow(sc,c,{a,m:3.6,col:0xff6a1f,speed:11,life:1.5,pierce:true,tex:'p_glow',scale:1.4,trail:'fire',el:'f',onEnd:b=>sc.emit('fire',b.x,b.y,14,{z:30,spread:16})});
  const b=sc.shots[sc.shots.length-1],hist=[];
  sc.addShape({layer:'a',dur:1.9,tick:(dt,s)=>{const live=sc.shots.includes(b);if(live)hist.unshift({x:b.x,y:b.y});else s.gone=(s.gone||0)+dt;if(hist.length>40)hist.pop();if(live&&Math.random()<.7)sc.emit('fire',b.x,b.y,1,{z:34,spread:10});},
   draw:(g,k,s)=>{const fade=1-sm((s.gone||0)/.4);if(fade<=0||!hist.length)return;const t=sc.time0/1000;
     for(let i=Math.min(hist.length-1,11);i>=0;i--){const h=hist[Math.min(hist.length-1,i*3)],p=iso(h.x,h.y),w=Math.sin(t*14-i*.8)*7,r=(i?20-i*1.2:26);g.fillStyle(i%2?0xff4a10:0xff8a1f,.8*fade);g.fillEllipse(p.x+w,p.y-32,Math.max(6,r),Math.max(5,r*.8));g.fillStyle(0xffe27a,.7*fade);g.fillEllipse(p.x+w,p.y-32,Math.max(3,r*.45),Math.max(3,r*.4));}
     const h=hist[0],p=iso(h.x,h.y),f=iso(Math.cos(a),Math.sin(a)),n=Math.hypot(f.x,f.y)||1,fx=f.x/n,fy=f.y/n,fl=Math.sin(t*16)*14;
     g.fillStyle(0xff3a10,.85*fade);g.fillTriangle(p.x+fx*30,p.y-32+fy*15,p.x-fy*14,p.y-32+fx*7,p.x+fy*14,p.y-32-fx*7);
     g.fillStyle(0xff6a1f,.6*fade);g.fillTriangle(p.x-fy*12,p.y-32+fx*6,p.x-fy*(46+fl),p.y-32-24+fx*8,p.x-fx*16,p.y-32);g.fillTriangle(p.x+fy*12,p.y-32-fx*6,p.x+fy*(46-fl),p.y-32-24-fx*8,p.x-fx*16,p.y-32);
     g.fillStyle(0xffffff,.95*fade);g.fillEllipse(p.x+fx*8,p.y-36,5,4);}});}};
SK.m_prison={upd:glowHand('ice',1,true),start(sc,c){c.tg=pick(sc,c,11);},
 fire(sc,c){const t=c.tg&&!c.tg.dead?c.tg:null;if(!t)return fail(sc,c);const x=t.x,y=t.y,dur=t.boss?1.8:3.4;t.stun=dur;t.slow=dur+1;sc.hitEnemy(t,2.2*c.m,{el:'i',magic:true,knock:0});t.stun=dur;t.slow=dur+1;
  sc.ring(x,y,2.4,0x7fdcff,500);sc.emit('ice',x,y,26,{z:6,spread:30});sc.cameras.main.flash(100,120,200,255);const sp=Array.from({length:9},(_,i)=>({a:i/9*TAU+R(-.2,.2),r:R(.7,1.1),h:R(60,100)}));
  sc.addShape({layer:'a',dur,draw:(g,k)=>{const u=k<.18?ease(k/.18):1,al=k>.9?(1-k)/.1:1,p=iso(x,y);g.fillStyle(0x9ae4ff,.18*al);g.fillEllipse(p.x,p.y-34,86*u,110*u);
    for(const q of sp){const bx=p.x+Math.cos(q.a)*q.r*38,by=p.y+Math.sin(q.a)*q.r*19,h=q.h*u;g.fillStyle(0x7fdcff,.8*al);g.fillTriangle(bx-8,by,bx+8,by,bx+(p.x-bx)*.25,by-h);g.fillStyle(0xdff7ff,.7*al);g.fillTriangle(bx-2,by,bx+8,by,bx+(p.x-bx)*.2+2,by-h*.8);}
    g.lineStyle(2,0xdff7ff,.7*al);g.strokeEllipse(p.x,p.y,80*u,40*u);},onEnd:()=>{sc.emit('ice',x,y,24,{z:30,spread:26});sc.ring(x,y,1.8,0xdff7ff,350);}});}};
SK.m_orb={upd:(sc,c,k)=>{if(k<.5)sc.emitScr('dark',sc.handScr('F',true),1);},
 fire(sc,c){const a=Math.atan2(c.face.y,c.face.x);arrow(sc,c,{a,m:2.8,col:0xa070ff,speed:9,life:1.6,tex:'p_glow',scale:1.2,splash:2.5,trail:'dark',
   onEnd:b=>{sc.ring(b.x,b.y,2.8,0xa070ff,450);sc.ring(b.x,b.y,1.6,0x6ad0ff,350);sc.emit('light',b.x,b.y,24,{z:30,spread:26,col:0xb090ff});sc.emit('dark',b.x,b.y,16,{z:20,spread:30});shake(sc,160,.008);}});
  const b=sc.shots[sc.shots.length-1];sc.addShape({layer:'a',dur:1.8,draw:(g,k,s)=>{if(!sc.shots.includes(b)){s.t=s.dur;return;}const p=iso(b.x,b.y),t=sc.time0/130;for(let i=0;i<5;i++){const an=t+i*1.2566;g.fillStyle(i%2?0x6ad0ff:0xc080ff,.9);g.fillEllipse(p.x+Math.cos(an)*20,p.y-32+Math.sin(an)*12,6,6);}g.fillStyle(0xffffff,.9);g.fillEllipse(p.x,p.y-32,10,10);g.lineStyle(2,0xa070ff,.7);g.strokeEllipse(p.x,p.y-32,26,26);}});}};
SK.m_chain={upd:(sc,c,k)=>{if(k<.5)sc.emitScr('light',sc.handScr('F',true),1);},start(sc,c){c.tg=pick(sc,c,12);},
 fire(sc,c){const t0=c.tg&&!c.tg.dead?c.tg:null;if(!t0)return fail(sc,c);const seen=new Set([t0]);let from=t0,mult=3.9;sc.cameras.main.flash(100,220,230,255);
  const strike=(t,m,i)=>later(sc,i*120,()=>{if(t.dead)return;const B=iso(t.x,t.y);if(i===0)sc.bolt({x:B.x+R(-30,30),y:B.y-560},{x:B.x,y:B.y-30},0xdfe8ff,.3,9);sc.emit('light',t.x,t.y,16,{z:30,spread:14});sc.ring(t.x,t.y,1.5,0xbad0ff,300);sc.hitEnemy(t,m*c.m,{el:'l',magic:true,knock:0});});
  strike(t0,mult,0);for(let n=1;n<=5;n++){const t=sc.nearEnemies(from.x,from.y,5.5,seen)[0];if(!t)break;seen.add(t);mult*=.78;const A=from,tt=t,m=mult,i=n;later(sc,i*120-60,()=>{if(!tt.dead&&!A.dead)bolt2(sc,A.x,A.y,tt.x,tt.y,0x9ad0ff,.22,6);});strike(t,m,n);from=t;}}};
SK.m_mirror={upd:(sc,c,k)=>{if(k>.3&&k<.9&&Math.random()<.5)sc.emitScr('light',sc.handScr('F',true),1,0xb090ff);},
 fire(sc,c){const pl=sc.player;pl.buffs.mirror=10;sc.ring(pl.x,pl.y,2.6,0xa070ff,500);sc.emit('light',pl.x,pl.y,20,{z:30,spread:26,col:0xb090ff});sc.floatText(pl.x,pl.y,'Ayna!','#c0a0ff',20);
  follow(sc,10,(g,p,t)=>{if(!(pl.buffs.mirror>0))return;const a=.6+.2*Math.sin(t*5);g.fillStyle(0x8a70ff,.1);g.fillEllipse(p.x,p.y-30,96,118);g.lineStyle(2,0xb090ff,a*.7);g.strokeEllipse(p.x,p.y-30,96,118);
    for(let i=0;i<5;i++){const an=t*2+i/5*TAU,x=p.x+Math.cos(an)*52,y=p.y-30+Math.sin(an)*62,s=Math.sin(an)>0?1:.7;g.fillStyle(i%2?0x6ad0ff:0xc080ff,a*s);g.fillTriangle(x,y-13*s,x+7*s,y,x,y+13*s);g.fillTriangle(x,y-13*s,x-7*s,y,x,y+13*s);g.fillStyle(0xffffff,.6*s);g.fillTriangle(x,y-13*s,x+2,y,x,y);}});}};
SK.m_burst={upd:(sc,c,k)=>{if(k<.5&&sc.player.joints)sc.emit('light',sc.player.x,sc.player.y,1,{z:36,spread:30,col:0xa0a0ff});},
 fire(sc,c){const pl=sc.player,x=pl.x,y=pl.y;[0,110,240].forEach((t,i)=>later(sc,t,()=>sc.ring(x,y,3+i*1.6,[0xffffff,0x8a70ff,0x4aa0ff][i],550)));
  const p=iso(x,y);sc.addShape({dur:.7,draw:(g,k)=>{const e=ease(k);g.fillStyle(0x7a5aff,.35*(1-k));g.fillEllipse(p.x,p.y,5.8*90*e,5.8*45*e);g.lineStyle(5*(1-k)+1,0xd0c0ff,1-k);g.strokeEllipse(p.x,p.y,5.8*90*e,5.8*45*e);}});
  sc.emit('light',x,y,40,{z:20,spread:60,col:0xa090ff});sc.emit('dark',x,y,16,{z:10,spread:50});shake(sc,240,.012);sc.cameras.main.flash(120,160,150,255);
  for(const e of sc.enemies.slice())if(!e.dead&&Math.hypot(e.x-x,e.y-y)<5.6+e.r){sc.hitEnemy(e,3.7*c.m,{magic:true,knock:0});const d=toward({x,y},e);push(sc,e,d.x*1.8,d.y*1.8,3);}}};
SK.m_soulfire={upd:glowHand('fire',1,true,0xb070ff),
 fire(sc,c){const pl=sc.player,orbs=[];for(let i=0;i<3;i++)orbs.push({a:i/3*TAU,state:0,x:pl.x,y:pl.y,tg:null,t:0,life:0,launch:.45+i*.3});
  sc.floatText(pl.x,pl.y,'Ruh Ateşi','#b890ff',16);
  sc.addShape({layer:'a',dur:4.5,tick:(dt,s)=>{for(const o of orbs){if(o.state===2)continue;o.t+=dt;
    if(o.state===0){o.a+=dt*7;o.x=pl.x+Math.cos(o.a)*1.1;o.y=pl.y+Math.sin(o.a)*1.1;if(o.t>=o.launch){o.state=1;const L=sc.nearEnemies(pl.x,pl.y,14);o.tg=L[orbs.indexOf(o)%Math.max(1,L.length)]||null;o.v=toward(o,o.tg||{x:o.x+c.face.x,y:o.y+c.face.y});o.life=0;}}
    else{o.life+=dt;if(!o.tg||o.tg.dead){const L=sc.nearEnemies(o.x,o.y,10);o.tg=L[0]||null;}if(o.tg){const d=toward(o,o.tg),k=Math.min(1,dt*14);o.v={x:o.v.x+(d.x-o.v.x)*k,y:o.v.y+(d.y-o.v.y)*k};const n=Math.hypot(o.v.x,o.v.y)||1;o.v.x/=n;o.v.y/=n;}
      const sp=7+o.life*5;o.x+=o.v.x*sp*dt;o.y+=o.v.y*sp*dt;
      if(o.tg&&Math.hypot(o.tg.x-o.x,o.tg.y-o.y)<o.tg.r+.5){o.state=2;sc.hitEnemy(o.tg,2.4*c.m,{el:'f',magic:true,knock:0});sc.hitArea(o.x,o.y,1.5,.8*c.m,{knock:0});sc.ring(o.x,o.y,1.8,0xb070ff,380);sc.emit('fire',o.x,o.y,16,{z:30,spread:14});sc.emit('dark',o.x,o.y,10,{z:30});continue;}
      if(o.life>2.6||sc.blocked(o.x,o.y)){o.state=2;sc.emit('dark',o.x,o.y,8,{z:30});}}
    if(Math.random()<.7)sc.emit('fire',o.x,o.y,1,{z:32,spread:5});}},
   draw:(g)=>{for(const o of orbs){if(o.state===2)continue;const p=iso(o.x,o.y);g.fillStyle(0x6a2aff,.35);g.fillEllipse(p.x,p.y-30,34,30);g.fillStyle(0xb070ff,.9);g.fillEllipse(p.x,p.y-30,18,18);g.fillStyle(0xffffff,.95);g.fillEllipse(p.x,p.y-30,8,8);}}});}};
SK.m_time={start(sc,c){c.ctr=clampAim(sc,c,9);sc.marker(c.ctr.x,c.ctr.y,4.2,0x6ad0ff,0,.9);},
 upd:(sc,c,k)=>{if(k<.6&&Math.random()<.5)sc.emitScr('light',sc.handScr('F',true),1,0x8ab4ff);},
 fire(sc,c){const o=c.ctr,p=iso(o.x,o.y),RR=4.3;let acc=0;sc.ring(o.x,o.y,RR,0x8ab4ff,600);sc.cameras.main.flash(120,140,170,255);
  sc.addShape({dur:7.5,draw:(g,k)=>{const u=k<.08?k/.08:1,al=k>.9?(1-k)/.1:1,t=sc.time0/1000,rx=RR*90*u,ry=RR*45*u;g.fillStyle(0x4a6aff,.12*al);g.fillEllipse(p.x,p.y,rx*2,ry*2);
     g.lineStyle(3,0x9ad0ff,.8*al);g.strokeEllipse(p.x,p.y,rx*2,ry*2);g.lineStyle(2,0xc0a0ff,.7*al);g.strokeEllipse(p.x,p.y,rx*1.5,ry*1.5);
     for(let i=0;i<12;i++){const an=i/12*TAU,l=i%3?.88:.8;g.lineStyle(i%3?1.5:3,0xdff0ff,.8*al);g.lineBetween(p.x+Math.cos(an)*rx*l,p.y+Math.sin(an)*ry*l,p.x+Math.cos(an)*rx*.95,p.y+Math.sin(an)*ry*.95);}
     const h1=-t*1.2,h2=-t*7;g.lineStyle(5,0xffffff,.9*al);g.lineBetween(p.x,p.y,p.x+Math.cos(h1)*rx*.45,p.y+Math.sin(h1)*ry*.45);g.lineStyle(3,0x9ad0ff,.9*al);g.lineBetween(p.x,p.y,p.x+Math.cos(h2)*rx*.8,p.y+Math.sin(h2)*ry*.8);
     for(let i=0;i<6;i++){const an=t*.8+i/6*TAU;g.fillStyle(0xc0a0ff,.7*al);g.fillEllipse(p.x+Math.cos(an)*rx*.65,p.y+Math.sin(an)*ry*.65,7,5);}},
   tick:dt=>{acc+=dt;for(const e of sc.enemies)if(!e.dead&&Math.hypot(e.x-o.x,e.y-o.y)<RR+e.r){e.slow=Math.max(e.slow,.35);e.tslow=.35;}if(acc>.2){acc=0;sc.emit('light',o.x+R(-RR,RR)*.8,o.y+R(-RR,RR)*.8,1,{z:20,spread:6,col:0x9ad0ff});}}});}};
SK.m_storm={start(sc,c){c.ctr=clampAim(sc,c,9);sc.marker(c.ctr.x,c.ctr.y,4,0xffa0ff,0,1.2);},
 upd:(sc,c,k)=>{if(k<.55&&Math.random()<.6)sc.emitScr(['fire','ice','light'][Math.floor(Math.random()*3)],sc.handScr('F',true),1);},
 fire(sc,c){const o=c.ctr;for(let i=0;i<9;i++){const a=R(0,TAU),r=Math.sqrt(Math.random())*3.6,x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r,kind=i%3,d=i*.2;
  if(kind===0){sc.marker(x,y,1.2,0xff5a1f,d,.5);sc.drop(x,y,d,.5,(g,p,k)=>{const yy=p.y-520*(1-k);g.fillStyle(0xff6a1f,.5);g.fillEllipse(p.x,yy-20,40,40);g.fillStyle(0xffd27a,1);g.fillEllipse(p.x,yy-20,18,18);if(Math.random()<.5)sc.emit('fire',x,y,1,{z:520*(1-k)+20,spread:6});},
    ()=>{sc.ring(x,y,2,0xff6a1f,400);sc.emit('fire',x,y,20,{z:10,spread:26});shake(sc,100,.006);sc.hitArea(x,y,1.9,2.4*c.m,{el:'f',magic:true,knock:0});});}
  else if(kind===1){sc.marker(x,y,1.2,0x7fdcff,d,.45);sc.drop(x,y,d,.45,(g,p,k)=>{const yy=p.y-520*(1-k);g.fillStyle(0x9ae4ff,.9);g.fillTriangle(p.x-9,yy-34,p.x+9,yy-34,p.x,yy+14);g.fillStyle(0xffffff,.8);g.fillTriangle(p.x-3,yy-30,p.x+4,yy-30,p.x,yy+8);},
    ()=>{sc.ring(x,y,2,0x7fdcff,400);sc.emit('ice',x,y,22,{z:10,spread:24});sc.hitArea(x,y,1.9,2.0*c.m,{el:'i',magic:true,knock:0});for(const e of sc.nearEnemies(x,y,2.1))e.slow=3;});}
  else{sc.marker(x,y,1.2,0xfff27a,d,.35);later(sc,d*1000+350,()=>{const B=iso(x,y);sc.bolt({x:B.x+R(-20,20),y:B.y-540},{x:B.x,y:B.y-20},0xfff27a,.28,8);sc.ring(x,y,1.8,0xfff27a,350);sc.emit('light',x,y,20,{z:20,spread:20});sc.hitArea(x,y,1.7,2.2*c.m,{el:'l',magic:true,knock:0});for(const e of sc.nearEnemies(x,y,1.9))e.stun=.5;});}}
  shake(sc,1800,.002);}};
SK.m_cosmic={start(sc,c){const o=clampAim(sc,c,10);c.ctr=o;const p=iso(o.x,o.y);overlay(sc,0x100030,.38,1000);sc.marker(o.x,o.y,5.5,0xa070ff,0,1.8);
  sc.addShape({layer:'a',dur:2.2,draw:(g,k)=>{const u=k<.3?ease(k/.3):1,al=k>.88?(1-k)/.12:1,t=sc.time0/1000,cy=p.y-390,r=170*u;
    for(let i=0;i<5;i++){g.lineStyle(4-i*.5,[0xc0a0ff,0x6ad0ff,0xffffff,0xa070ff,0x4a2aff][i],.8*al);g.strokeEllipse(p.x,cy,r*(2-i*.28),r*(1-i*.14));}
    g.fillStyle(0x0a0420,.85*al);g.fillEllipse(p.x,cy,r*1.1,r*.55);g.fillStyle(0xa070ff,.5*al);g.fillEllipse(p.x,cy,r*.5,r*.25);
    for(let i=0;i<8;i++){const an=t*1.3+i/8*TAU;g.fillStyle(0xe0d0ff,.9*al);g.fillEllipse(p.x+Math.cos(an)*r*.9,cy+Math.sin(an)*r*.45,8,5);}
    g.lineStyle(3,0xc0a0ff,.7*al*u);g.strokeEllipse(p.x,p.y,5.5*90*u,5.5*45*u);for(let i=0;i<7;i++){const a1=t*.7+i/7*TAU*2,a2=a1+TAU*3/7;g.lineBetween(p.x+Math.cos(a1)*5.5*45*u,p.y+Math.sin(a1)*5.5*22*u,p.x+Math.cos(a2)*5.5*45*u,p.y+Math.sin(a2)*5.5*22*u);}}});},
 upd:(sc,c,k)=>{if(k<.7&&Math.random()<.5)sc.emitScr('light',sc.handScr('F',true),1,0xb090ff);},
 fire(sc,c){const o=c.ctr;sc.pillar(o.x,o.y,0x8a60ff,.9,200,0xffffff);sc.pillar(o.x,o.y,0x6ad0ff,.7,110,0xffffff);[0,120,250].forEach((t,i)=>later(sc,t,()=>sc.ring(o.x,o.y,2.8+i*1.6,[0xffffff,0xa070ff,0x6ad0ff][i],650)));
  cracks(sc,o.x,o.y,6,0xc0a0ff,16);sc.emit('light',o.x,o.y,50,{z:30,spread:80,col:0xc0a8ff});sc.emit('dark',o.x,o.y,30,{z:10,spread:70});shake(sc,600,.024);sc.cameras.main.flash(300,200,180,255);SND.fx('boss');
  for(const e of sc.enemies.slice())if(!e.dead&&Math.hypot(e.x-o.x,e.y-o.y)<5.7+e.r){sc.hitEnemy(e,12*c.m,{magic:true,knock:0});e.stun=1.3;}
  later(sc,320,()=>{sc.ring(o.x,o.y,5.5,0xa070ff,500);sc.hitArea(o.x,o.y,5,2.4*c.m,{magic:true,knock:0});});}};
/* ======================================================= OKÇU */
SK.r_pierce={upd:glowHand('dust',1,false,0xc8ffb0),
 fire(sc,c){const pl=sc.player,a=Math.atan2(c.face.y,c.face.x),o={x:pl.x,y:pl.y};arrow(sc,c,{a,m:3.6,col:0xc8ffb0,speed:28,life:.75,pierce:true,scale:1.3,trail:'light',onEnd:b=>sc.emit('light',b.x,b.y,6,{z:30,col:0xc8ffb0})});
  const b=sc.shots[sc.shots.length-1];let last=null;sc.addShape({layer:'a',dur:.8,draw:(g,k,s)=>{const live=sc.shots.includes(b);if(live)last={x:b.x,y:b.y};if(!last)return;const A=iso(o.x,o.y),B=iso(last.x,last.y),al=live?.8:Math.max(0,1-(s.t-.01)/.35);if(!live&&!s.gone)s.gone=s.t;const f=live?1:Math.max(0,1-(s.t-s.gone)/.3);
    g.lineStyle(7*f,0x7aff9a,.35*f);g.lineBetween(A.x,A.y-30,B.x,B.y-30);g.lineStyle(2.5*f,0xffffff,.9*f);g.lineBetween(A.x,A.y-30,B.x,B.y-30);}});}};
SK.r_trap={start(sc,c){c.ctr=clampAim(sc,c,7);},
 fire(sc,c){const o=c.ctr;sc._traps=(sc._traps||[]).filter(t=>!t.done);while(sc._traps.length>=3){const t=sc._traps.shift();t.done=true;t.shape.t=t.shape.dur;}
  const A=sc.handScr('F'),B=iso(o.x,o.y),tr={done:false};
  sc.addShape({layer:'a',dur:.3,draw:(g,k)=>{const x=A.x+(B.x-A.x)*k,y=A.y+(B.y-A.y)*k-Math.sin(k*3.14)*50;g.fillStyle(0x2a3a2a,1);g.fillEllipse(x,y,12,8);g.fillStyle(0x6aff6a,1);g.fillEllipse(x,y-2,5,3);}});
  later(sc,300,()=>{const p=iso(o.x,o.y);sc.emit('dust',o.x,o.y,6,{z:4,spread:8});let armed=0;
    tr.shape=sc.addShape({dur:25,draw:(g,k,s)=>{if(tr.done){s.t=s.dur;return;}const a=armed>.6?.55+.4*Math.sin(sc.time0/200):.3;g.fillStyle(0x1a2a1a,.9);g.fillEllipse(p.x,p.y,50,25);g.lineStyle(2,0x6aff6a,a);g.strokeEllipse(p.x,p.y,50,25);g.strokeEllipse(p.x,p.y,24,12);g.fillStyle(0x6aff6a,a);g.fillEllipse(p.x,p.y-2,8,5);for(let i=0;i<4;i++){const an=i*1.57+.4;g.lineBetween(p.x+Math.cos(an)*14,p.y+Math.sin(an)*7,p.x+Math.cos(an)*24,p.y+Math.sin(an)*12);}},
     tick:dt=>{armed+=dt;if(armed<.6||tr.done)return;for(const e of sc.enemies)if(!e.dead&&Math.hypot(e.x-o.x,e.y-o.y)<1.2+e.r){tr.done=true;sc.ring(o.x,o.y,3.4,0xff8a2a,500);sc.ring(o.x,o.y,2,0xffe27a,350);sc.emit('fire',o.x,o.y,34,{z:10,spread:34});sc.emit('dust',o.x,o.y,16,{z:6,spread:30});shake(sc,240,.013);sc.hitArea(o.x,o.y,3.3,4.6*c.m,{el:'f',magic:true,knock:0});break;}}});sc._traps.push(tr);});}};
SK.r_ricochet={upd:glowHand('dust',1,false,0xc8ffb0),
 fire(sc,c){const a=Math.atan2(c.face.y,c.face.x),bounce=(e,n,seen,m)=>{if(n>=4)return;const t=sc.nearEnemies(e.x,e.y,6.5,seen)[0];if(!t)return;seen.add(t);const d=toward(e,t);sc.emit('light',e.x,e.y,8,{z:30,col:0x9aff9a});sc.ring(e.x,e.y,1,0x9aff9a,250);
    later(sc,70,()=>sc.shoot(sc.player,d,22,m*.85*c.m,0x9aff9a,{mine:true,tex:'p_arrow',add:true,life:.7,trail:'light',x0:0,onHit:(h)=>bounce(h,n+1,seen,m*.85)}));const sh=sc.shots[sc.shots.length-1];};
  const fireAt=(e,n,seen,m)=>{};arrow(sc,c,{a,m:2.7,col:0x9aff9a,speed:21,trail:'light',life:1.1,onHit:(e)=>{const seen=new Set([e]);bounce2(sc,c,e,0,seen,2.7);}});}};
/* sekme: ilk isabet noktasından sonraki hedefe yeni ok (başlangıç hedeften biraz önde, aynı hedefi tekrar vurmasın) */
function bounce2(sc,c,e,n,seen,m){if(n>=4)return;const t=sc.nearEnemies(e.x,e.y,6.5,seen)[0];if(!t)return;seen.add(t);const d=toward(e,t);sc.emit('light',e.x,e.y,8,{z:30,col:0x9aff9a});sc.ring(e.x,e.y,1,0x9aff9a,250);
  later(sc,80,()=>{const from={x:e.x+d.x*(e.r+.6),y:e.y+d.y*(e.r+.6)};sc.shoot(from,d,22,m*.85*c.m,0x9aff9a,{mine:true,tex:'p_arrow',add:true,life:.7,trail:'light',onHit:h=>bounce2(sc,c,h,n+1,seen,m*.85)});});}
SK.r_eagle={start(sc,c){c.tg=pick(sc,c,12);},upd:glowHand('dust',1,false,0xe8c25a),
 fire(sc,c){const t=c.tg&&!c.tg.dead?c.tg:null;if(!t)return fail(sc,c);const A=sc.handScr('F');
  sc.addShape({layer:'a',dur:.4,draw:(g,k)=>{g.lineStyle(3,0xf2e8c8,1-k);const y=A.y-540*k;g.lineBetween(A.x-30*k,y+30,A.x-30*k,y);g.fillStyle(0xffe27a,1-k);g.fillTriangle(A.x-30*k-4,y+4,A.x-30*k+4,y+4,A.x-30*k,y-10);}});
  let lx=t.x,ly=t.y,landed=false;
  sc.addShape({layer:'a',delay:.45,dur:.8,draw:(g,k,s)=>{if(!t.dead){lx=t.x;ly=t.y;}const B=iso(lx,ly),u=ease(Math.min(1,k/.78)),sx=B.x+300,sy=B.y-560,x=sx+(B.x-sx)*u,y=sy+(B.y-30-sy)*u,fl=Math.sin(k*40)*18,al=k>.9?(1-k)/.1:1,dx=B.x-sx,dy=B.y-30-sy,n=Math.hypot(dx,dy),nx=dx/n,ny=dy/n;
     g.fillStyle(0x8a6a2a,.9*al);g.fillEllipse(x,y,22,34);g.fillStyle(0xf2e8c8,.95*al);g.fillEllipse(x+nx*14,y+ny*14,13,13);g.fillStyle(0xe8b02a,al);g.fillTriangle(x+nx*20-ny*4,y+ny*20+nx*4,x+nx*20+ny*4,y+ny*20-nx*4,x+nx*30,y+ny*30);
     for(const sd of[-1,1]){g.fillStyle(0x6a4a1a,.85*al);g.fillTriangle(x,y-4,x+sd*(52),y-14-fl,x+sd*14,y+14);g.fillStyle(0xe8c25a,.7*al);g.fillTriangle(x+sd*10,y-2,x+sd*(60),y-6-fl*1.3,x+sd*20,y+12);}
     if(Math.random()<.5)sc.part&&sc.part({tex:'p_spark',sx:x,sy:y,vx:R(-40,40),vy:R(-20,40),life:.4,s0:.7,s1:.1,col:0xe8c25a,add:true,depth:y+60});
     if(k>=.78&&!landed){landed=true;sc.ring(lx,ly,2.6,0xe8c25a,450);sc.ring(lx,ly,1.5,0x9aff6a,350);sc.emit('light',lx,ly,26,{z:26,spread:22,col:0xe8c25a});sc.emit('poison',lx,ly,14,{z:26,spread:20});sc.emit('dust',lx,ly,10,{z:6,spread:20});shake(sc,220,.012);X(sc,lx,ly,0xe8c25a,64);
       if(!t.dead)sc.hitEnemy(t,7.4*c.m,{knock:0});sc.hitArea(lx,ly,2.2,1.2*c.m,{knock:0});}}});}};
SK.r_storm={start(sc,c){c.ctr=clampAim(sc,c,9);c.n=0;c.last=0;sc.marker(c.ctr.x,c.ctr.y,4.3,0xc8ffb0,0,1.5);},fire:NO,
 tick(sc,c){if(sc.time0-c.last<58||c.n>=22)return;c.last=sc.time0;c.n++;const o=c.ctr,a=R(0,TAU),r=Math.sqrt(Math.random())*4,x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r,A=sc.handScr('F'),B=iso(x,y);
  sc.emitScr('dust',A,1);sc.addShape({layer:'a',dur:.34,draw:(g,k)=>{const px=A.x+(B.x-A.x)*k,py=A.y+(B.y-A.y)*k-Math.sin(k*3.14)*130,nx=A.x+(B.x-A.x)*(k+.02),ny=A.y+(B.y-A.y)*(k+.02)-Math.sin((k+.02)*3.14)*130,d=Math.hypot(nx-px,ny-py)||1;
    g.lineStyle(2,0xc8ffb0,1);g.lineBetween(px-(nx-px)/d*16,py-(ny-py)/d*16,px,py);g.fillStyle(0xffffff,1);g.fillEllipse(px,py,4,4);},
   onEnd:()=>{sc.emit('light',x,y,3,{z:6,spread:6,col:0xc8ffb0});sc.emit('dust',x,y,2,{z:4});if(c.n%4===0)sc.ring(x,y,1,0xc8ffb0,250);sc.hitArea(x,y,1.2,.9*c.m,{knock:0});}});}};
SK.r_backflip={start(sc,c){const pl=sc.player;c.dest={x:pl.x-c.face.x*5.5,y:pl.y-c.face.y*5.5};c.st=0;c.lift=60;},fire:NO,
 upd(sc,c,k){const pl=sc.player;move(sc,c,k,.1,.78);if(k>.1&&k<.78){sc.emit('dust',pl.x,pl.y,1,{z:20+pl.lift,spread:6,col:0x9aff9a});}
  const T=[.3,.5,.7];while(c.st<3&&k>=T[c.st]){const i=c.st++;const a=Math.atan2(c.face.y,c.face.x)+(i-1)*.1;arrow(sc,c,{a,m:1.5,col:0x9aff9a,speed:21,trail:'light',life:.9});sc.emitScr('light',sc.handScr('F'),3,0x9aff9a);}}};
SK.r_spirit={upd:glowHand('poison',2,false,0x9aff9a),
 fire(sc,c){const pl=sc.player,t0=sc.nearEnemies(c.aim.x,c.aim.y,6)[0]||sc.nearEnemies(pl.x,pl.y,12)[0]||null,ob={x:pl.x+c.face.x,y:pl.y+c.face.y,v:rotv(c.face,.7),tg:t0,life:0,done:false};sc.floatText(pl.x,pl.y,'Ruh Oku','#9aff9a',15);
  sc.addShape({layer:'a',dur:3.6,tick:(dt,s)=>{if(ob.done)return;ob.life+=dt;if(!ob.tg||ob.tg.dead)ob.tg=sc.nearEnemies(ob.x,ob.y,12)[0]||null;
    if(ob.tg){const d=toward(ob,ob.tg),k=Math.min(1,dt*(ob.life<.3?2:20));ob.v={x:ob.v.x+(d.x-ob.v.x)*k,y:ob.v.y+(d.y-ob.v.y)*k};const n=Math.hypot(ob.v.x,ob.v.y)||1;ob.v.x/=n;ob.v.y/=n;}
    ob.x+=ob.v.x*12*dt;ob.y+=ob.v.y*12*dt;if(Math.random()<.9)sc.emit('poison',ob.x,ob.y,1,{z:32,spread:4});
    if(ob.tg&&Math.hypot(ob.tg.x-ob.x,ob.tg.y-ob.y)<ob.tg.r+.5){ob.done=true;sc.hitEnemy(ob.tg,5.6*c.m,{magic:true,pierce:true,knock:0});sc.ring(ob.x,ob.y,2,0x9aff9a,420);sc.emit('poison',ob.x,ob.y,24,{z:30,spread:20});sc.emit('light',ob.x,ob.y,14,{z:30,col:0xc8ffc8});shake(sc,120,.007);}
    else if(ob.life>3||sc.blocked(ob.x,ob.y)){ob.done=true;sc.emit('poison',ob.x,ob.y,8,{z:30});}},
   draw:(g)=>{if(ob.done)return;const p=iso(ob.x,ob.y),f=iso(ob.v.x,ob.v.y),n=Math.hypot(f.x,f.y)||1,fx=f.x/n,fy=f.y/n;g.fillStyle(0x4aff7a,.25);g.fillEllipse(p.x,p.y-30,40,30);g.lineStyle(3,0xc8ffc8,1);g.lineBetween(p.x-fx*24,p.y-30-fy*12,p.x+fx*6,p.y-30+fy*3);g.fillStyle(0xffffff,1);g.fillTriangle(p.x+fx*16,p.y-30+fy*8,p.x+fx*4-fy*6,p.y-30+fy*2+fx*3,p.x+fx*4+fy*6,p.y-30+fy*2-fx*3);}});}};
SK.r_thorn={start(sc,c){c.ctr=clampAim(sc,c,8);},upd:glowHand('poison',1,false,0x5aff5a),
 fire(sc,c){const o=c.ctr,A=sc.handScr('F'),B=iso(o.x,o.y),RR=3.3;
  sc.addShape({layer:'a',dur:.25,draw:(g,k)=>{const x=A.x+(B.x-A.x)*k,y=A.y+(B.y-A.y)*k;g.lineStyle(3,0x9aff6a,1);g.lineBetween(x-(B.x-A.x)*.08,y-(B.y-A.y)*.08,x,y);}});
  later(sc,250,()=>{sc.ring(o.x,o.y,RR,0x3aff5a,500);sc.emit('poison',o.x,o.y,22,{z:6,spread:40});const vines=Array.from({length:14},(_,i)=>({a:i/14*TAU+R(-.15,.15),l:R(.6,1),c:R(-.6,.6)}));let acc=0,acc2=0;
    sc.addShape({layer:'a',dur:5.5,draw:(g,k)=>{const u=k<.12?ease(k/.12):1,al=k>.88?(1-k)/.12:1;g.fillStyle(0x1a4a1a,.28*al);g.fillEllipse(B.x,B.y,RR*2*90*u,RR*2*45*u);
       for(const v of vines){g.lineStyle(4,0x2a8a2a,.9*al);g.beginPath();g.moveTo(B.x,B.y);for(let i=1;i<=8;i++){const r=i/8*v.l*u,a=v.a+v.c*r;g.lineTo(B.x+Math.cos(a)*r*RR*88,B.y+Math.sin(a)*r*RR*44-Math.sin(r*3.14)*14*u);}g.strokePath();
         const r=v.l*u,a=v.a+v.c*r,tx=B.x+Math.cos(a)*r*RR*88,ty=B.y+Math.sin(a)*r*RR*44;g.fillStyle(0x9aff6a,.9*al);g.fillTriangle(tx-4,ty,tx+4,ty,tx,ty-16*u);g.fillTriangle(tx-3,ty-8,tx+7,ty-6,tx+1,ty-14*u);}},
     tick:dt=>{acc+=dt;acc2+=dt;if(acc>.3){acc=0;for(const e of sc.enemies)if(!e.dead&&Math.hypot(e.x-o.x,e.y-o.y)<RR+e.r){e.stun=Math.max(e.stun,.45);if(e.boss)e.slow=Math.max(e.slow,.6);}}
       if(acc2>.7){acc2=0;sc.hitArea(o.x,o.y,RR,.35*c.m,{magic:true,knock:0});sc.emit('poison',o.x+R(-2,2),o.y+R(-2,2),2,{z:10,spread:8});}}});});}};
SK.r_moon={upd(sc,c,k){if(k<.68){const h=sc.handScr('F');sc.emitScr('light',h,1,0xe8ffe8);if(k>.25){const pl=sc.player,p=iso(pl.x,pl.y),f=iso(c.face.x,c.face.y),n=Math.hypot(f.x,f.y)||1;sc.addShape({layer:'a',dur:.05,draw:(g)=>{g.lineStyle(1.5,0xe8ffe8,.35);g.lineBetween(p.x,p.y-30,p.x+f.x/n*500,p.y-30+f.y/n*250);}});}}},
 fire(sc,c){const pl=sc.player,A=sc.handScr('F');let best=null,bd=1e9;for(const e of sc.enemies){if(e.dead)continue;const dx=e.x-pl.x,dy=e.y-pl.y,pr=dx*c.face.x+dy*c.face.y,pe=Math.abs(dx*c.face.y-dy*c.face.x);if(pr>0&&pr<18&&pe<.9+e.r&&pr<bd){bd=pr;best=e;}}
  const L=best?bd:16,hx=pl.x+c.face.x*L,hy=pl.y+c.face.y*L,B=iso(hx,hy);
  sc.addShape({layer:'a',dur:.5,draw:(g,k)=>{const a=1-k;g.lineStyle(26*a+2,0xbfffcf,.3*a);g.lineBetween(A.x,A.y,B.x,B.y-30);g.lineStyle(10*a+1,0xe8ffe8,.7*a);g.lineBetween(A.x,A.y,B.x,B.y-30);g.lineStyle(3*a,0xffffff,a);g.lineBetween(A.x,A.y,B.x,B.y-30);}});
  sc.cameras.main.flash(90,220,255,230);shake(sc,200,.01);
  if(best){sc.hitEnemy(best,10.5*c.m,{pierce:true,magic:true,knock:0,cb:30});sc.ring(hx,hy,2.4,0xe8ffe8,450);sc.ring(hx,hy,1.3,0xffffff,300);sc.emit('light',hx,hy,30,{z:30,spread:20,col:0xe8ffe8});X(sc,hx,hy,0xe8ffe8,70);
    const mp=iso(hx,hy);sc.addShape({layer:'a',dur:.6,draw:(g,k)=>{g.lineStyle(4*(1-k),0xffffff,1-k);g.strokeEllipse(mp.x,mp.y-30,60+40*k,60+40*k);}});}}};
SK.r_wrath={start(sc,c){const o=clampAim(sc,c,10);c.ctr=o;const p=iso(o.x,o.y);overlay(sc,0x002a08,.3,900);sc.marker(o.x,o.y,5.6,0x3aff5a,0,2.2);
  sc.addShape({layer:'a',dur:3.6,draw:(g,k)=>{const u=k<.25?ease(k/.25):1,al=k>.9?(1-k)/.1:1,t=sc.time0/1000,cy=p.y-380,r=190*u;
    for(let i=0;i<4;i++){g.lineStyle(5-i,[0x6aff7a,0xd0ffb0,0x2aaa3a,0xffffff][i],.85*al);g.strokeEllipse(p.x,cy,r*(2-i*.3),r*(1-i*.15));}
    g.fillStyle(0x0a3a10,.55*al);g.fillEllipse(p.x,cy,r*1.5,r*.75);
    for(let i=0;i<10;i++){const an=t*1.6+i/10*TAU;g.fillStyle(0xc8ffb0,.9*al);g.fillTriangle(p.x+Math.cos(an)*r*.95-6,cy+Math.sin(an)*r*.48,p.x+Math.cos(an)*r*.95+6,cy+Math.sin(an)*r*.48,p.x+Math.cos(an)*r*.95,cy+Math.sin(an)*r*.48-14);}}});},
 upd:(sc,c,k)=>{if(k<.65&&Math.random()<.5)sc.emitScr('poison',sc.handScr('F'),1);},
 fire(sc,c){const o=c.ctr;let n=0;const N=42;
  sc.addShape({dur:2.4,tick:(dt,s)=>{const want=Math.min(N,Math.floor(s.t/2.1*N));while(n<want){n++;const a=R(0,TAU),r=Math.sqrt(Math.random())*5.3,x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r,i=n;
      sc.drop(x,y,0,.34,(g,p,k)=>{const yy=p.y-520*(1-k);g.lineStyle(5,0x5aff7a,.55);g.lineBetween(p.x,yy-60,p.x,yy);g.lineStyle(3,0xe8ffd8,1);g.lineBetween(p.x,yy-40,p.x,yy);g.fillStyle(0xffffff,1);g.fillTriangle(p.x-6,yy,p.x+6,yy,p.x,yy+20);},
       ()=>{sc.emit('poison',x,y,3,{z:8,spread:8});sc.emit('light',x,y,2,{z:10,col:0xc8ffb0});if(i%3===0)sc.ring(x,y,1.2,0x5aff7a,300);sc.hitArea(x,y,1.4,.95*c.m,{knock:0});});}},draw:NO});
  sc.cameras.main.flash(160,150,255,170);shake(sc,2100,.003);}};
/* ======================================================= PALADİN */
SK.p_charge={start(sc,c){const pl=sc.player;c.dest={x:pl.x+c.face.x*6,y:pl.y+c.face.y*6};c.hit=new Set();c.lift=6;sc.emit('holy',pl.x,pl.y,8,{z:10});},fire:NO,
 upd(sc,c,k){const pl=sc.player;move(sc,c,k,.15,.6);if(k>.15&&k<.62){sc.emit('holy',pl.x,pl.y,1,{z:20,spread:12});if(Math.random()<.6){const p=iso(pl.x,pl.y),f=iso(c.face.x,c.face.y),n=Math.hypot(f.x,f.y)||1,oy=R(-50,-8);sc.addShape({layer:'a',dur:.2,draw:(g,kk)=>{g.lineStyle(4,0xffe08a,.85*(1-kk));g.lineBetween(p.x-f.x/n*10,p.y+oy,p.x-f.x/n*(70+R(0,40)),p.y+oy-f.y/n*35);}});}
  for(const e of sc.enemies.slice())if(!e.dead&&!c.hit.has(e)&&Math.hypot(e.x-pl.x,e.y-pl.y)<1.6+e.r){c.hit.add(e);sc.hitEnemy(e,2.6*c.m,{magic:true,knock:0});e.stun=.7;push(sc,e,c.face.x*2.4,c.face.y*2.4,4);sc.emit('holy',e.x,e.y,12,{z:30,spread:12});sc.ring(e.x,e.y,1.6,0xffe08a,320);sc.pillar(e.x,e.y,0xffd96a,.3,24);shake(sc,100,.006);}}}};
SK.p_lance={start(sc,c){c.tg=pick(sc,c,14);},
 upd(sc,c,k){if(k<.62&&sc.player.joints){const h=sc.handScr('F'),u=sm(k/.5);sc.addShape({layer:'a',dur:.05,draw:(g)=>{const hy=h.y-20-150*u;g.lineStyle(6,0xffe08a,.9);g.lineBetween(h.x,h.y-10,h.x,hy);g.fillStyle(0xffffff,.95);g.fillTriangle(h.x-8,hy,h.x+8,hy,h.x,hy-26);g.fillStyle(0xffd96a,.35);g.fillEllipse(h.x,hy-6,34,70);}});if(Math.random()<.5)sc.emitScr('holy',{x:h.x,y:h.y-20-150*u},1);}},
 fire(sc,c){const pl=sc.player,t=c.tg&&!c.tg.dead?c.tg:null,d=t?toward(pl,t):c.face,a=Math.atan2(d.y,d.x);
  sc.shoot(pl,d,25,6.2*c.m,0xffe08a,{mine:true,tex:'p_arrow',add:true,life:1,scale:2.6,splash:1.5,magic:true,trail:'holy',onEnd:b=>{sc.pillar(b.x,b.y,0xffd96a,.4,60,0xffffff);sc.ring(b.x,b.y,2.4,0xffd96a,450);sc.ring(b.x,b.y,1.3,0xffffff,300);sc.emit('holy',b.x,b.y,28,{z:24,spread:22});shake(sc,180,.01);}});}};
SK.p_chain={start(sc,c){c.tg=pick(sc,c,10);},upd:glowHand('holy',1),
 fire(sc,c){const t=c.tg&&!c.tg.dead?c.tg:null;if(!t)return fail(sc,c);const dur=t.boss?1.8:3.6;sc.hitEnemy(t,1.3*c.m,{magic:true,knock:0});t.stun=dur;t.slow=dur;sc.ring(t.x,t.y,2,0xffd96a,450);sc.emit('holy',t.x,t.y,22,{z:30,spread:16});sc.cameras.main.flash(80,255,240,180);
  const ang=[.3,1.5,2.7,3.9,5.1].map(a=>a+R(-.2,.2));
  sc.addShape({layer:'a',dur,draw:(g,k)=>{if(t.dead)return;const u=k<.15?ease(k/.15):1,al=k>.88?(1-k)/.12:1,p=iso(t.x,t.y),cy=p.y-30;
    for(let i=0;i<ang.length;i++){const sx=p.x+Math.cos(ang[i])*(i%2?90:60),sy=(i%2?p.y-300:p.y+10)+Math.sin(ang[i])*20,ex=p.x+Math.cos(ang[i]+3)*10,ey=cy+Math.sin(ang[i]*2)*18,N=9;
      for(let j=0;j<=N*u;j++){const q=j/N,x=sx+(ex-sx)*q,y=sy+(ey-sy)*q+Math.sin(q*3.14)*10;g.lineStyle(3,j%2?0xffd96a:0xfff0b0,.95*al);g.strokeEllipse(x,y,j%2?11:7,j%2?6:10);}}
    g.lineStyle(3,0xffd96a,.8*al);g.strokeEllipse(p.x,p.y,70,35);g.fillStyle(0xffe08a,.15*al);g.fillEllipse(p.x,p.y-30,60*u,90*u);},onEnd:()=>{sc.emit('holy',t.x,t.y,26,{z:30,spread:20});sc.ring(t.x,t.y,1.8,0xffffff,350);}});}};
SK.p_angel={upd:(sc,c,k)=>{if(k>.4&&k<.8)sc.emit('holy',sc.player.x,sc.player.y,1,{z:50,spread:24});},
 fire(sc,c){const pl=sc.player,st=sc.st;pl.buffs.angel=12;sc.ring(pl.x,pl.y,3,0xffe08a,600);sc.pillar(pl.x,pl.y,0xffe08a,.8,60,0xffffff);sc.emit('holy',pl.x,pl.y,34,{z:40,spread:34});sc.cameras.main.flash(120,255,240,190);sc.floatText(pl.x,pl.y,'Koruyucu Melek','#fff0a0',18);let acc=0;
  follow(sc,12,(g,p,t)=>{if(!(pl.buffs.angel>0))return;acc+=0;const fl=Math.sin(t*2.2)*.12,a=.55+.15*Math.sin(t*3);
    for(const sd of[-1,1])for(let i=0;i<7;i++){const q=i/6,len=150-i*8,an=-.25-q*1.15+fl,bx=p.x+sd*14,by=p.y-58+q*8,tx=bx+sd*Math.cos(an)*len,ty=by+Math.sin(an)*len*.95+q*40;g.fillStyle(i%2?0xfff0b0:0xffffff,a*(1-q*.35));g.fillTriangle(bx,by,tx,ty,bx+sd*Math.cos(an+.34)*len*.82,by+Math.sin(an+.34)*len*.78+q*40);}
    g.fillStyle(0xffe08a,.12);g.fillEllipse(p.x,p.y-60,240,170);g.lineStyle(4,0xffe08a,.9);g.strokeEllipse(p.x,p.y-104+Math.sin(t*3)*3,46,13);g.lineStyle(2,0xffffff,.7);g.strokeEllipse(p.x,p.y-104+Math.sin(t*3)*3,46,13);},
  ()=>{});
  sc.addShape({dur:12,draw:NO,tick:dt=>{acc+=dt;if(!(pl.buffs.angel>0))return;if(acc>.5){acc=0;pl.hp=Math.min(st.hp,pl.hp+st.hp*.022);sc.emit('holy',pl.x+R(-1,1),pl.y+R(-1,1),2,{z:20,spread:14});}}});}};
SK.p_quake={upd:(sc,c,k)=>{if(k>.35&&k<.55)sc.emit('holy',sc.player.x,sc.player.y,1,{z:60,spread:16});},
 fire(sc,c){const pl=sc.player,x=pl.x+c.face.x*1.4,y=pl.y+c.face.y*1.4;pl.lift=0;[0,130,280].forEach((t,i)=>later(sc,t,()=>sc.ring(x,y,3+i*1.4,[0xffffff,0xffd96a,0xe8b04a][i],600)));cracks(sc,x,y,5,0xffd96a,14);const p=iso(x,y);
  sc.addShape({dur:1.3,draw:(g,k)=>{const u=ease(Math.min(1,k*2.5)),al=1-k*k,t=sc.time0/700;g.lineStyle(3,0xffd96a,.9*al);for(let q=0;q<2;q++)for(let i=0;i<3;i++){const a1=t+q*.52+i*2.094,a2=a1+2.094;g.lineBetween(p.x+Math.cos(a1)*u*190,p.y+Math.sin(a1)*u*95,p.x+Math.cos(a2)*u*190,p.y+Math.sin(a2)*u*95);}g.strokeEllipse(p.x,p.y,u*380,u*190);g.fillStyle(0xffe08a,.15*al);g.fillEllipse(p.x,p.y,u*380,u*190);}});
  sc.emit('holy',x,y,40,{z:12,spread:70});sc.emit('dust',x,y,24,{z:6,spread:60});shake(sc,360,.017);sc.cameras.main.flash(100,255,240,180);
  for(const e of sc.enemies.slice())if(!e.dead&&Math.hypot(e.x-x,e.y-y)<5.2+e.r){sc.hitEnemy(e,3.3*c.m,{magic:true,knock:0});e.stun=1.5;}}};
SK.p_aura={upd:(sc,c,k)=>{if(k>.3&&k<.7)sc.emit('holy',sc.player.x,sc.player.y,1,{z:40,spread:20});},
 fire(sc,c){const pl=sc.player,st=sc.st;let acc=0,acc2=0;sc.ring(pl.x,pl.y,3.5,0xffe08a,600);sc.emit('holy',pl.x,pl.y,24,{z:30,spread:30});sc.floatText(pl.x,pl.y,'Arınma','#fff0a0',18);
  follow(sc,11,(g,p,t)=>{const k=sm(Math.min(1,t%100)),a=.55+.2*Math.sin(t*4);g.lineStyle(3,0xffd96a,a);g.strokeEllipse(p.x,p.y,4*90,4*45);g.lineStyle(2,0xffe08a,a*.8);g.strokeEllipse(p.x,p.y,2.4*90,2.4*45);g.fillStyle(0xffe08a,.1);g.fillEllipse(p.x,p.y,4*90,4*45);
    for(let i=0;i<6;i++){const a1=t*.9+i/6*TAU,a2=t*.9+(i+2)/6*TAU;g.lineBetween(p.x+Math.cos(a1)*3.1*45,p.y+Math.sin(a1)*3.1*22,p.x+Math.cos(a2)*3.1*45,p.y+Math.sin(a2)*3.1*22);}
    for(let i=0;i<2;i++){const u=((t*.7+i*.5)%1),ry=(1.2-u*.6)*1.5;g.lineStyle(2,0xfff0b0,.7*(1-u));g.strokeEllipse(p.x,p.y-10-u*70,ry*56,ry*22);}});
  sc.addShape({dur:11,draw:NO,tick:dt=>{acc+=dt;acc2+=dt;if(pl.dead)return;if(acc>.6){acc=0;pl.hp=Math.min(st.hp,pl.hp+st.hp*.032);pl.poison=Math.max(0,pl.poison-.5);sc.hitArea(pl.x,pl.y,4,.45*c.m,{magic:true,knock:0});}if(acc2>.25){acc2=0;sc.emit('holy',pl.x+R(-3,3),pl.y+R(-3,3),1,{z:16,spread:10});}}});}};
SK.p_retribution={upd:(sc,c,k)=>{if(k>.3&&k<.6&&Math.random()<.5)sc.emitScr('holy',sc.handScr('B'),1);},
 fire(sc,c){const pl=sc.player;pl.buffs.retri=8;sc.ring(pl.x,pl.y,2.2,0xffd96a,450);sc.floatText(pl.x,pl.y,'Misilleme','#ffe08a',18);
  follow(sc,8,(g,p,t)=>{if(!(pl.buffs.retri>0))return;const fl=(sc._retriFlash||0)>sc.time0?1:0,a=.5+.2*Math.sin(t*7)+fl*.4,f=iso(pl.face.x,pl.face.y),n=Math.hypot(f.x,f.y)||1,cx=p.x+f.x/n*30,cy=p.y-30+f.y/n*14;
    g.fillStyle(0xffe08a,.16+fl*.2);g.fillEllipse(cx,cy,60,84);g.lineStyle(3,0xffd96a,a);g.strokeEllipse(cx,cy,60,84);g.lineStyle(2,0xffffff,a*.7);g.strokeEllipse(cx,cy,34,52);g.lineStyle(2,0xffd96a,.5);g.strokeEllipse(p.x,p.y,110,55);});}};
P.retriWave=function(d){const pl=this.player,st=this.st;if(!st)return;this._retriFlash=this.time0+240;const x=pl.x,y=pl.y;this.ring(x,y,4.2,0xffd96a,450);this.ring(x,y,2.2,0xffffff,300);this.emit('holy',x,y,20,{z:30,spread:26});shake(this,120,.007);
  const m=Math.min(14,Math.max(.6,d*1.4/Math.max(1,st.atk)));for(const e of this.enemies.slice())if(!e.dead&&Math.hypot(e.x-x,e.y-y)<4+e.r){this.hitEnemy(e,m,{magic:true,pierce:true,knock:0});}};
SK.p_seal={start(sc,c){c.ctr=clampAim(sc,c,8);sc.marker(c.ctr.x,c.ctr.y,3.7,0xffd96a,0,.8);},
 upd:(sc,c,k)=>{if(k>.4&&k<.8&&Math.random()<.5)sc.emit('holy',sc.player.x+c.face.x,sc.player.y+c.face.y,1,{z:6,spread:8});},
 fire(sc,c){const o=c.ctr,p=iso(o.x,o.y),RR=3.7;let acc=0,acc2=0;sc.ring(o.x,o.y,RR,0xffd96a,500);sc.emit('holy',o.x,o.y,26,{z:10,spread:50});
  sc.addShape({dur:9,draw:(g,k)=>{const u=k<.08?ease(k/.08):1,al=k>.9?(1-k)/.1:1,t=sc.time0/1000,rx=RR*90*u,ry=RR*45*u;g.fillStyle(0xffd96a,.13*al);g.fillEllipse(p.x,p.y,rx*2,ry*2);g.lineStyle(4,0xffd96a,.9*al);g.strokeEllipse(p.x,p.y,rx*2,ry*2);g.lineStyle(2,0xfff0b0,.8*al);g.strokeEllipse(p.x,p.y,rx*1.55,ry*1.55);
     for(let i=0;i<5;i++){const a1=t*.8+i/5*TAU,a2=t*.8+(i+2)/5*TAU;g.lineStyle(2.5,0xffe08a,.85*al);g.lineBetween(p.x+Math.cos(a1)*rx*.78,p.y+Math.sin(a1)*ry*.78,p.x+Math.cos(a2)*rx*.78,p.y+Math.sin(a2)*ry*.78);}
     for(let i=0;i<8;i++){const an=-t*.5+i/8*TAU;g.fillStyle(0xfff0b0,.9*al);g.fillEllipse(p.x+Math.cos(an)*rx*.93,p.y+Math.sin(an)*ry*.93,8,5);}g.fillStyle(0xffffff,.5*al);g.fillEllipse(p.x,p.y,16,9);},
   tick:dt=>{acc+=dt;acc2+=dt;if(acc>.3){acc=0;for(const e of sc.enemies)if(!e.dead&&Math.hypot(e.x-o.x,e.y-o.y)<RR+e.r){e.slow=Math.max(e.slow,.6);}}
     if(acc2>.8){acc2=0;sc.hitArea(o.x,o.y,RR,.7*c.m,{magic:true,knock:0});sc.emit('holy',o.x+R(-2,2),o.y+R(-2,2),3,{z:10,spread:10});}}});}};
SK.p_oath={upd:(sc,c,k)=>{if(k>.45&&k<.85)sc.emit('holy',sc.player.x,sc.player.y,1,{z:50,spread:20});},
 fire(sc,c){const pl=sc.player;pl.buffs.oath=6;sc.ring(pl.x,pl.y,2.6,0xffe08a,500);sc.pillar(pl.x,pl.y,0xffe08a,.6,50,0xffffff);sc.floatText(pl.x,pl.y,'Son Yemin','#fff0a0',20);
  follow(sc,6,(g,p,t)=>{if(!(pl.buffs.oath>0))return;const a=.6+.2*Math.sin(t*6);g.fillStyle(0xffe08a,.14);g.fillEllipse(p.x,p.y-40,130,170);g.lineStyle(3,0xffd96a,a);g.strokeEllipse(p.x,p.y-40,130,170);g.lineStyle(2,0xffffff,a*.6);g.strokeEllipse(p.x,p.y,130,60);
    for(let i=0;i<6;i++){const an=t*1.2+i/6*TAU;g.fillStyle(0xfff0b0,.85);g.fillEllipse(p.x+Math.cos(an)*60,p.y+Math.sin(an)*28,8,5);}});
  later(sc,6000,()=>{const x=pl.x,y=pl.y;[0,120,260].forEach((t,i)=>later(sc,t,()=>sc.ring(x,y,3+i*1.6,[0xffffff,0xffd96a,0xe8b04a][i],600)));sc.emit('holy',x,y,44,{z:30,spread:60});sc.cameras.main.flash(180,255,240,190);shake(sc,300,.014);sc.pillar(x,y,0xffd96a,.5,100,0xffffff);
    for(const e of sc.enemies.slice())if(!e.dead&&Math.hypot(e.x-x,e.y-y)<6+e.r){sc.hitEnemy(e,4.2*c.m,{magic:true,knock:0});e.stun=.8;const d=toward({x,y},e);push(sc,e,d.x*2,d.y*2,4);}});}};
SK.p_judge={start(sc,c){const o=clampAim(sc,c,10);c.ctr=o;const p=iso(o.x,o.y);overlay(sc,0xffe9a0,.32,900);
  sc.addShape({dur:1.9,draw:(g,k)=>{const a=Math.min(1,k*4)*(k>.9?(1-k)/.1:1),r=3.4+Math.sin(k*5)*.12,t=sc.time0/500;g.lineStyle(4,0xffd96a,a);g.strokeEllipse(p.x,p.y,r*2*90,r*2*45);g.strokeEllipse(p.x,p.y,r*1.4*90,r*1.4*45);for(let i=0;i<8;i++){const an=t+i*.785;g.lineBetween(p.x+Math.cos(an)*r*90,p.y+Math.sin(an)*r*45,p.x+Math.cos(an+2.36)*r*90,p.y+Math.sin(an+2.36)*r*45);}g.fillStyle(0xffe08a,.2*a);g.fillEllipse(p.x,p.y,r*2*90,r*2*45);}});
  sc.addShape({layer:'a',dur:1.9,draw:(g,k)=>{const a=Math.min(1,k*3)*(k>.9?(1-k)/.1:1),cy=p.y-380,t=sc.time0/600;g.lineStyle(5,0xffd96a,a);g.strokeEllipse(p.x,cy,200,100);g.lineBetween(p.x,cy-60,p.x,cy+60);g.lineBetween(p.x-90,cy,p.x+90,cy);g.fillStyle(0xffe08a,.25*a);g.fillEllipse(p.x,cy,200,100);for(let i=0;i<6;i++){const an=t+i*1.047;g.fillStyle(0xfff0b0,a);g.fillEllipse(p.x+Math.cos(an)*100,cy+Math.sin(an)*50,9,6);}}});},
 upd:(sc,c,k)=>{if(k<.7&&Math.random()<.6)sc.emit('holy',sc.player.x,sc.player.y,1,{z:50,spread:16});},
 fire(sc,c){const o=c.ctr;later(sc,160,()=>{sc.pillar(o.x,o.y,0xffd96a,.9,190,0xffffff);sc.ring(o.x,o.y,4.2,0xffd96a,650);later(sc,110,()=>sc.ring(o.x,o.y,2.6,0xffffff,500));cracks(sc,o.x,o.y,5.2,0xffe08a,14);sc.emit('holy',o.x,o.y,50,{z:20,spread:70});shake(sc,520,.022);sc.cameras.main.flash(260,255,245,200);SND.fx('boss');
  for(const e of sc.enemies.slice())if(!e.dead&&Math.hypot(e.x-o.x,e.y-o.y)<3.4+e.r){sc.hitEnemy(e,8.4*c.m,{magic:true,knock:0});e.stun=1.5;}
  for(let i=0;i<6;i++){const a=i/6*TAU+.3,x=o.x+Math.cos(a)*4.1,y=o.y+Math.sin(a)*4.1;later(sc,140+i*110,()=>{sc.pillar(x,y,0xffd96a,.55,90,0xffffff);sc.ring(x,y,2.2,0xffd96a,420);sc.emit('holy',x,y,16,{z:20,spread:20});shake(sc,120,.008);for(const e of sc.enemies.slice())if(!e.dead&&Math.hypot(e.x-x,e.y-y)<2.3+e.r){sc.hitEnemy(e,2.4*c.m,{magic:true,knock:0});e.stun=.8;}});}});}};
})();
