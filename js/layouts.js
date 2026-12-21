/* Haritaya özgü, kompoze edilmiş nesne yerleşimleri (rastgele serpiştirme yok).
   Her harita: köşelerde/kenarlarda mantıklı "bölgeler" (kamp, koru, sıra, avenü, havuz); merkez savaş alanı boş kalır. */
(function(){
const J=(sr,a)=>(sr()-.5)*2*a;
window.LAYOUT={
build(tier,c){
  const {N,B,place,sr,dec,keep,arena}=c,M=N/2,lo=B+1.3,hi=N-B-1.3,put=[];
  const ok=(x,y,r)=>x>=lo&&x<=hi&&y>=lo&&y<=hi&&!keep.some(q=>Math.hypot(x-q[0],y-q[1])<q[2])&&!put.some(q=>Math.hypot(x-q.x,y-q.y)<q.r+r+.5);
  const FL=window.PROPS.FLAT,R=window.PROPS.R;
  const add=(x,y,k,sc,solid)=>{if(k==='lava'&&false)return;const r=(R[k]||0)*(sc||1);
    if(FL[k]){if(x<lo||x>hi||y<lo||y>hi||keep.some(q=>Math.hypot(x-q[0],y-q[1])<q[2]+1.5))return;place(x,y,k,false,sc||1);return;}
    if(!ok(x,y,r))return;put.push({x,y,r});place(x,y,k,solid!==false,sc||1);};
  const grove=(cx,cy,n,rad,kinds,sc)=>{for(let i=0;i<n;i++){const a=i*2.399,d=rad*Math.sqrt((i+.5)/n);add(cx+Math.cos(a)*d+J(sr,.5),cy+Math.sin(a)*d+J(sr,.5),kinds[i%kinds.length],(sc||1)*(.95+sr()*.25));}};
  const row=(x1,y1,x2,y2,step,kinds,jit)=>{const L=Math.hypot(x2-x1,y2-y1),n=Math.max(1,Math.floor(L/step));for(let i=0;i<=n;i++){const t=i/n;add(x1+(x2-x1)*t+J(sr,jit||.12),y1+(y2-y1)*t+J(sr,jit||.12),kinds[i%kinds.length],1);}};
  const ring=(cx,cy,r,n,kinds,a0)=>{for(let i=0;i<n;i++){const a=(a0||0)+i/n*6.283;add(cx+Math.cos(a)*r,cy+Math.sin(a)*r,kinds[i%kinds.length],1);}};
  const at=(x,y,k,sc)=>add(x,y,k,sc||1);
  const [big,mid,low]=dec;
  const Q=[[11,11],[37,11],[11,37],[37,37]];
  switch(tier){
  case 0:{ // YEŞİLVADİ: goblin kampları, meşe korusu, çiçekli çayır, gölet
    at(10,11,'pond',1);at(10.5,12.5,'flowers');at(14,9,'flowers');
    grove(9,22,7,3.2,[big,big,mid]);grove(38,9,8,3.6,[big,mid,big]);
    at(36,34,'tent');at(39.5,31.5,'tent');at(33,38,'tent');at(37.5,36.8,'campfire');at(34.5,34.3,'logs');at(40,36,'crate');at(41,34.2,'barrel');at(35,31.2,'barrel');at(38.5,39.5,'totem');
    at(12,38,'tent');at(8.6,35,'tent');at(10.5,35.2,'campfire');at(14.5,36.5,'crate');at(13,41,'oresack'==='x'?'crate':'barrel');at(8,40,'totem');
    row(16,41,30,41,3.6,[big,mid]);at(24,13,'flowers');at(29,10,'flowers');at(18,14,'bush');at(31,13,'bush');at(40,22,'bush');at(40,26,'bush');
    break;}
  case 1:{ // KARADAMAR: maden rayları, vagon, destek direkleri, kristal damarları
    row(5,24,43,24,3.4,['railsX']);   // ana ray hattı (yatay)
    row(11,6,11,24,3.4,['railsY']);row(37,24,37,42,3.4,['railsY']);
    at(14.5,22,'cart');at(32,26,'cart');at(37,15,'cart');
    row(7,21,7,10,3.2,['minepost','oresack']);row(41,27,41,38,3.2,['minepost','oresack']);
    at(18,21.3,'minepost');at(30,21.3,'minepost');at(18,26.8,'lantern');at(30,26.8,'lantern');
    grove(10,38,6,3,[big,mid,big]);grove(38,10,6,3,[big,mid,big]);grove(8,30,4,2,[big,low]);grove(40,18,4,2,[big,low]);
    at(13,13,'oresack');at(14.5,12,'oresack');at(35,36,'oresack');at(33.5,38,'crate');at(24,40,'lantern');at(24,8,'lantern');
    break;}
  case 2:{ // KANLIBOZKIR: savaş kampı, barikat hatları, sancaklar, silah rafları
    row(9,15,18,15,3.4,['barricadeX']);row(30,33,39,33,3.4,['barricadeX']);
    row(9,9,9,19,3.8,[big,'bones',big]);row(39,29,39,39,3.8,[big,'bones',big]);
    at(37,11,'tent');at(33.5,9.5,'tent');at(40,14.5,'tent');at(36,13.5,'campfire');at(34,12.8,'logs');at(38.5,9,'weaponrack');at(40,11.5,'crate');
    at(11,36,'tent');at(14.5,38,'tent');at(8.5,39,'tent');at(11.5,38.5,'campfire');at(14,34,'weaponrack');at(9,33,'barrel');
    row(10,24,10,28,2.4,[mid]);row(38,20,38,24,2.4,[mid]);
    at(24,10,'totem');at(24,38,'totem');at(15,27,'bones');at(33,21,'bones');at(36,38,'bones');at(12,14,'bones');
    break;}
  case 3:{ // KÜLKAPANI: sütun/mangal koridoru, yıkık duvarlar, lav havuzları, sunak
    row(13,8,13,40,4.4,[big,mid]);row(35,8,35,40,4.4,[big,mid]);
    row(13,16,19,16,3.4,['wallX']);row(29,32,35,32,3.4,['wallX']);
    at(24,8,'altar');at(21.5,8.5,'brazier');at(26.5,8.5,'brazier');at(24,40,'altar');at(21.5,39.5,'brazier');at(26.5,39.5,'brazier');
    at(8,12,'lava',1.5);at(40,36,'lava',1.5);at(7.5,34,'lava');at(41,13,'lava');
    at(17,33,'fallencol');at(31,15,'fallencol');at(9,24,'mound');at(39,24,'mound');
    break;}
  case 4:{ // AYIŞIĞI: gümüş koruluk, ortası ay tapınağı, menhir çemberi, ay gölü
    at(10,38,'pond',1);at(12,36.5,'flowers');at(14,40,'flowers');
    ring(37,11,4.2,7,['menhir'],0.3);at(37,11,'altar');ring(37,11,2,5,['mushroom'],.6);
    grove(10,10,9,3.6,[big,big,mid]);grove(38,38,9,3.6,[big,mid,big]);grove(8,24,5,2.4,[big,mid]);grove(40,24,5,2.4,[big,mid]);
    at(24,41,'shrine');at(21,40,'mushroom');at(27,40.5,'mushroom');at(23,9,'flowers');at(29,10,'flowers');at(17,13,'flowers');
    break;}
  case 5:{ // DONMUŞ: çam ormanı, buz kristali kümeleri, donmuş göl, kar yığınları, fenerler
    at(37,37,'pond',1.2);at(34.5,39.5,'icespike');
    grove(10,11,12,4.2,['pine','pine',mid]);grove(38,12,9,3.4,['pine',mid]);grove(10,37,8,3.4,['pine',mid]);
    grove(40,24,4,2,[low,'icespike']);grove(8,24,4,2,[low,'icespike']);
    at(24,9,'icespike');at(22.5,10,'icespike');at(25.5,8.7,'icespike');at(24,40,'icespike');at(22.4,39,'icespike');
    row(20,41,28,41,4,['lantern']);at(15,24,'mound');at(33,23,'mound');at(18,36,'mound');at(30,14,'mound');
    at(14,31,'logs');at(31,33,'crate');at(32.8,34.6,'barrel');
    break;}
  case 6:{ // GÖLGE: ölü ağaç kümeleri, düzenli mezarlık, lahitler, hayalet gölü
    for(let r=0;r<3;r++)row(8,32+r*3.2,18,32+r*3.2,2.8,['grave','grave',low]);
    row(34,8,34,17,3,['grave',low]);row(37.5,8,37.5,17,3,['grave',low]);
    at(9.5,40,'coffin');at(13,40.5,'coffin');at(16.5,40,'coffin');at(40,28,'coffin');at(40,32,'coffin');
    grove(38,38,9,3.6,[big,big,mid]);grove(10,10,8,3.4,[big,mid]);grove(24,8,5,2.6,[big,mid]);
    at(40,20,'pond',1);at(38,21.5,'mushroom');at(28,41,'mushroom');at(30.5,40.5,'mushroom');at(8,22,'mushroom');at(9.5,24,'lantern');
    break;}
  case 7:{ // KIZIL UÇURUM: lav havuzları, boynuz kapıları, kemik yığınları, kafesler, sunak
    at(9,9,'lava',1.6);at(39,39,'lava',1.6);at(10,38,'lava');at(38,10,'lava');
    at(10,26,'horn');at(10,22,'horn');at(38,26,'horn');at(38,22,'horn');at(21,10,'horn');at(27,10,'horn');at(21,38,'horn');at(27,38,'horn');
    at(14,32,'cage');at(16.5,33.5,'cage');at(33,15,'cage');at(31,13.5,'cage');
    at(13,15,'bones');at(14.6,13.6,'bones');at(34,35,'bones');at(32.5,36.8,'bones');at(9,32,'bones');at(40,16,'bones');
    at(24,6,'altar');at(24,42,'altar');at(14,14,'mound');
    break;}
  case 8:{ // UNUTULMUŞ KRALLIK: sütun avenüsü, heykeller, yıkık duvar, devrik sütun, yansıma havuzu
    row(11,6,11,42,4.2,[big,'statue'==='x'?mid:mid]);row(37,6,37,42,4.2,[big,mid]);
    row(15,10,21,10,3.4,['wallX']);row(27,38,33,38,3.4,['wallX']);
    at(18,40,'fallencol');at(30,8,'fallencol');at(24,6,'obelisk');at(24,42,'obelisk');
    at(6,24,'obelisk');at(42,24,'obelisk');at(14,20,'mound');at(34,28,'mound');
    at(8,10,'pond',.9);at(40,38,'pond',.9);at(8,38,'mound');at(40,10,'mound');
    break;}
  default:{ // BARRINGSTON: obelisk çemberi, mangallar, taht, kristaller, boşluk havuzu
    ring(M,M,16.5,8,['obelisk'],.4);ring(M,M,16.5,8,['brazier'],.4+.39);
    at(M,6,'throne');at(M-3,6.8,'crystal');at(M+3,6.8,'crystal');at(M-5.2,6.5,'brazier');at(M+5.2,6.5,'brazier');
    at(9,9,'pond',1.2);at(39,39,'pond',1.2);at(9,39,'altar');at(39,9,'altar');
    grove(12,24,4,1.8,['crystal',big]);grove(36,24,4,1.8,['crystal',big]);at(24,41,'altar');
  }}
}};
})();
