/* Dalgalar, düşman yapay zekâsı ve boss mekanikleri. */
(function(){
const D=window.D,L=window.L,{iso,dist,N,clamp}=window.ISO,P=window.World.prototype;
const ELNUM={f:0xff6a1f,i:0x7fdcff,p:0x8cff4a};
/* denge ayarları (v0.13): boss/canavar güçlendirmeleri tek yerden ayarlanır */
const BAL=window.BAL={bossHpEarly:1.5,earlyTiers:3,bossVsElite:3,phaseMul:[1,2.5,7.5],phaseFrom:3,bossSpeed:2,mobMul:2,mobFrom:5};
const SIZE=170,FOOT=140/170,FRAMES={idle:4,walk:8,attack:8,attack2:8,hit:3,death:7,roar:8,charge:6,stagger:6,enrage:6,phase:8,ult:10};
/* yaratıklar aynı iskeletle çizilir; kareler ihtiyaç oldukça üretilip önbelleğe alınır */
P.bake=function(def,k){const key=def.n+'@'+k;return this.baked[key]||(this.baked[key]={key,k,look:RIG.enemyLook(def,this.tier)});};
P.frame=function(e,anim,i,front){
  const b=e.baked,key='f|'+b.key+'|'+anim+i+(front?'':'b');
  if(!this.textures.exists(key)){const c=document.createElement('canvas');c.width=c.height=Math.round(SIZE*b.k);const cat=b.look.weapon.cat,n=FRAMES[anim]||8,df=e.def;
    const t=anim==='idle'||anim==='walk'||anim==='enrage'?i/n:i/(n-1);
    const pose=ANIM.mobPose(anim==='attack2'?'attack':anim,t,{cat,race:b.look.zombie?'zombie':df.race,ai:df.ai,boss:!!df.king});
    RIG.draw(c.getContext('2d'),c.width/2,c.height*FOOT,b.k,pose,b.look,{front,gait:i/n*6.283});this.textures.addCanvas(key,c);this.bakedKeys.push(key);}
  return key;
};
/* düşman eylemi: hasar, animasyonun vuruş karesinde uygulanır */
P.enemyAct=function(e,dur,at,fn,anim,upd){e.act={t:0,dur,at,fn,fired:false,anim:anim||'attack',upd};};
P.spawn=function(name,elite,at,bossDef){
  const def=bossDef||D.ENEMIES[name],t=this.tier,boss=!!bossDef;
  const wv=boss?0:Math.max(0,Math.min(this.wave,4)),hm=(this.hard?12:1)*L.tierMul(t)*(boss?1.5*(1+.04*t):2*(1+.14*wv)),dm=(this.hard?5:1)*Math.pow(1.34,t)*(boss?1.3*(1+.03*t):2*(1+.09*wv));
  let x,y,n=0;
  if(at){x=at.x;y=at.y;}else do{const a=Math.random()*6.28,r=L.rnd(7,11);x=clamp(this.player.x+Math.cos(a)*r,1,N-1);y=clamp(this.player.y+Math.sin(a)*r,1,N-1);}while(this.blocked(x,y)&&++n<30);
  const mobMul=t>=BAL.mobFrom?BAL.mobMul:1;   // 6. haritadan itibaren normal+elit canavarlar 2x güçlü
  if(!BAL.meanDmg){const v=Object.values(D.ENEMIES).map(o=>o.dmg).filter(Number.isFinite);BAL.meanDmg=v.reduce((a,b)=>a+b,0)/v.length;}
  const eliteRef=7*BAL.meanDmg*1.5*(this.hard?5:1)*Math.pow(1.34,t)*2*(1+.09*3)*mobMul;   // aynı haritadaki elit canavarın ortalama vuruşu
  const hp=Math.round(boss?900*hm*(t<BAL.earlyTiers?BAL.bossHpEarly:1):34*def.hp*hm*(elite?2.8:1)*mobMul);
  const scale=boss?(bossDef.size||1.9):(def.size||1)*(elite?1.2:1);
  const bake=boss?1.9:1,baked=this.bake(def,bake);
  const e={def,boss,elite,x,y,hp,max:hp,dmg:boss?BAL.bossVsElite*eliteRef:7*def.dmg*(elite?1.5:1)*dm*mobMul,armor:(def.ai==='shield'?30:8)*(1+t*.3),spd:boss?1.9*BAL.bossSpeed:def.spd,r:.35*scale,cd:L.rnd(.5,1.5),sk:3,stun:0,slow:0,flash:0,heal:0,face:{x:1,y:0},phase:1,dmgBase:0,scale,seq:0,baked,bake,clock:Math.random()*5,act:null,flip:false,front:true};
  e.dmgBase=e.dmg;
  e.img=this.add.image(0,0,this.frame(e,'idle',0,true)).setOrigin(.5,FOOT).setScale(0);
  e.shadow=this.add.ellipse(0,0,34*scale,14*scale,boss||elite?0x661100:0x000000,.45);
  this.tweens.add({targets:e.img,scale:scale/bake,duration:boss?1200:300,ease:'Back.Out'});
  this.burst(x,y,boss?0xff3311:0x7755aa,boss?30:6);
  this.enemies.push(e);return e;
};
P.beginWave=function(n){this.wave=n;this.queue=this.waveList[n].slice();this.spawnCd=0;UI.message(n===this.waveList.length-1?'Elit Dalga!':'Dalga '+(n+1),2.2);SND.music(this.tier,true);};
/* ilk dalga kendiliğinden başlar; sonrakiler yalnızca portal kullanılınca */
P.updateWaves=function(dt){
  if(this.hub)return;
  if(this.cleared||this.player.dead)return;
  if(this.queue.length){this.spawnCd-=dt;if(this.spawnCd<=0&&this.enemies.length<22){const q=this.queue.shift();this.spawn(q.name,q.elite);this.spawnCd=.35;}return;}
  if(this.arena||this.wave<0){if(this.waveTimer===null)return;this.waveTimer-=dt;if(this.waveTimer>0)return;this.waveTimer=null;if(this.arena)this.spawnBoss();else this.beginWave(0);return;}
  if(this.enemies.length||this.portal)return;
  const s=APP.save;s.mat+=1+Math.floor(this.wave/2);L.save(s);SND.music(this.tier,false);
  this.openPortal(this.wave<this.waveList.length-1?'wave':'boss');
};
P.spawnBoss=function(){
  const b=this.map.boss,cfg=D.BOSSCFG[this.tier];
  const def={n:b.n,race:b.race,w:b.w,el:b.el,ai:'boss',king:true,hp:1,dmg:1,size:cfg.size};
  this.boss=this.spawn(b.n,false,{x:N/2,y:N/2-3},def);
  this.bossSetup(this.boss,this.tier);this.boss.cd=2.5;this.player.inv=2.5;
  this.bossIntro(this.boss);
};
P.bossGlow=function(e){const k=e.def.el==='i'?'ice':e.def.el==='f'?'fire':e.def.race==='undead'||e.def.race==='demon'?'dark':'light';if(Math.random()<.5)this.emit(k,e.x,e.y,1,{z:60+Math.random()*40,spread:14});};
P.updateEnemies=function(dt){
  const pl=this.player;this.bars.clear();
  const commanders=this.enemies.filter(e=>e.def.ai==='commander');
  for(const e of this.enemies.slice()){
    if(e.dead)continue;
    if(e.dot){e.dot.t-=dt;e.hp-=e.dot.d*dt;if(e.dot.t<=0)e.dot=null;if(e.hp<=0){this.kill(e);continue;}}
    if(e.conf>0){e.conf-=dt;e.cd=Math.max(e.cd,.3);}
    e.cd-=dt;e.stun-=dt;e.slow-=dt;e.flash-=dt;e.sk-=dt;if(e.mark>0)e.mark-=dt;if(e.tslow>0){e.tslow-=dt;e.cd+=dt*.55;}
    const ai=e.def.ai,d=dist(e,pl),dx=(pl.x-e.x)/(d||1),dy=(pl.y-e.y)/(d||1);
    const buff=!e.boss&&ai!=='commander'&&commanders.some(c=>dist(c,e)<4.5)?1.35:1;
    const rage=ai==='berserk'&&e.hp<e.max*.5?1.6:1;
    let sp=e.spd*(e.slow>0?.45:1)*(buff>1?1.12:1)*rage*(this.hard?1.15:1),mx=0,my=0,moving=false;
    if(e.boss)this.bossPhase(e);
    if(e.boss){e.inv=(e.inv||0)-dt;e.stagCd=(e.stagCd||0)-dt;e.hist=e.hist||[];e.ht=(e.ht||0)-dt;
      if(e.ht<=0){e.ht=.25;e.hist.push(e.hp);if(e.hist.length>16)e.hist.shift();}
      if(e.stagCd<=0&&e.hist.length>4&&e.hist[0]-e.hp>=e.max*.12&&!(e.act&&(e.act.anim==='phase'||e.act.anim==='stagger'))){e.stagCd=14;e.hist=[];e.charge=null;e.tok++;const B=ANIM.BOSS.stagger;this.floatText(e.x,e.y,'Sersemledi','#ffd23f',18);this.emit('light',e.x,e.y,14,{z:70,spread:20});this.enemyAct(e,B.dur,B.at,()=>{},'stagger');}
      if(e.phase>=2&&Math.random()<dt*(e.phase===3?16:8))this.emit(e.def.el==='i'?'ice':e.def.el==='f'?'fire':'dark',e.x,e.y,1,{z:30+Math.random()*50,spread:20});}
    if(e.pullT>0){e.pullT-=dt;if(d<e.pullR&&d>.6&&!pl.dodge)this.move(pl,-dx*1.4*dt,-dy*1.4*dt);}
    if(e.charge){const c=e.charge;if(c.wait>0)c.wait-=dt;else{c.t-=dt;this.move(e,c.x*11*dt,c.y*11*dt);if(!c.hit&&d<e.r+.6&&!pl.dead){c.hit=true;this.hurt(e.dmg*(c.mult||1.5)*(e.buffT>0?1.35:1));}if(c.t<=0)e.charge=null;}}
    else if(e.act){const a=e.act;if(e.stun>0&&!e.boss)e.act=null;else{a.t+=dt;if(!a.fired&&a.t/a.dur>=a.at){a.fired=true;if(!pl.dead)a.fn();}if(a.t>=a.dur)e.act=null;}}
    else if(e.stun<=0&&!pl.dead){
      if(ai==='berserk'&&!e.roared&&e.hp<e.max*.5&&!e.boss){e.roared=true;this.enemyAct(e,.9,.45,()=>{this.ring(e.x,e.y,2.4,0xff3a2a,400);this.emit('blood',e.x,e.y,10,{z:40,spread:16});SND.sk('mobroar');},'roar');}
      else if(ai==='commander'&&(e.sk<=0)&&d<12){e.sk=9;this.enemyAct(e,.9,.45,()=>{this.ring(e.x,e.y,4.5,0xffaa28,500);SND.sk('mobroar');for(const o of this.enemies)if(!o.dead&&dist(o,e)<4.5)this.emit('light',o.x,o.y,3,{z:50,spread:6,col:0xffaa28});},'roar');}
      /* kalkanlılar yavaş döner: arkalarına dolanılabilir */
      const turn=ai==='shield'?Math.min(1,dt*1.8):1;e.face.x+=(dx-e.face.x)*turn;e.face.y+=(dy-e.face.y)*turn;
      const ranged=ai==='ranged'||ai==='poison'||ai==='mage'||ai==='healer'||ai==='summoner'||ai==='bomber';
      if(e.boss){const r=this.bossThink(e,dt);mx=r.mx;my=r.my;
      }else if(ranged){
        const want=e.def.range||(ai==='healer'||ai==='summoner'?7:6);
        if(d>want){mx=dx;my=dy;}else if(d<want*.55){mx=-dx;my=-dy;}else{mx=-dy*.4;my=dx*.4;}
        if(ai==='healer'&&e.sk<=0){const hurt=this.enemies.filter(o=>o!==e&&o.hp<o.max&&dist(o,e)<7);if(hurt.length){e.sk=4.5;for(const o of hurt){o.hp=Math.min(o.max,o.hp+o.max*(o.boss?.02:.2));this.burst(o.x,o.y,0x55ff66,6);}this.ring(e.x,e.y,3,0x55ff66);}}
        if(ai==='summoner'&&e.sk<=0&&this.enemies.length<24){e.sk=8;const m=this.spawn(this.map.foes[0],false,{x:e.x,y:e.y});m.minion=true;}
        if(e.cd<=0&&d<want+2&&!e.act){
          e.cd=ai==='mage'?3:ai==='bomber'?3.2:e.def.range?2.8:1.9;
          this.enemyAct(e,.7,.6,()=>{
            if(ai==='mage')this.zones.push({x:pl.x,y:pl.y,r:1.5,t:1,max:1,dmg:e.dmg*1.3*buff,el:e.def.el||'m',color:ELNUM[e.def.el]||0xb25cff});
            else if(ai==='bomber')this.zones.push({x:pl.x+L.rnd(-.5,.5),y:pl.y+L.rnd(-.5,.5),r:1.8,t:1.2,max:1.2,dmg:e.dmg*1.5*buff,el:'f',color:0xff7a1f});
            else{const lead=this.hard?.25:0,a=Math.atan2(pl.y-e.y,pl.x-e.x)+L.rnd(-.1,.1)+lead*L.rnd(-1,1);this.shoot(e,{x:Math.cos(a),y:Math.sin(a)},e.def.range?12:7.5,e.dmg*.85*buff,ai==='poison'?0x8cff4a:ai==='healer'?0xffee99:0xddccaa,{el:ai==='poison'?'p':e.def.el});}
          });
        }
      }else{
        const reach=e.def.reach||(.75+e.r);
        let tx=pl.x,ty=pl.y;
        if(ai==='assassin'&&d>1.3){tx=pl.x-pl.face.x*1.1;ty=pl.y-pl.face.y*1.1;if(Math.hypot(tx-e.x,ty-e.y)<.4){tx=pl.x;ty=pl.y;}sp*=d<5?1.15:1;}
        if(ai==='rider'&&e.sk<=0&&d>2.5&&d<7){e.sk=5;e.charge={t:.45,wait:.5,x:dx,y:dy,hit:false};this.ring(e.x,e.y,1.2,0xffaa00,500);}
        if(d>reach){const n=Math.hypot(tx-e.x,ty-e.y)||1;mx=(tx-e.x)/n;my=(ty-e.y)/n;}
        else if(e.cd<=0&&!e.act){e.cd=(ai==='assassin'?1:1.4)/rage;this.enemyAct(e,.6/rage,.55,()=>{const back=ai==='assassin'&&((pl.x-e.x)*pl.face.x+(pl.y-e.y)*pl.face.y)>.2;this.slash(e,e.face,reach,0xff8866);if(dist(e,pl)<reach+.35)this.hurt(e.dmg*buff*rage*(back?1.6:1),e.def.el);});}
      }
      if(mx||my){moving=true;for(const o of this.enemies){if(o===e)continue;const q=dist(o,e);if(q<e.r+o.r&&q>0){mx+=(e.x-o.x)/q*.7;my+=(e.y-o.y)/q*.7;}}
        if(!this.move(e,mx*sp*dt,my*sp*dt))this.move(e,-my*sp*dt,mx*sp*dt);
        else if(this.blocked(e.x+mx*.5,e.y+my*.5))this.move(e,-my*sp*dt,mx*sp*dt);}
    }
    const p=this.place(e,e.lift||0);
    e.clock+=dt;const v=iso(e.act?e.face.x:dx,e.act?e.face.y:dy);if(Math.abs(v.x)>3)e.flip=v.x<0;if(Math.abs(v.y)>2)e.front=v.y>-6;
    let an,fi;if(e.act){an=e.act.anim;const n=FRAMES[an]||8;fi=Math.min(n-1,Math.floor(e.act.t/e.act.dur*n));if(e.act.upd)e.act.upd(e.act);if(!e.boss&&(ai==='mage'||ai==='summoner'||ai==='healer')&&e.act.t/e.act.dur<e.act.at&&Math.random()<dt*14)this.emit(e.def.el==='i'?'ice':e.def.el==='f'?'fire':e.def.race==='undead'||e.def.race==='skeleton'||e.def.race==='demon'?'dark':ai==='healer'?'holy':'light',e.x+e.face.x*.4,e.y+e.face.y*.4,1,{z:40,spread:5});}
    else if(e.charge&&e.charge.wait>0){an='roar';fi=Math.min(7,Math.floor((1-e.charge.wait/.6)*8)%8);}else if(e.charge){an='charge';fi=Math.floor(e.clock*14)%6;if(Math.random()<dt*20)this.emit('dust',e.x,e.y,1,{z:4});}
    else if(e.flash>0||e.stun>0){an='hit';fi=1;}else if(moving){an='walk';fi=Math.floor(e.clock*e.spd*3.6)%8;}else if(e.boss&&e.phase===2){an='enrage';fi=Math.floor(e.clock*7)%6;}else{an='idle';fi=Math.floor(e.clock*3)%4;}
    const cam=this.cameras.main,wv=cam.worldView,off=wv&&!e.boss&&(p.x<wv.x-160||p.x>wv.right+160||p.y<wv.y-200||p.y>wv.bottom+200);
    e.img.setVisible(!off);e.shadow.setVisible(!off);if(off){e.culled=(e.culled||0)+1;continue;}
    e.img.setTexture(this.frame(e,an,fi,e.front)).setFlipX(e.flip);
    e.img.setTint(e.flash>0?0xff7777:e.slow>0?0x88ccff:e.phase===2?0xff9977:buff>1?0xffddaa:rage>1?0xff8888:this.hard?0xffb0b0:e.elite?0xffe9a0:0xffffff);
    if(!e.boss&&(e.hp<e.max||e.elite)){const w=34*e.scale,y=p.y-82*e.scale;this.bars.fillStyle(0x000000,.7);this.bars.fillRect(p.x-w/2,y,w,4);this.bars.fillStyle(e.elite?0xffb020:0xd02a2a);this.bars.fillRect(p.x-w/2,y,w*Math.max(0,e.hp/e.max),4);}
  }
};
P.kill=function(e){
  if(e.dead)return;e.dead=true;this.enemies.splice(this.enemies.indexOf(e),1);
  const s=APP.save,t=this.tier;
  /* ölüm: iskelet düşme kareleri, ardından solma */
  const img=e.img,step=e.boss?200:75;img.setTint(0xffffff);
  for(let i=0;i<7;i++)this.time.delayedCall(i*step,()=>{if(img.scene!==null)img.setTexture(this.frame(e,'death',i,true));});
  this.tweens.add({targets:img,alpha:0,delay:step*7+500,duration:600,onComplete:()=>img.destroy()});e.shadow.destroy();
  this.burst(e.x,e.y,0x8e0b12,e.boss?40:10);
  if(e.boss){const k=e.def.el==='i'?'ice':e.def.el==='f'?'fire':'dark';for(let i=0;i<8;i++)this.time.delayedCall(i*200,()=>{this.emit(k,e.x+L.rnd(-1,1),e.y+L.rnd(-1,1),14,{z:20+i*8,spread:30});this.cameras.main.shake(160,.008);});this.time.delayedCall(1500,()=>{this.ring(e.x,e.y,6,0xffffff,700);this.emit(k,e.x,e.y,60,{z:40,spread:60});this.cameras.main.flash(400,255,255,255);});}
  else if(e.def.race==='skeleton'){this.emit('dust',e.x,e.y,8,{z:20,spread:16});}
  const stain=iso(e.x,e.y),blood=this.add.ellipse(stain.x,stain.y,30*e.scale,13*e.scale,0x4a0508,.7).setDepth(-60000);this.tweens.add({targets:blood,alpha:0,delay:5000,duration:3000,onComplete:()=>blood.destroy()});
  if(!e.minion){
    this.addDrop(e.x,e.y,'akce',L.akce(t,e.def,e.elite,e.boss,this.hard));
    {const sid=PETS.rollShard();if(sid)this.addDrop(e.x,e.y,'shard',sid);}
    if(!e.boss){if(Math.random()<.06)this.addDrop(e.x,e.y,'pot',L.pick(['hp','hp','mana','anti']));if(Math.random()<(e.elite?.1:.008))this.addDrop(e.x,e.y,'gem',-1);L.loot(t,e.def,e.elite,this.hard).forEach(it=>this.addDrop(e.x,e.y,'item',it));if(Math.random()<(e.elite?.5:.05))this.addDrop(e.x,e.y,'mat',1);}
  }
  const xp=Math.round((e.boss?400:e.minion?3:12*(e.def.hp+e.def.dmg)/2*(e.elite?2.5:1))*1.4*Math.pow(1.38,t)*(this.hard?1.7:1));
  if(L.addXp(s,xp)){const st=L.stats(s);this.player.hp=st.hp;this.player.mana=st.mana;UI.message('Seviye '+s.level+'! (C tuşu)',2.5);SND.fx('level');this.ring(this.player.x,this.player.y,3,0xffd23f,700);}
  if(e.boss){
    this.boss=null;this.hazards.length=0;if(this.atmo){this.atmo.destroy();this.atmo=null;}this.cleared=true;this.cameras.main.shake(900,.014);this.cameras.main.flash(700,255,220,150);SND.fx('boss');SND.music(t,false);
    this.enemies.slice().forEach(o=>{o.minion=true;this.kill(o);});this.zones.length=0;
    L.bossLoot(t,this.hard).forEach(it=>this.addDrop(e.x,e.y,'item',it));if(C.dropRoll(t,this.hard))this.time.delayedCall(1700,()=>this.addBossChest(e.x,e.y+1.2,t,this.hard));this.addDrop(e.x,e.y,'mat',4+t);
    this.addDrop(e.x,e.y,'gem',t);this.addDrop(e.x,e.y,'pot','full');
    L.bossKilled(s,t);L.save(s);this.time.delayedCall(2600,()=>{if(!this.hub&&!this.portal&&!this.player.dead)this.openPortal('hub');});
    if(t<9)this.addDrop(e.x,e.y,'key',t+1);
    UI.message(t<9?e.def.n+' yenildi! Anahtar düştü.':this.hard?'Zor Mod tamamlandı!':'Zafer! Zor Mod açıldı!',5);
  }
};
})();
