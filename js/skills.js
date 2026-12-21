/* Saf veri: 5 sınıf x 5 skill, skill pozları, düşman ve boss pozları. Phaser'a bağlı değildir. */
(function(G){
const A=G.ANIM,{BASE,stance,mix,track,P}=A;
/* [ad, simge, açılma seviyesi, mana, bekleme sn, açıklama, sınıf, element] */
const SK={
power:['Ölümcül Hücum','💥',10,18,7,'Hedefe doğru atılır ve silahı ağır bir darbeyle indirir, sersemletir','Savaşçı','phys'],
whirl:['Kanlı Kasırga','🌀',1,22,8,'Gövdeyi döndürüp çevreye kanlı çelik fırtınası yaratır','Savaşçı','blood'],
quake:['Yer Yaran Darbe','🪨',3,30,10,'Zıplayıp yere çakılır; şok dalgası ve kaya parçaları saçar','Savaşçı','phys'],
warcry:['Öfke Uyanışı','📢',6,28,16,'Kükreyerek düşmanları sersemletir, saldırı gücünü artırır','Savaşçı','phys'],
execute:['Kızıl İnfaz','⚔',15,40,12,'Hedefe atlayıp kesin darbe indirir; zayıf düşmana çift hasar','Savaşçı','blood'],
volley3:['Fırtına Yaylımı','🏹',1,10,3.5,'Yayı hızla gerip yelpaze biçiminde üç ok atar','Okçu','phys'],
poisonarrow:['Çürüyen Ok','☠',3,18,7,'Zehirli ok; isabette çürüten zehir bulutu bırakır','Okçu','poison'],
icearrow:['Ejderha Dişi','❄',6,24,9,'Diz çöküp gerer; delip geçen, donduran dev ok','Okçu','ice'],
lightarrow:['Ruh Avcısı','👁',10,30,10,'Elektrik yüklü ok, hedeften hedefe zincirleme sıçrar','Okçu','light'],
arrowrain:['Ölüm Yağmuru','🌧',15,45,15,'Yayı göğe doğrultur; hedef bölgeye ok yağdırır','Okçu','phys'],
legion:['Ölüler Ordusu','💀',1,26,14,'Elleri göğe kaldırıp yerden iskelet savaşçılar çağırır; düşmanlara saldırırlar','Büyücü','dark'],
frostnova:['Buzul Mezarı','🧊',3,24,8,'Asayı yere vurur; buz halkası düşmanları dondurur','Büyücü','ice'],
chainbolt:['Fırtına Hükmü','🌩',6,30,7,'Elinden çıkan yıldırım hedefler arasında sıçrar','Büyücü','light'],
voidvortex:['Hiçlik Kuyusu','🌑',10,38,13,'Hedefte girdap açıp düşmanları merkeze çeker, çökertir','Büyücü','dark'],
hellstar:['Cehennem Yıldızı','☄',15,55,18,'Göğü yırtıp ateş meteorları yağdırır, lav bırakır','Büyücü','fire'],
flurry:['Hançer Dansı','🗡',1,10,3,'Çift elle art arda beş hızlı savurma','Suikastçı','phys'],
poisondagger:['Zehirli Fırtına','🧪',3,22,8,'Beş zehirli hançeri yelpaze biçiminde fırlatır; zamanla hasar ve yavaşlatma','Suikastçı','poison'],
shadowstep:['Gölge Adımı','👤',6,26,9,'Dumanda kaybolup düşmanın arkasında belirir, sırtından vurur','Suikastçı','dark'],
smokebomb:['Hayalet Suret','👻',10,30,14,'Duman perdesine bürünür: düşmanlar körleşir ve yavaşlar, sen hasarın yarısını almazsın','Suikastçı','dark'],
deathblossom:['Ruh Kapanı','🌸',15,44,14,'Düşmanlar arasında ışınlanarak geçen ölümcül bıçak dansı','Suikastçı','blood'],
smite:['Kutsal Patlama','✨',1,10,3.5,'Kutsal silahı kaldırıp ışıkla yere indirir','Paladin','holy'],
healinglight:['Kutsal Şifa','✚',10,26,12,'Diz çöküp gökten şifa ışığı çağırır, yaraları kapatır','Paladin','holy'],
holyshield:['İlahi Muhafız','🛡',3,28,15,'Kalkanı ileri vurup altın bir kubbe oluşturur','Paladin','holy'],
holyhammer:['Meleklerin Gazabı','🔨',15,32,9,'Parlayan çekici fırlatır; patlayıp sersemletir','Paladin','holy'],
judgment:['İlahi Hüküm','⚖',6,50,16,'Göğe uzanıp devasa bir kutsal ışık huzmesi indirir','Paladin','holy']};
const CLS={'Savaşçı':['whirl','quake','warcry','power','execute'],'Suikastçı':['shadowstep','poisondagger','smokebomb','flurry','deathblossom'],'Büyücü':['hellstar','frostnova','chainbolt','voidvortex','legion'],'Okçu':['arrowrain','icearrow','lightarrow','poisonarrow','volley3'],'Paladin':['smite','holyshield','judgment','healinglight','holyhammer']};
G.D.SKILLS=SK;G.D.CLS=CLS;
const smooth=x=>Math.max(0,Math.min(1,x));
/* anahtar kareli iz: ilk ve son kare silah duruşu, aradakiler kısmi poz */
const S=(dur,w,a,keys,more)=>Object.assign({dur,w,a,fn:(t,cat)=>{const s=stance(cat);return track([[0,s],...keys.map(([k,o])=>[k,P(o)]),[1,s]],t);}},more||{});
const F=(dur,w,a,f)=>({dur,w,a,fn:(t,cat)=>{const s=stance(cat),k=smooth(Math.min(t/.12,(1-t)/.12));return mix(s,P(f(t)),k);}});
const SKT={
power:S(.8,.45,.62,[[.2,{aF:200,eF:60,wF:40,aB:190,eB:60,lean:-18,hy:-3,lF:10,lB:-18}],[.42,{aF:208,eF:60,wF:40,aB:195,eB:60,lean:-22,hy:-5,lF:10,lB:-18}],[.55,{aF:95,eF:8,wF:10,aB:100,eB:10,lean:28,hy:8,lF:38,kF:-30,lB:-30}],[.78,{aF:95,eF:8,wF:10,aB:100,eB:10,lean:30,hy:9,lF:38,kF:-30,lB:-30}]]),
whirl:F(1.1,.12,.85,t=>({aF:90+t*1260,eF:5,wF:0,aB:270+t*1260,eB:5,lean:14,twist:Math.cos(t*55),lF:25,lB:-25,kF:-20,kB:-20,hy:3})),
quake:S(1.0,.62,.72,[[.15,{hy:10,lean:20,kF:-70,kB:-70,lF:35,lB:-35,aF:60,eF:50,aB:60,eB:50}],[.35,{hy:-14,aF:190,eF:30,aB:190,eB:30,lean:-10,lF:5,kF:-60,lB:-5,kB:-60}],[.55,{hy:-16,aF:195,eF:30,aB:195,eB:30,lean:-12,kF:-60,kB:-60}],[.66,{hy:14,aF:70,eF:5,aB:70,eB:5,lean:38,lF:30,kF:-50,lB:-30,kB:-20}],[.85,{hy:12,aF:70,eF:5,aB:70,eB:5,lean:34,lF:30,kF:-45,lB:-30,kB:-20}]]),
warcry:S(1.1,.4,.8,[[.2,{head:-30,lean:-14,aF:160,eF:40,aB:160,eB:40,hy:-2,lF:14,lB:-14}],[.45,{head:-40,lean:-24,aF:185,eF:10,aB:185,eB:10,hy:-6,glow:1,lF:16,lB:-16}],[.62,{head:-34,lean:-18,aF:175,eF:14,aB:175,eB:14,hy:-4,lF:16,lB:-16}],[.82,{head:-34,lean:-18,aF:175,eF:14,aB:175,eB:14,hy:-4}]]),
execute:S(1.0,.58,.66,[[.18,{lean:-10,hy:8,kF:-60,kB:-60,aF:170,eF:50,aB:150,eB:40}],[.4,{hy:-16,aF:210,eF:40,aB:200,eB:40,lean:-20,lF:10,lB:-10,kF:-90,kB:-90}],[.58,{aF:120,eF:10,aB:110,eB:10,lean:20,hy:-4,lF:20,kF:-30}],[.64,{aF:90,eF:5,aB:90,eB:5,lean:42,hy:6,lF:44,kF:-28,lB:-30,kB:-5}],[.85,{aF:90,eF:5,aB:90,eB:5,lean:42,hy:8,lF:44,kF:-28,lB:-30}]]),
volley3:S(.7,.38,.5,[[.15,{aF:92,eF:0,wF:88,aB:70,eB:30,draw:1,lean:-3,lF:18,lB:-20}],[.34,{aF:92,eF:0,wF:88,aB:70,eB:30,draw:1,lean:-5,lF:18,lB:-20}],[.46,{aF:92,eF:0,wF:94,draw:.05,lean:-9,lF:18,lB:-20}],[.7,{aF:90,eF:0,wF:90,draw:0,lF:18,lB:-20}]]),
poisonarrow:S(1.1,.62,.74,[[.2,{aF:70,eF:30,wF:70,aB:60,eB:60,head:8,lean:2}],[.5,{aF:92,eF:0,wF:88,aB:70,eB:30,draw:1,head:6,lean:-4,lF:18,lB:-20}],[.66,{aF:92,eF:0,wF:88,draw:1,head:6,lean:-6,lF:18,lB:-20}],[.74,{aF:92,eF:0,wF:96,draw:.02,lean:-10,lF:18,lB:-20}],[.9,{draw:0,aF:90,wF:90}]]),
icearrow:S(1.0,.55,.68,[[.22,{hy:12,kF:-90,kB:-60,lF:50,lB:-10,lean:6,aF:92,eF:0,wF:88,draw:.4,aB:75,eB:35}],[.5,{hy:12,kF:-90,kB:-60,lF:50,lB:-10,lean:2,aF:92,eF:0,wF:88,draw:1,aB:75,eB:35}],[.62,{hy:12,kF:-90,kB:-60,lF:50,lB:-10,lean:-4,aF:92,eF:0,wF:95,draw:.02}],[.85,{hy:10,kF:-85,kB:-55,lF:48,lB:-10,aF:90,wF:90,draw:0}]]),
lightarrow:S(.9,.5,.65,[[.18,{aF:150,eF:30,wF:60,aB:140,eB:50,lean:-12,hy:-3,glow:1}],[.4,{aF:100,eF:0,wF:80,aB:70,eB:30,draw:1,lean:-6,lF:20,lB:-22,glow:2}],[.52,{aF:92,eF:0,wF:96,draw:.02,lean:-12,lF:20,lB:-22}],[.78,{aF:90,wF:90,draw:0,lean:-6}]]),
arrowrain:S(1.4,.6,.72,[[.25,{aF:130,eF:0,wF:110,aB:80,eB:40,draw:.2,lean:-14,head:-16,lF:12,lB:-16}],[.55,{aF:132,eF:0,wF:112,aB:70,eB:40,draw:1,lean:-20,head:-22,lF:12,lB:-16}],[.66,{aF:132,eF:0,wF:120,draw:.02,lean:-24,head:-24}],[.85,{aF:120,eF:0,wF:110,draw:0,lean:-14,head:-14}]]),
legion:S(1.0,.48,.62,[[.22,{aF:170,eF:20,aB:170,eB:20,lean:-8,hy:-4,head:-10,glow:1.4}],[.44,{aF:178,eF:15,aB:178,eB:15,lean:-12,hy:-7,head:-16,glow:2.6}],[.58,{aF:80,eF:25,aB:80,eB:25,lean:22,hy:9,kF:-26,glow:1.2}],[.85,{aF:80,eF:25,aB:80,eB:25,lean:18,hy:7}]]),
frostnova:S(.9,.46,.62,[[.22,{aF:185,eF:20,wF:0,aB:150,eB:40,lean:-14,hy:-4,glow:1}],[.4,{aF:190,eF:20,wF:0,aB:155,eB:40,lean:-18,hy:-6,glow:1.5}],[.52,{aF:60,eF:5,wF:20,aB:70,eB:20,lean:30,hy:9,kF:-45,lF:30,glow:2}],[.8,{aF:60,eF:5,wF:20,aB:70,eB:20,lean:28,hy:9,kF:-45,lF:28,glow:.5}]]),
chainbolt:{dur:1.0,w:.3,a:.7,fn:(t,cat)=>{const s=stance(cat),k=smooth(Math.min(t/.25,(1-t)/.25)),j=Math.sin(t*95)*4*k;return mix(s,P({aF:96,eF:0,wF:60,aB:120+j,eB:20,lean:12,hx:4,glow:2.2,lF:22,kF:-16,lB:-20,head:j*.6}),k);}},
voidvortex:S(1.4,.3,.85,[[.2,{aF:175,eF:10,wF:0,aB:20,eB:60,lean:-6,hy:-3,glow:1}],[.5,{aF:185,eF:10,wF:0,aB:30,eB:50,lean:-12,hy:-6,glow:2,head:-10,hx:-2}],[.8,{aF:188,eF:10,wF:0,aB:35,eB:45,lean:-14,hy:-7,glow:2.8,head:-12}],[.92,{aF:120,eF:10,wF:30,aB:60,eB:20,lean:12,glow:1}]]),
hellstar:S(1.6,.5,.82,[[.28,{aF:195,eF:10,aB:195,eB:10,lean:-20,hy:-6,head:-22,glow:1.5}],[.6,{aF:198,eF:10,aB:198,eB:10,lean:-24,hy:-8,head:-26,glow:3}],[.82,{aF:196,eF:10,aB:196,eB:10,lean:-22,hy:-8,head:-24,glow:3}],[.92,{aF:110,eF:10,aB:110,eB:10,lean:14,glow:1}]]),
flurry:F(.8,.12,.85,t=>{const n=5,ph=(t*n)%1,side=Math.floor(t*n)%2,e=Math.sin(ph*Math.PI),f=side?0:1;return{aF:30+f*e*65,eF:80-f*e*75,wF:20,aB:30+(1-f)*e*65,eB:80-(1-f)*e*75,lean:16+e*6,hx:e*3,lF:22,kF:-18,lB:-24,kB:-18,twist:1+(f?.15:-.15)*e};}),
poisondagger:S(.7,.4,.55,[[.22,{aF:170,eF:70,wF:0,aB:-30,eB:40,lean:-12,twist:.7}],[.36,{aF:175,eF:70,wF:0,aB:-34,eB:40,lean:-14,twist:.65}],[.48,{aF:95,eF:0,wF:0,lean:20,hx:5,lF:30,kF:-20,lB:-26}],[.75,{aF:95,eF:0,wF:0,lean:18,hx:4,lF:28,kF:-20,lB:-24}]]),
shadowstep:S(.95,.55,.7,[[.18,{lean:48,hy:12,head:20,kF:-70,kB:-70,aF:60,eF:90,aB:50,eB:90}],[.34,{lean:60,hy:18,head:26,kF:-90,kB:-90,aF:50,eF:100,aB:40,eB:100}],[.58,{aF:130,eF:10,aB:-20,lean:-10,hy:-2,lF:30}],[.66,{aF:100,eF:5,aB:-20,lean:30,lF:34,kF:-22,lB:-28}],[.85,{aF:100,eF:5,aB:-20,lean:26,lF:32,kF:-22,lB:-26}]]),
smokebomb:S(.7,.4,.55,[[.2,{aF:170,eF:40,aB:50,eB:40,lean:-14}],[.32,{aF:175,eF:40,aB:50,eB:40,lean:-16}],[.46,{aF:90,eF:20,aB:50,eB:40,lean:18,lF:26,kF:-20,lB:-22}],[.75,{aF:90,eF:20,lean:14}]]),
deathblossom:F(1.2,.1,.95,t=>{const a=t*1440;return{aF:90+Math.sin(a*.0175)*70,eF:10,wF:0,aB:270+Math.cos(a*.0175)*70,eB:10,lean:26,hy:4,twist:Math.cos(t*70),lF:30,kF:-30,lB:-30,kB:-20,head:Math.sin(t*40)*6};}),
smite:S(.85,.48,.64,[[.22,{aF:195,eF:30,wF:20,lean:-14,hy:-4,glow:1,aB:140,eB:60}],[.4,{aF:205,eF:30,wF:20,lean:-18,hy:-6,glow:2,aB:145,eB:60}],[.52,{aF:100,eF:5,wF:20,lean:24,hy:6,lF:34,kF:-25,lB:-26,glow:2}],[.78,{aF:100,eF:5,wF:20,lean:24,hy:6,lF:34,kF:-25,lB:-26,glow:.5}]]),
healinglight:S(1.3,.4,.8,[[.3,{hy:14,kF:-100,kB:-60,lF:70,lB:10,aF:170,eF:20,aB:170,eB:20,head:-18,lean:-6,glow:1}],[.6,{hy:14,kF:-100,kB:-60,lF:70,lB:10,aF:178,eF:15,aB:178,eB:15,head:-22,lean:-8,glow:2.4}],[.85,{hy:10,kF:-90,kB:-55,lF:60,lB:8,aF:160,eF:20,aB:160,eB:20,head:-12,glow:1}]]),
holyshield:S(.8,.35,.7,[[.2,{aB:60,eB:80,aF:140,eF:50,lean:-6,lF:12}],[.38,{aB:96,eB:6,aF:140,eF:50,lean:16,hx:4,lF:30,kF:-20,lB:-26,glow:1}],[.7,{aB:96,eB:6,aF:140,eF:50,lean:16,hx:4,lF:30,kF:-20,lB:-26,glow:1.5}]]),
holyhammer:S(.75,.4,.55,[[.22,{aF:200,eF:70,wF:0,aB:20,lean:-18,hy:-3,twist:.8,glow:1}],[.34,{aF:205,eF:70,wF:0,aB:20,lean:-20,hy:-4,twist:.75,glow:1.5}],[.46,{aF:100,eF:5,wF:0,lean:24,hx:5,lF:32,kF:-22,lB:-26}],[.7,{aF:100,eF:5,wF:0,lean:22,hx:4,lF:30,kF:-22,lB:-24}]]),
judgment:S(1.7,.7,.9,[[.28,{aF:200,eF:10,wF:0,aB:200,eB:10,lean:-16,hy:-6,head:-20,glow:2}],[.55,{aF:204,eF:10,aB:204,eB:10,lean:-20,hy:-8,head:-24,glow:3}],[.7,{aF:204,eF:10,aB:204,eB:10,lean:-22,hy:-8,head:-24,glow:3.4}],[.8,{aF:105,eF:5,aB:105,eB:5,lean:20,hy:6,lF:30,kF:-24,glow:1}],[.92,{aF:105,eF:5,aB:105,eB:5,lean:18,hy:5,lF:28,kF:-22}]])};
A.SKT=SKT;
/* ---------- düşman ve boss pozları ---------- */
const bossFn=keys=>(t,cat)=>{const s=stance(cat);return track([[0,s],...keys.map(([k,o])=>[k,P(o)]),[1,s]],t);};
const BOSS={
slam:{dur:1.2,at:.62,fn:bossFn([[.15,{hy:-2,lean:-8,aF:150,eF:40,aB:150,eB:40}],[.4,{aF:200,eF:50,aB:195,eB:50,lean:-24,hy:-8,head:-14,lF:12,lB:-20}],[.58,{aF:205,eF:50,aB:198,eB:50,lean:-26,hy:-9,head:-14}],[.66,{aF:95,eF:5,aB:95,eB:5,lean:44,hy:14,head:16,lF:42,kF:-60,lB:-30,kB:-14}],[.85,{aF:95,eF:5,aB:95,eB:5,lean:44,hy:14,head:16,lF:42,kF:-60,lB:-30}]])},
meteor:{dur:1.5,at:.55,fn:bossFn([[.35,{aF:195,eF:10,aB:195,eB:10,lean:-20,hy:-10,head:-26,glow:2,wing:1}],[.58,{aF:198,eF:10,aB:198,eB:10,lean:-22,hy:-12,head:-28,glow:3,wing:1}],[.8,{aF:120,eF:10,aB:120,eB:10,lean:10,glow:1,wing:.2}]])},
volley:{dur:1.0,at:.5,fn:bossFn([[.3,{aF:150,eF:30,aB:60,eB:50,lean:-10,twist:.7}],[.52,{aF:90,eF:5,aB:100,eB:5,lean:18,hx:6,twist:1.1}],[.78,{aF:70,eF:5,aB:80,eB:5,lean:14}]])},
nova:{dur:1.1,at:.6,fn:bossFn([[.35,{hy:16,lean:30,aF:30,eF:90,aB:30,eB:90,kF:-70,kB:-70,lF:40,lB:-40,wing:-.6}],[.62,{hy:-12,aF:130,eF:5,aB:130,eB:5,lean:-8,head:-12,wing:1,glow:3}],[.85,{hy:-8,aF:120,eF:5,aB:120,eB:5,lean:-6,wing:.6,glow:1}]])},
breath:{dur:1.4,at:.5,fn:bossFn([[.3,{head:-30,lean:-24,aF:30,eF:50,aB:30,eB:50,hy:-4,wing:.6}],[.48,{head:-36,lean:-28,aF:30,eF:50,aB:30,eB:50,hy:-6,wing:.8}],[.56,{head:20,lean:30,hy:6,aF:70,eF:20,aB:70,eB:20,wing:1,lF:30,kF:-30}],[.85,{head:18,lean:28,hy:6,aF:70,eF:20,aB:70,eB:20,wing:.8,lF:30,kF:-30}]])},
charge:{dur:.9,at:.55,fn:bossFn([[.3,{lean:40,hy:12,aF:60,eF:40,aB:-30,eB:40,lF:30,kF:-60,lB:-30,kB:-30}],[.6,{lean:44,hy:14,aF:60,eF:40,aB:-30,eB:40,lF:34,kF:-64,lB:-34,kB:-34}]])},
spin:{dur:1.3,at:.2,fn:(t,cat)=>{const s=stance(cat),k=smooth(Math.min(t/.15,(1-t)/.15));return mix(s,P({aF:90+t*1500,eF:5,aB:270+t*1500,eB:5,lean:14,twist:Math.cos(t*60),lF:25,lB:-25,kF:-20,kB:-20,wing:Math.sin(t*30)}),k);}},
teleport:{dur:.9,at:.45,fn:bossFn([[.3,{hy:14,lean:36,head:18,aF:60,eF:90,aB:50,eB:90,kF:-70,kB:-70}],[.5,{hy:16,lean:40,head:20,aF:50,eF:100,aB:40,eB:100,kF:-80,kB:-80}],[.8,{aF:110,eF:10,aB:110,eB:10,lean:10}]])},
summon:{dur:1.2,at:.5,fn:bossFn([[.3,{aF:170,eF:20,aB:170,eB:20,hy:-6,lean:-10,glow:2}],[.5,{aF:178,eF:20,aB:178,eB:20,hy:-8,lean:-12,glow:2.6}],[.58,{hy:10,aF:70,eF:40,aB:70,eB:40,lean:20,kF:-40,glow:1}],[.85,{hy:8,aF:70,eF:40,aB:70,eB:40,lean:18,kF:-36}]])},
ult:{dur:2.4,at:.64,fn:bossFn([[.3,{hy:18,aF:20,eF:90,aB:20,eB:90,lean:30,kF:-80,kB:-80,wing:-1}],[.5,{hy:-6,aF:160,eF:10,aB:160,eB:10,lean:-10,head:-20,wing:.6,glow:2}],[.62,{hy:-18,aF:200,eF:10,aB:200,eB:10,lean:-24,head:-30,wing:1,glow:3.4}],[.72,{hy:16,aF:90,eF:5,aB:90,eB:5,lean:46,head:16,glow:1}],[.9,{hy:14,aF:90,eF:5,aB:90,eB:5,lean:44,head:14}]])},
phase:{dur:1.8,at:.5,fn:bossFn([[.3,{lean:-30,head:-40,aF:20,eF:90,aB:20,eB:90,hy:6}],[.55,{lean:-10,head:-44,aF:150,eF:5,aB:150,eB:5,hy:-6,wing:1,glow:3}],[.85,{lean:-8,head:-40,aF:150,eF:5,aB:150,eB:5,hy:-6,wing:1,glow:2}]])},
roar:{dur:1.0,at:.45,fn:bossFn([[.35,{head:-40,lean:-20,aF:140,eF:10,aB:140,eB:10,hy:-4}],[.7,{head:-38,lean:-18,aF:140,eF:10,aB:140,eB:10,hy:-4}]])},
stagger:{dur:1.1,at:.5,fn:bossFn([[.2,{lean:-30,head:-30,aF:-40,aB:-60,hx:-8,kF:-40,hy:10}],[.6,{lean:-8,head:22,hy:14,kF:-60,kB:-50,aF:20,aB:20}],[.85,{lean:4,head:10,hy:8}]])}};
A.BOSS=BOSS;
const IDX=['idle','walk','attack','hit','death','roar','charge','stagger','enrage','phase','ult'];
function mobAttack(ai,cat,t){const L=A.ATTACKS;
  const sw=(k,v)=>A.pose('attack',k,t,v||0);
  if(ai==='berserk'||ai==='boss')return A.pose('heavy','sword',t,0);
  if(ai==='mage'||ai==='summoner'||ai==='healer')return A.pose('attack','staff',t,0);
  if(ai==='ranged')return A.pose('attack',cat==='xbow'?'xbow':'bow',t,0);
  if(ai==='poison'||ai==='bomber')return A.pose('skill',cat,t,'poisondagger');
  if(ai==='assassin')return A.pose('attack','dagger',t,0);
  if(ai==='shield'){const s=stance(cat);return track([[0,s],[.3,P({aB:60,eB:80,aF:150,eF:50,lean:-6})],[.55,P({aB:96,eB:6,lean:20,hx:6,lF:30,kF:-20,lB:-26,aF:140,eF:50})],[.8,P({aB:96,eB:6,lean:18,hx:5,aF:140,eF:50})],[1,s]],t);}
  if(ai==='commander')return A.pose('attack','great',t,0);
  return A.pose('attack',cat,t,0);}
/* ırk karakteri: iskelet sert ve kare kare, goblin kamburlaşır, ork ağır, iblis kanat çırpar */
function mobPose(anim,t,o){
  const cat=o.cat,race=o.race,ai=o.ai;let p;
  if(race==='skeleton')t=Math.round(t*5)/5;
  if(o.boss&&BOSS[anim])p=BOSS[anim].fn(t,cat);
  else if(anim==='idle'){p=A.pose('idle',cat,t*2.618,0);if(o.boss){p.hy*=2.4;p.lean+=Math.sin(t*6.283)*2;p.aF+=Math.sin(t*6.283)*3;}}
  else if(anim==='enrage'){const s=Math.sin(t*6.283*2);p=A.pose('idle',cat,t*2.618,0);Object.assign(p,{lean:p.lean+6,hy:p.hy+Math.abs(s)*3,aF:s>0?130:60,eF:s>0?60:90,aB:s>0?60:130,eB:s>0?90:60,head:-8});}
  else if(anim==='walk')p=A.pose(o.boss?'walk':'walk',cat,t*.838,0);
  else if(anim==='charge'){p=A.pose('run',cat,t*.546,0);p.lean+=18;p.hy+=3;}
  else if(anim==='roar'){p=BOSS.roar.fn(t,cat);}
  else if(anim==='stagger')p=BOSS.stagger.fn(t,cat);
  else if(anim==='attack')p=mobAttack(ai,cat,t);
  else p=A.pose(anim,cat,t,0);
  p=Object.assign({},p);
  if(race==='goblin'){p.lean+=7;p.hy+=2;p.head+=6;}
  else if(race==='ork'){p.lean=p.lean*1.25+3;p.hy+=anim==='idle'?1:0;p.lF+=3;p.lB-=3;}
  else if(race==='elf'){p.lean-=3;p.twist=(p.twist||1)*.97;}
  else if(race==='zombie'){p.lean+=14;p.head+=14;if(anim!=='attack'&&anim!=='death'){Object.assign(p,{aB:80,eB:5,aF:72,eF:8});}}
  if(race==='demon'||race==='dragon'){if(anim==='idle'||anim==='walk'||anim==='charge')p.wing=Math.sin(t*6.283*(anim==='idle'?1:2))*.7;else if(!o.boss||!BOSS[anim])p.wing=anim==='attack'?(t<.5?1:-.3):.5;}
  return p;}
A.mobPose=mobPose;A.MOBANIMS=IDX;
})(typeof window!=='undefined'?window:globalThis);
