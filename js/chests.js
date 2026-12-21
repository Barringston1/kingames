/* Boss sandığı sistemi: veri tabanlı loot tabloları, ağırlıklı RNG, atomik ödül verme. Phaser'a bağlı değildir. */
(function(G){
const D=G.D,L=G.L;
const NAMES=[['goblin','Goblin Hazinesi'],['maden','Lanetli Maden Sandığı'],['ork','Ork Savaş Sandığı'],['alev','Alev Lordunun Sandığı'],['elf','Kadim Elf Sandığı'],['buzul','Buzul Krallığı Sandığı'],['golge','Gölge Hazinesi'],['iblis','İblis Kralının Sandığı'],['kraliyet','Kadim Kraliyet Sandığı'],['taht','Karanlığın Tahtı Sandığı']];
const DROP=[.50,.45,.40,.35,.30,.25,.20,.15,.12,.10];          // normal mod boss sonrası düşme ihtimali
const HARDDROP=[.60,.55,.50,.45,.40,.35,.30,.25,.20,.18];      // zor mod sandıkları ayrıdır ve daha cömerttir
/* kategori ihtimalleri (%): ilk harita başlangıç oranı, son harita hedef oran; aradaki haritalar doğrusal geçiş yapar. Her biri toplamda %100 */
const START={n:[55,25,13,6,.9,.1],h:[35,28,20,12,4.5,.5]},END={n:[28,27,21,16,7.5,.5],h:[14,22,26,23,12,3]};
const CATNAME=['Sıradan','Nadir','Epik','Efsanevi','Mistik','En Güçlü Özel'];
const ENTRIES=[12,9,7,5,4,5];     // kategori başına ödül sayısı
const SLOTS=['helm','chest','gloves','boots','amulet','ring','earring','bracelet'];
const CHESTS=NAMES.map((n,t)=>({id:n[0],name:n[1],tier:t,boss:D.MAPS[t].boss.n,drop:DROP[t],
  hard:{id:n[0]+'_hard',name:'Kâbus '+n[1],drop:HARDDROP[t]}}));
function probs(tier,hard){const a=(hard?START.h:START.n),b=(hard?END.h:END.n),u=tier/9;const p=a.map((x,i)=>x+(b[i]-x)*u);const t=p.reduce((x,y)=>x+y,0);return p.map(x=>x*100/t);}
function info(tier,hard){const c=CHESTS[tier];return{id:hard?c.hard.id:c.id,name:hard?c.hard.name:c.name,tier,hard:!!hard,boss:c.boss,drop:hard?c.hard.drop:c.drop};}
/* ödül havuzu: her kategorideki ödüller sabit bir listedir; daha güçlü ödülün ağırlığı daha düşüktür */
const cache={};
function pool(tier,hard){
  const key=tier+(hard?'h':'n');if(cache[key])return cache[key];
  const pr=probs(tier,hard),lo=Math.max(0,tier-2),hi=Math.min(9,tier+(hard?2:1)),list=[];
  for(let c=0;c<6;c++){
    const n=ENTRIES[c],raw=[];
    for(let i=0;i<n;i++){
      const cls=D.CLASS_ORDER[(i+c)%5],kind=(c>=4?(c===5||i%2===0?'weapon':'armor'):(i%2===0?'weapon':'armor'));
      const t=Math.min(hi,lo+Math.floor(c*(hi-lo)/5)+(i%2));
      const rar=hard?Math.max(3,Math.min(5,c<=2?3:c===3?4:5)):Math.min(5,c);
      let it;
      if(c>=4){it=kind==='weapon'?L.bossWeapon(c===5?hi:Math.max(lo,hi-1),cls,hard,c===5?5:rar):L.bossArmor(Math.max(lo,hi-1),cls,hard,SLOTS[(i+c)%8],rar);}
      else if(kind==='weapon'){const l=L.weaponIdx(t,cls);it=L.weapon(t,l[(i>>1)%l.length],rar,hard);}
      else it=L.armor(SLOTS[(i+c)%SLOTS.length],t,rar,hard,null,cls);
      it.chestTier=tier;raw.push({item:it,w:1/(1+i*.35+(it.tier-lo)*.5)});
    }
    const sum=raw.reduce((a,b)=>a+b.w,0);
    for(const e of raw)list.push({cat:c,rarity:e.item.rarity,item:e.item,pct:pr[c]*e.w/sum});
  }
  /* tekdüze olmayan, ama sabit bir dizilim: çarkta nadir dilimler dağınık görünsün */
  let seed=tier*131+(hard?7:3);const rnd=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff;
  for(let i=list.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[list[i],list[j]]=[list[j],list[i]];}
  list.forEach((e,i)=>e.index=i);
  return cache[key]=list;
}
/* ağırlıklı rastgele seçim: sonuç animasyondan ÖNCE belirlenir */
function roll(tier,hard,rng){const list=pool(tier,hard);let x=(rng||Math.random)()*100;for(const e of list){x-=e.pct;if(x<=0)return e.index;}return list.length-1;}
const dropChance=(tier,hard)=>hard?HARDDROP[tier]:DROP[tier];
function dropRoll(tier,hard,rng){return (rng||Math.random)()<dropChance(tier,hard);}
let uid=1;const newUid=()=>'c'+Date.now().toString(36)+(uid++).toString(36)+Math.floor(Math.random()*999);
function ensure(s){s.chests=s.chests||[];s.groundChests=s.groundChests||[];s.rewards=s.rewards||[];s.chestLog=s.chestLog||{};return s;}
/* kayıt ve envanter işlemleri: her biri tek bir senkron blokta yapılır ve hemen kaydedilir */
function addChest(s,tier,hard,ground){ensure(s);const rec={uid:newUid(),tier,hard:!!hard,from:D.MAPS[tier].name};(ground?s.groundChests:s.chests).push(rec);return rec;}
function pickUp(s,uid){ensure(s);const i=s.groundChests.findIndex(c=>c.uid===uid);if(i<0)return null;const rec=s.groundChests.splice(i,1)[0];s.chests.push(rec);return rec;}
function flushGround(s){ensure(s);const n=s.groundChests.length;s.chests.push(...s.groundChests);s.groundChests=[];return n;}
function openChest(s,uid,rng){
  ensure(s);const i=s.chests.findIndex(c=>c.uid===uid);if(i<0)return null;
  const rec=s.chests.splice(i,1)[0],idx=roll(rec.tier,rec.hard,rng),entry=pool(rec.tier,rec.hard)[idx];
  const item=Object.assign({},entry.item,{stats:Object.assign({},entry.item.stats),id:Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36)});
  let where='inv';if(!L.addItem(s,item)){s.rewards.push(item);where='storage';}
  const k=(rec.hard?'h':'n')+rec.tier;s.chestLog[k]=(s.chestLog[k]||0)+1;
  s.lastReward={index:idx,tier:rec.tier,hard:rec.hard,name:item.name,where,at:Date.now()};
  return{rec,index:idx,entry,item,where};
}
function claimReward(s,id){ensure(s);const i=s.rewards.findIndex(x=>x.id===id);if(i<0||s.inv.length>=L.CAP)return false;s.inv.push(s.rewards.splice(i,1)[0]);return true;}
G.C={CHESTS,CATNAME,probs,info,pool,roll,dropChance,dropRoll,addChest,pickUp,flushGround,openChest,claimReward,ensure,ENTRIES};
})(typeof window!=='undefined'?window:globalThis);
