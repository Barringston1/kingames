/* Saf oyun kuralları: Phaser'a bağlı değildir, Node ile test edilir. */
(function(G){
const D=G.D, KEY='barringston-save-v1';
const rnd=(a,b)=>a+Math.random()*(b-a), ri=(a,b)=>Math.floor(rnd(a,b+1)), pick=a=>a[Math.floor(Math.random()*a.length)];
let uid=1;
const newId=()=>Date.now().toString(36)+(uid++).toString(36)+ri(0,999);
const tierMul=t=>Math.pow(1.42,t);
const SPECIALS=[['crit',6],['pierce',8],['aspd',8],['hp',30],['mspd',5],['mana',20]];
const ELEMS=[null,'f','i','l','p','d'];
let biasCls=null;
const pickCls=()=>biasCls&&Math.random()<.6?biasCls:pick(D.CLASS_ORDER);
const ownerOf=(cat,tier,i)=>{const o=D.OWNERS[cat];return o[(tier+i)%o.length];};
const weaponIdx=(tier,cls)=>{const l=[];for(let i=0;i<10;i++)if(ownerOf(D.WCATS[tier][i],tier,i)===cls)l.push(i);return l;};
function weapon(tier,i,rarity,hard){
  const cat0=D.WCATS[tier][i],req=ownerOf(cat0,tier,i),cat=(D.REMAP[cat0]&&D.REMAP[cat0][req])||cat0,c=D.CAT[cat];
  const r=rarity!==undefined?rarity:Math.min(4,[0,0,0,1,1,1,2,2,3,4][i]+(tier>5?1:0));
  const atk=Math.round(9*tierMul(tier)*c[1]*(1+i*.035)*D.RAR[r].m*(hard?18:1));
  const sp=SPECIALS[(tier+i)%SPECIALS.length];
  const stats={atk,[sp[0]]:Math.round(sp[1]*(1+r*.4)*(sp[0]==='hp'?tierMul(tier):1))};
  if(i%3===0)stats.crit=(stats.crit||0)+2+i%5;
  const el=r>=4||cat==='rune'||cat==='staff'?ELEMS[1+(tier+i)%5]:null;
  const name=hard?D.HARDNAMES[i%5]+': '+D.WNAMES[tier][i]:D.WNAMES[tier][i];
  return finish({id:newId(),slot:'weapon',cat,name,tier,rarity:hard?Math.max(r,3):r,stats,el,hard:!!hard,up:0,req});
}
const ARMOR={helm:['Kask',{def:3,hp:14}],chest:['Göğüslük',{def:6,hp:28}],gloves:['Eldiven',{def:2,aspd:3}],boots:['Çizme',{def:2,mspd:4}],shield:['Kalkan',{def:7,hp:12}],amulet:['Kolye',{mres:5,mana:12}],earring:['Küpe',{crit:2,ires:5}],bracelet:['Bilezik',{atk:3,pres:6}],ring:['Yüzük',{pierce:3,fres:5}]};
const THEME=['Yosun','Cevher','Bozkır','Kor','Ay','Kırağı','Gölge','İblis','Hanedan','Taht'];
const SCALED={def:1,hp:1,atk:1,mana:1};
const NOUN={helm:{warrior:'Çelik Miğfer',assassin:'Kapüşon',mage:'Büyülü Başlık',archer:'Okçu Başlığı',paladin:'Kutsal Miğfer'},
 chest:{warrior:'Ağır Zırh',assassin:'Deri Zırh',mage:'Büyücü Cübbesi',archer:'Hafif Yelek',paladin:'Kutsal Zırh'},
 gloves:{warrior:'Savaş Eldiveni',assassin:'Çevik Eldiven',mage:'Büyülü Eldiven',archer:'Nişancı Eldiveni',paladin:'Kutsal Eldiven'},
 boots:{warrior:'Ağır Bot',assassin:'Çevik Bot',mage:'Büyülü Bot',archer:'Avcı Botu',paladin:'Kutsal Bot'},
 shield:{warrior:'Savaş Kalkanı',mage:'Büyü Kitabı',paladin:'Kutsal Kalkan'},
 amulet:{warrior:'Savaş Madalyonu',assassin:'Gölge Kolyesi',mage:'Mana Kristali Kolyesi',archer:'Av Tılsımı',paladin:'Kutsal Sembol'},
 earring:{warrior:'Demir Küpe',assassin:'Keskin Küpe',mage:'Rün Küpe',archer:'Kartal Küpesi',paladin:'Işık Küpesi'},
 bracelet:{warrior:'Çelik Bilezik',assassin:'Zehir Bileziği',mage:'Büyü Bileziği',archer:'Gergi Bileziği',paladin:'Yemin Bileziği'},
 ring:{warrior:'Kan Yüzüğü',assassin:'Gece Yüzüğü',mage:'Element Yüzüğü',archer:'Isabet Yüzüğü',paladin:'Kutsal Yüzük'}};
/* sınıfın zırhta kazandığı ek özellik (savaş tarzını destekler) */
const CBONUS={warrior:{hp:12,def:2},assassin:{crit:2,aspd:2},mage:{mana:14,mres:3},archer:{aspd:2,pierce:1},paladin:{hp:8,mres:3,def:1}};
const DEFMUL={warrior:1.25,assassin:.55,mage:.4,archer:.6,paladin:1.2};
const SHIELDERS=['warrior','mage','paladin'];
function armor(slot,tier,rarity,hard,name,cls){
  cls=cls||pickCls();if(slot==='shield'&&!SHIELDERS.includes(cls))cls=pick(SHIELDERS);
  const a=ARMOR[slot], stats={};
  for(const k in a[1]){let v=a[1][k]*(SCALED[k]?tierMul(tier):1+tier*.12)*D.RAR[rarity].m*(hard?(SCALED[k]?10:1.5):1);if(k==='def')v*=DEFMUL[cls];stats[k]=Math.max(1,Math.round(v));}
  if(slot==='shield'&&cls==='mage'){delete stats.def;stats.mana=Math.round(30*tierMul(tier)*D.RAR[rarity].m);stats.atk=Math.round(4*tierMul(tier)*D.RAR[rarity].m);}
  const cb=CBONUS[cls],extra=['hp','crit','mspd','fres','mres','aspd','pres','ires'];
  for(const k in cb)stats[k]=(stats[k]||0)+Math.round(cb[k]*(k==='hp'||k==='mana'?tierMul(tier):1+tier*.15)*(1+rarity*.25));
  for(let n=0;n<Math.min(3,rarity-1);n++){const k=pick(extra);stats[k]=(stats[k]||0)+Math.round(k==='hp'?20*tierMul(tier):3+rarity);}
  return finish({id:newId(),slot,name:name||(hard?'Kâbus ':'')+THEME[tier]+' '+NOUN[slot][cls]+(rarity>=4?' · Yadigâr':''),tier,rarity,stats,hard:!!hard,up:0,req:cls});
}
function special(kind,tier,hard){
  const robes=['Kızıl Cübbe','Gece Cübbesi','Mor Cübbe','Gök Cübbesi','Işık Cübbesi'];
  if(kind==='robe'){const it=armor('chest',tier,Math.min(4,2+(tier>6?1:0)),hard,(hard?'Kâbus ':'')+robes[(tier-1)/2],'mage');it.stats.mana=Math.round(18*tierMul(tier));it.stats.mres=8+tier;return it;}
  const it=armor('shield',tier,3,hard,(hard?'Kâbus ':'')+'Kadim Büyü Kitabı','mage');it.stats.mana=Math.round(30*tierMul(tier));it.stats.atk=Math.round(5*tierMul(tier));return it;
}
function usePotion(s,k,pl,st){
  if(!s.pot[k])return false;s.pot[k]--;
  if(k==='hp')pl.hp=Math.min(st.hp,pl.hp+st.hp*.45);else if(k==='mana')pl.mana=Math.min(st.mana,pl.mana+st.mana*.6);else if(k==='anti'){pl.poison=0;pl.slow=0;}else{pl.hp=st.hp;pl.mana=st.mana;}return true;
}
const potionPrice=(k,tier)=>Math.round(D.POTIONS[k][2]*(1+tier*.6));
function buyPotion(s,k,tier){const p=potionPrice(k,tier);if(s.akce<p||s.pot[k]>=20)return false;s.akce-=p;s.pot[k]++;return true;}
const gemValue=tier=>Math.round(120*tierMul(tier));
function finish(it){it.price=Math.round(45*tierMul(it.tier)*[1,1.8,3.2,6,13,30][it.rarity]*(it.slot==='weapon'?1.4:1)*(it.hard?12:1));return it;}
/* boss'a özel eşyalar: bossun adını taşır, sınıfa bağlıdır, ek bonus taşır */
const BGEN=['Goblin Kralının','Maden Muhafızının','Savaş Generalinin','Alev Lordunun','Elf Kraliçesinin','Buz Ejderhasının','Gölge Prensinin','Cehennem Bekçisinin','Kadim Kralın','Karanlık Hükümdarın'];
const WNOUN={sword:'Kılıcı',great:'Büyük Kılıcı',axe:'Baltası',gaxe:'Büyük Baltası',hammer:'Çekici',spear:'Mızrağı',dagger:'Hançeri',twin:'İkiz Hançerleri',bow:'Yayı',xbow:'Arbaleti',staff:'Asası',rune:'Efsunlu Bıçağı',ancient:'Kadim Silahı'};
const BELEM=['p','x','x','f','l','i','d','f','h','d'];
function bossWeapon(tier,cls,hard,rarity){
  cls=cls||pickCls();const l=weaponIdx(tier,cls),it=weapon(tier,l.length?pick(l):0,rarity===undefined?4:rarity,hard);
  it.name=(hard?'Kâbus ':'')+BGEN[tier]+' '+(WNOUN[it.cat]||'Silahı');it.boss=true;it.theme=tier;it.req=cls;
  for(const k in it.stats)it.stats[k]=Math.round(it.stats[k]*1.18);const e=BELEM[tier];if(['f','i','l','p','d'].includes(e))it.el=e;return it;
}
function bossArmor(tier,cls,hard,slot,rarity){
  cls=cls||pickCls();slot=slot||pick(['helm','chest','gloves','boots','amulet','ring','earring','bracelet']);if(slot==='shield'&&!SHIELDERS.includes(cls))slot='chest';
  const it=armor(slot,tier,rarity===undefined?4:rarity,hard,(hard?'Kâbus ':'')+BGEN[tier]+' '+NOUN[slot][cls],cls);
  for(const k in it.stats)it.stats[k]=Math.round(it.stats[k]*1.15);it.stats.atk=(it.stats.atk||0)+Math.round(4*tierMul(tier));it.boss=true;it.theme=tier;return it;
}
function bossItem(tier,hard,cls){
  const slots=['helm','chest','chest','amulet','amulet','chest','ring','bracelet','shield','ring'];
  const it=armor(slots[tier],tier,hard?5:4,hard,(hard?'Kâbus ':'')+D.MAPS[tier].boss.item+(cls?'':''),cls);
  it.stats.atk=(it.stats.atk||0)+Math.round(5*tierMul(tier));it.boss=true;return it;
}
function rollRarity(bonus){const x=Math.random()/(1+bonus);return x<.0015?5:x<.012?4:x<.05?3:x<.15?2:x<.4?1:0;}
function randomItem(tier,rarity,hard,cls){
  cls=cls||pickCls();
  if(Math.random()<.35){const l=weaponIdx(tier,cls);return weapon(tier,l.length?pick(l):ri(0,9),rarity,hard);}
  return armor(pick(Object.keys(ARMOR)),tier,rarity,hard,null,cls);
}
function loot(tier,def,elite,hard){
  const out=[];
  if(Math.random()<(elite?.45:.09)){
    let r=rollRarity((elite?1:0)+(hard?1.5:0));
    /* ırk ve davranışa göre ganimet eğilimi */
    if(def.ai==='ranged'&&Math.random()<.4)out.push(weapon(tier,Math.max(0,D.WCATS[tier].findIndex(c=>c==='bow'||c==='xbow')),r,hard));
    else if(def.ai==='shield'&&Math.random()<.4)out.push(armor('shield',tier,r,hard));
    else if((def.ai==='mage'||def.ai==='healer')&&Math.random()<.4)out.push(armor(pick(['amulet','earring','ring']),tier,r,hard));
    else out.push(randomItem(tier,r,hard));
  }
  return out;
}
function bossLoot(tier,hard){
  const r=Math.random(),out=[randomItem(tier,hard?3:1,hard)];
  out.push(bossWeapon(tier,Math.random()<.6?biasCls:null,hard,r<(hard?.04:.008)?5:4));
  out.push(bossArmor(tier,Math.random()<.6?biasCls:null,hard,null,hard?5:4));
  if(Math.random()<(hard?.6:.4))out.push(bossItem(tier,hard,Math.random()<.6?biasCls:null));
  return out;
}
function akce(tier,def,elite,boss,hard){
  const base=boss?ri(500,900)+tier*120:def.race==='goblin'?(elite?ri(30,60):ri(5,15)):def.race==='ork'?(elite?ri(60,120):ri(20,40)):(elite?ri(100,200):ri(40,80));
  return Math.round(base*1.3*(1+tier*.18)*(hard?6:1));
}
const upStat=(it,k)=>Math.round(it.stats[k]*(1+it.up*(k==='atk'||k==='def'||k==='hp'?.12:.05)));
function upCost(it){return{akce:Math.round(it.price*.25*(it.up+1)),mat:1+Math.floor(it.up/2),chance:[1,1,1,1,.85,.75,.65,.55,.45,.35][it.up]||0};}
function upgrade(s,it,roll){
  if(it.up>=10)return'max';const c=upCost(it);
  if(s.akce<c.akce||s.mat<c.mat)return'poor';
  s.akce-=c.akce;s.mat-=c.mat;
  if((roll===undefined?Math.random():roll)<c.chance){it.up++;return'ok';}
  if(it.up>=7)it.up--;return'fail';
}
/* Yeni 10 skill/sınıf (D.CLSX): Sv.10 + 2 yetenek puanı ile kalıcı açılır; s.unlocked2 kayıtta saklanır. Bar özelleştirmesi korunur. */
const SK2_LEVEL=10,SK2_COST=2;
function ensureSkills(s){const cls=s.hero.cls,ids=D.CLS[cls]||D.CLS['Savaşçı'],ext=(D.CLSX&&D.CLSX[cls])||[];
  s.unlocked2=s.unlocked2||{};for(const k in s.unlocked2)if(!ext.includes(k)||s.level<SK2_LEVEL)delete s.unlocked2[k];
  for(const k in s.ranks)if(!ids.includes(k)&&!s.unlocked2[k])delete s.ranks[k];
  for(const id of ids)if(D.SKILLS[id][2]<=s.level&&!s.ranks[id])s.ranks[id]=1;
  for(const id in s.unlocked2)if(!s.ranks[id])s.ranks[id]=1;
  const ok=b=>Array.isArray(b)&&b.length===5&&new Set(b).size===5&&b.every(k=>ids.includes(k)||s.unlocked2[k]);
  if(!ok(s.bar))s.bar=ids.slice();return s;}
function unlockSkill(s,id){const ext=(D.CLSX&&D.CLSX[s.hero.cls])||[];s.unlocked2=s.unlocked2||{};
  if(!ext.includes(id))return{ok:false,msg:'Bu yetenek sınıfına ait değil'};
  if(s.unlocked2[id])return{ok:false,msg:'Bu yetenek zaten açık'};
  if(s.level<SK2_LEVEL)return{ok:false,msg:'Bu yetenek Sv.'+SK2_LEVEL+' ile açılabilir'};
  if(s.skillPoints<SK2_COST)return{ok:false,msg:'Yetersiz yetenek puanı: '+SK2_COST+' gerekli, '+s.skillPoints+' var'};
  s.skillPoints-=SK2_COST;s.unlocked2[id]=1;s.ranks[id]=1;return{ok:true};}
function setBar(s,slot,id){slot=+slot;if(!(slot>=0&&slot<5))return false;const ids=D.CLS[s.hero.cls]||[];
  const owned=(ids.includes(id)&&(s.ranks[id]||0)>0)||(s.unlocked2&&s.unlocked2[id]&&(s.ranks[id]||0)>0);if(!owned)return false;
  const at=s.bar.indexOf(id),old=s.bar[slot];if(at>=0)s.bar[at]=old;s.bar[slot]=id;return true;}
const cname=n=>D.CLASSES[D.classId(n)].name;
function newSave(cls){
  cls=cname(cls||'Savaşçı');const id=D.classId(cls);biasCls=id;
  const w=weapon(0,weaponIdx(0,id)[0]||0,0);
  const s0=newSave0(w);s0.hero={cls,variant:0};if(id==='paladin')s0.equip.shield=armor('shield',0,0,false,null,'paladin');
  s0.classLocked=true;return ensureSkills(s0);}
function newSave0(w){
  return{level:1,xp:0,akce:60,mat:0,points:0,skillPoints:0,attr:{hp:0,atk:0,def:0,crit:0,aspd:0,mspd:0,mana:0},inv:[],equip:{weapon:w},ranks:{},unlocked2:{},bar:[],
    pot:{hp:3,mana:2,anti:1,full:0},hero:{cls:'Savaşçı',variant:0},
    shops:{},hub:{open:false,tier:0,hard:false},mode:'normal',prog:{normal:{unlocked:0,keys:[],bosses:[]},hard:{unlocked:0,keys:[],bosses:[]}},hardOpen:false,vol:.5};
}
function stats(s){
  const a=s.attr,L=s.level,C=D.CLASSES[clsId(s)],b=C.base,g=C.grow,m=C.attrMul,l=L-1;
  const t={hp:Math.round(b.hp+g.hp*l+a.hp*m.hp),mana:Math.round(b.mana+g.mana*l+a.mana*(m.mana||12)),atk:Math.round(b.atk+g.atk*l+a.atk*m.atk),def:Math.round(b.def+g.def*l+a.def*m.def),crit:b.crit+a.crit,pierce:b.pierce,aspd:b.aspd+a.aspd*2,mspd:b.mspd+a.mspd*1.5,mres:b.mres,fres:0,ires:0,pres:0};
  for(const k in s.equip){const it=s.equip[k];if(!it)continue;for(const q in it.stats)t[q]+=upStat(it,q);}
  const w=s.equip.weapon, c=w?D.CAT[w.cat]:D.CAT.dagger;
  t.rate=c[2]*(1+t.aspd/100);t.range=c[3];t.kind=c[4];
  t.crit=Math.min(75,t.crit);t.pierce=Math.min(75,t.pierce);t.mspd=Math.min(60,t.mspd);
  for(const k of['mres','fres','ires','pres'])t[k]=Math.min(75,t[k]);
  return t;
}
const xpNeed=L=>Math.round(60*Math.pow(L,1.55));
function addXp(s,n){let up=0;s.xp+=n;while(s.xp>=xpNeed(s.level)){s.xp-=xpNeed(s.level);s.level++;s.points+=3;s.skillPoints++;up++;
  }ensureSkills(s);return up;}
const CAP=40;
function addItem(s,it){if(s.inv.length>=CAP)return false;s.inv.push(it);return true;}
function equip(s,id){
  const i=s.inv.findIndex(x=>x.id===id);if(i<0)return false;
  const it=s.inv[i],back=[];
  const chk=canEquip(s,it);if(!chk.ok){G.L.err=chk.msg;if(G.L.onErr)G.L.onErr(chk.msg);return false;}
  if(s.equip[it.slot])back.push(s.equip[it.slot]);
  if(it.slot==='weapon'&&D.CAT[it.cat][5]&&s.equip.shield)back.push(s.equip.shield);
  if(it.slot==='shield'&&s.equip.weapon&&D.CAT[s.equip.weapon.cat][5])back.push(s.equip.weapon);
  if(s.inv.length-1+back.length>CAP)return false;
  s.inv.splice(i,1);for(const b of back)delete s.equip[b.slot];s.equip[it.slot]=it;s.inv.push(...back);return true;
}
function unequip(s,slot){const it=s.equip[slot];if(!it||!addItem(s,it))return false;delete s.equip[slot];return true;}
const sellValue=it=>Math.round(it.price*.3*(1+it.up*.2));
/* özellik puanı: istenen miktar kadar tek seferde ver / geri al; sınırlar kendiliğinden uygulanır; hiçbir puan kaybolmaz */
const ATTRS=['hp','atk','def','crit','aspd','mspd','mana'];
function addAttr(s,q,n){n=Math.floor(+n);if(!ATTRS.includes(q)||!(n>0))return 0;n=Math.min(n,s.points);if(n<=0)return 0;s.points-=n;s.attr[q]+=n;return n;}
function subAttr(s,q,n){n=Math.floor(+n);if(!ATTRS.includes(q)||!(n>0))return 0;n=Math.min(n,s.attr[q]);if(n<=0)return 0;s.attr[q]-=n;s.points+=n;return n;}
function resetAttr(s){let n=0;for(const q of ATTRS){n+=s.attr[q]||0;s.attr[q]=0;}s.points+=n;return n;}
function sellMany(s,ids){let n=0,a=0,m=0;for(const id of ids){const it=s.inv.find(x=>x.id===id);if(!it)continue;const a0=s.akce,m0=s.mat;if(sell(s,id)){n++;a+=s.akce-a0;m+=s.mat-m0;}}return{n,akce:a,mat:m};}
function sell(s,id){const i=s.inv.findIndex(x=>x.id===id);if(i<0)return false;const it=s.inv.splice(i,1)[0];s.akce+=sellValue(it);s.mat+=it.rarity>=2?it.rarity-1:0;return true;}
function buy(s,it){const pr=it.sp||it.price;if(s.akce<pr||s.inv.length>=CAP)return false;s.akce-=pr;const c=Object.assign({},it,{id:newId(),stats:Object.assign({},it.stats)});delete c.sp;delete c.sold;s.inv.push(c);return true;}
/* ---- Tüccar Meydanı dükkanları ---- */
const RESTOCK_MS=20*60*1000;
/* en nadir (Mitik) %3; diğerleri onun tabanından geometrik olarak türetilir: Sıradan..Mitik */
const SHOP_W=[28,25,22,15,7,3];
const SHOP_MARK=[1,1.15,1.5,2.2,3.5,6];
function shopRarity(r){r=(r===undefined?Math.random():r)*SHOP_W.reduce((a,b)=>a+b,0);for(let i=0;i<SHOP_W.length;i++){if(r<SHOP_W[i])return i;r-=SHOP_W[i];}return 0;}
function shopItem(it){it.sp=Math.round(it.price*SHOP_MARK[Math.min(5,it.rarity)]);return it;}
function shop(tier,type,hard,cls){
  cls=cls||biasCls||'warrior';
  if(type==='weapon'){const l=weaponIdx(tier,cls),out=[];for(const i of l)out.push(shopItem(weapon(tier,i,shopRarity(),hard)));return out;}
  const slots=Object.keys(ARMOR).filter(k=>k!=='shield'||SHIELDERS.includes(cls));
  return slots.map(k=>shopItem(armor(k,tier,shopRarity(),hard,null,cls)));
}
/* kayıtta saklanan stok: süre dolduysa, dükkan yoksa veya ilerleme (tier/mod) değiştiyse yenilenir */
function hubShop(s,type,now){
  now=now===undefined?Date.now():now;s.shops=s.shops||{};const h=s.hub||{tier:0,hard:false};let c=s.shops[type];
  if(!c||!c.stock||now>=c.t+RESTOCK_MS||c.t>now+RESTOCK_MS||c.tier!==h.tier||c.hard!==!!h.hard||c.cls!==clsId(s)){
    s.shops[type]=c={t:now,tier:h.tier,hard:!!h.hard,cls:clsId(s),stock:shop(h.tier,type,!!h.hard,clsId(s))};}
  return c;
}
const restockLeft=(s,type,now)=>{const c=hubShop(s,type,now);return Math.max(0,c.t+RESTOCK_MS-(now===undefined?Date.now():now));};
function buyShop(s,it){if(it.sold||!buy(s,it))return false;it.sold=true;return true;}
/* ---- sınıf kuralları ---- */
const clsId=s=>D.classId(s.hero.cls);
function canEquip(s,it){
  const id=clsId(s);
  if(it.req&&it.req!==id)return{ok:false,msg:'Bu eşya yalnızca '+D.CLASSES[it.req].name+' sınıfı tarafından kullanılabilir.'};
  return{ok:true};
}
function bossKilled(s,tier){
  const p=s.prog[s.mode];if(!p.bosses.includes(tier))p.bosses.push(tier);s.hub={open:true,tier,hard:s.mode==='hard'};
  if(tier===9){if(s.mode==='normal')s.hardOpen=true;}else if(p.unlocked<=tier&&!p.keys.includes(tier+1))p.keys.push(tier+1);
}
function useKey(s,tier){const p=s.prog[s.mode],i=p.keys.indexOf(tier);if(i<0||tier!==p.unlocked+1)return false;p.keys.splice(i,1);p.unlocked=tier;return true;}
function waves(tier,hard){
  const n=[8,11,14,17].map(x=>Math.round((x+tier*.8)*(hard?1.3:1)));
  const f=D.MAPS[tier].foes, out=n.map((c,w)=>{const pool=f.slice(0,Math.min(f.length,3+w*2+(w===3?3:0)));
    return Array.from({length:c},(_,i)=>({name:i<2?pool[pool.length-1-i]:pick(pool),elite:Math.random()<w*.04+(hard?.08:0)}));});
  const el=Array.from({length:6+Math.floor(tier/2)},()=>({name:pick(f),elite:true}));
  if(hard)D.HARDFOES.forEach(name=>el.push({name,elite:true}));
  out.push(el);return out;
}
function save(s){try{localStorage.setItem(KEY,JSON.stringify(s));return true;}catch(e){return false;}}
/* eski ve elle değiştirilmiş kayıtları sınıf kurallarına göre onarır */
function sanitize(r){
  const id=clsId(r);biasCls=id;
  const fix=it=>{if(it&&!it.req)it.req=id;return it;};
  r.inv.forEach(fix);for(const k in r.equip)fix(r.equip[k]);
  for(const k of Object.keys(r.equip)){const it=r.equip[k];if(it&&it.req!==id){delete r.equip[k];if(r.inv.length<CAP*2)r.inv.push(it);}}
  if(G.PETS)G.PETS.ensure(r);r.inv=r.inv.filter(Boolean);if(G.C){G.C.ensure(r);G.C.flushGround(r);}else{r.rewards=r.rewards||[];r.chests=r.chests||[];r.groundChests=r.groundChests||[];}r.classLocked=true;return r;
}
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(!(s&&s.prog))return null;const r=Object.assign(newSave(),s);
  if(!r.hero||!D.CLASSES[D.classId(r.hero.cls)]||!D.CLS[cname(r.hero.cls)])r.hero={cls:'Savaşçı',variant:0};else r.hero.cls=cname(r.hero.cls);
  return sanitize(ensureSkills(r));}catch(e){return null;}}
G.L={RESTOCK_MS,SHOP_W,SHOP_MARK,shopRarity,hubShop,restockLeft,buyShop,shop,addAttr,subAttr,resetAttr,ATTRS,bossWeapon,bossArmor,BGEN,pickCls,setBias:id=>{biasCls=id;},getBias:()=>biasCls,canEquip,clsId,weaponIdx,ownerOf,sanitize,ensureSkills,unlockSkill,setBar,SK2_LEVEL,SK2_COST,special,usePotion,buyPotion,potionPrice,gemValue,randomItem,rnd,ri,pick,weapon,armor,bossItem,loot,bossLoot,akce,upStat,upCost,upgrade,newSave,stats,xpNeed,addXp,addItem,equip,unequip,sell,sellMany,sellValue,buy,shop,bossKilled,useKey,waves,save,load,tierMul,CAP};
})(typeof window!=='undefined'?window:globalThis);
