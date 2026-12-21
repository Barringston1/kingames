/* Savaş: saldırılar, yetenekler, mermiler, alan etkileri, ganimet. */
(function(){
const D=window.D,L=window.L,{iso,dist,N}=window.ISO,P=window.World.prototype;
const hex=c=>parseInt(c.slice(1),16);
const ELNUM={f:0xff6a1f,i:0x7fdcff,l:0xfff27a,p:0x8cff4a,d:0xb25cff};
P.floatText=function(x,y,str,color,size,shake){
  const p=iso(x,y);const t=this.textPool.pop()||this.add.text(0,0,'',{fontFamily:'Georgia',stroke:'#000',strokeThickness:3}).setOrigin(.5).setDepth(96000);
  t.setText(str).setColor(color).setFontSize(size||15).setPosition(p.x+L.rnd(-14,14),p.y-60).setAlpha(1).setVisible(true);
  const bx=t.x;this.tweens.add({targets:t,y:t.y-36,alpha:0,duration:shake?950:750,onUpdate:shake?(tw=>{const k=tw.progress||0;t.x=bx+(Math.random()-.5)*10*(1-k*.6);}):undefined,onComplete:()=>{t.x=bx;t.setVisible(false);this.textPool.push(t);}});
};
P.burst=function(x,y,color,n){
  const p=iso(x,y);this.tex('spark',()=>ART.dot(6,'#bbb'));
  for(let i=0;i<n&&this.arcs.length<120;i++){const o=this.pool.pop()||this.add.image(0,0,'spark');o.setPosition(p.x,p.y-30).setTint(color).setDepth(p.y+50).setAlpha(1).setVisible(true);this.arcs.push(o);
    this.tweens.add({targets:o,x:p.x+L.rnd(-40,40),y:p.y-30+L.rnd(-35,35),alpha:0,duration:L.rnd(250,550),onComplete:()=>{o.setVisible(false);this.arcs.splice(this.arcs.indexOf(o),1);this.pool.push(o);}});}
};
P.ring=function(x,y,r,color,dur){const p=iso(x,y),e=this.add.ellipse(p.x,p.y,r*90,r*45).setStrokeStyle(4,color).setDepth(p.y+40).setScale(.2);this.tweens.add({targets:e,scale:1,alpha:0,duration:dur||350,onComplete:()=>e.destroy()});};
P.hitEnemy=function(e,mult,opt){
  if(e.dead||e.inv>0)return;opt=opt||{};const st=this.st,pl=this.player;
  let dmg=st.atk*mult*L.rnd(.9,1.1)*(pl.buffs.rage>0?1.3:1)*(e.mark>0?1.4:1)*(window.GMOK&&window.GMFLAGS.dmg?10:1);const crit=Math.random()*100<st.crit+(opt.cb||0),pierce=opt.pierce||Math.random()*100<st.pierce;
  if(crit)dmg*=1.9;if(!pierce)dmg*=100/(100+e.armor);
  if(e.def.ai==='shield'&&!pierce&&!opt.magic){const dx=pl.x-e.x,dy=pl.y-e.y,n=Math.hypot(dx,dy)||1;if((dx*e.face.x+dy*e.face.y)/n>.35&&e.stun<=0){dmg*=.3;this.floatText(e.x,e.y,'Blok','#aab');}}
  const w=APP.save.equip.weapon,el=opt.noel?null:(opt.el||(w&&w.el));
  if(el==='i')e.slow=2;if(el==='f'||el==='p')e.dot={t:3,d:st.atk*.15};if(el==='d')pl.hp=Math.min(st.hp,pl.hp+dmg*.04);if(el==='l'&&Math.random()<.2)e.stun=.5;
  dmg=Math.max(1,Math.round(dmg));e.hp-=dmg;e.flash=.12;
  this.floatText(e.x,e.y,(crit?'✦':'')+dmg,crit?'#ffd23f':'#ffffff',crit?22:15,crit);
  {const gn=opt.el?null:this.glowNum();this.burst(e.x,e.y,gn!==null?gn:el?ELNUM[el]:0xb3121c,crit?8:4);}SND.fx('hit');
  if(!e.boss&&opt.knock!==0){const dx=e.x-pl.x,dy=e.y-pl.y,n=Math.hypot(dx,dy)||1;this.move(e,dx/n*.18,dy/n*.18);}
  if(e.hp<=0)this.kill(e);
};
P.inArc=function(range,cos){const pl=this.player;return this.enemies.filter(e=>{const dx=e.x-pl.x,dy=e.y-pl.y,n=Math.hypot(dx,dy);return n<=range+e.r&&(n<.7||(dx*pl.face.x+dy*pl.face.y)/n>=cos);});};
P.shoot=function(from,dir,speed,dmg,color,opt){
  const k='shot';this.tex(k,()=>ART.dot(9,'#ddd'));
  const img=this.add.image(0,0,k).setTint(color).setBlendMode('ADD');
  this.shots.push(Object.assign({x:from.x,y:from.y,vx:dir.x*speed,vy:dir.y*speed,life:1.8,dmg,img,color},opt));
};
const rateOf=sc=>sc.st.rate*(sc.player.buffs.rapid>0?1.8:1);
P.glowNum=function(){const w=APP.save.equip.weapon,g=w&&window.SMITH&&SMITH.glow(w.up);return g?g.n:null;};   // +5 mavi / +7 mor / +10 sarı (yalnızca silah)
P.weaponColor=function(){const w=APP.save.equip.weapon,g=this.glowNum();return g!==null?g:w&&w.el?ELNUM[w.el]:0xe8e0d0;};
/* savurma izi: silah ucunun iskeletteki gerçek konumundan */
P.trail=function(){
  const pl=this.player,j=pl.joints;if(!j)return;const h=j.armF[2],len=GEAR.tipLen(pl.anim.cat),a=j.wang*Math.PI/180,p=iso(pl.x,pl.y),m=pl.flip?-1:1;
  const at=k=>({x:p.x+(h.x+Math.sin(a)*len*k)*m,y:p.y+h.y+Math.cos(a)*len*k}),tip=at(1),mid=at(.45),prev=pl.lastTip;
  if(prev){const g=this.add.graphics().setDepth(p.y+55);g.fillStyle(this.weaponColor(),.45);g.beginPath();g.moveTo(prev.mid.x,prev.mid.y);g.lineTo(prev.tip.x,prev.tip.y);g.lineTo(tip.x,tip.y);g.lineTo(mid.x,mid.y);g.closePath();g.fillPath();g.lineStyle(2,0xffffff,.8);g.lineBetween(prev.tip.x,prev.tip.y,tip.x,tip.y);this.tweens.add({targets:g,alpha:0,duration:170,onComplete:()=>g.destroy()});}
  pl.lastTip={tip,mid};
};
/* hazırlık → aktif (hitbox açık) → toparlanma; hasar animasyon olaylarıyla verilir */
P.strike=function(name,dur,mult,opt){
  const pl=this.player,st=this.st,w=APP.save.equip.weapon,hit=new Set(),face={x:pl.face.x,y:pl.face.y};
  this.orient(pl,face.x,face.y);const ev={};
  if(st.kind==='melee'){ev.onEvent=()=>{SND.fx('swing');pl.lastTip=null;if(opt.heavy){this.cameras.main.shake(140,.006);this.ring(pl.x+face.x*1.2,pl.y+face.y*1.2,1.6,0xffb347);}};
    ev.onActive=()=>{this.trail();const keep=pl.face;pl.face=face;for(const e of this.inArc(st.range+(opt.heavy?.5:0),opt.heavy?.45:.35))if(!hit.has(e)){hit.add(e);if(opt.heavy)e.stun=.7;this.hitEnemy(e,mult);}pl.face=keep;};}
  else ev.onEvent=()=>{SND.fx(st.kind==='magic'?'skill':'swing');const gn0=this.glowNum(),color=gn0!==null?gn0:st.kind==='magic'?(w&&w.el?ELNUM[w.el]:0x88aaff):this.weaponColor();
    for(const a of opt.heavy?[-.28,0,.28]:[0]){const c=Math.cos(a),s=Math.sin(a);this.shoot(pl,{x:face.x*c-face.y*s,y:face.x*s+face.y*c},st.kind==='arrow'?15:11,mult,color,{mine:true,splash:st.kind==='magic'?1.2:0});}
    if(st.kind==='magic')this.burst(pl.x+face.x*.6,pl.y+face.y*.6,color,10);};
  return pl.anim.start(name,dur,ev);
};
/* saldırı süresi saldırı hızı istatistiğinden gelir */
P.attack=function(){if(!this.st||this.player.dead)return false;return this.strike('attack',1/rateOf(this),1,{});};
P.slash=function(o,f,r,color){const g=this.add.graphics(),p=iso(o.x,o.y);g.setDepth(p.y+60);g.lineStyle(5,color,.85);g.beginPath();const base=Math.atan2(f.y,f.x);
  for(let i=0;i<=10;i++){const a=base-1.1+i*.22,q=iso(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r);i?g.lineTo(q.x,q.y-26):g.moveTo(q.x,q.y-26);}g.strokePath();this.tweens.add({targets:g,alpha:0,duration:180,onComplete:()=>g.destroy()});};
P.secondary=function(){
  const pl=this.player,st=this.st;if(pl.dead||!st||UI.paused()||(pl.cds.alt>0)||pl.mana<8)return;
  if(this.strike('heavy',Math.max(.45,1.7/rateOf(this)),st.kind==='melee'?1.8:.9,{heavy:true})){pl.mana-=8;pl.cds.alt=2.2;}
};
P.dodge=function(){
  const pl=this.player;if(pl.dead||pl.cds.dodge>0)return;pl.rooted=0;const d=pl.moveDir||pl.face;
  if(pl.anim.start('dodge',.42,{})){pl.dodge={x:d.x,y:d.y};pl.cds.dodge=1.4;pl.inv=.36;SND.fx('swing');this.burst(pl.x,pl.y,0xb8a890,7);this.orient(pl,d.x,d.y);}
};
P.drink=function(k){const pl=this.player,s=APP.save;if(pl.dead||!this.st||pl.cds.pot>0)return;if(L.usePotion(s,k,pl,this.st)){pl.cds.pot=.8;this.burst(pl.x,pl.y,{hp:0xff5a5a,mana:0x5a8aff,anti:0x7aff7a,full:0xc88aff}[k],16);SND.fx('item');L.save(s);}else UI.message(D.POTIONS[k][0]+' kalmadı',1);};
P.cast=function(i){
  const pl=this.player,s=APP.save,k=s.bar[i],st=this.st;if(!k||pl.dead||!st)return;
  const sk=D.SKILLS[k],rank=s.ranks[k]||1,m=1+(rank-1)*.25;
  if(pl.cds[k]>0)return;if(pl.mana<sk[3])return UI.message('Yetersiz mana',.8);
  const aimAt=this.aim(),n0=Math.hypot(aimAt.x-pl.x,aimAt.y-pl.y)||1,face={x:(aimAt.x-pl.x)/n0,y:(aimAt.y-pl.y)/n0};
  const ok=pl.anim.start('skill',k==='spin'?.55:.5,{variant:k==='spin'?1:0,onEvent:()=>{const keep=pl.face;pl.face=face;this.castEffect(k,aimAt,m,rank);pl.face=keep;}});
  if(!ok)return;pl.face=face;this.orient(pl,face.x,face.y);pl.mana-=sk[3];pl.cds[k]=sk[4];SND.fx('skill');
};
P.castEffect=function(k,a,m,rank){
  const pl=this.player,st=this.st;
  const around=(x,y,r)=>this.enemies.filter(e=>Math.hypot(e.x-x,e.y-y)<=r+e.r);
  if(k==='power'){this.slash(pl,pl.face,2.4,0xffd23f);this.cameras.main.shake(120,.006);this.inArc(2.4,.3).forEach(e=>{e.stun=.6;this.hitEnemy(e,2.8*m);});}
  else if(k==='spin'){this.ring(pl.x,pl.y,2.6,0xffffff);around(pl.x,pl.y,2.6).forEach(e=>this.hitEnemy(e,1.9*m));for(let i=0;i<5;i++)this.time.delayedCall(i*55,()=>{pl.flip=!pl.flip;});}
  else if(k==='heal'){pl.hp=Math.min(st.hp,pl.hp+st.hp*(.3+.07*rank));pl.poison=0;this.burst(pl.x,pl.y,0x66ff77,18);}
  else if(k==='fire')this.shoot(pl,pl.face,10,2.4*m,0xff6a1f,{mine:true,splash:2,el:'f',magic:true});
  else if(k==='rapid')pl.buffs.rapid=5+rank;
  else if(k==='ice'){this.ring(a.x,a.y,2.8,0x7fdcff,500);around(a.x,a.y,2.8).forEach(e=>{this.hitEnemy(e,1.5*m,{el:'i',magic:true,knock:0});e.slow=3+rank*.5;});}
  else if(k==='shield')pl.buffs.shield=5+rank;
  else if(k==='quake'){this.zones.push({x:a.x,y:a.y,r:3,t:.5,max:.5,mine:true,mult:4*m,color:0xffa028});}
  else if(k==='bolt'){let from=pl,done=new Set();for(let n=0;n<3+rank;n++){const t=this.enemies.filter(e=>!done.has(e)&&dist(e,from)<6).sort((p,q)=>dist(p,from)-dist(q,from))[0];if(!t)break;done.add(t);
      const g=this.add.graphics().setDepth(97000),p=iso(from.x,from.y),q=iso(t.x,t.y);g.lineStyle(3,0xfff27a);g.lineBetween(p.x,p.y-30,(p.x+q.x)/2+L.rnd(-25,25),(p.y+q.y)/2-55);g.lineBetween((p.x+q.x)/2,(p.y+q.y)/2-55,q.x,q.y-30);this.tweens.add({targets:g,alpha:0,duration:220,onComplete:()=>g.destroy()});
      from={x:t.x,y:t.y};this.hitEnemy(t,2.2*m,{el:'l',magic:true,knock:0});}}
};
P.hurt=function(raw,el){
  const pl=this.player,st=this.st;if(pl.dead||pl.inv>0||(window.GMOK&&window.GMFLAGS.god))return;
  let d=raw*100/(100+st.def*1.6);
  if(el)d*=1-({f:st.fres,i:st.ires,p:st.pres}[el]||st.mres)/100;
  if(pl.buffs.shield>0)d*=.3;if(pl.buffs.smoke>0)d*=.5;if(pl.buffs.ward>0)d*=.35;if(pl.buffs.mirror>0)d*=.55;if(pl.buffs.oath>0)d*=.35;if(pl.buffs.angel>0)d*=.6;const ret=pl.buffs.retri>0;if(ret)d*=.5;d=Math.max(1,Math.round(d));
  if(this.prt)d=PETS.hurtMod(this.prt,d);
  if(ret&&this.retriWave)this.retriWave(d);
  pl.hp-=d;pl.inv=.15;if(pl.hp>0&&!pl.anim.busy()&&d>st.hp*.03)pl.anim.start('hit',.26,{});if(el==='p')pl.poison=4;if(el==='i')pl.slow=2;
  this.floatText(pl.x,pl.y,'-'+d,'#ff6a5a',16);this.burst(pl.x,pl.y,0x9c0f14,3);SND.fx('hurt');
  if(this.prt&&PETS.afterHurt(this.prt,APP.save,pl,st)){}
  if(pl.hp<=0)this.die();
};
P.die=function(){const pl=this.player;if(pl.dead)return;pl.dead=true;pl.hp=0;const lost=Math.floor(APP.save.akce*.1);APP.save.akce-=lost;L.save(APP.save);
  pl.anim.die();UI.death(lost);};
P.updateShots=function(dt){
  for(let i=this.shots.length-1;i>=0;i--){const b=this.shots[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;let hit=b.life<=0||this.blocked(b.x,b.y);
    if(b.mine){const e=this.enemies.find(e=>Math.hypot(e.x-b.x,e.y-b.y)<e.r+.2);if(e){hit=true;if(!b.splash)this.hitEnemy(e,b.dmg,b);}
      if(hit&&b.splash){this.ring(b.x,b.y,b.splash,b.color);this.enemies.filter(e=>Math.hypot(e.x-b.x,e.y-b.y)<b.splash+e.r).forEach(e=>this.hitEnemy(e,b.dmg,b));}}
    else if(Math.hypot(this.player.x-b.x,this.player.y-b.y)<.45){hit=true;this.hurt(b.dmg,b.el);}
    const p=iso(b.x,b.y);b.img.setPosition(p.x,p.y-30).setDepth(p.y+10);
    if(hit){b.img.destroy();this.shots.splice(i,1);}}
};
P.updateZones=function(dt){
  const g=this.fxg;g.clear();
  for(let i=this.zones.length-1;i>=0;i--){const z=this.zones[i];z.t-=dt;const p=iso(z.x,z.y),f=1-Math.max(0,z.t)/z.max;
    g.fillStyle(z.color,.16);g.fillEllipse(p.x,p.y,z.r*90,z.r*45);g.fillStyle(z.color,.35);g.fillEllipse(p.x,p.y,z.r*90*f,z.r*45*f);g.lineStyle(2,z.color,.9);g.strokeEllipse(p.x,p.y,z.r*90,z.r*45);
    if(z.t<=0){this.ring(z.x,z.y,z.r,z.color);this.burst(z.x,z.y,z.color,14);
      if(z.mine)this.enemies.filter(e=>dist(e,z)<z.r+e.r).forEach(e=>this.hitEnemy(e,z.mult,{magic:true}));
      else if(z.dmg&&dist(this.player,z)<z.r&&(!z.inner||dist(this.player,z)>=z.inner))this.hurt(z.dmg,z.el);
      this.zones.splice(i,1);}}
};
const GEMS=['special/tas00','special/tas01','special/tas02','special/tas03','special/tas04','special/tas10','special/tas11','special/tas12','special/tas13','special/tas14'];
P.refTex=function(key,size){return this.tex('ref:'+key+size,()=>{const im=GEAR.IMG[key],k=size/Math.max(im.width,im.height),c=document.createElement('canvas');c.width=Math.ceil(im.width*k);c.height=Math.ceil(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c;});};
P.addDrop=function(x,y,kind,val){
  let key;
  if(kind==='akce')key=this.tex('coin',()=>ART.dot(8,'#ffc21a'));
  else if(kind==='mat')key=this.refTex('other/zumrut',20);
  else if(kind==='shard')key=this.tex('shard'+val,()=>PETS.shardCanvas(val));
  else if(kind==='key')key=this.refTex('other/anahtar',36);
  else if(kind==='pot')key=this.refTex(D.POTIONS[val][1],24);
  else if(kind==='gem')key=this.refTex(val<0?'other/ametist':GEMS[val],24);
  else key=this.tex('i'+val.id,()=>ART.icon(val));
  const d={x:x+L.rnd(-.6,.6),y:y+L.rnd(-.6,.6),kind,val,t:0};
  if(this.blocked(d.x,d.y)){d.x=this.player.x;d.y=this.player.y;}
  d.img=this.add.image(0,0,key);if(kind==='item'){d.img.setScale(.7);const cols=[0xdddddd,0x4fc95a,0x4a8dff,0xb45cff,0xff9a2e,0xff3b3b];
    const p=iso(d.x,d.y);d.beam=this.add.rectangle(p.x,p.y,3+val.rarity,40+val.rarity*24,cols[val.rarity],.55).setOrigin(.5,1).setDepth(p.y-1).setBlendMode('ADD');}
  this.drops.push(d);
};
P.collect=function(d){
  const s=APP.save;
  if(d.kind==='akce'){s.akce+=d.val;this.floatText(d.x,d.y,'+'+d.val+' Akçe','#ffc93c',13);SND.fx('coin');}
  else if(d.kind==='mat'){s.mat+=d.val;this.floatText(d.x,d.y,'+'+d.val+' Cevher','#5fe',13);SND.fx('coin');}
  else if(d.kind==='pot'){s.pot[d.val]=Math.min(20,s.pot[d.val]+1);this.floatText(d.x,d.y,'+'+D.POTIONS[d.val][0],'#ffd0d0',13);SND.fx('item');}
  else if(d.kind==='gem'){const v=L.gemValue(this.tier);s.akce+=v;s.mat+=1;this.floatText(d.x,d.y,'Değerli taş: +'+v+' Akçe','#e0a0ff',14);SND.fx('item');}
  else if(d.kind==='shard'){PETS.addShard(s,d.val,1);const pd=PETS.BYID[d.val];this.floatText(d.x,d.y,pd.name+' parçası '+Math.min(PETS.CFG.shardsToUnlock,s.pets.shards[d.val])+'/'+PETS.CFG.shardsToUnlock,pd.col,14);SND.fx('item');}
  else if(d.kind==='key'){UI.message('Anahtar alındı! Haritadan (M) yeni bölgeyi aç.',5);SND.fx('level');}
  else{if(!L.addItem(s,d.val)){if(!d.warned){d.warned=1;UI.message('Envanter dolu!',1.5);}return false;}this.floatText(d.x,d.y,d.val.name,['#ddd','#5fdc6a','#6aa2ff','#c27cff','#ffab4d','#ff5d5d'][d.val.rarity],14);SND.fx('item');}
  d.img.destroy();d.beam&&d.beam.destroy();this.drops.splice(this.drops.indexOf(d),1);L.save(s);return true;
};
P.updateDrops=function(dt){
  const pl=this.player;
  for(let i=this.drops.length-1;i>=0;i--){const d=this.drops[i];d.t+=dt;const n=dist(d,pl),small=d.kind==='akce'||d.kind==='mat';
    if(!pl.dead&&d.t>.5&&small&&n<3){d.x+=(pl.x-d.x)*Math.min(1,dt*7);d.y+=(pl.y-d.y)*Math.min(1,dt*7);}
    const p=iso(d.x,d.y);d.img.setPosition(p.x,p.y-12-Math.abs(Math.sin(d.t*3))*6).setDepth(p.y);
    if(pl.dead||d.t<.5||n>(small?.7:.9))continue;
    this.collect(d);}
};
})();
