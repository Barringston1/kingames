/* Sınıf amblemleri ve portreleri: tamamı kodla çizilir (dış görsel yok). */
(function(G){
const TAU=Math.PI*2;
function glow(x,cx,cy,r,c0){const g=x.createRadialGradient(cx,cy,2,cx,cy,r);g.addColorStop(0,c0+'cc');g.addColorStop(.5,c0+'44');g.addColorStop(1,c0+'00');x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2);}
function poly(x,p,fill,stroke,lw){x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();if(fill){x.fillStyle=fill;x.fill();}if(stroke){x.lineWidth=lw||2;x.strokeStyle=stroke;x.stroke();}}
function blade(x,len,w,steel,edge){const g=x.createLinearGradient(-w,0,w,0);g.addColorStop(0,edge);g.addColorStop(.5,steel);g.addColorStop(1,edge);poly(x,[0,-len,w,-len*.8,w*.8,0,-w*.8,0,-w,-len*.8],g,'#1a1a22',1.5);x.strokeStyle='#ffffff55';x.lineWidth=1;x.beginPath();x.moveTo(0,-len*.95);x.lineTo(0,-4);x.stroke();}
function flame(x,cx,cy,r,col1,col2,n,t){for(let i=0;i<n;i++){const a=i/n*TAU+t,rr=r*(.8+.25*Math.sin(i*2.3+t*3)),px=cx+Math.cos(a)*rr,py=cy+Math.sin(a)*rr;x.save();x.translate(px,py);x.rotate(a+Math.PI/2);const g=x.createLinearGradient(0,0,0,-r*.5);g.addColorStop(0,col1);g.addColorStop(1,col2+'00');x.fillStyle=g;x.beginPath();x.moveTo(-r*.12,0);x.quadraticCurveTo(0,-r*.7,r*.12,0);x.closePath();x.fill();x.restore();}}
const PAINT={
 warrior(x,s){const c=s/2;glow(x,c,c,s*.5,'#ff3020');flame(x,c,c,s*.36,'#ff5a20','#ffd23f',14,0);
   for(const sg of[-1,1]){x.save();x.translate(c,c);x.rotate(sg*.6);x.strokeStyle='#5a3a22';x.lineWidth=s*.04;x.lineCap='round';x.beginPath();x.moveTo(0,s*.36);x.lineTo(0,-s*.34);x.stroke();
     poly(x,[0,-s*.32,sg*s*.2,-s*.4,sg*s*.22,-s*.16,0,-s*.2],'#c9ced8','#6c7080',2);x.restore();}
   x.fillStyle='#8a1a1a';x.beginPath();x.arc(c,c,s*.07,0,TAU);x.fill();x.strokeStyle='#e0b050';x.lineWidth=2;x.stroke();},
 assassin(x,s){const c=s/2;glow(x,c,c,s*.5,'#9a40ff');for(let i=0;i<9;i++){x.fillStyle='rgba(120,60,200,.18)';x.beginPath();x.arc(c+Math.cos(i*2.1)*s*.25,c+Math.sin(i*1.7)*s*.22,s*.09,0,TAU);x.fill();}
   x.save();x.fillStyle='#d9c8ff';x.shadowColor='#9a40ff';x.shadowBlur=s*.08;x.beginPath();x.arc(c,c,s*.3,0,TAU);x.fill();x.globalCompositeOperation='destination-out';x.beginPath();x.arc(c+s*.12,c-s*.04,s*.27,0,TAU);x.fill();x.restore();},
 mage(x,s){const c=s/2;glow(x,c,c*.8,s*.45,'#6a50ff');glow(x,c,c*.7,s*.3,'#40b0ff');x.save();x.translate(c,s*.92);x.rotate(.18);x.strokeStyle='#5a3a22';x.lineWidth=s*.04;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.lineTo(0,-s*.62);x.stroke();
   x.strokeStyle='#caa050';x.lineWidth=s*.02;x.beginPath();x.moveTo(-s*.06,-s*.56);x.quadraticCurveTo(-s*.1,-s*.7,0,-s*.74);x.quadraticCurveTo(s*.1,-s*.7,s*.06,-s*.56);x.stroke();
   const g=x.createRadialGradient(0,-s*.66,1,0,-s*.66,s*.08);g.addColorStop(0,'#fff');g.addColorStop(.5,'#9a70ff');g.addColorStop(1,'#3060ff');x.fillStyle=g;x.beginPath();x.arc(0,-s*.66,s*.07,0,TAU);x.fill();x.restore();
   for(let i=0;i<12;i++){const a=i/12*TAU;x.fillStyle=i%2?'#7a5aff':'#40b0ff';x.beginPath();x.arc(c+Math.cos(a)*s*.3+s*.04,s*.34+Math.sin(a)*s*.2,s*.015+i%3*.004*s,0,TAU);x.fill();}},
 archer(x,s){const c=s/2;glow(x,c,c,s*.5,'#40e060');x.save();x.translate(c,c);x.strokeStyle='#6a4a28';x.lineWidth=s*.045;x.lineCap='round';x.beginPath();x.arc(-s*.05,0,s*.34,-1.15,1.15);x.stroke();
   x.strokeStyle='#caa050';x.lineWidth=s*.012;x.beginPath();x.arc(-s*.05,0,s*.34,-1.15,-1.05);x.stroke();const bx=-s*.05+Math.cos(1.15)*s*.34,by=Math.sin(1.15)*s*.34;
   x.strokeStyle='#e8e8d0';x.lineWidth=1.5;x.beginPath();x.moveTo(bx,-by);x.lineTo(-s*.2,0);x.lineTo(bx,by);x.stroke();
   x.strokeStyle='#ddd';x.lineWidth=s*.014;x.beginPath();x.moveTo(-s*.22,0);x.lineTo(s*.36,0);x.stroke();poly(x,[s*.36,-s*.03,s*.44,0,s*.36,s*.03],'#c8d0d8');poly(x,[-s*.22,0,-s*.28,-s*.04,-s*.18,0,-s*.28,s*.04],'#4fbf4a');x.restore();
   x.strokeStyle='#60ff80aa';x.lineWidth=2;x.beginPath();x.arc(c,c,s*.43,0.3,2.8);x.stroke();},
 paladin(x,s){const c=s/2;glow(x,c,c,s*.52,'#ffd23f');for(let i=0;i<16;i++){const a=i/16*TAU;x.strokeStyle='rgba(255,230,140,.35)';x.lineWidth=2;x.beginPath();x.moveTo(c+Math.cos(a)*s*.3,c+Math.sin(a)*s*.3);x.lineTo(c+Math.cos(a)*s*.48,c+Math.sin(a)*s*.48);x.stroke();}
   x.save();x.translate(c,c*1.02);poly(x,[-s*.2,-s*.2,s*.2,-s*.2,s*.2,s*.04,0,s*.28,-s*.2,s*.04],'#e8e0c0','#b08a30',3);poly(x,[-s*.14,-s*.14,s*.14,-s*.14,s*.14,s*.03,0,s*.2,-s*.14,s*.03],'#d8b84a');x.fillStyle='#fff6c0';x.fillRect(-s*.02,-s*.12,s*.04,s*.28);x.fillRect(-s*.09,-s*.05,s*.18,s*.04);x.restore();
   }
};
function emblem(id,size){const c=document.createElement('canvas');c.width=c.height=size||96;PAINT[id](c.getContext('2d'),c.width);return c;}
/* portre: sınıfa uygun ekipmanla giyinmiş, ön cepheden çizilen kahraman */
function portrait(id,w,h){
  const D=G.D,L=G.L,name=D.CLASSES[id].name,oldBias=L.getBias(),s=L.newSave(name);
  for(const slot of['helm','chest','gloves','boots'])s.equip[slot]=L.armor(slot,5,3,false,null,id);
  const wi=L.weaponIdx(5,id).filter(i=>L.weapon(5,i,3).cat!=='sword');s.equip.weapon=L.weapon(5,wi.length?wi[0]:0,3);   // portrelerde kılıç yoks.equip.amulet=L.armor('amulet',5,3,false,null,id);
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  const g=x.createRadialGradient(w/2,h*.45,10,w/2,h*.5,h*.75);g.addColorStop(0,D.CLASSES[id].color+'66');g.addColorStop(1,'#0a070c');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.globalAlpha=.55;x.drawImage(emblem(id,h*.9),w/2-h*.45,h*.05);x.globalAlpha=1;
  delete s.equip.shield;delete s.equip.weapon;   // portrelerde eller boş
  const look=G.RIG.heroLook(s),cat=look.weapon?look.weapon.cat:'sword';G.RIG.draw(x,w*.42,h*.92,h/150,G.ANIM.pose('idle',cat,.5,0),look,{front:true,staffRight:10});
  L.setBias(oldBias);return c;
}
/* sandık görseli: harita ilerledikçe daha değerli (bronz → gümüş → altın → mistik); zor mod sandıkları kırmızı alevli */
const TRIM=['#a8743a','#a8743a','#b9b9c6','#b9b9c6','#e0b84a','#e0b84a','#c58cff','#ff6a3a','#ffe27a','#ff3a5a'],WOOD=['#5a3a22','#4a3a30','#6a3a22','#3a2420','#4a3a28','#3a4a58','#2e2438','#4a1c1c','#5a4a30','#241824'];
function chest(tier,hard,open,w){
  w=w||140;const h=Math.round(w*.85),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),k=w/140,trim=TRIM[tier],wood=WOOD[tier];
  x.scale(k,k);if(hard){glow(x,70,60,70,'#ff3a1a');}else glow(x,70,60,64,trim);
  if(open){const g=x.createLinearGradient(0,0,0,70);g.addColorStop(0,'#fff8c8');g.addColorStop(1,trim+'00');x.fillStyle=g;x.beginPath();x.moveTo(30,62);x.lineTo(10,0);x.lineTo(130,0);x.lineTo(110,62);x.fill();}
  const body=(y,hh)=>{const g=x.createLinearGradient(0,y,0,y+hh);g.addColorStop(0,wood);g.addColorStop(1,'#140c0a');x.fillStyle=g;x.fillRect(22,y,96,hh);x.strokeStyle='#0c0706';x.lineWidth=2;x.strokeRect(22,y,96,hh);x.fillStyle=trim;x.fillRect(22,y,96,6);x.fillRect(22,y+hh-6,96,6);x.fillRect(40,y,8,hh);x.fillRect(92,y,8,hh);};
  body(66,50);
  if(open){x.save();x.translate(0,0);body(18,34);x.restore();x.fillStyle='#ffe9a0';x.fillRect(32,60,76,8);}
  else{x.beginPath();x.moveTo(22,66);x.quadraticCurveTo(70,28,118,66);x.closePath();const g=x.createLinearGradient(0,34,0,66);g.addColorStop(0,wood);g.addColorStop(1,'#1c120e');x.fillStyle=g;x.fill();x.strokeStyle='#0c0706';x.lineWidth=2;x.stroke();x.strokeStyle=trim;x.lineWidth=5;x.beginPath();x.moveTo(22,66);x.quadraticCurveTo(70,28,118,66);x.stroke();}
  const gm=x.createRadialGradient(70,70,1,70,70,9);gm.addColorStop(0,'#fff');gm.addColorStop(1,hard?'#ff3030':tier>=6?'#a050ff':'#ffc030');x.fillStyle=gm;x.beginPath();x.arc(70,70,9,0,TAU);x.fill();x.strokeStyle='#000a';x.stroke();
  if(hard){for(let i=0;i<5;i++){x.fillStyle='rgba(255,'+(90+i*25)+',20,.55)';x.beginPath();x.moveTo(26+i*21,66);x.quadraticCurveTo(30+i*21,38,36+i*21,66);x.fill();}}
  return c;
}
G.EMB={emblem,portrait,chest};
})(window);
