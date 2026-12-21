/* Yoldaş (pet) sistemi. Üst kısım: Phaser'dan bağımsız veri + mantık (node'da test edilir).
   Alt kısım: oyun içi pet, skill animasyonları ve efektleri. Başlangıç değerleri CFG ve her petin f(l) fonksiyonunda düzenlenebilir. */
(function(G){
const D=G.D,L=G.L;
const CFG={unlockLevel:15,shardsToUnlock:10,shardDrop:.25,chestPrice:20000,maxLevel:5,upgradeShards:[10,20,30,40],dupShards:10,swapLock:3};
const GR={def:'Defansif',dmg:'Hasar',buff:'Destek'},GCOL={def:'#6aa2ff',dmg:'#ff6a5a',buff:'#6adc7a'};
const pc=x=>Math.round(x*100),r1=x=>Math.round(x*10)/10;
/* img: tasarım görselindeki sıra (soldan sağa, üst satır sonra alt satır). İsimler anatomiye uyacak şekilde dağıtıldı. */
const PETS=[
{id:'umbra',name:'Umbra',group:'def',img:10,skill:'Gölge Zırhı',col:'#b070ff',cd:28,f:l=>({dr:.20+.02*(l-1),dur:8+.5*(l-1)}),d:v=>`${v.dur} sn boyunca sahibinin aldığı hasarı %${pc(v.dr)} azaltır.`},
{id:'boreas',name:'Boreas',group:'def',img:1,skill:'Buzdan Sığınak',col:'#7fdcff',cd:22,f:l=>({pool:.25+.05*(l-1),dur:5+.5*(l-1)}),d:v=>`${v.dur} sn boyunca sahibin azami canının %${pc(v.pool)}'i kadar hasarı emen buz kalkanı kurar (kalkan dolunca kırılır).`},
{id:'aegor',name:'Aegor',group:'def',img:2,skill:'Taş Muhafız',col:'#8fd06a',cd:26,f:l=>({def:.40+.08*(l-1),flat:20+5*(l-1),dur:10+.5*(l-1)}),d:v=>`${v.dur} sn boyunca savunmayı %${pc(v.def)} artırır ve +${v.flat} ekler.`},
{id:'nocturn',name:'Nocturn',group:'def',img:9,skill:'Ruh Bağı',col:'#5ad0ff',cd:24,f:l=>({share:.35+.04*(l-1),dur:8+.5*(l-1)}),d:v=>`${v.dur} sn boyunca sahibin aldığı hasarın %${pc(v.share)}'ini pet üstlenir; sahibi bu kısmı almaz.`},
{id:'ignivar',name:'Ignivar',group:'def',img:4,skill:'Küllerden Doğuş',col:'#ff9a3a',passive:true,cd:90,f:l=>({thr:.25,heal:.30+.05*(l-1),dr:.5,drDur:4,icd:90-5*(l-1)}),d:v=>`Pasif: HP %${pc(v.thr)}'in altına düşünce (ölümcül darbe dahil) canın %${pc(v.heal)}'ini yeniler ve ${v.drDur} sn hasarı %${pc(v.dr)} azaltır. Bekleme ${v.icd} sn.`},
{id:'pyraxis',name:'Pyraxis',group:'dmg',img:11,skill:'Cehennem Pençesi',col:'#ff6a2a',cd:9,range:9,f:l=>({mult:3.0+.4*(l-1)}),d:v=>`Hedefe atılıp pençeler: saldırı gücünün %${pc(v.mult)}'i ateş hasarı, hedef 3 sn yanar.`},
{id:'veydrak',name:'Veydrak',group:'dmg',img:5,skill:'Ejderha Nefesi',col:'#c060ff',cd:12,range:9,f:l=>({mult:1.0+.15*(l-1),pulses:3,len:5.5,half:35}),d:v=>`Önündeki ${v.len} birimlik ${v.half*2}° konide 3 darbe: her darbe saldırı gücünün %${pc(v.mult)}'i büyülü hasar.`},
{id:'fenrath',name:'Fenrath',group:'dmg',img:0,skill:'Kanlı Av',col:'#d02a3a',cd:10,range:10,f:l=>({mult:4.2+.5*(l-1)}),d:v=>`Hedefe hızla atılıp ısırır: saldırı gücünün %${pc(v.mult)}'i fiziksel hasar (boss öncelikli).`},
{id:'frostbite',name:'Frostbite',group:'dmg',img:7,skill:'Kristal Patlaması',col:'#9fe8ff',cd:11,range:9,f:l=>({mult:2.0+.3*(l-1),r:3}),d:v=>`Hedef çevresinde ${v.r} birimlik alanda buz kristalleri patlatır: saldırı gücünün %${pc(v.mult)}'i hasar, 2 sn yavaşlatır.`},
{id:'sylvara',name:'Sylvara',group:'buff',img:6,skill:'Ormanın Nimeti',col:'#7cff7a',cd:40,f:l=>({hp:.20+.03*(l-1),dur:15}),d:v=>`${v.dur} sn boyunca azami HP'yi %${pc(v.hp)} artırır; eklenen can anında dolar.`},
{id:'zephiron',name:'Zephiron',group:'buff',img:8,skill:'Rüzgârın Lütfu',col:'#bfe8ff',cd:30,f:l=>({mspd:30+4*(l-1),aspd:25+3*(l-1),dur:10}),d:v=>`${v.dur} sn boyunca hareket hızı +%${v.mspd}, saldırı hızı +%${v.aspd}.`},
{id:'azuriel',name:'Azuriel',group:'buff',img:12,skill:'Mana Akışı',col:'#46b6ff',cd:35,f:l=>({mult:3+.5*(l-1),dur:12}),d:v=>`${v.dur} sn boyunca mana yenilenmesi ×${r1(v.mult)} olur.`},
{id:'kitsune',name:'Kitsune',group:'buff',img:3,skill:'Tilki Ruhu',col:'#e090ff',cd:30,f:l=>({atk:.25+.04*(l-1),dur:10}),d:v=>`${v.dur} sn boyunca saldırı gücü +%${pc(v.atk)}.`}
];
const BYID={};PETS.forEach((p,i)=>{p.idx=i;BYID[p.id]=p;});
const IMG=[];
function load(){if(!G.PETIMG)return Promise.resolve();return Promise.all(G.PETIMG.map((u,i)=>new Promise(ok=>{const im=new Image();im.onload=()=>{IMG[i]=im;ok();};im.onerror=ok;im.src=u;})));}
function shardCanvas(id){const d=BYID[id],c=document.createElement('canvas');c.width=c.height=34;const x=c.getContext('2d'),g=x.createRadialGradient(17,17,2,17,17,17);g.addColorStop(0,'#fff');g.addColorStop(.4,d.col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,34,34);const im=IMG[d.img];if(im){const k=24/Math.max(im.width,im.height);x.drawImage(im,17-im.width*k/2,17-im.height*k/2,im.width*k,im.height*k);}return c;}
const iconURL=id=>G.PETIMG?G.PETIMG[BYID[id].img]:'';
/* ---- kayıt ---- */
function ensure(s){const p=s.pets=s.pets&&typeof s.pets==='object'?s.pets:{};p.owned=p.owned||{};p.shards=p.shards||{};p.opened=+p.opened||0;
  for(const k of Object.keys(p.owned)){if(!BYID[k])delete p.owned[k];else p.owned[k]=Math.max(1,Math.min(CFG.maxLevel,p.owned[k]|0));}
  for(const k of Object.keys(p.shards)){if(!BYID[k])delete p.shards[k];else p.shards[k]=Math.max(0,p.shards[k]|0);}
  if(!p.active||!p.owned[p.active]||s.level<CFG.unlockLevel)p.active=null;p.last=p.last||null;return s;}
const lvlOf=(s,id)=>(ensure(s),s.pets.owned[id]||0);
function rollShard(rng){rng=rng||Math.random;return rng()<CFG.shardDrop?PETS[Math.floor(rng()*PETS.length)].id:null;}
function addShard(s,id,n){ensure(s);if(!BYID[id])return false;s.pets.shards[id]=(s.pets.shards[id]||0)+(n||1);return true;}
function unlock(s,id){ensure(s);const p=s.pets;if(!BYID[id])return{ok:false,why:'Bilinmeyen yoldaş'};if(p.owned[id])return{ok:false,why:'Bu yoldaş zaten sende'};
  if(s.level<CFG.unlockLevel)return{ok:false,why:`Yoldaşlar Sv. ${CFG.unlockLevel}'te açılır`};if((p.shards[id]||0)<CFG.shardsToUnlock)return{ok:false,why:`${CFG.shardsToUnlock} parça gerekir`};
  p.shards[id]-=CFG.shardsToUnlock;p.owned[id]=1;return{ok:true};}
const upgradeCost=l=>CFG.upgradeShards[l-1];
function upgrade(s,id){ensure(s);const p=s.pets,l=p.owned[id];if(!l)return{ok:false,why:'Yoldaş sende değil'};if(l>=CFG.maxLevel)return{ok:false,why:'En yüksek seviye'};
  const c=upgradeCost(l);if((p.shards[id]||0)<c)return{ok:false,why:c+' parça gerekir'};p.shards[id]-=c;p.owned[id]=l+1;return{ok:true,level:l+1};}
/* aynı anda tek yoldaş; null = geri gönder */
function setActive(s,id){ensure(s);const p=s.pets;if(id===null){p.active=null;return{ok:true};}if(!p.owned[id])return{ok:false,why:'Yoldaş sende değil'};if(s.level<CFG.unlockLevel)return{ok:false,why:`Sv. ${CFG.unlockLevel} gerekir`};p.active=id;return{ok:true};}
/* pet sandığı: 20.000 Akçe, 13 pet eşit şansla, mutlaka bir pet çıkar. Sonuç çarktan önce belirlenir ve kayda yazılır. */
function openChest(s,rng){ensure(s);rng=rng||Math.random;const p=s.pets;if(s.level<CFG.unlockLevel)return{ok:false,why:`Sv. ${CFG.unlockLevel} gerekir`};if(s.akce<CFG.chestPrice)return{ok:false,why:'Yetersiz Akçe'};
  s.akce-=CFG.chestPrice;const idx=Math.floor(rng()*PETS.length),pet=PETS[idx];let dup=false;
  if(p.owned[pet.id]){dup=true;p.shards[pet.id]=(p.shards[pet.id]||0)+CFG.dupShards;}else p.owned[pet.id]=1;
  p.opened++;p.last={id:pet.id,index:idx,dup,at:Date.now()};return{ok:true,index:idx,pet,dup};}
/* ---- savaş mantığı (saf) ---- */
const CD={};                                   // yoldaş kimliği -> kalan bekleme (pet değiştirince sıfırlanmaz)
const runtime=()=>({pe:null,lock:0,ig:{drT:0,dr:0,flash:0}});
function active(s){ensure(s);const id=s.pets.active;return id?{pet:BYID[id],lvl:s.pets.owned[id]}:null;}
const cdOf=id=>CD[id]>0?CD[id]:0;
function tick(rt,dt){for(const k in CD)if(CD[k]>0)CD[k]-=dt;if(rt.lock>0)rt.lock-=dt;if(rt.pe){rt.pe.t-=dt;if(rt.pe.hit>0)rt.pe.hit-=dt;if(rt.pe.t<=0)rt.pe=null;}if(rt.ig.drT>0)rt.ig.drT-=dt;if(rt.ig.flash>0)rt.ig.flash-=dt;}
function clear(rt){rt.pe=null;rt.ig.drT=0;rt.lock=CFG.swapLock;}
function canCast(rt,s){const a=active(s);if(!a)return{ok:false,why:'Aktif yoldaş yok (P)'};const{pet,lvl}=a;
  if(pet.passive)return{ok:false,why:pet.skill+' pasiftir; koşul oluşunca kendiliğinden devreye girer'};
  if(rt.lock>0)return{ok:false,why:'Yoldaş hazırlanıyor'};if(cdOf(pet.id)>0)return{ok:false,why:pet.skill+': '+Math.ceil(cdOf(pet.id))+' sn'};
  return{ok:true,pet,lvl,v:pet.f(lvl)};}
function commit(rt,pet,lvl,v,st){CD[pet.id]=pet.cd;if(pet.group==='dmg')return null;
  rt.pe={id:pet.id,lvl,v,t:v.dur,max:v.dur,pool:pet.id==='boreas'?st.hp*v.pool:0,hit:0};return rt.pe;}
function applyStats(rt,st){const pe=rt.pe;st.mregen=1;if(!pe)return st;const v=pe.v;
  switch(pe.id){
  case'aegor':st.def=st.def*(1+v.def)+v.flat;break;
  case'sylvara':st.hp=Math.round(st.hp*(1+v.hp));break;
  case'zephiron':{const o=1+st.aspd/100;st.mspd=Math.min(90,st.mspd+v.mspd);st.aspd+=v.aspd;st.rate*=(1+st.aspd/100)/o;break;}
  case'azuriel':st.mregen=v.mult;break;
  case'kitsune':st.atk=Math.round(st.atk*(1+v.atk));break;}
  return st;}
function hurtMod(rt,d){let x=d;const pe=rt.pe;
  if(pe){const v=pe.v;if(pe.id==='umbra')x*=1-v.dr;
    else if(pe.id==='boreas'){const a=Math.min(pe.pool,x);pe.pool-=a;x-=a;pe.hit=.25;}
    else if(pe.id==='nocturn'){const t=x*v.share;x-=t;pe.hit=.3;pe.taken=(pe.taken||0)+t;}}
  if(rt.ig.drT>0)x*=1-rt.ig.dr;
  return Math.max(0,Math.round(x));}
/* Küllerden Doğuş: darbeden sonra HP eşiğin altındaysa (0'ın altı dahil) devreye girer */
function afterHurt(rt,s,pl,st){const a=active(s);if(!a||a.pet.id!=='ignivar'||cdOf('ignivar')>0)return false;const v=a.pet.f(a.lvl);
  if(pl.hp>st.hp*v.thr)return false;pl.hp=Math.min(st.hp,Math.max(1,pl.hp)+st.hp*v.heal);CD.ignivar=v.icd;rt.ig.drT=v.drDur;rt.ig.dr=v.dr;rt.ig.flash=1;rt.ig.fire=true;return true;}
G.PETS={CFG,GR,GCOL,LIST:PETS,BYID,IMG,CD,load,iconURL,shardCanvas,ensure,lvlOf,rollShard,addShard,unlock,upgrade,upgradeCost,setActive,openChest,runtime,active,cdOf,tick,clear,canCast,commit,applyStats,hurtMod,afterHurt};
})(typeof window!=='undefined'?window:globalThis);
/* ================= Oyun içi yoldaş: takip, skill animasyonları, efektler ================= */
(function(G){
if(!G.World||!G.ISO)return;
const{iso,dist,N,clamp}=G.ISO,P=G.World.prototype,PT=G.PETS,SND=()=>G.SND;
const R=(a,b)=>a+Math.random()*(b-a),hex=c=>parseInt(c.slice(1),16),PI=Math.PI;

/* ---------- RİG: her pet görseli parçalara ayrılır (baş, kuyruk, kanat, kol, bacak); parçalar pivot etrafında döner ----------
   r=[x0,y0,x1,y1] görsele göre 0..1 kesim dikdörtgeni, pv=pivot, z=1 gövdenin önünde / -1 arkasında, ov=pivot çevresinde gövdede kalan örtüşme (yükseklik oranı) */
const RIGS={
fenrath:[['head',[.70,.15,1,.58],[.72,.5],1],['tail',[0,.1,.27,.85],[.3,.55],-1],['legF',[.52,.72,.80,1],[.66,.70],1],['legB',[.24,.72,.50,1],[.38,.70],-1]],
boreas:[['head',[.66,.04,1,.6],[.70,.52],1],['tail',[0,.45,.2,.85],[.23,.62],-1],['legF',[.5,.72,.78,1],[.62,.7],1],['legB',[.2,.72,.46,1],[.33,.7],-1]],
aegor:[['head',[.36,0,.66,.22],[.5,.22],1],['arm',[0,.3,.22,.8],[.22,.36],-1],['arm',[.78,.28,1,.78],[.8,.34],1]],
nocturn:[['head',[.55,0,1,.4],[.62,.38],1],['tail',[0,.55,.65,1],[.68,.58],-1]],
ignivar:[['wing',[0,0,.52,.6],[.5,.5],1],['wing',[.6,0,1,.5],[.62,.46],-1],['head',[.6,.28,.8,.52],[.7,.5],1],['tail',[0,.5,.42,1],[.44,.7],-1]],
pyraxis:[['head',[.68,.1,1,.62],[.7,.56],1],['tail',[0,.4,.2,.8],[.22,.6],-1],['legF',[.55,.72,.85,1],[.7,.7],1],['legB',[.15,.72,.45,1],[.3,.7],-1]],
veydrak:[['head',[.76,0,1,.36],[.78,.36],1],['wing',[.12,.04,.64,.46],[.58,.46],-1],['tail',[0,.55,.3,.92],[.33,.7],-1],['legF',[.52,.74,.86,1],[.7,.72],1],['legB',[.22,.74,.5,1],[.36,.72],-1]],
frostbite:[['head',[.58,.04,1,.52],[.62,.45],1],['legF',[.5,.62,.85,1],[.62,.58],1],['legB',[.04,.58,.4,1],[.28,.55],-1]],
sylvara:[['head',[.55,0,1,.42],[.66,.4],1],['arm',[.76,.4,1,.72],[.8,.44],1]],
zephiron:[['wing',[0,0,.46,.56],[.46,.5],1],['wing',[.6,0,1,.52],[.6,.5],-1],['head',[.4,.25,.64,.52],[.52,.5],1],['tail',[0,.66,.34,1],[.36,.7],-1]],
azuriel:[['head',[.34,0,.66,.26],[.5,.26],1],['arm',[0,.3,.26,.8],[.27,.36],-1],['arm',[.74,.3,1,.8],[.73,.36],1]],
umbra:[['head',[.5,0,1,.5],[.56,.5],1],['tail',[0,.4,.26,.9],[.28,.6],-1],['legF',[.4,.68,.7,1],[.55,.66],1],['legB',[.14,.68,.4,1],[.28,.66],-1]],
kitsune:[['head',[.68,.1,1,.52],[.72,.46],1],['tail',[0,0,.36,.85],[.38,.55],-1],['legF',[.58,.66,.86,1],[.7,.62],1],['legB',[.28,.66,.56,1],[.4,.62],-1]]
};
function buildRig(img,id){
  const w=img.width,h=img.height,mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  const body=mk(),bx=body.getContext('2d');bx.drawImage(img,0,0);const parts=[];
  for(const[role,r,pv,z]of(RIGS[id]||[])){
    const c=mk(),x=c.getContext('2d'),X=Math.round(r[0]*w),Y=Math.round(r[1]*h),W=Math.round(r[2]*w)-X,H=Math.round(r[3]*h)-Y;   // tam piksele oturur: kesim çizgisinde yarı saydam dikiş kalmaz
    
    x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.drawImage(img,0,0);x.restore();
    bx.globalCompositeOperation='destination-out';bx.fillRect(X,Y,W,H);bx.globalCompositeOperation='source-over';
    parts.push({role,c,pv,z,side:(r[0]+r[2])/2<pv[0]?1:-1,ph:parts.length*1.7,ov:role==='wing'?.2:.13});}
  for(const q of parts){bx.save();bx.beginPath();bx.arc(q.pv[0]*w,q.pv[1]*h,q.ov*h,0,PI*2);bx.clip();bx.drawImage(img,0,0);bx.restore();}   // pivot çevresi gövdede kalır: dönünce boşluk açılmaz
  return{body,parts,w,h};
}
G.PETRIG={RIGS,buildRig};
/* parça açıları (radyan, pozitif = önüne bakan yönde) ve kayma (görsel pikseli) */
function partPose(q,po,t){
  const mv=po.mv,p=po.pose,f=(sp,ph)=>Math.sin(t*sp+ph);let a=0,tx=0,ty=0;
  switch(q.role){
    case'head':a=-p.h+f(2.2,q.ph)*.025+mv*f(9,0)*.035;ty=mv*Math.abs(f(9,0))*-1.5;break;
    case'tail':a=p.t+f(3,q.ph)*(.07+.07*mv)+mv*f(6,q.ph)*.05;break;
    case'wing':a=q.side*(f(2.4+mv*4,q.ph)*(.07+.05*mv)+p.w);break;
    case'arm':a=-p.a+f(2,q.ph)*.04+mv*f(9,q.ph)*.08;break;
    case'legF':a=mv*f(9,0)*.17-p.l;ty=mv*Math.max(0,f(9,0))*-3;break;
    case'legB':a=mv*f(9,Math.PI)*.17;ty=mv*Math.max(0,f(9,Math.PI))*-3;break;}
  return{a,tx,ty};
}
const SCALE=.30;
P.petInit=function(){this.prt=PT.runtime();this.po=null;this.petSync();};
P.petSync=function(){
  const s=APP.save;PT.ensure(s);const id=s.pets.active;
  if(this.po&&this.po.id!==id){this.po.img.destroy();this.po.shadow.destroy();for(const q of this.po.parts)q.img.destroy();this.po=null;PT.clear(this.prt);}
  if(id&&!this.po){const def=PT.BYID[id],pl=this.player;
    const im=PT.IMG[def.img],rg=im?buildRig(im,id):null,key=this.tex('petb_'+id,()=>{if(rg)return rg.body;const c=document.createElement('canvas');c.width=c.height=8;return c;});
    this.po={id,def,x:pl.x-.8,y:pl.y+.8,ox:0,oy:0,lift:0,sx:1,sy:1,rot:0,act:null,flip:false,moving:false,mv:0,pose:{h:0,w:0,a:0,t:0,l:0},rg,
      img:this.add.image(0,0,key).setOrigin(.5,.92).setScale(SCALE),shadow:this.add.ellipse(0,0,60,22,0x000000,.45)};
    this.po.parts=rg?rg.parts.map((q,i)=>({q,img:this.add.image(0,0,this.tex('petp_'+id+i,()=>q.c)).setOrigin(q.pv[0],q.pv[1]).setScale(SCALE)})):[];
    this.emit('light',pl.x,pl.y,10,{z:30,spread:20,col:hex(def.col)});this.ring(pl.x,pl.y,2,hex(def.col),500);SND().sk('pet_call');}
};
/* cast pozları: skill süresince parçalar (kafa h, kanat w, kol a, kuyruk t, ön bacak l) bu eğrilerle oynar */
const bell=k=>Math.sin(Math.min(1,k)*PI),sw=(k,n)=>Math.sin(k*PI*n);
const POSES={
umbra:(k,p)=>{p.h=.3*bell(k);p.l=.55*bell(k);p.t=.35*bell(k);},                       // şahlanır, boynuzlar kalkar
boreas:(k,p)=>{p.h=.5*bell(k*1.2);p.t=.3*bell(k);p.l=.12*bell(k);},                   // başını kaldırıp uluma
aegor:(k,p)=>{p.a=k<.45?1.6*ease(k/.45):1.6*(1-ease(Math.min(1,(k-.45)/.12)));p.h=-.1*(k>.5&&k<.7);},   // yumrukları kaldırıp yere indirir
nocturn:(k,p)=>{p.t=.55*sw(k,5)*bell(k);p.h=.25*bell(k);},                           // kuyruğunu dalgalandırır
ignivar:(k,p)=>{p.w=.9*bell(k)+.5*sw(k,12)*bell(k);p.h=.35*bell(k);p.t=.4*bell(k);},   // kanatlar çırpılır
pyraxis:(k,p)=>{p.h=k<.3?-.1:.1*bell((k-.3)*3);p.l=k<.24?.2:k<.5?.8*bell((k-.24)*3.8):0;p.t=.3*bell(k);},   // pençe savurur
veydrak:(k,p)=>{p.h=.45*bell(Math.min(1,k*2.2));p.w=.5*bell(k)+.25*sw(k,6);p.t=.3*bell(k);},   // başı kaldırıp nefes, kanatlar açılır
fenrath:(k,p)=>{p.h=k<.15?.25*k/.15:k<.45?-.2:-.2*(1-(k-.45)/.55);p.l=k<.45?.5*bell(k/.45):0;p.t=.35*bell(k);},   // çömel, sıçra, ısır
frostbite:(k,p)=>{p.h=.4*bell(k/.5);p.l=k<.35?.9*bell(k/.35):0;},                    // kükrer, patisini vurur
sylvara:(k,p)=>{p.a=1.2*bell(k*1.1);p.h=.35*bell(k*1.1);},                           // doğrulup kolları açar
zephiron:(k,p)=>{p.w=.5+.55*sw(k,14);p.h=.2*bell(k);p.t=.2*bell(k);},               // sert kanat çırpışı
azuriel:(k,p)=>{p.a=.7*bell(k)+.1*sw(k,6);p.h=.25*bell(k);},                         // kollar göğüs çekirdeğine
kitsune:(k,p)=>{p.t=.6*sw(k,4)*bell(k);p.h=.25*bell(k);}                             // kuyruklar açılıp döner
};
P.petAct=function(dur,fn0,marks){const id=this.po.id,fn=(k,o,t)=>{fn0(k,o,t);const q=POSES[id];if(q)q(k,o.pose,o);};this.po.act={t:0,dur,fn,marks:(marks||[]).map(m=>({t:m[0],fn:m[1],d:false}))};};
const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
/* hedefe gidip dönme eğrisi: 0..go arası gider, hold'a kadar bekler, sonra döner */
const reach=(k,go,hold)=>k<go?ease(k/go):k<hold?1:1-ease((k-hold)/(1-hold));
P.petUpdate=function(dt){
  const s=APP.save,pl=this.player;this.petSync();
  PT.tick(this.prt,dt);
  const rt=this.prt,pe=rt.pe;
  /* tek seferlik efekt bitişleri */
  if(pe&&pe.id==='boreas'&&pe.pool<=0&&!pe.broke){pe.broke=true;pe.t=0;this.emit('ice',pl.x,pl.y,24,{z:40,spread:30});this.ring(pl.x,pl.y,3,0x7fdcff,400);SND().sk('pet_boreas_break');}
  if(pe&&pe.id==='nocturn'&&pe.hit>0&&this.po)this.po.flash=.15;
  if(rt.ig.fire){rt.ig.fire=false;this.petRebirth();}
  const po=this.po;if(!po)return;
  const tx=pl.x-.9*(pl.face.x>0?1:-.2)-.2,ty=pl.y+.9;      // oyuncunun yanında, hafifçe arkasında
  const dx=tx-po.x,dy=ty-po.y,d=Math.hypot(dx,dy);
  if(d>14){po.x=tx;po.y=ty;}else{const sp=Math.min(d*4,8.5)*dt,k=d>.01?sp/d:0;po.x=clamp(po.x+dx*k,1,N-1);po.y=clamp(po.y+dy*k,1,N-1);}
  po.moving=d>.35;
  const v=iso(dx,dy);if(po.moving&&Math.abs(v.x)>2)po.flip=v.x<0;else if(!po.moving&&!po.act){const q=iso(pl.face.x,pl.face.y);if(Math.abs(q.x)>3)po.flip=q.x<0;}
  po.ox=po.oy=po.lift=0;po.sx=po.sy=1;po.rot=0;po.mv+=((po.moving?1:0)-po.mv)*Math.min(1,dt*8);po.pose.h=po.pose.w=po.pose.a=po.pose.t=po.pose.l=0;
  const t=this.time0/1000,bob=po.moving?Math.abs(Math.sin(t*9))*3:Math.sin(t*2.2)*1.6;po.lift=bob;
  if(po.id==='nocturn')po.lift+=14+Math.sin(t*2.6)*4;if(po.id==='ignivar'||po.id==='zephiron')po.lift+=10+Math.sin(t*3)*3;
  if(po.act){const a=po.act;a.t+=dt;const k=Math.min(1,a.t/a.dur);a.fn(k,po,a.t);for(const m of a.marks)if(!m.d&&a.t>=m.t){m.d=true;m.fn();}if(k>=1)po.act=null;}
  if(po.flash>0)po.flash-=dt;
  const p=iso(po.x,po.y);
  const fl=po.flip?-1:1,A=po.rot*fl,cA=Math.cos(A),sA=Math.sin(A),bx=p.x+po.ox,by=p.y+po.oy-po.lift,dep=p.y+po.oy+1,tint=po.flash>0?0xffffff:0xffffff;
  po.img.setPosition(bx,by).setScale(SCALE*po.sx*fl,SCALE*po.sy).setAngle(A*57.3).setDepth(dep).setTint(tint);
  if(po.rg)po.parts.forEach((o,i)=>{const q=o.q,pp=partPose(q,po,t),lx=((q.pv[0]-.5)*po.rg.w+pp.tx)*SCALE*po.sx*fl,ly=((q.pv[1]-.92)*po.rg.h+pp.ty)*SCALE*po.sy;
    o.img.setPosition(bx+lx*cA-ly*sA,by+lx*sA+ly*cA).setScale(SCALE*po.sx*fl,SCALE*po.sy).setAngle((A+pp.a*fl)*57.3).setDepth(dep+(q.z>0?.02+i*.001:-.02)).setTint(tint);});
  po.shadow.setPosition(p.x+po.ox,p.y+po.oy+2).setDepth(p.y-1).setScale(Math.max(.4,1-po.lift/160),1);
};
/* ---------- skill kullanımı (V) ---------- */
P.petTarget=function(range,boss){const pl=this.player;let best=null,bs=1e9;for(const e of this.enemies){if(e.dead||e.inv>0)continue;const d=dist(e,pl);if(d>range+e.r)continue;const sc=d-(boss&&e.boss?100:0);if(sc<bs){bs=sc;best=e;}}return best;};
P.petCast=function(){
  const s=APP.save,pl=this.player,st=this.st;if(!st||pl.dead)return;
  const c=PT.canCast(this.prt,s);if(!c.ok){UI.message(c.why,1.2);return;}
  const{pet,lvl,v}=c;let tgt=null;
  if(pet.group==='dmg'){tgt=this.petTarget(pet.range,pet.id==='fenrath');
    if(!tgt&&pet.id!=='veydrak'){UI.message('Menzilde hedef yok',1);return;}}
  const pe=PT.commit(this.prt,pet,lvl,v,st);
  this.floatText(pl.x,pl.y,pet.skill,pet.col,17);SND().sk('pet_'+pet.id);
  CASTS[pet.id].call(this,this.po,v,tgt,pe,lvl);
};
const sh=(sc,o)=>sc.addShape(o);
/* sahibinin etrafında süre boyunca çizilen aura; efekt bitince / yoldaş değişince kendiliğinden söner */
function aura(sc,pe,fn,tick){const pl=sc.player;sh(sc,{layer:'a',dur:pe.max+.05,draw:(g,k,s)=>{if(sc.prt.pe!==pe){s.t=s.dur;return;}const p=iso(pl.x,pl.y);fn(g,p,sc.time0/1000,pe,s);},tick:(dt,s)=>{if(tick&&sc.prt.pe===pe)tick(dt,s,pl,pe);}});}
function leaf(sc,x,y,n,col){for(let i=0;i<n;i++){const p=iso(x,y);sc.part({tex:'p_shard',sx:p.x+R(-30,30),sy:p.y-R(60,110),vx:R(-30,30),vy:R(10,50),g:20,life:R(.9,1.6),s0:.5,s1:.3,col:col||0x6aff5a,add:false,depth:p.y+60,rot:R(0,360),vr:R(-200,200),a0:.9});}}
const EMIT=(sc,k,x,y,n,o)=>sc.emit(k,x,y,n,o);
const CASTS={
/* ---- DEFANSİF ---- */
umbra(po,v,tg,pe){const pl=this.player,sc=this;
  this.petAct(.7,(k,o)=>{const b=Math.sin(k*PI);o.sy=1+.28*b;o.sx=1-.06*b;o.rot=-.14*b;o.lift+=10*b;});
  EMIT(this,'dark',pl.x,pl.y,34,{z:40,spread:26});this.ring(pl.x,pl.y,2.6,0x8a3cff,550);this.ring(po.x,po.y,1.6,0x2a1040,450);
  aura(sc,pe,(g,p,t)=>{const a=.5+.1*Math.sin(t*4);g.fillStyle(0x3a1070,.16);g.fillEllipse(p.x,p.y-34,96,120);g.lineStyle(2,0xb070ff,a);g.strokeEllipse(p.x,p.y-34,96,120);
    for(let i=0;i<5;i++){const an=t*2+i*1.256;g.fillStyle(0x160828,.8);g.fillCircle(p.x+Math.cos(an)*46,p.y-34+Math.sin(an)*56,5);g.fillStyle(0xb070ff,.9);g.fillCircle(p.x+Math.cos(an)*46,p.y-34+Math.sin(an)*56,2);}},
    (dt,s,pl)=>{s.acc=(s.acc||0)+dt;if(s.acc>.3){s.acc=0;EMIT(sc,'dark',pl.x,pl.y,2,{z:30,spread:18});}});},
boreas(po,v,tg,pe){const pl=this.player,sc=this;
  this.petAct(.9,(k,o)=>{const b=Math.sin(Math.min(1,k*1.2)*PI);o.rot=-.2*b;o.sy=1+.12*b;o.lift+=6*b;});   // başını kaldırıp uluma
  EMIT(this,'ice',po.x,po.y,18,{z:50,spread:20});this.ring(po.x,po.y,2,0x7fdcff,600);EMIT(this,'ice',pl.x,pl.y,22,{z:30,spread:30});
  aura(sc,pe,(g,p,t,e)=>{const f=Math.max(0,e.pool/(e.v.pool*sc.st.hp||1)),h=40+36*f;g.lineStyle(2,e.hit>0?0xffffff:0x9fe8ff,.5+.4*f);g.fillStyle(0x7fdcff,.10+.1*f+(e.hit>0?.2:0));g.fillEllipse(p.x,p.y-30,104,120);g.strokeEllipse(p.x,p.y-30,104,120);
    for(let i=0;i<8;i++){const an=i/8*PI*2+.2,bx=p.x+Math.cos(an)*50,by=p.y-4+Math.sin(an)*20,tx=bx+Math.cos(an)*4,ty=by-h-(i%2?10:0);g.fillStyle(0xdff7ff,.55);g.fillTriangle(bx-6,by,bx+6,by,tx,ty);g.lineStyle(1,0xffffff,.8);g.strokeTriangle(bx-6,by,bx+6,by,tx,ty);}});},
aegor(po,v,tg,pe){const pl=this.player,sc=this;
  this.petAct(.8,(k,o)=>{const up=k<.45?ease(k/.45):1-Math.pow((k-.45)/.55,.4);o.lift+=34*Math.max(0,k<.45?up:1-ease(Math.min(1,(k-.45)/.12)));o.sy=k>.55&&k<.7?.86:1+.1*up*(k<.45);});   // yumrukları kaldırıp yere vurma
  this.time.delayedCall(380,()=>{EMIT(this,'dust',po.x,po.y,26,{z:6,spread:30});this.ring(po.x,po.y,3,0x8fd06a,500);this.cameras.main.shake(140,.006);SND().sk('pet_aegor_slam');EMIT(this,'dust',pl.x,pl.y,12,{z:10,spread:20});});
  aura(sc,pe,(g,p,t)=>{for(let i=0;i<4;i++){const an=t*1.6+i*PI/2,x=p.x+Math.cos(an)*42,y=p.y-30+Math.sin(an)*52,w=9;g.fillStyle(0x6a6458,.95);g.fillRect(x-w,y-w*1.2,w*2,w*2.4);g.lineStyle(2,0x1a1612,1);g.strokeRect(x-w,y-w*1.2,w*2,w*2.4);g.fillStyle(0x7cff5a,.9);g.fillCircle(x,y,3);}
    g.lineStyle(2,0x8fd06a,.35);g.strokeEllipse(p.x,p.y,70,28);});},
nocturn(po,v,tg,pe){const pl=this.player,sc=this;
  this.petAct(.9,(k,o)=>{const a=iso(pl.x-po.x,pl.y-po.y),g=Math.sin(k*PI);o.ox=a.x*g*.85;o.oy=a.y*g*.85-0;o.sx=1+.15*g;o.sy=1-.1*g;});    // sahibine süzülüp ruhu bağlar
  EMIT(this,'light',pl.x,pl.y,26,{z:40,spread:20,col:0x5ad0ff});this.ring(pl.x,pl.y,2.2,0x5ad0ff,600);this.ring(pl.x,pl.y,1.4,0xb070ff,800);
  aura(sc,pe,(g,p,t,e)=>{const o=sc.po;if(!o)return;const q=iso(o.x,o.y),qx=q.x+o.ox,qy=q.y+o.oy-o.lift-30,w=e.hit>0?5:2;
    for(let pass=0;pass<2;pass++){g.lineStyle(pass?1:w,pass?0xffffff:(pass?0xffffff:0x5ad0ff),.8);g.beginPath();g.moveTo(qx,qy);for(let i=1;i<=10;i++){const u=i/10,x=qx+(p.x-qx)*u+Math.sin(t*9+i)*5,y=qy+(p.y-34-qy)*u+Math.cos(t*7+i)*5;g.lineTo(x,y);}g.strokePath();}
    g.fillStyle(0x5ad0ff,.5+.3*Math.sin(t*6));g.fillCircle(p.x,p.y-34,6);},
    (dt,s,pl,e)=>{if(e.hit>.28&&sc.po){const q=iso(sc.po.x,sc.po.y);sc.emitScr('light',{x:q.x,y:q.y-30},6);sc.floatText(sc.po.x,sc.po.y,'-'+Math.round(e.taken||0),'#5ad0ff',14);}});},
ignivar(){},   // pasif: petRebirth() çalışır
/* ---- HASAR ---- */
pyraxis(po,v,tg){const sc=this,e=tg,q0=iso(po.x,po.y),q1=iso(e.x,e.y),dx=q1.x-q0.x,dy=q1.y-q0.y;
  this.petAct(.8,(k,o)=>{const g=reach(k,.3,.55);o.ox=dx*g*.9;o.oy=dy*g*.9;o.lift+=Math.sin(Math.min(1,k/.3)*PI)*14*(k<.3);o.rot=k>.3&&k<.55?.3*Math.sin((k-.3)*40):0;o.sy=1+.1*(k>.3&&k<.45);},
   [[.24,()=>{if(e.dead)return;const p=iso(e.x,e.y);for(let i=0;i<3;i++)sh(sc,{layer:'a',dur:.3,delay:i*.05,draw:(g,k)=>{const ox=(i-1)*14;g.lineStyle(5*(1-k)+1,0xffe0a0,1-k);g.beginPath();g.moveTo(p.x+ox-20,p.y-70);g.lineTo(p.x+ox+18,p.y-14);g.strokePath();g.lineStyle(2,0xff5a1f,1-k);g.beginPath();g.moveTo(p.x+ox-22,p.y-72);g.lineTo(p.x+ox+20,p.y-12);g.strokePath();}});
     EMIT(sc,'fire',e.x,e.y,28,{z:30,spread:16});sc.ring(e.x,e.y,2,0xff6a2a,400);sc.hitEnemy(e,v.mult,{el:'f',knock:0});SND().sk('pet_pyraxis_hit');sc.cameras.main.shake(100,.005);}]]);},
veydrak(po,v,tg){const sc=this,pl=this.player;let dir;
  if(tg){const dx=tg.x-po.x,dy=tg.y-po.y,n=Math.hypot(dx,dy)||1;dir={x:dx/n,y:dy/n};}else{dir={x:pl.face.x,y:pl.face.y};}
  const sv=iso(dir.x,dir.y);if(Math.abs(sv.x)>2)po.flip=sv.x<0;
  const o0={x:po.x,y:po.y},cosH=Math.cos(v.half*PI/180),pulse=()=>{
    for(const e of sc.enemies.slice()){if(e.dead)continue;const dx=e.x-o0.x,dy=e.y-o0.y,d=Math.hypot(dx,dy);if(d>v.len+e.r)continue;if(d<.8||(dx*dir.x+dy*dir.y)/d>=cosH)sc.hitEnemy(e,v.mult,{magic:true,noel:true,knock:0});}
    for(let i=1;i<=6;i++){const d=i*v.len/6;EMIT(sc,'dark',o0.x+dir.x*d+R(-.3,.3),o0.y+dir.y*d+R(-.3,.3),4,{z:36,spread:12+i*2});EMIT(sc,'fire',o0.x+dir.x*d,o0.y+dir.y*d,2,{z:36,spread:10});}sc.cameras.main.shake(70,.003);};
  this.petAct(1.1,(k,o)=>{o.rot=k<.3?-.22*ease(k/.3):k<.9?.1:-.22*(1-(k-.9)/.1)*0;o.sy=k<.3?1+.15*ease(k/.3):1;o.lift+=k<.3?8:0;o.ox=k>.3&&k<.9?-iso(dir.x,dir.y).x*.05:0;},
   [[.35,pulse],[.6,pulse],[.85,pulse]]);
  const p0=iso(o0.x,o0.y),a0=Math.atan2(iso(dir.x,dir.y).y,iso(dir.x,dir.y).x),half=v.half*PI/180*.9,L0=v.len*52;
  sh(sc,{layer:'a',delay:.3,dur:.75,draw:(g,k)=>{const a=k<.1?k*10:Math.max(0,1-(k-.1)/.9);g.fillStyle(0xc060ff,.28*a);g.beginPath();g.moveTo(p0.x,p0.y-50);for(let i=0;i<=12;i++){const an=a0-half+i/12*half*2;g.lineTo(p0.x+Math.cos(an)*L0,p0.y-50+Math.sin(an)*L0*.55);}g.closePath();g.fillPath();g.lineStyle(3,0xffd0ff,.6*a);g.strokePath();}});},
fenrath(po,v,tg){const sc=this,e=tg,q0=iso(po.x,po.y),q1=iso(e.x,e.y),dx=q1.x-q0.x,dy=q1.y-q0.y;
  this.petAct(.85,(k,o)=>{if(k<.15){o.sy=1-.2*Math.sin(k/.15*PI/2);o.sx=1+.1*(k/.15);}else{const g=reach((k-.15)/.85,.3,.55);o.ox=dx*g*.92;o.oy=dy*g*.92;const j=Math.sin(Math.min(1,(k-.15)/.85/.3)*PI);o.lift+=(k<.45?j*60:0);o.rot=k<.45?-.25*j:0;}},    // çömel, sıçra, ısır
   [[.36,()=>{if(e.dead)return;const p=iso(e.x,e.y);for(const sg of[-1,1])sh(sc,{layer:'a',dur:.28,draw:(g,k)=>{g.lineStyle(6*(1-k)+1,0xd02a3a,1-k);g.beginPath();g.moveTo(p.x-24*sg,p.y-66);g.lineTo(p.x+24*sg,p.y-16);g.strokePath();g.lineStyle(2,0xffffff,.9*(1-k));g.beginPath();g.moveTo(p.x-26*sg,p.y-68);g.lineTo(p.x+26*sg,p.y-14);g.strokePath();}});
     EMIT(sc,'blood',e.x,e.y,22,{z:30,spread:14});sc.ring(e.x,e.y,1.8,0xd02a3a,350);sc.hitEnemy(e,v.mult,{noel:true,knock:0});SND().sk('pet_fenrath_hit');sc.cameras.main.shake(110,.005);}]]);},
frostbite(po,v,tg){const sc=this,e=tg,tx=e.x,ty=e.y;
  this.petAct(1.0,(k,o)=>{const b=k<.35?ease(k/.35):1-ease((k-.35)/.65)*.0;o.sy=1+.22*Math.sin(Math.min(1,k/.5)*PI);o.rot=-.18*Math.sin(Math.min(1,k/.4)*PI);o.lift+=k<.35?18*Math.sin(k/.35*PI):0;});          // kükreyip patisini yere vurur
  sc.marker(tx,ty,v.r,0x9fe8ff,0,.8);
  for(let i=0;i<7;i++){const a=i/7*PI*2,rr=i?v.r*.7:0,x=tx+Math.cos(a)*rr,y=ty+Math.sin(a)*rr,p=iso(x,y),dl=.2+i*.07;
    sh(sc,{layer:'a',delay:dl,dur:.7,draw:(g,k)=>{const h=(k<.25?k/.25:1)*(46+(i%3)*10)*(k>.85?(1-k)/.15:1);g.fillStyle(0xbff2ff,.8);g.fillTriangle(p.x-8,p.y,p.x+8,p.y,p.x+2,p.y-h);g.fillStyle(0xffffff,.8);g.fillTriangle(p.x-3,p.y,p.x+3,p.y,p.x,p.y-h*.8);g.lineStyle(1,0x4a8dff,.9);g.strokeTriangle(p.x-8,p.y,p.x+8,p.y,p.x+2,p.y-h);}});
    this.time.delayedCall(dl*1000,()=>EMIT(sc,'ice',x,y,5,{z:10,spread:8}));}
  this.time.delayedCall(780,()=>{sc.hitArea(tx,ty,v.r,v.mult,{el:'i',magic:true,knock:0});EMIT(sc,'ice',tx,ty,36,{z:30,spread:34});sc.ring(tx,ty,v.r,0x9fe8ff,500);SND().sk('pet_frostbite_burst');sc.cameras.main.shake(120,.005);});},
/* ---- DESTEK ---- */
sylvara(po,v,tg,pe){const pl=this.player,sc=this,st=this.st,add=Math.round(st.hp*v.hp);pl.hp+=add;
  this.petAct(.9,(k,o)=>{const b=Math.sin(Math.min(1,k*1.1)*PI);o.sy=1+.2*b;o.rot=.08*b;o.lift+=14*b;o.sx=1-.05*b;});     // arka ayakları üstünde doğrulup kükrer
  leaf(this,pl.x,pl.y,26);EMIT(this,'light',pl.x,pl.y,18,{z:30,spread:24,col:0x7cff7a});this.ring(pl.x,pl.y,2.6,0x7cff7a,600);this.floatText(pl.x,pl.y,'+'+add+' HP','#7cff7a',16);
  aura(sc,pe,(g,p,t)=>{g.lineStyle(2,0x7cff7a,.45);g.strokeEllipse(p.x,p.y,84,34);g.lineStyle(1,0xc0ffb0,.6);g.strokeEllipse(p.x,p.y,66+Math.sin(t*3)*6,26);for(let i=0;i<4;i++){const an=t*1.4+i*PI/2;g.fillStyle(0x7cff7a,.8);g.fillCircle(p.x+Math.cos(an)*42,p.y+Math.sin(an)*17,3);}},
    (dt,s,pl)=>{s.acc=(s.acc||0)+dt;if(s.acc>.45){s.acc=0;leaf(sc,pl.x,pl.y,2);}});},
zephiron(po,v,tg,pe){const pl=this.player,sc=this;
  this.petAct(1.0,(k,o)=>{const fl=Math.sin(k*PI*14);o.sx=1+.25*fl;o.lift+=32*Math.sin(Math.min(1,k)*PI);const an=k*PI*2,q=iso(pl.x-po.x,pl.y-po.y);o.ox=q.x*Math.sin(k*PI)*.7+Math.cos(an)*50*Math.sin(k*PI);o.oy=q.y*Math.sin(k*PI)*.7+Math.sin(an)*20*Math.sin(k*PI);});   // kanat çırpıp sahibinin etrafında dolanır
  this.ring(pl.x,pl.y,2.4,0xbfe8ff,600);EMIT(this,'smoke',pl.x,pl.y,10,{z:20,spread:26});EMIT(this,'x',pl.x,pl.y,20,{z:30,spread:30,col:0xbfe8ff});
  aura(sc,pe,(g,p,t)=>{for(let i=0;i<3;i++){const an=t*5+i*2.09,y=p.y-6-i*18;g.lineStyle(2,0xbfe8ff,.7-i*.12);g.beginPath();for(let j=0;j<=12;j++){const u=an+j*.4;g.lineTo(p.x+Math.cos(u)*(34-i*4),y+Math.sin(u)*(13-i*2));}g.strokePath();}},
    (dt,s,pl)=>{s.acc=(s.acc||0)+dt;if(s.acc>.12&&pl.moveDir){s.acc=0;EMIT(sc,'x',pl.x-pl.moveDir.x*.5,pl.y-pl.moveDir.y*.5,2,{z:20,spread:8,col:0xbfe8ff});}});},
azuriel(po,v,tg,pe){const pl=this.player,sc=this;
  this.petAct(.9,(k,o)=>{const b=Math.sin(k*PI);o.sx=1+.12*b;o.sy=1-.06*b+.1*Math.sin(k*PI*6)*b;o.lift+=8*b;});      // göğsündeki çekirdeği titreştirir
  for(let i=0;i<20;i++)this.time.delayedCall(i*30,()=>{if(!sc.po)return;const a=iso(sc.po.x,sc.po.y),b=iso(pl.x,pl.y);sc.part({tex:'p_spark',sx:a.x+R(-10,10),sy:a.y-60,vx:(b.x-a.x)*1.6,vy:(b.y-34-(a.y-60))*1.6,life:.6,s0:.8,s1:.2,col:0x46b6ff,add:true,depth:b.y+80});});
  this.ring(pl.x,pl.y,2.2,0x46b6ff,600);
  aura(sc,pe,(g,p,t)=>{g.lineStyle(2,0x46b6ff,.6);g.strokeEllipse(p.x,p.y,90,36);for(let i=0;i<6;i++){const a=t*1.8+i*PI/3;g.fillStyle(0x9ad8ff,.9);g.fillRect(p.x+Math.cos(a)*45-2,p.y+Math.sin(a)*18-2,4,4);}g.lineStyle(1,0xffffff,.5);g.strokeEllipse(p.x,p.y,60,24);},
    (dt,s,pl)=>{s.acc=(s.acc||0)+dt;if(s.acc>.2){s.acc=0;EMIT(sc,'x',pl.x,pl.y,2,{z:10,spread:10,col:0x46b6ff});}});},
kitsune(po,v,tg,pe){const pl=this.player,sc=this;
  this.petAct(1.0,(k,o)=>{const b=Math.sin(k*PI);o.sy=1+.12*b;o.rot=.16*Math.sin(k*PI*4)*b;o.lift+=10*b;});      // kuyruklarını açıp dönerek ruhu çağırır
  EMIT(this,'light',pl.x,pl.y,26,{z:40,spread:24,col:0xe090ff});this.ring(pl.x,pl.y,2.4,0xe090ff,600);EMIT(this,'fire',pl.x,pl.y,12,{z:30,spread:20});
  aura(sc,pe,(g,p,t)=>{for(let i=0;i<5;i++){const a=t*2.2+i*PI*2/5,x=p.x+Math.cos(a)*40,y=p.y-34+Math.sin(a)*46;g.fillStyle(0xe090ff,.25);g.fillCircle(x,y,10);g.fillStyle(0xffa0e0,.9);g.fillCircle(x,y,5);g.fillStyle(0xffffff,.9);g.fillCircle(x,y-1,2);g.fillStyle(0xe090ff,.7);g.fillTriangle(x-4,y-3,x+4,y-3,x,y-14-(i%2)*3);}});}
};
/* Küllerden Doğuş tetiklenince: anka kuşu yükselir, yeniden doğuş ateşi */
P.petRebirth=function(){const po=this.po,pl=this.player,sc=this;if(!po)return;
  this.petAct(1.2,(k,o)=>{const b=Math.sin(k*PI);o.lift+=110*b;o.sx=1+.3*Math.sin(k*PI*12);o.sy=1+.1*b;});
  this.pillar(pl.x,pl.y,0xff7a22,1.0,80,0xffe08a);EMIT(this,'fire',pl.x,pl.y,60,{z:30,spread:30});this.ring(pl.x,pl.y,3,0xff9a3a,600);this.ring(pl.x,pl.y,5,0xffe08a,900);this.cameras.main.flash(250,255,160,60);
  this.floatText(pl.x,pl.y,'Küllerden Doğuş!','#ff9a3a',22);SND().sk('pet_ignivar');
  const ig=this.prt.ig;sh(this,{layer:'a',dur:ig.drT+.05,draw:(g,k,s)=>{if(ig.drT<=0){s.t=s.dur;return;}const p=iso(pl.x,pl.y),t=sc.time0/1000;g.fillStyle(0xff7a22,.14);g.fillEllipse(p.x,p.y-34,96,120);g.lineStyle(2,0xffc060,.6+.2*Math.sin(t*8));g.strokeEllipse(p.x,p.y-34,96,120);}});
};
G.PETCASTS=CASTS;
})(typeof window!=='undefined'?window:globalThis);
