/* Her sınıfa 10 ek skill (toplam 50). Veri + özgün animasyon pozları. Etkileri js/fx2.js uygular.
   Açılış: Sv.10 ve 2 yetenek puanı (logic.js unlockSkill). Mevcut 5 skill'e dokunulmaz. */
(function(G){
const A=G.ANIM,{stance,mix,track,P}=A,D=G.D;
/* [ad, simge, açılma seviyesi, mana, bekleme sn, açıklama, sınıf, element] */
const SK2={
// ---- Savaşçı
w_steel:['Çelik Kasırgası','🌪',10,32,13,'İki silahını açıp 360° döner; yakındaki herkese art arda hasar verir','Savaşçı','phys'],
w_skull:['Kafatası Parçalayıcı','💀',10,26,9,'Silahı başının üstüne kaldırıp tek hedefe indirir; yüksek hasar ve sersemletme','Savaşçı','phys'],
w_charge:['Kanlı Hücum','🐗',10,24,10,'İleri atılıp önündekileri ezer ve geriye savurur','Savaşçı','blood'],
w_axes:['Çift Balta Cezası','✖',10,28,8,'Önce sağ sonra sol çapraz kesikle iki aşamalı hasar','Savaşçı','phys'],
w_fury:['Savaşçının Öfkesi','😡',10,30,22,'Saldırı hızın ve hasarın geçici olarak artar','Savaşçı','blood'],
w_shock:['Yıkıcı Şok Dalgası','🌋',10,36,12,'Silahı yere vurup geniş şok dalgası yayar; hasar ve yavaşlatma','Savaşçı','phys'],
w_ironarmor:['Kırılmaz Zırh','🔰',10,28,24,'Savunma pozisyonu: bir süre gelen hasar büyük ölçüde azalır','Savaşçı','phys'],
w_reaper:['Cellatın Dansı','🪓',10,34,11,'Tek hedefe üç farklı yönden ölümcül vuruş','Savaşçı','blood'],
w_fist:['Demir Yumruk','👊',10,22,9,'Enerji yüklü yumrukla tek hedefi geriye savurur','Savaşçı','phys'],
w_doom:['Kıyamet Darbesi','☄',10,60,28,'Silahı göğe kaldırıp hedef noktaya devasa enerji darbesi indirir','Savaşçı','blood'],
// ---- Suikastçı
a_phantom:['Hayalet Kesiti','🥷',10,22,8,'Hedefin arkasına ışınlanıp çapraz çift kesik atar; yüksek kritik şansı','Suikastçı','dark'],
a_needle:['Zehirli İğne','💉',10,14,5,'Zehirli hançer fırlatır; anlık ve zamanla hasar','Suikastçı','poison'],
a_clones:['Gölge Klonları','👥',10,28,13,'İki gölge kopya farklı yönlerden hedefe saldırır','Suikastçı','dark'],
a_combo:['Ölümcül Kombinasyon','⚔',10,26,10,'Tek hedefe dört hızlı vuruş; sonuncusu çok güçlü','Suikastçı','phys'],
a_fog:['Karanlık Sis','🌫',10,30,15,'Geniş zehirli sis: sürekli hasar ve yavaşlatma','Suikastçı','poison'],
a_mark:['Kan Avcısı','🎯',10,18,14,'Hedefi işaretler; işaretliyken fazla hasar alır','Suikastçı','blood'],
a_leap:['Gölge Sıçrayışı','🦅',10,20,9,'Hedefe sıçrar; iniş noktasındaki düşmanlara hasar verir','Suikastçı','dark'],
a_massacre:['Sessiz Katliam','🔇',10,34,14,'Görünmez olup seçilen düşmana üç ardışık saldırı','Suikastçı','dark'],
a_rain:['Kanlı Hançer Yağmuru','🗡',10,32,12,'Havaya hançerler fırlatır; seçilen bölgeye yağarlar','Suikastçı','blood'],
a_shade:['Ölümün Gölgesi','🦇',10,58,26,'Gölge formunda düşmanlar arasından geçer; her geçişte hasar','Suikastçı','dark'],
// ---- Büyücü
m_dragon:['Alev Ejderhası','🐉',10,42,12,'Asadan doğan ateş ejderhası yolundaki herkesi yakar','Büyücü','fire'],
m_prison:['Buz Hapishanesi','🏔',10,30,11,'Hedefin altından buz kristalleri yükselip onu dondurur','Büyücü','ice'],
m_orb:['Gizemli Enerji Küresi','🔮',10,28,6,'Dönen enerji küresi hedefte patlayıp çevreye de vurur','Büyücü','arcane'],
m_chain:['Yıldırım Zinciri','⛈',10,36,8,'Gökten inen yıldırım yakın düşmanlara sıçrar','Büyücü','light'],
m_mirror:['Büyülü Ayna','🪞',10,34,20,'Etrafında dönen kristaller gelen hasarı bir süre azaltır','Büyücü','arcane'],
m_burst:['Mana Patlaması','💥',10,40,12,'Biriktirdiğin büyü enerjisini serbest bırakıp geniş alanda patlatır','Büyücü','arcane'],
m_soulfire:['Ruh Ateşi','👻',10,34,9,'Üç hedef arayan ruh ateşi küresi','Büyücü','fire'],
m_time:['Zamanın Kırılması','⏳',10,46,18,'Alanda düşmanları ve saldırılarını yavaşlatan zaman bölgesi','Büyücü','arcane'],
m_storm:['Element Fırtınası','🌀',10,52,16,'Bölgeye ateş, buz ve yıldırım küreleri yağdırır','Büyücü','mix'],
m_cosmic:['Kozmik Yıkım','🌌',10,85,30,'Gökte portal açıp seçilen bölgeye devasa enerji ışını indirir','Büyücü','arcane'],
// ---- Okçu
r_pierce:['Delici Ok','➳',10,20,7,'Aynı doğrultudaki herkesi delip geçen güçlü ok','Okçu','phys'],
r_trap:['Patlayıcı Tuzak','💣',10,22,10,'Zemine tuzak kurar; basan düşman patlar','Okçu','fire'],
r_ricochet:['Sekmeli Ok','↯',10,22,7,'Ok hedeften hedefe seker','Okçu','phys'],
r_eagle:['Kartal Pençesi','🦅',10,34,13,'Gökten kartal dalışı; hedefe yüksek hasar','Okçu','nature'],
r_storm:['Fırtına Oku','🌩',10,38,12,'Hedef bölgeye seri ok yaylımı','Okçu','phys'],
r_backflip:['Geri Sıçrama','🤸',10,24,9,'Geriye takla atarken üç ok fırlatır','Okçu','phys'],
r_spirit:['Ruh Oku','🧿',10,28,8,'Hedefi takip eden büyülü ok','Okçu','nature'],
r_thorn:['Dikenli Kapan','🌿',10,32,14,'Zeminden dikenli sarmaşıklar çıkar, düşmanları yakalar','Okçu','nature'],
r_moon:['Ayışığı Atışı','🌙',10,40,13,'Uzun nişanla ışık yüklü ok; çok yüksek tek hedef hasarı','Okçu','holy'],
r_wrath:['Doğanın Gazabı','🌳',10,70,30,'Gökte doğa halkası açar; devasa oklar yağar','Okçu','nature'],
// ---- Paladin
p_charge:['Kutsal Hücum','🐎',10,26,10,'Kalkanla hücum eder; çarptıklarına hasar verip iter','Paladin','holy'],
p_lance:['Işık Mızrağı','🔱',10,30,8,'Altın ışıktan mızrak oluşturup hedefe fırlatır','Paladin','holy'],
p_chain:['Kutsal Zincir','⛓',10,28,12,'Hedefi altın zincirlerle bir süre hareketsiz bırakır','Paladin','holy'],
p_angel:['Koruyucu Melek','🪽',10,40,26,'Arkanda melek belirir; hasarı azaltır ve seni yavaşça iyileştirir','Paladin','holy'],
p_quake:['Kutsal Deprem','🔔',10,38,13,'Kalkanı yere vurup kutsal şok dalgası; hasar ve sersemletme','Paladin','holy'],
p_aura:['Arınma Aurası','☀',10,36,20,'Kutsal aura seni iyileştirir, yakındaki düşmanlara hasar verir','Paladin','holy'],
p_retribution:['İlahi Misilleme','🛡',10,32,18,'Aldığın hasarın bir kısmını kutsal dalgayla geri yansıtır','Paladin','holy'],
p_seal:['Kutsal Mühür','☸',10,34,15,'Zemine mühür yerleştirir; içindekiler yavaşlar ve yanar','Paladin','holy'],
p_oath:['Son Yemin','🙏',10,44,28,'Güçlü koruma; bitince kutsal enerji dalgası yayılır','Paladin','holy'],
p_judge:['Tanrısal Hüküm','⚡',10,75,30,'Gökten devasa kutsal ışık sütunları indirir','Paladin','holy']};
const CLSX={'Savaşçı':[],'Suikastçı':[],'Büyücü':[],'Okçu':[],'Paladin':[]};
for(const id in SK2){D.SKILLS[id]=SK2[id];CLSX[SK2[id][6]].push(id);}
D.SK2=SK2;D.CLSX=CLSX;
/* ---- pozlar ---- */
const sm=x=>Math.max(0,Math.min(1,x));
const S=(dur,w,a,keys)=>({dur,w,a,fn:(t,cat)=>{const s=stance(cat);return track([[0,s],...keys.map(([k,o])=>[k,P(o)]),[1,s]],t);}});
const F=(dur,w,a,f)=>({dur,w,a,fn:(t,cat)=>{const s=stance(cat),k=sm(Math.min(t/.12,(1-t)/.12));return mix(s,P(f(t)),k);}});
const T=A.SKT;
// Savaşçı
const hold=(o)=>o;
T.w_steel=F(1.5,.1,.92,t=>({aF:105,eF:0,wF:0,aB:255,eB:0,lean:10+Math.sin(t*30)*3,twist:Math.cos(t*60),hy:3,lF:30*Math.sin(t*40),lB:-30*Math.sin(t*40),kF:-25,kB:-25,head:Math.sin(t*20)*6}));
T.w_skull=S(1.1,.62,.76,[[.25,{aF:150,eF:60,aB:140,eB:60,lean:10,hy:6,kF:-40,kB:-40}],[.5,{aF:210,eF:20,wF:30,aB:205,eB:20,lean:-30,hy:-12,head:-12,lF:8,lB:-8}],[.6,{aF:212,eF:20,wF:30,aB:205,eB:20,lean:-32,hy:-13,head:-14}],[.7,{aF:90,eF:0,aB:95,eB:0,lean:42,hy:14,head:16,lF:34,kF:-40,lB:-26}],[.9,{aF:90,eF:0,aB:95,eB:0,lean:40,hy:13,lF:34,kF:-40,lB:-26}]]);
T.w_charge=S(.9,.2,.78,[[.15,{lean:36,hy:10,aF:60,eF:30,aB:40,eB:50,kF:-50,kB:-30,lF:20,lB:-30}],[.5,{lean:54,hy:14,aF:80,eF:10,aB:70,eB:20,lF:44,kF:-60,lB:-44,kB:-20,head:12}],[.8,{lean:50,hy:12,aF:80,eF:10,aB:70,eB:20,lF:40,kF:-56,lB:-40,kB:-20,head:10}]]);
T.w_axes=S(1.0,.38,.8,[[.18,{aF:200,eF:30,aB:60,eB:60,lean:-14,twist:.85}],[.34,{aF:60,eF:0,aB:80,eB:40,lean:26,hx:4,twist:1.1,lF:30,kF:-20}],[.52,{aB:205,eB:30,aF:70,eF:50,lean:-14,twist:1.15}],[.68,{aB:60,eB:0,aF:80,eF:40,lean:28,twist:.85,lF:-20,lB:30}],[.88,{aB:60,eB:0,lean:24}]]);
T.w_fury=S(1.2,.4,.85,[[.25,{hy:12,kF:-60,kB:-60,lF:20,lB:-20,aF:70,eF:110,aB:70,eB:110,lean:14,head:6,glow:1}],[.5,{hy:-3,lean:-20,head:-40,aF:50,eF:110,aB:50,eB:110,glow:3,kF:-30,kB:-30,lF:16,lB:-16}],[.8,{hy:-2,lean:-16,head:-34,aF:50,eF:110,aB:50,eB:110,glow:2.4,kF:-30,kB:-30}]]);
T.w_shock=S(1.3,.6,.78,[[.3,{aF:160,eF:30,aB:155,eB:30,lean:-6,hy:2}],[.5,{aF:205,eF:20,aB:200,eB:20,lean:-26,hy:-10,kF:-30,kB:-30}],[.58,{aF:208,eF:20,aB:202,eB:20,lean:-28,hy:-11,kF:-30,kB:-30}],[.67,{aF:80,eF:0,aB:80,eB:0,lean:36,hy:16,kF:-70,kB:-60,lF:30,lB:-30}],[.88,{aF:80,eF:0,aB:80,eB:0,lean:34,hy:14,kF:-64,kB:-56,lF:30,lB:-30}]]);
T.w_ironarmor=S(1.0,.4,.8,[[.3,{aF:120,eF:100,aB:110,eB:100,lean:-8,hy:8,kF:-50,kB:-50,lF:18,lB:-18}],[.5,{aF:100,eF:120,aB:100,eB:120,lean:-4,hy:10,kF:-60,kB:-60,lF:20,lB:-20,glow:1.5}],[.85,{aF:100,eF:120,aB:100,eB:120,lean:-4,hy:10,kF:-60,kB:-60,lF:20,lB:-20,glow:1}]]);
T.w_reaper=S(1.6,.2,.9,[[.1,{lean:30,hy:6,kF:-40,aF:200,eF:40,aB:60,eB:60}],[.22,{aF:50,eF:5,lean:30,twist:.9}],[.4,{aF:190,eF:30,aB:30,eB:80,lean:-12,twist:1.15}],[.52,{aF:40,eF:0,aB:80,lean:34,twist:1.2}],[.7,{aF:215,eF:15,aB:210,eB:15,lean:-26,hy:-10}],[.8,{aF:90,eF:0,aB:95,eB:0,lean:46,hy:16,lF:36,kF:-34}],[.95,{aF:90,eF:0,aB:95,eB:0,lean:44,hy:15,lF:36,kF:-34}]]);
T.w_fist=S(.9,.5,.74,[[.25,{aF:20,eF:30,aB:290,eB:100,lean:-20,twist:.8,hy:4,glow:2}],[.4,{aF:20,eF:30,aB:300,eB:110,lean:-26,twist:.75,glow:3}],[.52,{aB:92,eB:0,aF:30,eF:20,lean:30,hx:8,twist:1.15,lF:34,kF:-20,lB:-30,glow:2}],[.8,{aB:92,eB:0,aF:30,eF:20,lean:28,hx:6,lF:32,kF:-20,lB:-28}]]);
T.w_doom=S(2.2,.7,.92,[[.2,{hy:12,kF:-60,kB:-60,aF:60,eF:60,aB:60,eB:60,lean:14}],[.5,{aF:200,eF:10,aB:200,eB:10,lean:-24,hy:-10,head:-26,glow:2}],[.68,{aF:215,eF:10,aB:215,eB:10,lean:-28,hy:-14,head:-30,glow:3.5}],[.76,{aF:85,aB:85,eF:0,eB:0,lean:46,hy:18,kF:-80,kB:-70,lF:30,lB:-30}],[.95,{aF:85,aB:85,eF:0,eB:0,lean:44,hy:16,kF:-76,kB:-66,lF:30,lB:-30}]]);
// Suikastçı
T.a_phantom=S(.9,.56,.78,[[.2,{lean:50,hy:14,head:20,kF:-80,kB:-80,aF:50,eF:100,aB:40,eB:100}],[.4,{lean:60,hy:18,head:26,kF:-90,kB:-90,aF:50,eF:100,aB:40,eB:100}],[.58,{aF:170,eF:30,aB:170,eB:30,lean:-8,twist:.8}],[.7,{aF:60,eF:0,aB:70,eB:10,lean:34,twist:1.2,lF:34,kF:-20}],[.88,{aF:60,eF:0,aB:70,eB:10,lean:30,lF:30,kF:-20}]]);
T.a_needle=S(.7,.42,.58,[[.2,{aB:195,eB:60,aF:60,eF:60,lean:-16,twist:.7}],[.34,{aB:200,eB:60,aF:60,eF:60,lean:-20,twist:.65}],[.46,{aB:95,eB:0,aF:60,eF:60,lean:22,hx:5,lF:30,kF:-20,twist:1.1}],[.72,{aB:95,eB:0,lean:20,hx:4,lF:28,kF:-20,twist:1.05}]]);
T.a_clones=S(1.1,.4,.85,[[.2,{aF:110,eF:70,aB:110,eB:70,lean:-4,glow:1}],[.38,{aF:50,eF:5,aB:310,eB:5,lean:-8,hy:-4,glow:2.4,head:-8}],[.6,{aF:50,eF:5,aB:310,eB:5,lean:6,hy:4,glow:1.6,kF:-30,kB:-30}],[.85,{aF:80,eF:30,aB:280,eB:30,lean:10,kF:-30,kB:-30}]]);
T.a_combo=S(1.3,.15,.86,[[.1,{lean:30,kF:-40,aF:170,eF:40,aB:70}],[.2,{aF:60,eF:0,lean:32}],[.32,{aB:60,eB:0,aF:170,eF:40,lean:30,twist:.85}],[.46,{aF:70,aB:70,eF:0,eB:0,lean:38,hx:6,twist:1.2}],[.6,{aF:20,eF:90,aB:30,eB:90,lean:20,hy:10,kF:-70,kB:-60}],[.76,{aF:210,eF:20,aB:200,eB:20,lean:-20,hy:-12,kF:-10}],[.88,{aF:100,eF:5,aB:100,eB:5,lean:20,hy:4}]]);
T.a_fog=S(1.0,.5,.72,[[.25,{aF:120,eF:90,aB:240,eB:90,lean:-6,hy:2}],[.45,{aF:100,eF:100,aB:260,eB:100,lean:-4,hy:6,kF:-40,kB:-40,glow:1}],[.55,{aF:60,eF:5,aB:300,eB:5,lean:20,hy:10,kF:-60,kB:-40,glow:1.5}],[.85,{aF:60,eF:5,aB:300,eB:5,lean:18,hy:8,kF:-50,kB:-40}]]);
T.a_mark=S(.9,.46,.72,[[.25,{aB:200,eB:20,aF:90,eF:0,lean:-10,twist:.7,glow:1}],[.45,{aB:205,eB:20,aF:92,eF:0,lean:-12,twist:.65,glow:2,head:6,lF:20}],[.75,{aB:205,eB:20,aF:92,eF:0,lean:-10,twist:.65,glow:1.2,lF:20}]]);
T.a_leap=S(1.0,.3,.88,[[.12,{hy:14,kF:-90,kB:-90,lean:30,lF:50,lB:-20,aF:70,eF:90,aB:70,eB:90}],[.3,{hy:-14,lean:-6,kF:-30,kB:-20,aF:200,eF:20,aB:190,eB:30,lF:20,lB:-20}],[.55,{lean:20,aF:150,aB:150,eF:20,eB:20,kF:-110,kB:-90,twist:1.3}],[.72,{hy:14,lean:50,aF:50,aB:60,eF:0,eB:0,kF:-70,kB:-60,lF:40,head:20}],[.9,{hy:10,lean:36,aF:60,aB:70,kF:-50,kB:-40,lF:30}]]);
T.a_massacre=F(1.8,.1,.92,t=>{const ph=(t*3)%1,e=Math.sin(ph*6.283);return{aF:90+e*80,eF:10,aB:270-e*80,eB:10,lean:20+ph*20,twist:Math.cos(t*80),hy:6,lF:20,kF:-40,kB:-30,head:Math.sin(t*50)*8};});
T.a_rain=F(1.4,.3,.88,t=>({aF:190+Math.sin(t*50)*14,eF:10,aB:195-Math.sin(t*50)*14,eB:10,lean:-12+Math.sin(t*25)*4,head:-14,hy:-3,glow:.8,lF:12,lB:-12}));
T.a_shade=S(1.6,.2,.92,[[.18,{lean:60,hy:18,head:26,kF:-90,kB:-90,aF:40,eF:100,aB:40,eB:100}],[.4,{lean:70,hy:20,head:28,kF:-95,kB:-95,aF:40,eF:100,aB:40,eB:100,glow:2}],[.8,{lean:50,hy:10,aF:90,aB:270,eF:5,eB:5,kF:-60,kB:-40,glow:1.5}],[.92,{aF:200,eF:10,aB:200,eB:10,lean:-20,hy:-8,glow:3}]]);
// Büyücü
T.m_dragon=S(1.2,.5,.74,[[.2,{aF:150,eF:30,wF:20,aB:120,eB:60,lean:-8,glow:1}],[.42,{aF:96,eF:0,wF:20,aB:94,eB:0,lean:-4,hx:-2,glow:2,lF:18,lB:-18}],[.55,{aF:96,eF:0,wF:20,aB:94,eB:0,lean:10,hx:5,glow:3.4,lF:22,kF:-12}],[.85,{aF:96,eF:0,wF:20,aB:94,eB:0,lean:8,hx:4,glow:.8,lF:20,kF:-12}]]);
T.m_prison=S(1.0,.46,.72,[[.25,{aF:30,eF:30,wF:0,aB:170,eB:30,lean:6,hy:6,kF:-40,glow:1}],[.4,{aF:20,eF:30,wF:0,aB:190,eB:20,lean:10,hy:8,kF:-50,glow:2}],[.55,{aF:15,eF:20,wF:0,aB:195,eB:15,lean:14,hy:10,kF:-56,glow:2.6}],[.85,{aF:20,eF:30,aB:180,eB:20,lean:10,hy:8,kF:-50}]]);
T.m_orb=S(1.0,.52,.74,[[.2,{aF:100,eF:90,aB:100,eB:90,lean:-2,glow:1}],[.38,{aF:110,eF:100,aB:110,eB:100,lean:-6,hy:2,glow:2.8}],[.52,{aF:94,eF:0,aB:94,eB:0,lean:18,hx:6,lF:26,kF:-18,glow:2.4}],[.8,{aF:94,eF:0,aB:94,eB:0,lean:16,hx:5,lF:24,kF:-18}]]);
T.m_chain=S(1.0,.5,.76,[[.2,{aF:190,eF:20,aB:60,eB:80,lean:-12,glow:1.5}],[.38,{aF:200,eF:20,aB:60,eB:80,lean:-18,glow:3,head:-16}],[.5,{aF:96,eF:0,aB:90,lean:16,hx:5,glow:2,lF:24}],[.8,{aF:96,eF:0,aB:90,lean:14,hx:4,lF:22}]]);
T.m_mirror=F(1.4,.35,.92,t=>({aF:140+Math.sin(t*20)*40,eF:30,aB:140-Math.sin(t*20)*40,eB:30,lean:-4,twist:Math.cos(t*30),glow:1.6,head:Math.sin(t*10)*8,hy:Math.sin(t*20)*2}));
T.m_burst=S(1.0,.56,.74,[[.2,{aF:100,eF:120,aB:100,eB:120,lean:8,hy:6,kF:-30,kB:-30,glow:1}],[.45,{aF:100,eF:130,aB:100,eB:130,lean:10,hy:10,kF:-40,kB:-40,glow:3.2}],[.58,{aF:40,eF:0,aB:320,eB:0,lean:-14,hy:-6,head:-12,glow:3.5}],[.85,{aF:40,eF:0,aB:320,eB:0,lean:-10,hy:-4,glow:.6}]]);
T.m_soulfire=F(1.3,.35,.82,t=>({aF:170+Math.sin(t*25)*20,eF:20,wF:0,aB:150,eB:50,lean:-6,hy:-3,twist:.8+Math.sin(t*25)*.2,glow:1.5+Math.sin(t*25)}));
T.m_time=S(1.5,.55,.82,[[.3,{aF:190,eF:10,aB:100,eB:60,lean:-14,hy:-4,head:-14,glow:1.5}],[.55,{aF:195,eF:10,aB:120,eB:20,lean:-18,hy:-6,head:-18,glow:3}],[.78,{aF:195,eF:10,aB:90,eB:0,lean:-12,hy:-4,glow:2}]]);
T.m_storm=S(1.5,.55,.82,[[.3,{aF:200,eF:10,aB:200,eB:10,lean:-16,hy:-6,head:-18,glow:2}],[.55,{aF:205,eF:10,aB:90,eB:0,lean:-20,glow:3}],[.8,{aF:100,eF:5,aB:200,eB:10,lean:-8,glow:2}]]);
T.m_cosmic=S(2.4,.72,.93,[[.25,{aF:200,eF:10,aB:200,eB:10,lean:-20,hy:-8,head:-24,glow:2}],[.55,{aF:205,eF:10,aB:205,eB:10,lean:-26,hy:-12,head:-30,glow:3.6}],[.74,{aF:100,eF:0,aB:100,eB:0,lean:20,hy:8,kF:-30,glow:4}],[.92,{aF:100,eF:0,aB:100,eB:0,lean:18,hy:6,kF:-26,glow:1}]]);
// Okçu
const drawKeys=(o)=>Object.assign({aF:92,eF:0,wF:88,aB:70,eB:30},o);
T.r_pierce=S(.9,.5,.68,[[.2,drawKeys({draw:.5,kF:-60,hy:6,lF:34,lB:-10,lean:6})],[.46,drawKeys({draw:1,kF:-60,hy:6,lF:34,lB:-10,lean:2})],[.54,drawKeys({wF:95,draw:.02,kF:-60,hy:6,lF:34,lean:-10})],[.85,drawKeys({draw:0,kF:-50,hy:5,lF:30})]]);
T.r_trap=S(1.0,.5,.66,[[.25,{hy:16,kF:-100,kB:-60,lF:70,lB:10,aF:60,eF:90,aB:50,eB:100,lean:30,head:12}],[.5,{hy:16,kF:-100,kB:-60,lF:70,lB:10,aF:40,eF:100,aB:40,eB:100,lean:34,head:14}],[.8,{hy:6,lean:10,kF:-30}]]);
T.r_ricochet=S(.7,.4,.58,[[.15,drawKeys({draw:1,lean:-3,twist:.55,lF:18,lB:-20})],[.34,drawKeys({draw:1,lean:-3,twist:.55,lF:18,lB:-20})],[.46,drawKeys({wF:94,draw:.04,twist:.5,lF:18,lB:-20})],[.7,drawKeys({draw:0,twist:.7})]]);
T.r_eagle=S(1.3,.5,.78,[[.25,{aF:150,eF:0,wF:110,aB:90,eB:30,draw:.4,lean:-14,head:-24}],[.5,{aF:152,eF:0,wF:112,aB:90,eB:30,draw:1,lean:-20,head:-30}],[.58,{aF:152,eF:0,wF:120,aB:90,eB:30,draw:.02,lean:-24,head:-34}],[.85,{aF:140,eF:0,wF:110,draw:0,lean:-14,head:-20}]]);
T.r_storm=F(1.5,.1,.9,t=>{const ph=(t*8)%1;return{aF:92,eF:0,wF:88,aB:70,eB:30+(1-ph)*60,draw:1-ph,lean:-6,lF:22,lB:-22,hx:ph*2};});
T.r_backflip=S(.9,.25,.82,[[.12,drawKeys({hy:14,kF:-70,kB:-70,lean:6,draw:.5})],[.3,drawKeys({hy:-18,lean:-50,kF:-60,kB:-50,lF:30,lB:10,draw:1})],[.5,drawKeys({hy:-22,lean:-110,kF:-80,kB:-80,draw:1,head:-10})],[.7,drawKeys({hy:-12,lean:-60,kF:-70,kB:-60,draw:1})],[.9,drawKeys({hy:8,lean:-10,kF:-40,kB:-40,draw:0})]]);
T.r_spirit=S(1.1,.62,.78,[[.2,drawKeys({draw:.4,glow:1})],[.5,drawKeys({draw:1,glow:3.2,lean:-4})],[.64,drawKeys({wF:96,draw:.02,lean:-10,glow:2})],[.85,drawKeys({draw:0,glow:.6})]]);
T.r_thorn=S(.9,.5,.68,[[.2,drawKeys({aF:80,wF:90,draw:.6,hy:10,kF:-70,lF:40,lean:14})],[.4,drawKeys({aF:80,wF:90,draw:1,hy:10,kF:-70,lF:40,lean:14})],[.52,drawKeys({aF:80,wF:96,draw:.03,hy:10,kF:-70,lF:40,lean:12})],[.8,drawKeys({draw:0,hy:6,lean:8})]]);
T.r_moon=S(1.8,.68,.84,[[.25,drawKeys({draw:.3,glow:1,hy:8,kF:-50,lF:36})],[.62,drawKeys({draw:1,glow:3,lean:-2,hy:8,kF:-50,lF:36})],[.7,drawKeys({draw:1,glow:3.6,lean:-3,hy:8,kF:-50,lF:36})],[.76,drawKeys({wF:96,draw:.02,lean:-12,glow:3.8,hy:8,kF:-50,lF:36})],[.9,drawKeys({draw:0,glow:.5,hy:6})]]);
T.r_wrath=S(2.4,.68,.92,[[.2,{hy:12,kF:-100,kB:-60,lF:60,lB:8,aF:90,eF:0,wF:88}],[.4,{hy:12,kF:-100,kB:-60,lF:60,lB:8,aF:140,eF:0,wF:100,aB:70,eB:30,draw:.6,glow:1}],[.6,{hy:10,kF:-90,kB:-60,lF:60,lB:8,aF:170,eF:0,wF:112,aB:70,eB:30,draw:1,lean:-18,head:-30,glow:3}],[.7,{hy:10,aF:172,eF:0,wF:120,draw:.02,glow:3.8,head:-34,kF:-90,kB:-60,lF:60,lB:8,lean:-20}],[.95,{hy:8,aF:150,draw:0,glow:1.5,kF:-80,kB:-50,lF:50}]]);
// Paladin
T.p_charge=S(.9,.2,.78,[[.15,{aB:60,eB:80,aF:140,eF:50,lean:20,hy:8,kF:-50,lF:30}],[.4,{aB:96,eB:6,aF:140,eF:50,lean:44,hy:12,lF:44,kF:-60,lB:-44,glow:1.5}],[.7,{aB:96,eB:6,aF:140,eF:50,lean:42,hy:12,lF:42,kF:-56,lB:-42,glow:1}]]);
T.p_lance=S(1.1,.62,.8,[[.25,{aF:200,eF:20,wF:10,aB:80,eB:60,lean:-14,glow:1.4}],[.5,{aF:205,eF:20,wF:10,aB:140,eB:90,lean:-20,hy:-6,glow:3,head:-18}],[.66,{aF:205,eF:20,aB:95,eB:0,lean:28,hx:6,lF:32,kF:-24,glow:2}],[.9,{aF:150,eF:20,aB:95,eB:0,lean:24,hx:5,lF:30,kF:-24}]]);
T.p_chain=S(1.0,.46,.74,[[.25,{aB:100,eB:10,aF:150,eF:40,lean:-4,glow:1}],[.45,{aB:96,eB:0,aF:100,eF:0,lean:14,hx:4,lF:22,glow:2.4}],[.75,{aB:96,eB:0,aF:100,eF:0,lean:12,hx:3,lF:20,glow:1.4}]]);
T.p_angel=S(1.4,.55,.88,[[.25,{aF:20,eF:10,aB:30,eB:10,hy:10,lean:20,kF:-60,kB:-40}],[.5,{aF:60,eF:0,aB:300,eB:0,hy:-4,lean:-10,head:-14,glow:2}],[.7,{aF:50,eF:0,aB:310,eB:0,hy:-6,lean:-14,head:-18,glow:3.2}],[.9,{aF:60,eF:0,aB:300,eB:0,hy:-4,lean:-8,glow:1}]]);
T.p_quake=S(1.3,.62,.78,[[.3,{aB:190,eB:30,aF:150,eF:60,lean:-12,hy:-4}],[.52,{aB:205,eB:20,aF:155,eF:60,lean:-26,hy:-10,glow:2,kF:-20}],[.62,{aB:80,eB:0,aF:150,eF:60,lean:40,hy:14,kF:-60,kB:-60,lF:30,lB:-30,glow:2.5}],[.9,{aB:80,eB:0,aF:150,eF:60,lean:36,hy:12,kF:-56,kB:-56,lF:28,lB:-28}]]);
T.p_aura=S(1.5,.4,.92,[[.25,{aF:100,eF:100,aB:100,eB:100,lean:-6,hy:-2,glow:1.2}],[.45,{aF:100,eF:70,aB:110,eB:70,lean:-8,head:-10,glow:2.4}],[.65,{aF:185,eF:30,aB:100,eB:70,lean:-12,hy:-4,glow:2.8,head:-16}],[.9,{aF:185,eF:30,aB:100,eB:70,lean:-10,hy:-3,glow:1.8,head:-12}]]);
T.p_retribution=S(1.0,.4,.82,[[.25,{aB:80,eB:70,aF:140,eF:60,lean:-4,hy:6,lF:20,kF:-30,glow:1}],[.45,{aB:96,eB:10,aF:130,eF:60,lean:10,hy:8,lF:28,kF:-30,glow:1.8}],[.8,{aB:96,eB:10,aF:130,eF:60,lean:10,hy:8,lF:28,kF:-30,glow:1.2}]]);
T.p_seal=S(1.2,.55,.78,[[.3,{hy:12,kF:-90,kB:-50,lF:60,lB:8,aF:40,eF:10,aB:140,eB:50,lean:24,head:10}],[.52,{hy:12,kF:-90,kB:-50,lF:60,lB:8,aF:15,eF:0,aB:140,eB:50,lean:30,head:12,glow:2}],[.7,{hy:12,kF:-90,kB:-50,lF:60,lB:8,aF:20,eF:0,aB:140,eB:50,lean:30,glow:3}],[.9,{hy:10,kF:-80,kB:-50,lF:50,aF:20,lean:24}]]);
T.p_oath=S(1.7,.7,.92,[[.3,{aF:120,eF:100,aB:120,eB:100,lean:-6,hy:-2,glow:1}],[.55,{aF:130,eF:110,aB:130,eB:110,lean:-8,head:-8,glow:2}],[.75,{aF:205,eF:10,aB:205,eB:10,lean:-24,hy:-8,head:-28,glow:3.6}],[.92,{aF:205,eF:10,aB:205,eB:10,lean:-20,hy:-6,head:-24,glow:2.4}]]);
T.p_judge=S(2.4,.72,.94,[[.25,{aF:205,eF:10,aB:205,eB:10,lean:-20,hy:-8,head:-24,glow:2.4}],[.55,{aF:210,eF:10,aB:210,eB:10,lean:-26,hy:-12,head:-30,glow:3.8}],[.7,{aF:215,eF:10,aB:215,eB:10,lean:-28,hy:-14,head:-32,glow:4}],[.84,{aF:100,eF:0,aB:100,eB:0,lean:22,hy:8,kF:-30,glow:1.5}],[.95,{aF:100,eF:0,aB:100,eB:0,lean:20,hy:6,kF:-26,glow:1}]]);
})(typeof window!=='undefined'?window:globalThis);
