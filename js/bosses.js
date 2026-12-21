/* Boss sistemi: veri tabanlı. Her boss kendi yetenek listesine, aşamalarına ve ultimate'ine sahiptir.
   Yetenekler ortak "ilkel" saldırı türlerinin (PRIM) boss'a özel parametreleriyle kurulur. */
(function(){
const D=window.D,L=window.L,{iso,dist,N,clamp}=window.ISO,P=window.World.prototype;
const R=(a,b)=>a+Math.random()*(b-a),ELC={f:0xff6a1f,i:0x7fdcff,p:0x8cff4a,l:0xfff27a,d:0xb25cff,h:0xffd96a,x:0xd8c8a8},EK={f:'fire',i:'ice',p:'poison',l:'light',d:'dark',h:'holy',x:'dust'};
const ANIM_OF={strike:'slam',shock:'slam',leap:'slam',cone:'breath',beam:'breath',fan:'volley',ring:'nova',spiral:'nova',pull:'nova',rain:'meteor',pool:'meteor',barrage:'meteor',lane:'charge',whirl:'spin',trap:'summon',chains:'summon',summon:'summon',buff:'roar',blink:'teleport',seq:'ult'};
const S=(id,name,prim,rng,o)=>Object.assign({id,name,prim,rng,ph:1,w:1,cd:6,m:1.5},o||{});
const ARENA=()=>({x:N/2,y:N/2});
/* ---- boss tanımları ---- */
const CFG=[
 {title:'Yeşilvadi\'nin Zalim Hükümdarı',size:2.1,intro:'stomp',pref:1.5,el:'p',skills:[
  S('axe','Kralın Baltası','strike','close',{m:2,cd:3}),S('army','Goblin Ordusu','summon','any',{names:['Goblin Piyadesi','Goblin Okçusu','Goblin Mızrakçısı'],n:3,cd:16}),
  S('trap','Zehirli Tuzak','trap','far',{el:'p',n:5,cd:11}),S('rush','Çılgın Hücum','lane','far',{ph:2,cd:8}),S('ooze','Zehir Fışkırtması','pool','any',{ph:2,el:'p',r:2.4,life:8,n:2,cd:12})],
  ult:S('wrath','Kralın Gazabı','seq','any',{el:'f',steps:[[0,'barrage',{n:7,r:1.7,el:'f'}],[1.3,'barrage',{n:8,r:1.7,el:'f'}],[2.6,'barrage',{n:9,r:1.8,el:'f'}]]})},
 {title:'Madenin Taş Bekçisi',size:2.3,intro:'rise',pref:1.8,el:'x',skills:[
  S('fist','Taş Yumruk','strike','close',{m:2.2,cd:3,el:'x'}),S('shards','Kristal Fırtınası','fan','far',{n:7,spread:1.1,speed:6.5,el:'l',cd:6}),
  S('crash','Çöküş','leap','any',{r:2.8,m:2.2,cd:9}),S('chain','Maden Zinciri','chains','any',{ph:2,r:2.3,el:'x',cd:10}),S('spirits','Toprak Ruhları','summon','any',{ph:2,names:['İskelet Şövalye','İskelet Savaşçı'],n:3,cd:17})],
  ult:S('cave','Göçük','seq','any',{el:'x',steps:[[0,'rain',{n:12,r:1.5,spread:5,el:'x',gap:.18}],[1.9,'rain',{n:12,r:1.5,spread:6,el:'x',gap:.16}]]})},
 {title:'Kanlıbozkır\'ın Kızıl Generali',size:2.2,intro:'stomp',pref:1.6,el:'x',skills:[
  S('crush','Ezici Darbe','shock','close',{r:3.2,m:2,cd:4,ripple:1,el:'x'}),S('bloodrush','Kanlı Hücum','lane','far',{cd:7}),S('cry','Savaş Narası','buff','any',{dur:9,cd:20}),
  S('guards','Ork Muhafızları','summon','any',{ph:2,names:['Ork Kalkan Muhafızı','Ork Baltacısı'],n:3,elite:1,cd:18}),S('storm','Yıkım Kasırgası','whirl','close',{ph:2,r:2.8,hits:4,cd:9})],
  ult:S('age','Kan Çağı','seq','any',{el:'x',steps:[[0,'buff',{dur:10}],[.4,'shock',{r:3,ripple:3,m:2,el:'x'}],[2.8,'lane',{}],[4.2,'shock',{r:3.4,ripple:3,m:2.2,el:'x'}]]})},
 {title:'Külkapanı\'nın Alev Efendisi',size:2.4,intro:'flame',pref:5.5,el:'f',skills:[
  S('breath','Cehennem Nefesi','cone','any',{el:'f',len:8,cd:6}),S('lava','Lav Patlaması','pool','far',{el:'f',r:2.3,life:9,n:3,cd:12}),S('chainf','Ateş Zincirleri','chains','any',{el:'f',r:2.3,cd:10}),
  S('core','Kızgın Çekirdek','buff','any',{ph:2,el:'f',dur:10,cd:22}),S('doom','Kıyamet Yağmuru','rain','far',{ph:2,el:'f',n:10,r:1.4,spread:6,gap:.2,cd:11})],
  ult:S('age','Alev Çağı','seq','any',{el:'f',steps:[[0,'beam',{el:'f',sweep:1.7,dur:2.1}],[2.6,'ring',{n:22,el:'f',gap:.5,speed:5}],[3.6,'beam',{el:'f',sweep:-1.7,dur:2.1}]]})},
 {title:'Ayışığı\'nın Gümüş Hükümdarı',size:1.95,intro:'descend',pref:6,el:'l',skills:[
  S('thorn','Diken Yağmuru','fan','far',{n:9,spread:1.3,speed:7,el:'p',cd:5}),S('spirit','Ruh Okları','spiral','any',{arms:2,dur:2.2,el:'l',cd:9}),
  S('vine','Kök Hapsi','chains','any',{el:'p',r:2.3,cd:10}),S('fae','Peri Çağırma','summon','any',{ph:2,names:['Elf Okçusu','Elf Muhafızı'],n:3,cd:17}),S('moon','Ay Işığı Hüzmesi','beam','far',{ph:2,el:'h',sweep:1.5,dur:2.2,cd:10})],
  ult:S('eclipse','Ay Tutulması','seq','any',{el:'d',steps:[[0,'pull',{r:7,el:'d'}],[2,'rain',{n:12,r:1.5,spread:5,el:'h',gap:.15}],[3.8,'ring',{n:20,el:'d',gap:.5,speed:5}]]})},
 {title:'Donmuş Lanetin Ejderhası',size:2.6,intro:'descend',pref:3.2,el:'i',skills:[
  S('frost','Buz Nefesi','cone','any',{el:'i',len:9,cd:6}),S('gale','Kanat Fırtınası','ring','any',{n:18,el:'i',gap:.5,speed:5.5,cd:8}),
  S('shardrain','Don Kırıntıları','rain','far',{el:'i',n:9,r:1.4,spread:6,gap:.2,cd:10}),S('glacier','Buzul Çökmesi','leap','any',{ph:2,r:3.2,m:2.4,el:'i',cd:10}),S('freeze','Buz Hapsi','chains','any',{ph:2,el:'i',r:2.4,cd:11})],
  ult:S('zero','Mutlak Sıfır','seq','any',{el:'i',steps:[[0,'shock',{r:3,ripple:3,el:'i',m:2}],[2.4,'cone',{el:'i',len:9}],[3.6,'pool',{el:'i',r:2.6,life:8,n:4}]]})},
 {title:'Gölge Diyarının Prensi',size:1.95,intro:'rise',pref:4,el:'d',skills:[
  S('step','Gölge Adımı','blink','any',{el:'d',cd:6}),S('lance','Karanlık Mızraklar','fan','far',{n:5,spread:.9,speed:8,el:'d',cd:5}),
  S('souls','Ruh Çağırma','summon','any',{names:['Gölge Goblini','Ruh Emici'],n:3,cd:16}),S('void','Hiçlik Çekimi','pull','any',{ph:2,r:6.5,el:'d',cd:11}),S('snare','Gölge Tuzakları','trap','far',{ph:2,el:'d',n:6,cd:11})],
  ult:S('night','Gece Sonsuzluğu','seq','any',{el:'d',steps:[[0,'spiral',{arms:3,dur:2.4,el:'d'}],[1.2,'pool',{el:'d',r:2.5,life:9,n:3}],[3.2,'blink',{el:'d'}],[4.4,'ring',{n:20,el:'d',gap:.5,speed:5}]]})},
 {title:'Kızıl Uçurumun Kapı Bekçisi',size:2.4,intro:'flame',pref:1.6,el:'f',skills:[
  S('fistf','Lav Yumruğu','strike','close',{m:2.2,cd:3,el:'f'}),S('infern','Cehennem Hücumu','lane','far',{cd:7,el:'f'}),S('ringf','Alev Halkası','ring','any',{n:20,el:'f',gap:.5,speed:5.5,cd:8}),
  S('magma','Magma Havuzu','pool','far',{ph:2,el:'f',r:2.6,life:10,n:3,cd:12}),S('slam','Zincir Çarpması','pull','close',{ph:2,r:5.5,el:'f',cd:11})],
  ult:S('gate','Cehennem Kapısı','seq','any',{el:'f',steps:[[0,'barrage',{n:9,r:1.8,el:'f'}],[1.4,'spiral',{arms:3,dur:2.2,el:'f'}],[3.6,'barrage',{n:10,r:1.8,el:'f'}]]})},
 {title:'Unutulmuş Krallığın Hükümdarı',size:2.2,intro:'rise',pref:2,el:'h',skills:[
  S('blade','Kraliyet Kılıcı','strike','close',{m:2,cd:3,el:'h'}),S('legion','Ölü Ordu','summon','any',{names:['İskelet Şövalye','İskelet Okçu','İskelet Savaşçı'],n:4,cd:17}),
  S('throne','Taht Gazabı','shock','any',{r:3,ripple:3,m:2,el:'h',cd:9}),S('spear','Ruh Mızrakları','fan','far',{ph:2,n:7,spread:1.2,speed:7,el:'d',cd:6}),S('curse','Kadim Lanet','pool','any',{ph:2,el:'d',r:2.5,life:9,n:3,cd:12})],
  ult:S('fall','Krallığın Çöküşü','seq','any',{el:'h',steps:[[0,'barrage',{n:9,r:1.8,el:'h'}],[1.4,'summon',{names:['İskelet Şövalye'],n:3}],[2.4,'rain',{n:12,r:1.5,spread:6,el:'h',gap:.15}]]})},
 {title:'BarringstoN\'un Karanlık Hükümdarı',size:2.6,intro:'flame',pref:4.5,el:'d',skills:[
  S('dbreath','Karanlık Nefes','cone','any',{el:'d',len:9,cd:6}),S('meteor','Kıyamet Meteoru','rain','far',{el:'f',n:8,r:1.5,spread:6,gap:.22,cd:9}),
  S('abyss','Hiçlik Girdabı','pull','any',{r:7,el:'d',cd:11}),S('elchain','Elemental Zincirler','chains','any',{ph:2,el:'i',r:2.4,cd:10}),S('guard','Hükümdar Muhafızları','summon','any',{ph:2,names:['Karanlık Şövalye','Kara Ork Lordu','Karanlık Rahip'],n:3,elite:1,cd:18}),
  S('shade','Gölge Atılımı','blink','any',{ph:2,el:'d',cd:7})],
  ult:S('last','Son Karanlık','seq','any',{el:'d',steps:[[0,'spiral',{arms:3,dur:2.4,el:'d'}],[1.0,'beam',{el:'d',sweep:1.8,dur:2.2}],[3.4,'rain',{n:12,r:1.5,spread:6,el:'f',gap:.15}],[5.2,'pool',{el:'i',r:2.4,life:8,n:3}],[6.2,'ring',{n:22,el:'d',gap:.5,speed:5.5}]]})}
];
D.BOSSCFG=CFG;
/* ---- yardımcılar ---- */
const dmgOf=(sc,e,m)=>e.dmg*m*(e.buffT>0?1.35:1);
const col=(e,sk)=>ELC[sk.el||e.cfg.el]||0xff3322,ek=(e,sk)=>EK[sk.el||e.cfg.el]||'dust';
const elOf=(e,sk)=>{const x=sk.el||e.cfg.el;return x==='x'||x==='h'?undefined:x;};
function zone(sc,e,sk,x,y,r,t,m,o){const z=Object.assign({x,y,r,t,max:t,dmg:m?dmgOf(sc,e,m):0,el:elOf(e,sk),color:col(e,sk),boss:true},o||{});sc.zones.push(z);return z;}
function later(sc,e,ctx,sec,fn){sc.time.delayedCall(Math.max(0,sec)*1000,()=>{if(e.dead||e.tok!==ctx.tok||sc.player.dead)return;fn();});}
const toward=(from,to)=>{const dx=to.x-from.x,dy=to.y-from.y,n=Math.hypot(dx,dy)||1;return{x:dx/n,y:dy/n};};
function proj(sc,e,sk,a,speed,m){sc.shoot(e,{x:Math.cos(a),y:Math.sin(a)},speed,dmgOf(sc,e,m),col(e,sk),{el:elOf(e,sk),life:3.2,trail:EK[sk.el||e.cfg.el]==='dust'?null:EK[sk.el||e.cfg.el]});}
/* ---- ilkel saldırı türleri: her biri başlangıçta çağrılır ve uyarıyı hemen gösterir ---- */
const PRIM={
 strike(sc,e,sk,c){const d=sk.d||2.1,x=e.x+c.dir.x*d,y=e.y+c.dir.y*d;zone(sc,e,sk,x,y,sk.r||2.3,c.W+.5,sk.m);
  later(sc,e,c,c.W,()=>{sc.slash(e,c.dir,2.6,col(e,sk));});later(sc,e,c,c.W+.5,()=>{sc.emit(ek(e,sk)==='dust'?'dust':ek(e,sk),x,y,18,{z:10,spread:30});sc.cameras.main.shake(160,.008);});},
 shock(sc,e,sk,c){const r=sk.r||3.2;zone(sc,e,sk,e.x,e.y,r,c.W+.5,sk.m);
  for(let i=1;i<=(sk.ripple||0);i++){const ro=r+i*2.3;zone(sc,e,sk,e.x,e.y,ro,c.W+.5+i*.5,sk.m*.8,{inner:ro-1.2});}
  later(sc,e,c,c.W+.5,()=>{sc.emit('dust',e.x,e.y,24,{z:6,spread:50});sc.cameras.main.shake(220,.01);});},
 cone(sc,e,sk,c){const len=sk.len||8,n=6;for(let i=1;i<=n;i++){zone(sc,e,sk,e.x+c.dir.x*i*len/n,e.y+c.dir.y*i*len/n,.8+i*.17,c.W+.45+i*.06,sk.m*.9);}
  let acc=0;sc.addShape({delay:c.W,dur:.9,tick:dt=>{acc+=dt;if(acc>.05){acc=0;const u=R(1,len);sc.emit(ek(e,sk),e.x+c.dir.x*u,e.y+c.dir.y*u,2,{z:30,spread:10});}}});},
 fan(sc,e,sk,c){const n=sk.n+(sc.hard?2:0),base=Math.atan2(c.dir.y,c.dir.x);later(sc,e,c,c.W,()=>{for(let i=0;i<n;i++)proj(sc,e,sk,base+(i-(n-1)/2)*sk.spread/(n-1||1),sk.speed||7,.7*sk.m/1.5);sc.emit(ek(e,sk),e.x+c.dir.x,e.y+c.dir.y,10,{z:50});});},
 ring(sc,e,sk,c){const n=sk.n||18,gap=Math.atan2(c.dir.y,c.dir.x)+R(-.4,.4),gw=sk.gap||.5;later(sc,e,c,c.W,()=>{for(let r=0;r<(sc.hard?2:1);r++)later(sc,e,c,r*.55,()=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2+r*Math.PI/n;let dd=Math.abs(Math.atan2(Math.sin(a-gap),Math.cos(a-gap)));if(dd<gw)continue;proj(sc,e,sk,a,sk.speed||5.5,.65);}sc.ring(e.x,e.y,2.5,col(e,sk),400);});});},
 spiral(sc,e,sk,c){const arms=sk.arms||2,dur=sk.dur||2,s0=R(0,6.28);let t=0;later(sc,e,c,c.W,()=>{sc.addShape({dur,tick:dt=>{t+=dt;if(t>.12){t=0;if(e.dead)return;for(let a=0;a<arms;a++)proj(sc,e,sk,s0+(sc.time0/340)+a*Math.PI*2/arms,4.2,.55);}}});});},
 rain(sc,e,sk,c){const n=(sk.n||10)+(sc.hard?2:0),fall=.45;for(let i=0;i<n;i++){const o=i?{x:c.tgt.x+R(-1,1)*(sk.spread||5),y:c.tgt.y+R(-1,1)*(sk.spread||5)}:c.tgt,x=clamp(o.x,2,N-2),y=clamp(o.y,2,N-2),t=c.W+.55+i*(sk.gap||.2),k=ek(e,sk),cl=col(e,sk);
   zone(sc,e,sk,x,y,sk.r||1.4,t,sk.m||1.3);sc.drop(x,y,t-fall,fall,(g,p,u)=>{const yy=p.y-520*(1-u);g.lineStyle(10,cl,.5);g.lineBetween(p.x-70*(1-u),yy-90*(1-u),p.x,yy);g.fillStyle(cl,1);g.fillEllipse(p.x,yy,26,26);g.fillStyle(0xffffff,.8);g.fillEllipse(p.x,yy,10,10);},()=>sc.emit(k,x,y,12,{z:10,spread:22}));}},
 lane(sc,e,sk,c){const a=c.dir;for(let i=1;i<=6;i++)zone(sc,e,sk,e.x+a.x*i*1.3,e.y+a.y*i*1.3,.6,c.W+.4,0);
   later(sc,e,c,c.W+.3,()=>{e.charge={t:.7,wait:0,x:a.x,y:a.y,hit:false,mult:sk.m};sc.emit('dust',e.x,e.y,10,{z:4});});},
 whirl(sc,e,sk,c){const hits=sk.hits||3,r=sk.r||2.5;for(let i=0;i<hits;i++){zone(sc,e,sk,e.x,e.y,r,c.W+.45+i*.45,sk.m||1.2);later(sc,e,c,c.W+.45+i*.45,()=>{sc.ring(e.x,e.y,r,col(e,sk),300);sc.emit('dust',e.x,e.y,8,{z:20,spread:r*20});});}
   e.pullT=c.W+hits*.45+.5;e.pullR=r+2;},
 trap(sc,e,sk,c){const n=(sk.n||5)+(sc.hard?2:0);later(sc,e,c,c.W,()=>{for(let i=0;i<n;i++){const a=R(0,6.28),r=R(1.5,5),x=clamp(c.tgt.x+Math.cos(a)*r,2,N-2),y=clamp(c.tgt.y+Math.sin(a)*r,2,N-2);sc.addHazard({kind:'trap',x,y,r:1.1,life:14,arm:.9,dmg:dmgOf(sc,e,1.3),el:elOf(e,sk),color:col(e,sk),k:ek(e,sk)});}});},
 pool(sc,e,sk,c){const n=(sk.n||2)+(sc.hard?1:0);for(let i=0;i<n;i++){const o=i?{x:c.tgt.x+R(-4,4),y:c.tgt.y+R(-4,4)}:c.tgt,x=clamp(o.x,2,N-2),y=clamp(o.y,2,N-2);zone(sc,e,sk,x,y,sk.r||2.4,c.W+.7+i*.2,0);
   later(sc,e,c,c.W+.7+i*.2,()=>sc.addHazard({kind:'pool',x,y,r:sk.r||2.4,life:(sk.life||8)*(sc.hard?1.25:1),dmg:dmgOf(sc,e,.35),el:elOf(e,sk),color:col(e,sk),k:ek(e,sk)}));}},
 chains(sc,e,sk,c){const r=sk.r||2.3;zone(sc,e,sk,c.tgt.x,c.tgt.y,r,c.W+.7,0);later(sc,e,c,c.W+.7,()=>{const pl=sc.player;sc.ring(c.tgt.x,c.tgt.y,r,col(e,sk),500);sc.emit(ek(e,sk),c.tgt.x,c.tgt.y,22,{z:10,spread:r*20});
   if(dist(pl,c.tgt)<r){pl.rooted=1.5+(sc.hard?.4:0);if(sk.el==='i')pl.slow=3;sc.hurt(dmgOf(sc,e,.9),elOf(e,sk));sc.floatText(pl.x,pl.y,'Zincirlendin!','#ffd23f',16);
     const p=iso(pl.x,pl.y);sc.addShape({layer:'a',dur:pl.rooted,draw:(g,k)=>{g.lineStyle(4,col(e,sk),1-k*.6);for(let i=0;i<6;i++){const a=i/6*6.283;g.lineBetween(p.x+Math.cos(a)*50,p.y+Math.sin(a)*25,p.x,p.y-20);}}});}});},
 summon(sc,e,sk,c){later(sc,e,c,c.W,()=>{const n=(sk.n||3)+(sc.hard?1:0);let k=0;for(let i=0;i<n&&sc.enemies.length<14;i++){const a=i/n*6.283,x=clamp(e.x+Math.cos(a)*2.4,2,N-2),y=clamp(e.y+Math.sin(a)*2.4,2,N-2);const m=sc.spawn(sk.names[i%sk.names.length],!!sk.elite,{x,y});m.minion=true;sc.ring(x,y,1.2,col(e,sk),400);sc.emit(ek(e,sk)==='dust'?'dark':ek(e,sk),x,y,10,{z:20});k++;}
   sc.ring(e.x,e.y,3,col(e,sk),600);});},
 buff(sc,e,sk,c){zone(sc,e,sk,e.x,e.y,2.8,c.W+.5,.6);later(sc,e,c,c.W,()=>{e.buffT=sk.dur||9;e.buffMax=e.buffT;sc.ring(e.x,e.y,4,col(e,sk),600);sc.emit(ek(e,sk)==='dust'?'blood':ek(e,sk),e.x,e.y,30,{z:50,spread:30});sc.cameras.main.shake(300,.01);SND.sk('bossroar');sc.floatText(e.x,e.y,'Güçlendi!','#ff8a3a',20);});},
 beam(sc,e,sk,c){const len=12,dur=sk.dur||2,a0=Math.atan2(c.dir.y,c.dir.x)-sk.sweep/2,sw=sk.sweep,warn=c.W+.8;let hitCd=0;const cl=col(e,sk);
   sc.addShape({layer:'g',dur:warn,draw:(g,k)=>{const p=iso(e.x,e.y),q=iso(e.x+Math.cos(a0)*len,e.y+Math.sin(a0)*len);g.lineStyle(3,cl,.4+.5*Math.sin(k*30)**2);g.lineBetween(p.x,p.y,q.x,q.y);}});
   sc.addShape({delay:warn,dur,draw:(g,k)=>{const a=a0+sw*k,p=iso(e.x,e.y),q=iso(e.x+Math.cos(a)*len,e.y+Math.sin(a)*len);g.lineStyle(16,cl,.35);g.lineBetween(p.x,p.y-24,q.x,q.y);g.lineStyle(6,0xffffff,.9);g.lineBetween(p.x,p.y-24,q.x,q.y);if(Math.random()<.7){const u=R(1,len);sc.emit(ek(e,sk),e.x+Math.cos(a)*u,e.y+Math.sin(a)*u,1,{z:10,spread:6});}},
     tick:(dt,s)=>{if(e.dead){s.t=s.dur;return;}hitCd-=dt;const a=a0+sw*(s.t/dur),pl=sc.player,rx=pl.x-e.x,ry=pl.y-e.y,along=rx*Math.cos(a)+ry*Math.sin(a),perp=Math.abs(-rx*Math.sin(a)+ry*Math.cos(a));if(hitCd<=0&&along>0&&along<len&&perp<.85){hitCd=.4;sc.hurt(dmgOf(sc,e,.7),elOf(e,sk));}}});},
 pull(sc,e,sk,c){const r=sk.r||6.5;zone(sc,e,sk,e.x,e.y,r,c.W+.1,0);zone(sc,e,sk,e.x,e.y,2.4,c.W+1.7,1.6);
   later(sc,e,c,c.W,()=>{sc.addShape({dur:1.4,tick:dt=>{const pl=sc.player,d=dist(pl,e);if(d<r&&d>.5&&!pl.dodge){const u=toward(pl,e);sc.move(pl,u.x*2.4*dt,u.y*2.4*dt);}if(Math.random()<.5)sc.emit(ek(e,sk)==='dust'?'dark':ek(e,sk),e.x+R(-r,r)*.6,e.y+R(-r,r)*.6,1,{z:20});},draw:(g,k)=>{const p=iso(e.x,e.y);g.lineStyle(3,col(e,sk),.7*(1-k));for(let i=0;i<3;i++){const u=((k*3+i/3)%1);g.strokeEllipse(p.x,p.y,r*90*(1-u),r*45*(1-u));}}});});},
 leap(sc,e,sk,c){const r=sk.r||2.8,tg={x:c.tgt.x,y:c.tgt.y};zone(sc,e,sk,tg.x,tg.y,r,c.W+.75,sk.m);
   later(sc,e,c,c.W,()=>{const s0={x:e.x,y:e.y},o={u:0};sc.tweens.add({targets:o,u:1,duration:600,onUpdate:()=>{e.x=s0.x+(tg.x-s0.x)*o.u;e.y=s0.y+(tg.y-s0.y)*o.u;e.lift=Math.sin(o.u*Math.PI)*120;},onComplete:()=>{e.lift=0;sc.emit('dust',e.x,e.y,26,{z:6,spread:50});sc.ring(e.x,e.y,r,col(e,sk),500);sc.cameras.main.shake(260,.012);}});});},
 blink(sc,e,sk,c){const pl=sc.player,k=ek(e,sk);sc.emit(k,e.x,e.y,16,{z:50,spread:14});
   later(sc,e,c,c.W,()=>{const x=clamp(pl.x-pl.face.x*2.2,2,N-2),y=clamp(pl.y-pl.face.y*2.2,2,N-2);sc.emit(k,e.x,e.y,20,{z:50});if(!sc.blocked(x,y)){e.x=x;e.y=y;}sc.emit(k,e.x,e.y,20,{z:50});sc.ring(e.x,e.y,2.2,col(e,sk),500);zone(sc,e,sk,e.x,e.y,2.4,.8,1.6);});},
 barrage(sc,e,sk,c){const n=(sk.n||8)+(sc.hard?2:0),ctr=ARENA();for(let i=0;i<n;i++){const a=R(0,6.28),rr=Math.sqrt(Math.random())*8.5,x=ctr.x+Math.cos(a)*rr,y=ctr.y+Math.sin(a)*rr;zone(sc,e,sk,x,y,sk.r||1.7,c.W+.7+i*.08,1.5);}
   zone(sc,e,sk,c.tgt.x,c.tgt.y,sk.r||1.7,c.W+.7,1.5);},
 seq(sc,e,sk,c){for(const[d,name,o]of sk.steps){const sub=Object.assign({},sk,o,{prim:name});later(sc,e,c,d/window.BAL.bossSpeed,()=>{const cc={tok:c.tok,W:.55,dir:toward(e,sc.player),tgt:{x:sc.player.x,y:sc.player.y}};PRIM[name](sc,e,sub,cc);});}}
};
D.BOSSPRIM=PRIM;
/* ---- kalıcı zemin tehlikeleri (zehir havuzu, lav, tuzak) ---- */
P.addHazard=function(h){const o=Object.assign({t:0,tick:0},h);this.hazards.push(o);this.emit(h.k||'dust',h.x,h.y,10,{z:6,spread:20});return o;};
P.updateHazards=function(dt,g){
  const pl=this.player;
  for(let i=this.hazards.length-1;i>=0;i--){const h=this.hazards[i];h.t+=dt;h.life-=dt;if(h.life<=0){this.hazards.splice(i,1);continue;}
    const p=iso(h.x,h.y),a=Math.min(1,h.life/1.5,h.t/.4);
    if(h.kind==='pool'){g.fillStyle(h.color,.28*a);g.fillEllipse(p.x,p.y,h.r*90,h.r*45);g.fillStyle(h.color,.2*a);g.fillEllipse(p.x,p.y,h.r*60*(.9+.1*Math.sin(h.t*4)),h.r*30);g.lineStyle(2,h.color,.8*a);g.strokeEllipse(p.x,p.y,h.r*90,h.r*45);
      if(Math.random()<dt*6)this.emit(h.k,h.x+R(-h.r,h.r)*.6,h.y+R(-h.r,h.r)*.6,1,{z:6,spread:4});
      h.tick-=dt;if(h.tick<=0&&!pl.dead&&dist(pl,h)<h.r){h.tick=.5;this.hurt(h.dmg,h.el);if(h.k==='ice')pl.slow=1;}}
    else{const armed=h.t>h.arm;g.lineStyle(2,h.color,armed?.9*a:.35);g.strokeEllipse(p.x,p.y,h.r*90,h.r*45);g.fillStyle(h.color,armed?.4*a:.12);g.fillEllipse(p.x,p.y,h.r*50,h.r*25);
      if(armed&&!pl.dead&&dist(pl,h)<h.r*.8){this.ring(h.x,h.y,2,h.color,350);this.emit(h.k,h.x,h.y,16,{z:10,spread:20});this.hurt(h.dmg,h.el);if(h.el==='p')pl.poison=4;this.hazards.splice(i,1);}}}
};
/* ---- boss yapay zekâsı ---- */
const PHASE_AT=[1,.65,.30];
function pick(sc,e,d){
  const cfg=e.cfg,ph=e.phase,pool=cfg.skills.filter(s=>s.ph<=ph&&!(e.skcd[s.id]>0));
  if(!pool.length)return cfg.skills[0];
  const kite=e.kite>3;
  const w=pool.map(s=>{let v=s.w;const close=d<4.5;
    if(s.rng==='close')v*=close?2.4:(kite?.15:.5);else if(s.rng==='far')v*=close?.6:2.2;
    if(kite){if(s.rng==='far'||s.prim==='pool'||s.prim==='trap'||s.prim==='lane')v*=1.8;}
    if(e.last===s.id)v*=.1;else if(e.last2===s.id)v*=.5;return v;});
  let t=w.reduce((a,b)=>a+b,0)*Math.random();for(let i=0;i<pool.length;i++){t-=w[i];if(t<=0)return pool[i];}return pool[0];
}
P.bossStart=function(e,sk){
  const pl=this.player,BS=window.BAL.bossSpeed,B0=ANIM.BOSS[ANIM_OF[sk.prim]]||ANIM.BOSS.slam,B=Object.assign({},B0,{dur:B0.dur/BS}),W=B.dur*B.at;   // boss saldırıları 2x hızlı
  e.tok=(e.tok||0)+1;e.cur=sk;e.last2=e.last;e.last=sk.id;e.skcd[sk.id]=sk.cd*(this.hard?.65:.8)/BS;
  const d=dist(e,pl),dir=toward(e,pl);e.face.x=dir.x;e.face.y=dir.y;
  const c={tok:e.tok,W,dir,tgt:{x:pl.x+pl.face.x*(pl.moveDir?.6:0),y:pl.y+pl.face.y*(pl.moveDir?.6:0)}};
  this.floatText(e.x,e.y,sk.name,'#ffd9a0',18);
  PRIM[sk.prim](this,e,sk,c);
  this.enemyAct(e,B.dur,B.at,()=>{SND.sk(sk.prim==='seq'?'bossult':sk.prim==='strike'||sk.prim==='shock'||sk.prim==='leap'?'bossslam':'bossfire');},ANIM_OF[sk.prim],()=>this.bossGlow(e));
};
P.bossThink=function(e,dt){
  const pl=this.player,d=dist(e,pl),cfg=e.cfg;
  for(const k in e.skcd)e.skcd[k]-=dt;e.ultCd-=dt;e.kite=d>5.5?(e.kite||0)+dt:Math.max(0,(e.kite||0)-dt*2);e.dodgeCd-=dt;
  if(e.buffT>0){e.buffT-=dt;if(Math.random()<dt*14)this.emit(cfg.el==='x'?'blood':EK[cfg.el]||'dust',e.x,e.y,1,{z:30+R(0,40),spread:16});}
  /* hareket: boss tipine göre tercih edilen mesafe */
  let mx=0,my=0;const dx=(pl.x-e.x)/(d||1),dy=(pl.y-e.y)/(d||1);
  if(d>cfg.pref+.6){mx=dx;my=dy;}else if(d<cfg.pref-1.2&&cfg.pref>3){mx=-dx;my=-dy;}else if(cfg.pref>3){mx=-dy*.5;my=dx*.5;}
  /* oyuncunun saldırısından kaçınma: kısa yan adım */
  if(e.dodgeCd<=0&&d<3.6&&(pl.anim.action==='attack'||pl.anim.action==='heavy'||pl.anim.action==='skill')&&Math.random()<dt*2){e.dodgeCd=5.5;const s=Math.random()<.5?-1:1;this.move(e,-dy*s*1.3,dx*s*1.3);this.emit('dust',e.x,e.y,6,{z:4});}
  if(e.sk<=0&&!e.act&&!e.charge){
    const hardCombo=this.hard?.55:.25;let sk;
    if(e.phase===3&&e.ultCd<=0){sk=cfg.ult;e.ultCd=(this.hard?14:20)/window.BAL.bossSpeed;e.sk=3;}
    else{sk=pick(this,e,d);const base=[2.6,2.1,1.7][e.phase-1]*(this.hard?.8:1)/window.BAL.bossSpeed;e.sk=(e.phase>=2&&Math.random()<hardCombo)?.5/window.BAL.bossSpeed:base;}
    if(sk.rng==='close'&&d>4.2&&sk.prim!=='leap'){mx=dx;my=dy;e.sk=.1;}   // yakın saldırı için önce yaklaş
    else this.bossStart(e,sk);
  }
  else if(!e.act&&!e.charge&&e.cd<=0&&d<2.2){e.cd=1.1/window.BAL.bossSpeed;e.nat=(e.nat||0)+1;this.enemyAct(e,.75/window.BAL.bossSpeed,.55,()=>{this.slash(e,e.face,1.8,col(e,{}));if(dist(e,pl)<2.4)this.hurt(dmgOf(this,e,1),elOf(e,{}));},e.nat%2?'attack':'attack2');}
  return{mx,my};
};
/* aşama kontrolleri: %65 öfke, %30 son savaş */
P.bossPhase=function(e){
  const r=e.hp/e.max;let np=r<PHASE_AT[2]?3:r<PHASE_AT[1]?2:1;if(np<=e.phase)return;
  e.phase=np;e.charge=null;e.tok++;e.inv=1.8;e.spd*=1.15;
  e.dmg=e.dmgBase*(this.tier>=window.BAL.phaseFrom?window.BAL.phaseMul[np-1]:1);   // 3. haritadan sonra her blokta hasar artare.scale*=1.05;e.sk=2.2;
  const B=ANIM.BOSS.phase,cl=ELC[e.cfg.el]||0xff3322;
  UI.message(e.def.n+(np===2?' öfkelendi!':' — Son Savaş!'),2.8);SND.sk('bossroar');SND.boss(this.tier,np);
  this.enemyAct(e,B.dur,B.at,()=>{this.cameras.main.shake(800,.014);this.cameras.main.flash(300,255,60,20);this.ring(e.x,e.y,5,cl,800);this.time.delayedCall(220,()=>this.ring(e.x,e.y,3.2,0xffffff,600));this.emit(EK[e.cfg.el]||'blood',e.x,e.y,50,{z:50,spread:50});
    for(const o of this.enemies)if(o!==e&&!o.dead&&!o.boss&&dist(o,e)<4){const u=toward(e,o);this.move(o,u.x*1.6,u.y*1.6);}
    e.img.setScale(e.scale/e.bake);if(np===3)this.bossAtmosphere();},'phase');
};
P.bossAtmosphere=function(){const w=this.scale.width,h=this.scale.height,o=this.fullRect(0x5a0000).setDepth(97000);this.tweens.add({targets:o,alpha:.16,duration:1200,yoyo:true,repeat:-1});this.atmo=o;
  this.cameras.main.setBackgroundColor('#1a0204');};
P.bossIntro=function(e){
  const k=e.cfg.intro,cl=ELC[e.cfg.el]||0xff3322,B=ANIM.BOSS.roar;
  UI.banner(e.def.n,e.cfg.title);SND.boss(this.tier,1);this.cameras.main.shake(900,.012);this.cameras.main.flash(500,90,0,0);
  const em=EK[e.cfg.el]||'dust';
  if(k==='stomp')for(let i=0;i<3;i++)this.time.delayedCall(i*330,()=>{this.ring(e.x,e.y,3+i,0xd8c8a8,500);this.emit('dust',e.x,e.y,18,{z:6,spread:50});this.cameras.main.shake(200,.01);});
  else if(k==='rise')for(let i=0;i<8;i++)this.time.delayedCall(i*150,()=>{this.emit('dark',e.x,e.y,10,{z:6+i*6,spread:30});this.emit('dust',e.x+R(-1,1),e.y+R(-1,1),5,{z:4});});
  else if(k==='flame')for(let i=0;i<6;i++)this.time.delayedCall(i*200,()=>{this.emit('fire',e.x,e.y,16,{z:10+i*10,spread:36});this.ring(e.x,e.y,2+i*.7,0xff6a1f,500);});
  else if(k==='descend'){this.pillar(e.x,e.y,cl,1.2,90,0xffffff);for(let i=0;i<6;i++)this.time.delayedCall(i*180,()=>this.emit(em==='dust'?'light':em,e.x,e.y,14,{z:80-i*10,spread:30}));}
  this.enemyAct(e,B.dur,B.at,()=>{this.ring(e.x,e.y,5,cl,700);SND.sk('bossroar');},'roar');
};
/* stagger izleme ve kalan hareketler ai.js içinde çağrılır */
P.bossSetup=function(e,tier){
  const cfg=CFG[tier];e.cfg=cfg;e.skcd={};e.ultCd=6;e.last=null;e.last2=null;e.kite=0;e.dodgeCd=2;e.buffT=0;e.lift=0;e.sk=2.4;
  e.kit=cfg.skills.map(s=>s.id).concat(cfg.ult.id);
};
})();
