/* Merkezi sınıf verisi: tek yerden okunur. Yeni sınıf eklemek için buraya bir kayıt eklemek yeterlidir. */
(function(G){
const D=G.D;
/* base: seviye 1 değerleri, grow: seviye başına artış. crit/aspd/mspd/pierce/mres düz değerlerdir (yüzde). */
const CLASSES={
 warrior:{id:'warrior',name:'Savaşçı',color:'#c4262e',weapons:'Tek elli kılıç, çift elli kılıç, savaş baltası, büyük balta, savaş çekici, ağır mızrak',
  story:'Kanlıbozkır\'ın çelik çağından kalan son muhafız yeminlisi. Zırhı ağır, yemini ağırdır; öne çıkar ve geri adım atmaz.',
  style:'Yakın dövüş · ağır zırh · yüksek can ve savunma, güçlü fiziksel vuruş.',
  base:{hp:170,mana:40,atk:5,def:4,crit:5,aspd:0,mspd:0,pierce:0,mres:0},grow:{hp:19,mana:3,atk:2.5,def:1.4},attrMul:{hp:24,def:3.5,atk:3.4}},
 assassin:{id:'assassin',name:'Suikastçı',color:'#8a4ad8',weapons:'Hançer, çift hançer, zehirli hançer, kısa kılıç, suikastçı bıçağı',
  story:'Gölge Diyarı\'nın isimsiz katili. Işıktan kaçar, hedefin arkasında belirir; ilk darbeyle işi bitirir.',
  style:'Çok hızlı yakın dövüş · hafif zırh · yüksek kritik şansı ve saldırı hızı, düşük savunma.',
  base:{hp:112,mana:50,atk:4,def:1,crit:15,aspd:12,mspd:6,pierce:0,mres:0},grow:{hp:11,mana:3.5,atk:2.3,def:.6},attrMul:{hp:16,def:2,atk:3.2}},
 mage:{id:'mage',name:'Büyücü',color:'#5a7aff',weapons:'Büyü asası, kadim asa, element asası, büyü kitabı, büyülü kristal',
  story:'Kadim Maden\'in yasak kütüphanesinde yetişen element ustası. Bedeni kırılgandır ama bir sözü ordu yıkar.',
  style:'Uzak büyü · cübbe · yüksek mana ve büyü hasarı, düşük fiziksel savunma.',
  base:{hp:95,mana:120,atk:6,def:0,crit:6,aspd:0,mspd:0,pierce:0,mres:10},grow:{hp:9,mana:10,atk:3,def:.4},attrMul:{hp:14,def:2,atk:4,mana:16}},
 archer:{id:'archer',name:'Okçu',color:'#4fbf4a',weapons:'Kısa yay, uzun yay, kadim yay, arbalet, çift mekanizmalı savaş yayı',
  story:'Ayışığı Ormanı\'nın gözcüsü. Hedefi görmeden önce vurur; mesafe onun kalkanıdır.',
  style:'Menzilli savaş · hafif zırh · yüksek isabet (zırh delme) ve saldırı hızı.',
  base:{hp:106,mana:55,atk:4.5,def:1,crit:10,aspd:9,mspd:3,pierce:8,mres:0},grow:{hp:11,mana:4,atk:2.4,def:.7},attrMul:{hp:16,def:2,atk:3.3}},
 paladin:{id:'paladin',name:'Paladin',color:'#e8c34a',weapons:'Tek elli kutsal kılıç, kutsal savaş çekici, kutsal topuz, kutsal mızrak, kalkanla kullanılan tek elli silahlar',
  story:'Unutulmuş Krallık\'ın kutsal tarikatından kalan son şövalye. Işığı kalkan, inancı kılıç yapar.',
  style:'Dengeli yakın dövüş · ağır kutsal zırh · yüksek savunma, iyileşme ve kutsal yetenekler.',
  base:{hp:150,mana:75,atk:4,def:4,crit:5,aspd:0,mspd:0,pierce:0,mres:8},grow:{hp:16,mana:6,atk:2.1,def:1.3},attrMul:{hp:22,def:3.5,atk:3}}
};
const ORDER=['warrior','assassin','mage','archer','paladin'];
const BYNAME={};for(const id of ORDER)BYNAME[CLASSES[id].name]=id;BYNAME['Hırsız']='assassin';
/* bir silah ailesini hangi sınıflar kullanabilir; seçim (tier+i) ile döngüsel yapılır, böylece her sınıf her kademede silah bulur */
const OWNERS={sword:['warrior','paladin','assassin'],great:['warrior'],axe:['warrior'],gaxe:['warrior'],hammer:['warrior','paladin'],spear:['warrior','paladin'],
 dagger:['assassin'],twin:['assassin'],rune:['assassin','mage','paladin'],bow:['archer'],xbow:['archer'],staff:['mage'],ancient:['mage','archer','paladin']};
/* sınıf sahibi 'ancient/rune' olan silahın görünür ailesi ve adı */
const REMAP={ancient:{mage:'staff',archer:'bow',paladin:'hammer'},rune:{assassin:'dagger',mage:'staff',paladin:'sword'}};
const SHORT={sword:{assassin:'Kısa Kılıç',paladin:'Kutsal Kılıç',warrior:'Kılıç'},hammer:{paladin:'Kutsal Çekiç',warrior:'Çekiç'},spear:{paladin:'Kutsal Mızrak',warrior:'Mızrak'}};
/* tür başına sınıfın kullanabildiği silah ailesi (kuşanma denetimi item.req ile yapılır; bu tablo bilgi/arayüz içindir) */
const cid=name=>BYNAME[name]||'warrior';
const allowedCats=id=>Object.keys(OWNERS).filter(c=>OWNERS[c].includes(id));
/* ekipman kuralı: tek kaynak */
function canUse(clsId,it){return !it.req||it.req===clsId;}
D.CLASSES=CLASSES;D.CLASS_ORDER=ORDER;D.OWNERS=OWNERS;D.REMAP=REMAP;D.WSHORT=SHORT;
D.classId=cid;D.classAllowedCats=allowedCats;D.canUse=canUse;
})(typeof window!=='undefined'?window:globalThis);
