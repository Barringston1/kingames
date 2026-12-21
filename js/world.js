/* İzometrik dünya: harita kurulumu, oyuncu hareketi, kamera. */
(function(){
const D=window.D,L=window.L,N=48,B=3;   // harita 56x56 (eski 28x28'in ~2 katı alan); kenar şeridi B kadar yürünemez (görseldeki duvar/ağaç çerçevesi)
const iso=(x,y)=>({x:(x-y)*32,y:(x+y)*16});
const unIso=(sx,sy)=>({x:(sx/32+sy/16)/2,y:(sy/16-sx/32)/2});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
class World extends Phaser.Scene{
  constructor(){super('world');}
  tex(key,make){if(!this.textures.exists(key))this.textures.addCanvas(key,make());return key;}
  init(d){this.tier=d.tier||0;this.arena=!!d.arena;this.hub=!!d.hub;this.carry=d.carry||null;}
  create(){
    const s=window.APP.save,m=D.MAPS[this.tier];
    if(this.hub){this.createHub();return;}
    this.N=N;
    this.hard=s.mode==='hard';this.map=m;this.portal=null;this.chests=[];if(C.flushGround(s)){L.save(s);this.time.delayedCall(1200,()=>UI.message('Yerde kalan boss sandığı envanterine eklendi.',4));}
    for(const k of this.bakedKeys||[])this.textures.remove(k);this.bakedKeys=[];this.baked={};
    this.cameras.main.setBackgroundColor(this.hard?'#150205':m.sky);
    this.dropGround();
    const gd=window.TERRAIN.ground(this.tier,N,MOB.on?2.2:1.5);   // pürüzsüz, yüksek çözünürlüklü, prosedürel zemin (bkz. js/terrain.js)
    this.ground={x:gd.x0,y:gd.y0,w:gd.w,h:gd.h,ds:gd.ds};
    this.groundImg('ground'+this.tier,gd);
    this.blocks=[];
    let seed=this.tier*97+13;const sr=()=>(seed=(seed*16807)%2147483647)/2147483647;
    const PR=window.PROPS,tr=this.tier;
    const place=(x,y,kind,solid,sc)=>{const p=iso(x,y),v=Math.floor(sr()*3),d=PR.dim(kind);PR._tier=tr;
      const im=this.add.image(p.x,p.y,this.tex('p'+kind+tr+'_'+v,()=>{PR._tier=tr;return PR.make(kind,tr,v);})).setOrigin(d.BX/d.W,d.BY/d.H).setScale((sc||1)/PR.S).setDepth(kind==='lava'?-90000:PR.FLAT[kind]?-89000:p.y);
      const r=(PR.R[kind]||0)*(sc||1);if(solid&&r>0)this.blocks.push({x,y,r});return im;};
    const dec=m.decor,big=dec[0],mid=dec[1],low=dec[2];
    /* kenar çerçevesi: yürünemez B şeridinde iki sıra büyük nesne (görsel duvar) */
    for(let i=-1;i<=N+1;i+=2.3){for(const[x,y]of[[i,1.2+sr()*.8],[1.2+sr()*.8,i],[i,N-1.2-sr()*.8],[N-1.2-sr()*.8,i]]){const k=sr()<.62?big:mid;if(k!=='lava'&&k!=='brazier')place(x,y,k,false,1.05+sr()*.25);}}
    for(let i=.4;i<=N;i+=3.1){for(const[x,y]of[[i,-.4],[-.4,i],[i,N+.4],[N+.4,i]]){const k=sr()<.5||mid==='lava'?big:mid;if(k!=='lava')place(x,y,k,false,1.2);}}
    const keep=[[N/2,N/2,this.arena?0:7.5],[N/2,N/2+7,2.5]];   // NPC'ler artık yalnızca Tüccar Meydanı'nda (js/hub.js)
    if(this.arena){for(let i=0;i<30;i++){const a=i/30*6.283;place(N/2+Math.cos(a)*11,N/2+Math.sin(a)*11,i%3&&dec[0]!=='lava'?dec[0]:'brazier',true);}}
    keep[0][2]=this.arena?13.5:7.5;
    window.LAYOUT.build(this.tier,{N,B,place,sr,dec,keep,arena:!!this.arena});   // haritaya özgü kompoze yerleşim (js/layouts.js)
    this.npcs=[];
    if(!window.HEROCV){window.HEROCV=document.createElement('canvas');HEROCV.width=HEROCV.height=200;}
    if(!this.textures.exists('hero'))this.textures.addCanvas('hero',HEROCV);
    if(!this.arena)for(let n=0,made=0;n<200&&made<3;n++){const x=B+1.5+sr()*(N-2*B-3),y=B+1.5+sr()*(N-2*B-3);if(Math.hypot(x-N/2,y-N/2)>7&&!this.blocked(x,y)){this.addChest(x,y);made++;}}
    const st=L.stats(s);
    this.player={x:N/2,y:this.arena?N/2+7:N/2,anim:new ANIM.Animator((s.equip.weapon||{}).cat||'dagger'),front:true,flip:false,hp:st.hp,mana:st.mana,cd:0,cds:{},face:{x:1,y:0},buffs:{},inv:1.5,poison:0,slow:0,dead:false};
    if(this.carry)Object.assign(this.player,this.carry);
    this.player.img=this.add.image(0,0,'hero').setOrigin(.5,160/200);
    this.player.shadow=this.add.ellipse(0,0,34,14,0x000000,.45);
    this.player.aura=this.add.image(0,0,this.tex('aura',()=>ART.dot(48,'rgba(255,190,90,.35)'))).setBlendMode('ADD');
    this.fxg=this.add.graphics().setDepth(-50000);this.fxInit();this.petInit();this.bars=this.add.graphics().setDepth(95000);
    this.enemies=[];this.shots=[];this.drops=[];this.zones=[];this.hazards=[];this.bchests=[];this.arcs=[];this.pool=[];this.textPool=[];
    this.keys=this.input.keyboard.addKeys('W,A,S,D,SHIFT');
    this.input.mouse&&this.input.mouse.disableContextMenu();
    this.input.on('pointerdown',p=>{SND.init();if(p.rightButtonDown())this.secondary();});
    this.input.keyboard.on('keydown',e=>window.UI.key(e));
    this.cameras.main.setZoom(MOB.on?MOB.zoom:1);
    this.makeAmbient();this.makeDark();
    this.scale.on('resize',this.makeDark,this);
    this.events.once('shutdown',()=>this.scale.off('resize',this.makeDark,this));
      this.cameras.main.setBounds(this.ground.x-40,this.ground.y-40,this.ground.w*this.ground.ds+80,this.ground.h*this.ground.ds+80);
    const p=iso(this.player.x,this.player.y);this.cameras.main.centerOn(p.x,p.y);this.cameras.main.startFollow(this.player.img,false,.09,.09,0,20);
    this.waveList=L.waves(this.tier,this.hard);this.wave=this.arena?this.waveList.length:-1;this.queue=[];this.waveTimer=this.arena?1.6:3;this.boss=null;this.cleared=false;
    UI.message(this.arena?'Boss Arenası — '+m.boss.n:m.name+' — '+m.sub+(this.hard?' (Zor Mod)':''),3);this.drawHero(0);SND.music(this.tier,false);UI.hud(true);
  }
  fullRect(col){const w=this.scale.width,h=this.scale.height,z=this.cameras.main.zoom||1;return this.add.rectangle(w/2,h/2,w/z+8,h/z+8,col,0).setScrollFactor(0);}
  dropGround(){for(const k of this.textures.getTextureKeys())if(k.indexOf('ground')===0)this.textures.remove(k);}
  groundImg(name,gd){ // mobilde zemin 512px'lik parçalara bölünür: tek büyük doku GPU belleği doluyken yüklenemeyip zemini kaybettiriyordu
    if(!MOB.on){this.add.image(gd.x0,gd.y0,this.tex(name,()=>gd.canvas)).setOrigin(0,0).setScale(gd.ds).setDepth(-100000);return;}
    const C=512,cv=gd.canvas;
    for(let y=0;y<cv.height;y+=C)for(let x=0;x<cv.width;x+=C){const w=Math.min(C,cv.width-x),h=Math.min(C,cv.height-y);
      const t=document.createElement('canvas');t.width=w;t.height=h;t.getContext('2d').drawImage(cv,x,y,w,h,0,0,w,h);
      // 1px taşma: parçalar arasında ince çizgi kalmasın
      this.add.image(gd.x0+x*gd.ds,gd.y0+y*gd.ds,this.tex(name+'_'+x+'_'+y,()=>t)).setOrigin(0,0).setScale(gd.ds*(w+(x+w<cv.width?1:0))/w,gd.ds*(h+(y+h<cv.height?1:0))/h).setDepth(-100000);}
    cv.width=cv.height=1;}
  makeDark(){const w=this.scale.width,h=this.scale.height,k='dark'+w+'x'+h;if(this.dark)this.dark.destroy();this.dark=this.add.image(w/2,h/2,this.tex(k,()=>ART.darkness(w,h))).setScrollFactor(0).setScale(1/(this.cameras.main.zoom||1)).setDepth(100000);}
  makeAmbient(){const col={leaf:'#a7d65a',dust:'#d8b98a',ember:'#ff7a2a',firefly:'#bfffd0',snow:'#ffffff',mist:'#8a6ac0',void:'#c05cff'}[this.map.amb];
    this.tex('am'+this.map.amb,()=>ART.dot(this.map.amb==='mist'?14:4,col));
    const az=this.cameras.main.zoom||1,aw=this.scale.width/az,ah=this.scale.height/az;this.av={x0:(this.scale.width-aw)/2,y0:(this.scale.height-ah)/2,h:ah};
    this.ambient=Array.from({length:MOB.on?18:45},()=>({o:this.add.image(this.av.x0+Math.random()*aw,this.av.y0+Math.random()*ah,'am'+this.map.amb).setScrollFactor(0).setDepth(99000).setAlpha(.6),v:L.rnd(10,45),p:Math.random()*6}));}
  blocked(x,y){if(this.hub){const h=HUBART.HN,hb=HUBART.HB;if(x<hb||y<hb||x>h-hb||y>h-hb)return true;return this.blocks.some(b=>Math.hypot(b.x-x,b.y-y)<b.r);}if(x<B||y<B||x>N-B||y>N-B)return true;if(this.arena&&Math.hypot(x-N/2,y-N/2)>10.6)return true;return this.blocks.some(b=>Math.hypot(b.x-x,b.y-y)<b.r);}
  move(o,dx,dy){let ok=false;if(!this.blocked(o.x+dx,o.y)){o.x+=dx;ok=true;}if(!this.blocked(o.x,o.y+dy)){o.y+=dy;ok=true;}return ok;}
  drawHero(dt,move){
    const pl=this.player,s=APP.save,w=s.equip.weapon;pl.anim.setWeapon(w?w.cat:'dagger');
    const pose=pl.anim.update(dt,move),x=HEROCV.getContext('2d');x.clearRect(0,0,200,200);
    pl.joints=RIG.draw(x,100,160,1,pose,RIG.heroLook(s),{front:true,flip:pl.flip});   // yalnızca sağ/sol (anlık ayna), arkaya dönme yok
    this.textures.get('hero').refresh();
  }
  /* yön: ekranda yukarı bakınca sırt, sola bakınca ayna görünüm */
  orient(o,fx,fy){const v=iso(fx,fy);if(Math.abs(v.x)>3)o.flip=v.x<0;if(Math.abs(v.y)>2)o.front=v.y>-6;}
  aim(){if(MOB.on)return MOB.aim(this);const p=this.input.activePointer,w=this.cameras.main.getWorldPoint(p.x,p.y);return unIso(w.x,w.y+30);}
  place(o,lift){const p=iso(o.x,o.y);o.img.setPosition(p.x,p.y-(lift||0)).setDepth(p.y);if(o.shadow)o.shadow.setPosition(p.x,p.y).setDepth(p.y-1);return p;}
  weaponGlow(time){const pl=this.player,gn=this.glowNum(),j=pl.joints;   // silahın çevresinde renkli parlama (+5 mavi, +7 mor, +10 sarı)
    if(!pl.wglow)pl.wglow=[0,1].map(()=>this.add.image(0,0,this.tex('wg0',()=>ART.dot(48,'rgba(255,255,255,.7)'))).setBlendMode('ADD'));
    if(gn===null||!j||pl.hidden||pl.dead){pl.wglow.forEach(g=>g.setVisible(false));return;}
    const h=j.armF[2],len=GEAR.tipLen(pl.anim.cat),a=j.wang*Math.PI/180,p=iso(pl.x,pl.y),m=pl.flip?-1:1,at=k=>({x:p.x+(h.x+Math.sin(a)*len*k)*m,y:p.y+h.y+Math.cos(a)*len*k}),pu=1+Math.sin(time/130)*.1;
    [[.5,len*.75/48],[.95,len*.42/48]].forEach(([k,sc],i)=>{const q=at(k);pl.wglow[i].setTexture(this.tex('wg'+gn.toString(16),()=>ART.dot(48,'rgba('+(gn>>16)+','+((gn>>8)&255)+','+(gn&255)+',.75)'))).setVisible(true).setPosition(q.x,q.y).setDepth(p.y+56).setScale(sc*pu).setAlpha(i?.5:.32);});}
  update(time,delta){
    if(window.UI.paused())return;
    const dt=Math.min(delta,50)/1000,pl=this.player,s=APP.save,st=L.stats(s);if(this.prt)PETS.applyStats(this.prt,st);this.st=st;this.time0=time;if(!pl.dead&&pl.hp>st.hp)pl.hp=st.hp;
    let move=null;
    if(!pl.dead){
      const k=this.keys,an=pl.anim,act=an.action&&an.action.name;let sx=(k.D.isDown?1:0)-(k.A.isDown?1:0),sy=(k.S.isDown?1:0)-(k.W.isDown?1:0),walking=!!(sx||sy);
      const J=MOB.on?MOB.joy:null;let jwalk=false;if(J&&(J.x||J.y)){sx=J.x;sy=J.y;walking=true;jwalk=Math.hypot(J.x,J.y)<.5;}   // mobil: sanal joystick (ekran yönü, analog)
      const a=this.aim(),n=Math.hypot(a.x-pl.x,a.y-pl.y)||1;
      if(!act||act==='hit')pl.face={x:(a.x-pl.x)/n,y:(a.y-pl.y)/n};
      pl.moveDir=null;
      if(walking){const v=unIso(sx*32,sy*32),m=Math.hypot(v.x,v.y);pl.moveDir={x:v.x/m,y:v.y/m};
        if(act!=='dodge'){const slowAct=act==='attack'?.4:act==='heavy'||act==='skill'?.15:1,walk=k.SHIFT.isDown||jwalk;
          const sp=(pl.rooted>0?0:1)*3.8*(walk?.48:1)*slowAct*(1+st.mspd/100)*(pl.slow>0?.55:1)*dt;this.move(pl,v.x/m*sp,v.y/m*sp);move=walk?'walk':'run';}}
      if(act==='dodge')this.move(pl,pl.dodge.x*9.5*dt,pl.dodge.y*9.5*dt);
      for(const q in pl.cds)pl.cds[q]-=dt;for(const q in pl.buffs)pl.buffs[q]-=dt;pl.inv-=dt;pl.slow-=dt;pl.rooted=(pl.rooted||0)-dt;
      if(pl.poison>0){pl.poison-=dt;pl.hp-=st.hp*.012*(1-st.pres/100)*dt;if(this.prt)PETS.afterHurt(this.prt,s,pl,st);if(pl.hp<=0)this.die();}
      if(!pl.dead){pl.hp=Math.min(st.hp,pl.hp+st.hp*.006*dt);pl.mana=Math.min(st.mana,pl.mana+(3+st.mana*.025)*(st.mregen||1)*dt);}
      const hold=(MOB.on&&MOB.atk)||(!MOB.on&&this.input.activePointer.leftButtonDown());if(hold&&!an.busy())this.attack();
      const d=act==='dodge'?pl.dodge:(!an.action&&pl.moveDir&&!hold)?pl.moveDir:pl.face;this.orient(pl,d.x,d.y);
    }
    this.drawHero(dt,move);
    if(!pl.anim.action){pl.lift=0;pl.hidden=false;}
    {const p=this.place(pl,pl.lift||0),w=s.equip.weapon,up=w?w.up:0;
      pl.img.setAlpha(pl.hidden?0:1);pl.shadow.setAlpha(pl.hidden?0:.45);
      pl.img.setTint(pl.buffs.shield>0?0x88ccff:pl.poison>0?0x99ff88:pl.slow>0?0xaaddff:0xffffff);
      pl.aura.setVisible(!pl.hidden).setPosition(p.x,p.y-30).setDepth(p.y-2).setScale(1+up*.09+Math.sin(time/200)*.04*up).setAlpha(.2+up*.07+(w&&w.rarity>=4?.25:0));
      pl.aura.setTint(w&&w.el?parseInt(ART.ELC[w.el].slice(1),16):w&&w.rarity>=3?0xcc66ff:0xffffff);}
    this.weaponGlow(time);
    if(this.hubTick)this.hubTick(time);this.updateWaves(dt);this.updateEnemies(dt);this.updateShots(dt);this.updateZones(dt);this.updateDrops(dt);this.updatePortal(dt);this.fxUpdate(dt);this.updateBossChests(dt);if(this.petUpdate)this.petUpdate(dt);
    for(const q of this.ambient){const up=this.map.amb==='ember'||this.map.amb==='firefly'||this.map.amb==='void';q.o.y+=(up?-q.v:q.v*.7)*dt;q.o.x+=Math.sin(time/700+q.p)*18*dt;
      if(q.o.y>this.av.y0+this.av.h+10)q.o.y=this.av.y0-10;if(q.o.y<this.av.y0-10)q.o.y=this.av.y0+this.av.h+10;}
    this.near=pl.dead?null:this.nearby();
    UI.update(this);
  }
}
Object.assign(window,{World,ISO:{iso,unIso,clamp,dist,N,B}});
})();
