/* Ekipman görünümleri: referans görselden gelen sprite'lar + kodla üretilen yeni tasarımlar.
   Silahlar kabza (0,0), uç yukarı olacak şekilde çizilir; böylece el kemiğine bağlanır. */
(function(){
const D=window.D;
const IMG={};
function loadAssets(){return Promise.all(Object.entries(window.REFDATA).map(([k,u])=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{IMG[k]=i;ok();};i.onerror=no;i.src=u;})));}
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')];};
function poly(x,p,fill,stroke){x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fillStyle=fill;x.fill();if(stroke!==false){x.strokeStyle='#120c10';x.lineWidth=1.2;x.stroke();}}
function oval(x,a,b,rx,ry,fill){x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);x.fillStyle=fill;x.fill();}
function line(x,a,b,c,d,col,w){x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();}
const ELC={f:'#ff6a1f',i:'#7fdcff',l:'#fff27a',p:'#8cff4a',d:'#b25cff'};
const RCOL=['#d8d8d8','#4fc95a','#4a8dff','#b45cff','#ff9a2e','#ff3b3b'];
/* 10 zırh seti (harita kademesi sırasıyla). ref: referans görseldeki set adı */
const S=(name,main,dark,trim,gem,helm,ref,shield)=>({name,main,dark,trim,gem,helm,ref,shield});
const SETS=[S('Başlangıç','#8d95a8','#464c5e','#d8b25a','#7fb8ff',0,'baslangic','kalkan0'),S('Cevher','#6e5f58','#382f2c','#c07a3a','#a47cf0',1,null,'kalkan1'),S('Bozkır','#8a5a34','#472a18','#d9c7a0','#d33a2a',2,null,'kalkan2'),S('Kor','#5a2a22','#2a120f','#ff8a2a','#ffd04a',3,null,null),S('Orman','#5f8a3c','#2f471f','#c9a24a','#9dff7a',4,'orman',null),S('Kırağı','#a9d0e6','#52809c','#f2fbff','#4ad8ff',5,null,null),S('Gölge','#5a3f86','#2a1d44','#b9a4e8','#d06aff',6,'golge','kalkan3'),S('Ejderha','#9c2a22','#4a1010','#e0a040','#ff4a2a',7,'ejderha',null),S('Kutsal','#ece4d2','#9a8c70','#e8b93e','#6ab8ff',8,'kutsal','kalkan4'),S('Taht','#2b2536','#121018','#a43a5a','#ff2a6a',9,null,null)];
const ROBES=['Kızıl Cübbe','Gece Cübbesi','Mor Cübbe','Gök Cübbesi','Işık Cübbesi'];
/* silah adı -> referans sprite [dosya, kabza oranı] */
const REFW={'0:0':['kilic',.2],'0:3':['balta',.25],'0:9':['kilic_buyuk',.2],'2:1':['balta_cift',.3],'2:4':['yay_orak',.5],'3:0':['kilic_alev',.22],'3:2':['asa_ates',.3],'3:4':['hancer',.2],'4:0':['yay',.5],'4:4':['mizrak',.38],'5:0':['hancer_buz',.2],'5:4':['asa_buz',.3],'6:3':['asa_mor',.3],'6:4':['tirpan',.28],'8:6':['balta_altin',.3]};
const LEN={sword:36,rune:39,ancient:42,great:50,dagger:23,twin:23,axe:34,gaxe:48,hammer:44,spear:62,bow:44,xbow:30,staff:52};
function weaponIndex(it){const base=it.name.includes(': ')?it.name.split(': ')[1]:it.name;const i=D.WNAMES[it.tier].indexOf(base);return i<0?0:i;}
function spriteWeapon(x,img,g,len){const diag=Math.hypot(img.width,img.height),k=len/(diag*(1-g))*1.05;x.save();x.scale(k,k);x.rotate(-Math.atan2(img.width,img.height));x.drawImage(img,-img.width*g,-img.height*(1-g));x.restore();}
/* kodla üretilen silahlar: kademe gövde biçimini, sıra balçak ve süsü belirler */
function procWeapon(x,cat,tier,i,hard){
  const set=SETS[tier],metal=['#b9bec8','#8f8a92','#c9b79a','#d98a5a','#cfe8d8','#cdeeff','#9a86c8','#d8645a','#f2dc9a','#8a7a9a'][tier];
  const trim=set.trim,wood=['#6a4526','#4a3a34','#7a4a22','#3a2420','#8a7a52','#7aa0b4','#35254a','#3a1a14','#b89a5a','#241c2c'][tier];
  const L=LEN[cat],sh=tier,gd=(tier+i)%6;
  if(hard){x.shadowColor='#ff2030';x.shadowBlur=8;}
  const guard=y=>{if(gd===0)line(x,-8,y,8,y,trim,3.5);else if(gd===1){x.strokeStyle=trim;x.lineWidth=3;x.beginPath();x.arc(0,y-6,8,.35,2.8);x.stroke();}
    else if(gd===2)poly(x,[0,y,-13,y-7,-9,y+2,0,y+4,9,y+2,13,y-7],trim);else if(gd===3){x.strokeStyle=trim;x.lineWidth=2.5;x.beginPath();x.arc(0,y,5,0,7);x.stroke();line(x,-8,y,8,y,trim,2);}
    else if(gd===4){oval(x,0,y,5,5,trim);oval(x,-2,y-1,1.3,1.3,'#000');oval(x,2,y-1,1.3,1.3,'#000');}else for(const d of[-1,1])poly(x,[0,y+2,d*10,y-2,d*7,y-9,d*4,y-1],trim);};
  const pommel=y=>{const k=i%4;if(k===0)oval(x,0,y,3,3,trim);else if(k===1)poly(x,[-4,y,0,y-4,4,y,0,y+5],set.gem);else if(k===2)poly(x,[-3,y-2,0,y+7,3,y-2],trim);else{x.strokeStyle=trim;x.lineWidth=2;x.beginPath();x.arc(0,y+3,3,0,7);x.stroke();}};
  if(['sword','rune','ancient','great','dagger','twin'].includes(cat)){
    const w=cat==='great'?6:cat==='ancient'?6.5:cat==='dagger'||cat==='twin'?3.6:4.2,t=-L;
    const shapes=[[-w,-4,-w,t+7,0,t,w,t+7,w,-4],[-w,-4,-w*1.1,t*.6,-w*.2,t+2,w*1.7,t-3,w*1.4,t*.55,w*.6,-4],[-w*.7,-4,-w*1.8,t*.7,0,t,w*1.8,t*.7,w*.7,-4],[-w,-4,-w,t,w*1.9,t+8,w*1.5,-4],[-w,-4,-w*.4,t*.25,-w*1.3,t*.4,-w*.4,t*.55,-w*1.3,t*.7,0,t,w*1.3,t*.7,w*.4,t*.55,w*1.3,t*.4,w*.4,t*.25,w,-4],[-w,-4,-w*1.5,t-2,-w*.3,t*.78,0,t,w*.3,t*.78,w*1.5,t-2,w,-4],[-w*.6,-4,-w*.5,t*.5,w*.4,t*.75,w*2,t-2,w*1.5,t*.6,w*.9,-4],[-w,-4,-w*1.5,t*.3,-w*.7,t*.38,-w*1.5,t*.55,-w*.7,t*.63,0,t,w,t*.8,w,-4],[-w*.8,-4,-w*.8,t*.62,-w*1.7,t*.8,0,t-3,w*1.7,t*.8,w*.8,t*.62,w*.8,-4],[-w*1.2,-4,-w*.5,t*.45,-w*1.6,t*.75,-w*.2,t*.7,0,t-4,w*.2,t*.7,w*1.6,t*.75,w*.5,t*.45,w*1.2,-4]];
    poly(x,shapes[sh],metal);line(x,0,-6,0,t*.72,cat==='rune'||cat==='ancient'?set.gem:'#ffffff77',1.4);
    if(i%3===1)for(let k=1;k<3;k++)oval(x,0,t*.22*k-3,1.3,1.3,set.gem);
    if(cat==='ancient')for(let k=1;k<4;k++)line(x,-2.5,t*.2*k,2.5,t*.2*k-4,set.gem,1.2);
    line(x,0,0,0,cat==='great'?13:8,wood,3.5);guard(-3);pommel(cat==='great'?14:9);
  }else if(cat==='axe'||cat==='gaxe'){
    line(x,0,12,0,-L,wood,3.8);const y=-L+8,k=cat==='gaxe'?1.35:1;
    const heads=[[0,-6,11,-11,13,7,0,5],[0,-5,13,-10,16,12,6,6,0,5],[0,-8,9,-13,17,-4,17,6,9,13,0,7],[0,-4,15,-14,12,0,17,12,0,6],[0,-6,8,-8,16,-12,13,0,18,9,0,7],[0,-9,14,-9,14,9,0,3],[0,-3,10,-15,18,-7,10,-3,18,7,6,11,0,5],[0,-7,19,-9,12,-2,19,5,10,5,8,13,0,6],[0,-6,6,-14,15,-6,15,6,6,14,0,6],[0,-4,7,-16,12,-5,20,0,12,5,7,16,0,4]];
    const h=heads[sh].map(v=>v*k);const put=m=>poly(x,h.map((v,j)=>j%2?v+y:v*m),metal);put(1);
    if(cat==='gaxe'){if(i%2)put(-1);else poly(x,[0,y-4,-12,y,0,y+4],metal);}else if(i%2)poly(x,[0,y-3,-8,y,0,y+3],trim);
    oval(x,0,y,3,3,set.gem);line(x,-3,-L*.3,3,-L*.3,trim,2.5);pommel(12);
  }else if(cat==='hammer'){
    line(x,0,12,0,-L+6,wood,4.4);const y=-L;
    if(sh%5===0)poly(x,[-14,y-7,14,y-7,14,y+8,-14,y+8],metal);else if(sh%5===1){oval(x,0,y,11,11,metal);for(let a=0;a<8;a++)poly(x,[Math.cos(a*.785-.2)*10,y+Math.sin(a*.785-.2)*10,Math.cos(a*.785)*17,y+Math.sin(a*.785)*17,Math.cos(a*.785+.2)*10,y+Math.sin(a*.785+.2)*10],trim);}
    else if(sh%5===2)poly(x,[-17,y-4,-8,y-9,13,y-9,13,y+9,-8,y+7],metal);else if(sh%5===3){oval(x,0,y,12,11,metal);oval(x,-4,y-1,2.6,3,'#000');oval(x,4,y-1,2.6,3,'#000');}else poly(x,[-16,y,-9,y-11,9,y-11,16,y,9,y+10,-9,y+10],metal);
    if(sh>=5){line(x,-9,y-4,9,y+4,set.gem,2);}else line(x,-10,y+3,10,y+3,trim,2);if(i%2)poly(x,[-4,y-9,0,y-19,4,y-9],trim);pommel(13);
  }else if(cat==='spear'){
    line(x,0,22,0,-L+16,wood,3.4);const y=-L+16;
    const tips=[[-4,0,0,-18,4,0],[-7,0,-2,-8,0,-20,2,-8,7,0],[-3,0,-8,-9,0,-22,8,-9,3,0],[-5,0,-5,-12,-9,-20,0,-15,9,-20,5,-12,5,0],[-3,0,-6,-7,0,-24,3,-12,12,-8,3,0],[-4,0,-10,-18,-2,-10,0,-24,2,-10,10,-18,4,0],[-2,0,-4,-6,0,-26,4,-6,2,0],[-3,0,14,-4,16,-16,4,-10,0,-22,-3,-8],[-8,0,-5,-14,0,-22,5,-14,8,0],[-4,0,-13,-4,-9,-14,0,-24,9,-14,13,-4,4,0]];
    poly(x,tips[sh].map((v,j)=>j%2?v+y:v),metal);oval(x,0,y+2,3,3,set.gem);
    if(i%2)poly(x,[0,y+5,-9,y+17,0,y+11],set.main);else line(x,-5,y+6,5,y+6,trim,2.5);pommel(22);
  }else if(cat==='bow'){
    const h=L/2+4+(sh%3)*2,bx=7+(sh%4)*2;x.strokeStyle=wood;x.lineWidth=3.6;x.beginPath();
    if(sh%2){x.moveTo(-6,-h);x.quadraticCurveTo(bx,-h*.7,2,0);x.quadraticCurveTo(bx,h*.7,-6,h);}else{x.moveTo(-6,-h);x.quadraticCurveTo(bx*2,0,-6,h);}x.stroke();
    for(const d of[-1,1]){if(sh>6)poly(x,[-5,d*h,3,d*(h+8),0,d*(h-4)],metal);else if(sh>3)oval(x,-6,d*h,3,3,set.gem);else line(x,-6,d*h,-10,d*(h+4),trim,2.5);
      if(sh===2||sh===7)poly(x,[2,d*h*.45,bx+8,d*h*.55,2,d*h*.6],metal);if(sh===4||sh===8)poly(x,[0,d*h*.2,bx+9,d*h*.5,3,d*h*.55],set.main);}
    line(x,0,-6,0,6,trim,5);if(i%2)oval(x,2,0,2.5,2.5,set.gem);
  }else if(cat==='xbow'){
    line(x,0,12,0,-L,wood,6);const s=11+sh%4*2,y=-L+4,c=(sh%3)*4;
    x.strokeStyle=metal;x.lineWidth=3.4;x.beginPath();x.moveTo(-s,y+8);x.quadraticCurveTo(0,y-6-c,s,y+8);x.stroke();line(x,-s,y+8,0,-8,'#ddd',1);line(x,s,y+8,0,-8,'#ddd',1);
    if(sh>4)for(const d of[-1,1])poly(x,[d*s,y+8,d*(s+6),y+2,d*(s-3),y+2],trim);if(sh%2)poly(x,[-4,y,0,y-11,4,y],trim);oval(x,0,-L*.45,3,3,set.gem);pommel(12);
  }else if(cat==='staff'){
    line(x,0,22,0,-L+14,wood,3.8);const y=-L+6;
    if(sh===0){x.strokeStyle=wood;x.lineWidth=3;x.beginPath();x.arc(0,y,8,.6,5.6);x.stroke();oval(x,0,y,4,4,set.gem);}
    else if(sh===1){poly(x,[-7,y+6,-3,y-10,2,y+4],set.gem);poly(x,[0,y+6,6,y-14,9,y+4],set.gem);}
    else if(sh===2){oval(x,0,y,8,7,'#e8dcc0');oval(x,-3,y,2,2.4,set.gem);oval(x,3,y,2,2.4,set.gem);poly(x,[-6,y-4,-14,y-14,-2,y-7],trim);poly(x,[6,y-4,14,y-14,2,y-7],trim);}
    else if(sh===3){poly(x,[-8,y+7,-10,y-6,-3,y-1,0,y-16,5,y-3,10,y-9,8,y+7],trim);oval(x,0,y+1,4,5,set.gem);}
    else if(sh===4){x.strokeStyle='#dfe8f0';x.lineWidth=3.4;x.beginPath();x.arc(2,y,10,1,5.2);x.stroke();oval(x,3,y,4,4,set.gem);}
    else if(sh===5){for(let a=0;a<6;a++)line(x,0,y,Math.cos(a*1.047)*12,y+Math.sin(a*1.047)*12,metal,2.2);oval(x,0,y,4,4,set.gem);}
    else if(sh===7){for(const d of[-1,1]){x.strokeStyle=metal;x.lineWidth=3;x.beginPath();x.moveTo(0,y+8);x.quadraticCurveTo(d*17,y,d*5,y-14);x.stroke();}oval(x,0,y-2,5,5,set.gem);}
    else if(sh===8){x.strokeStyle=trim;x.lineWidth=2.6;x.beginPath();x.arc(0,y,10,0,7);x.stroke();for(let a=0;a<8;a++)line(x,Math.cos(a*.785)*11,y+Math.sin(a*.785)*11,Math.cos(a*.785)*15,y+Math.sin(a*.785)*15,trim,2);oval(x,0,y,5,5,set.gem);}
    else if(sh===9){poly(x,[0,y-16,8,y,0,y+10,-8,y],'#15101e');oval(x,0,y-2,4,6,set.gem);for(const d of[-1,1])poly(x,[d*8,y+4,d*15,y-12,d*7,y-3],metal);}
    else{oval(x,0,y,7,9,set.main);oval(x,0,y,3,5,set.gem);line(x,-8,y+8,8,y-8,trim,2);}
    if(i%2)line(x,-4,-L*.35,4,-L*.35+3,trim,3);pommel(22);
  }
  x.shadowBlur=0;
}
function drawWeapon(x,it,glowBoost){
  const i=weaponIndex(it),ref=!it.hard&&REFW[it.tier+':'+i],up=it.up||0;
  x.save();const g=it.el?ELC[it.el]:it.rarity>=3?RCOL[it.rarity]:up?'#ffd877':null;
  if(g){x.shadowColor=g;x.shadowBlur=(it.rarity>=4?9:4)+up*1.4+(glowBoost||0);}
  if(ref)spriteWeapon(x,IMG['weapons/'+ref[0]],ref[1],LEN[it.cat]);else procWeapon(x,it.cat,it.tier,i,it.hard);
  x.restore();
}
/* silah ucu (efekt noktası): el koordinatında */
const tipLen=cat=>cat==='bow'?10:LEN[cat]||30;
function drawHelm(x,it,front){
  const s=SETS[it.tier];x.save();if(it.rarity>=4){x.shadowColor=RCOL[it.rarity];x.shadowBlur=7;}
  if(s.ref&&front&&!it.hard){const im=IMG['helms/'+s.ref];const k=29/im.width;x.drawImage(im,-im.width*k/2+1,-19,im.width*k,im.height*k);}
  else{const t=s.helm;poly(x,[-12,5,-13,-6,-7,-13,7,-13,13,-6,12,5,7,7,7,-1,-5,-1,-5,7],s.main);if(!front)poly(x,[-12,5,-12,-3,12,-3,12,5,0,10],s.dark);
    line(x,-12,-3,12,-3,s.trim,2.2);
    if(t===1){oval(x,0,-12,4,4,s.gem);line(x,-9,-11,9,-11,s.dark,2);}else if(t===2)for(const d of[-1,1])poly(x,[d*10,-8,d*22,-12,d*18,-22,d*14,-14,d*8,-12],s.trim);
    else if(t===3)poly(x,[-7,-12,-9,-24,-3,-17,0,-27,4,-17,9,-23,7,-12],'#ff7a1f');else if(t===5)for(const d of[-9,0,9])poly(x,[d-3,-11,d,-24+Math.abs(d)*.5,d+3,-11],s.trim);
    else if(t===9){for(const d of[-1,1])poly(x,[d*8,-11,d*19,-17,d*15,-29,d*12,-18],s.trim);poly(x,[-4,-13,0,-22,4,-13],s.gem);}
    else if(t===4){poly(x,[0,-13,-5,-23,0,-19,5,-23],s.trim);}else if(t===7){for(const d of[-1,1])poly(x,[d*7,-12,d*13,-26,d*3,-13],s.trim);}else if(t===6)poly(x,[-13,-5,-17,5,-9,10,-10,-3],s.dark);else if(t===8){for(const d of[-1,1])poly(x,[d*12,-4,d*20,-18,d*9,-11],s.trim);}else line(x,0,-13,0,-19,s.trim,3);
    if(it.hard){for(const d of[-1,1])poly(x,[d*11,-4,d*20,-6,d*22,-18,d*15,-9],'#6a0a14');oval(x,-3,1,1.5,1.5,'#ff2a2a');oval(x,4,1,1.5,1.5,'#ff2a2a');}}
  x.restore();
}
const isRobe=it=>ROBES.some(r=>it.name.includes(r));
const robeIdx=it=>ROBES.findIndex(r=>it.name.includes(r));
/* gövde zırhı: (0,0) boyun altı, aşağı doğru ~30px */
function drawChest(x,it,front){
  const s=SETS[it.tier];x.save();if(it.rarity>=4){x.shadowColor=RCOL[it.rarity];x.shadowBlur=7;}
  const robe=isRobe(it);
  if(front&&!it.hard&&(robe||s.ref)){const im=IMG[robe?'armor/cubbe'+robeIdx(it):'chests/'+s.ref];const h=robe?58:Math.min(44,im.height*33/im.width),w=robe?im.width*h/im.height*1.08:33;x.drawImage(im,-w/2,-6,w,h);}
  else{const m=robe?['#8a1f2a','#26222c','#55308a','#2a5aa8','#e8e2d4'][robeIdx(it)]:s.main,t=it.tier;
    if(robe)poly(x,[-12,-2,12,-2,18,50,-18,50],m);poly(x,[-13,-2,13,-2,10,28,-10,28],m);
    if(t%3===0){line(x,0,0,0,27,s.trim,3);line(x,-11,10,11,10,s.dark,2);}else if(t%3===1){poly(x,[-9,2,9,2,0,18],s.dark);oval(x,0,8,3.5,3.5,s.gem);}else{for(let k=0;k<3;k++)line(x,-10,6+k*7,10,6+k*7,s.dark,2.4);line(x,-9,1,9,23,s.trim,2);}
    line(x,-10,25,10,25,s.trim,3);for(const d of[-1,1]){oval(x,d*14,1,6.5,5.5,s.main);line(x,d*9,-1,d*19,3,s.trim,2);if(t===3||t===9||it.hard)poly(x,[d*12,-4,d*19,-13,d*18,-1],it.hard?'#6a0a14':s.trim);if(t===5)poly(x,[d*10,-4,d*14,-14,d*17,-3],'#e8fbff');}
    if(it.hard)oval(x,0,12,3,5,'#ff2030');}
  x.restore();
}
function drawShield(x,it){
  const s=SETS[it.tier];x.save();if(it.rarity>=3){x.shadowColor=RCOL[it.rarity];x.shadowBlur=7;}
  if(it.name.includes('Büyü Kitabı')){const im=IMG['weapons/kitap'];x.drawImage(im,-13,-15,26,im.height*26/im.width);}
  else if(s.shield&&!it.hard){const im=IMG['shields/'+s.shield],h=34,w=im.width*h/im.height;x.drawImage(im,-w/2,-h/2,w,h);}
  else{const shapes={3:[-13,-15,0,-20,13,-15,10,8,0,19,-10,8],4:[0,-19,13,-4,8,13,0,19,-8,13,-13,-4],5:[-11,-17,11,-17,15,0,0,20,-15,0],7:[-15,-17,-5,-11,0,-19,5,-11,15,-17,11,9,0,19,-11,9],9:[-14,-14,14,-14,14,6,0,22,-14,6]};
    poly(x,shapes[it.tier]||[-13,-16,13,-16,13,4,0,18,-13,4],s.main);poly(x,[-6,-9,6,-9,0,9],s.dark);oval(x,0,-3,4,4,s.gem);line(x,-11,-13,11,-13,s.trim,2);
    if(it.hard){for(const d of[-1,1])poly(x,[d*11,-8,d*21,-12,d*12,0],'#6a0a14');}}
  x.restore();
}
function limbColors(look){const g=look.gloves&&SETS[look.gloves.tier],b=look.boots&&SETS[look.boots.tier];return{g,b};}
const ACC={amulet:['taki00','taki01','taki02','taki10','taki12','taki30','taki32'],ring:['taki03','taki04','taki11','taki13','taki14','taki21','taki22','taki23','taki24','taki31','taki33','taki34'],earring:['taki20']};
function refIcon(it){
  const s=SETS[it.tier];
  if(it.slot==='chest'&&isRobe(it))return'armor/cubbe'+robeIdx(it);
  if(it.name.includes('Büyü Kitabı'))return'weapons/kitap';
  if(it.hard)return null;
  if(it.slot==='helm'&&s.ref)return'helms/'+s.ref;
  if(it.slot==='chest'&&s.ref)return'chests/'+s.ref;
  if(it.slot==='boots'&&s.ref)return'boots/'+s.ref;
  if(it.slot==='gloves'&&(it.tier===0||it.tier===6))return'gloves/'+s.ref;
  if(it.slot==='shield'&&s.shield)return'shields/'+s.shield;
  if(it.slot==='amulet'&&it.tier<7)return'accessories/'+ACC.amulet[it.tier];
  if(it.slot==='ring')return'accessories/'+ACC.ring[it.tier];
  if(it.slot==='earring'&&it.tier===0)return'accessories/taki20';
  return null;
}
function icon(it){
  const[c,x]=cv(48,48),s=SETS[it.tier];
  if(it.slot==='weapon'){const L=LEN[it.cat],k=Math.min(1.1,54/(L+(it.cat==='spear'||it.cat==='staff'?22:14)));x.translate(24,24);x.rotate(.75);x.scale(k,k);x.translate(0,it.cat==='bow'?0:L/2-5);drawWeapon(x,it);
    if(it.cat==='twin'){x.translate(0,-L/2+5);x.rotate(-1.5);x.translate(0,L/2-5);drawWeapon(x,it);}return c;}
  const r=refIcon(it);
  if(it.rarity>=3){x.shadowColor=RCOL[it.rarity];x.shadowBlur=7;}
  if(r){const im=IMG[r],k=Math.min(44/im.width,44/im.height);x.drawImage(im,24-im.width*k/2,24-im.height*k/2,im.width*k,im.height*k);return c;}
  if(it.slot==='helm'){x.translate(24,32);x.scale(1.15,1.15);drawHelm(x,it,true);}
  else if(it.slot==='chest'){x.translate(24,isRobe(it)?4:11);x.scale(it.hard&&isRobe(it)?.75:1.05,.95);drawChest(x,it,true);}
  else if(it.slot==='shield'){x.translate(24,24);x.scale(1.05,1.05);drawShield(x,it);}
  else if(it.slot==='gloves'){poly(x,[13,43,13,25,8,15,13,13,17,22,17,6,23,6,24,20,26,5,32,6,31,21,35,10,40,12,34,43],s.main);line(x,14,35,33,35,s.trim,5);oval(x,24,28,3,3,s.gem);}
  else if(it.slot==='boots'){for(const d of[0,17]){poly(x,[7+d,8,18+d,8,18+d,31,26+d,36,26+d,42,7+d,42],s.main);line(x,7+d,14,18+d,14,s.trim,3);oval(x,12+d,24,2,2,s.gem);}}
  else if(it.slot==='amulet'){line(x,10,5,24,26,s.trim,2.5);line(x,38,5,24,26,s.trim,2.5);const t=it.tier;poly(x,t===7?[24,19,36,30,24,45,12,30]:t===8?[24,20,31,26,37,34,24,43,11,34,17,26]:[15,23,33,23,30,40,24,45,18,40],s.main);oval(x,24,32,5,6,s.gem);}
  else if(it.slot==='earring')for(const d of[14,34]){x.strokeStyle=s.trim;x.lineWidth=2.6;x.beginPath();x.arc(d,12,5,0,7);x.stroke();const t=it.tier;if(t%3===0)poly(x,[d,18,d+7,29,d,41,d-7,29],s.gem);else if(t%3===1){line(x,d,17,d,32,s.trim,2);oval(x,d,35,5+t%2,6,s.gem);}else poly(x,[d-7,20,d+7,20,d+3,30,d,43,d-3,30],s.gem);if(t>4)oval(x,d,22,3,3,s.main);}
  else{const t=it.tier;x.strokeStyle=s.trim;x.lineWidth=6+t%4*2;x.beginPath();x.ellipse(24,26,15,12,0,0,7);x.stroke();if(t%2)for(let a=0;a<6;a++)oval(x,24+Math.cos(a*1.05)*15,26+Math.sin(a*1.05)*12,2.6,2.6,s.gem);else{poly(x,[24,30,32,37,24,45,16,37],s.gem);}if(t>5)line(x,11,18,37,18,s.main,3);}
  return c;
}
const urlCache={};
const iconURL=it=>{const k=[it.slot,it.cat,it.tier,it.rarity,it.el,it.hard,it.name,it.up>0].join('|');return urlCache[k]||(urlCache[k]=icon(it).toDataURL());};
window.GEAR={IMG,loadAssets,SETS,ROBES,REFW,LEN,tipLen,drawWeapon,drawHelm,drawChest,drawShield,limbColors,icon,iconURL,RCOL,ELC,poly,oval,line,weaponIndex,isRobe};
})();
