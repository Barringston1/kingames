/* 2B iskelet: kalça → omurga → göğüs → boyun → kafa; omuz → üst kol → alt kol → el; kalça → üst bacak → alt bacak → ayak.
   Parçalar kemiklere rijit bağlanır (cutout skinning); eklemler yuvarlak uçlarla örtülür. */
(function(){
const{poly,oval,line}=window.GEAR;const G=window.GEAR;
const R=Math.PI/180,v=(p,deg,len)=>({x:p.x+Math.sin(deg*R)*len,y:p.y+Math.cos(deg*R)*len});
const B={thigh:17,shin:17,spine:25,neck:5,upper:14,fore:13};
function ik(root,target,a,b){const dx=target.x-root.x,dy=target.y-root.y,d=Math.max(Math.abs(a-b)+.1,Math.min(a+b-.1,Math.hypot(dx,dy))),base=Math.atan2(dx,dy)/R,bend=Math.acos((a*a+d*d-b*b)/(2*a*d))/R;const up=base-bend,elbow=v(root,up,a),end=v(root,base,d);return{elbow,hand:end};}
/* pozdan eklem konumları; kök = ayakların ortası (0,0) */
function solve(p,cat){
  const hip={x:p.hx,y:-33+p.hy},chest=v(hip,180-p.lean,B.spine),neck=v(chest,180-p.lean,B.neck),head=v(neck,180-p.lean-p.head,9);
  const j={hip,chest,neck,head};
  for(const[s,dx,l,k]of[['F',3,p.lF,p.kF],['B',-3,p.lB,p.kB]]){const h={x:hip.x+dx,y:hip.y};const knee=v(h,l,B.thigh),ankle=v(knee,l+k,B.shin);j['leg'+s]=[h,knee,ankle,{x:ankle.x+7,y:ankle.y+1}];}
  const sF={x:chest.x+7*p.twist,y:chest.y+4},sB={x:chest.x-7*p.twist,y:chest.y+4};
  const eF=v(sF,p.aF,B.upper),hF=v(eF,p.aF+p.eF,B.fore),wang=p.aF+p.eF+p.wF;
  let eB=v(sB,p.aB,B.upper),hB=v(eB,p.aB+p.eB,B.fore);
  const twoHand={great:-6,gaxe:11,hammer:11,spear:15}[cat];
  if(twoHand!==undefined){const r=ik(sB,v(hF,wang,twoHand),B.upper+3,B.fore+3);eB=r.elbow;hB=r.hand;}
  if(cat==='bow'&&p.draw>.04){const pull=v(hF,wang-90,-(6+p.draw*19));const r=ik(sB,pull,B.upper+2,B.fore+2);eB=r.elbow;hB=r.hand;j.pull=r.hand;}
  if(cat==='xbow'){const r=ik(sB,v(hF,wang,9),B.upper+2,B.fore+2);eB=r.elbow;hB=r.hand;}
  j.armF=[sF,eF,hF];j.armB=[sB,eB,hB];j.wang=wang;return j;
}
function limb(x,a,b,w,col){line(x,a.x,a.y,b.x,b.y,'#120c10',w+2);line(x,a.x,a.y,b.x,b.y,col,w);}
function at(x,pos,ang,fn){x.save();x.translate(pos.x,pos.y);x.rotate(ang*R);fn();x.restore();}
function arm(x,j,s,look,dim){
  const[a,e,h]=j['arm'+s],g=look.gloves&&G.SETS[look.gloves.tier],c=look.chest&&G.SETS[look.chest.tier];
  const slim=look.race==='skeleton'?.55:look.bulk||1;
  limb(x,a,e,7*slim,c?(dim?c.dark:c.main):look.sleeve);limb(x,e,h,6*slim,look.skin);
  if(g){const m={x:(e.x+h.x)/2,y:(e.y+h.y)/2};limb(x,m,h,7.5*slim,dim?g.dark:g.main);line(x,m.x-3,m.y,m.x+3,m.y,g.trim,2);}
  if(look.bracelet&&s==='F'){const m={x:e.x*.35+h.x*.65,y:e.y*.35+h.y*.65},s2=G.SETS[look.bracelet.tier];oval(x,m.x,m.y,4.6,3,s2.trim);oval(x,m.x,m.y,2,2,s2.gem);}
  oval(x,h.x,h.y,3.8*slim+.5,3.8*slim+.5,g?g.main:look.skin);if(g)oval(x,h.x,h.y,1.5,1.5,g.gem);
  if(look.ring&&s==='F'){const s2=G.SETS[look.ring.tier];x.save();x.shadowColor=s2.gem;x.shadowBlur=7;oval(x,h.x+2.5,h.y+1,2,2,s2.gem);x.restore();}
}
function leg(x,j,s,look,dim){
  const[h,k,a,t]=j['leg'+s],b=look.boots&&G.SETS[look.boots.tier],slim=look.race==='skeleton'?.55:look.bulk||1;
  limb(x,h,k,9*slim,dim?look.pantsDark:look.pants);limb(x,k,a,7.5*slim,dim?look.pantsDark:look.pants);
  const bc=b?(dim?b.dark:b.main):look.shoe;
  if(b){const m={x:(k.x+a.x)/2,y:(k.y+a.y)/2};limb(x,m,a,9*slim,bc);line(x,m.x-4,m.y,m.x+4,m.y,b.trim,2.5);}
  limb(x,a,t,6.5*slim,bc);
}
function torso(x,j,p,look,front){
  const ang=Math.atan2(j.chest.x-j.hip.x,-(j.chest.y-j.hip.y))/R;
  at(x,j.neck,ang,()=>{x.scale(.55+.45*p.twist,1);const w=11*(look.bulk||1);
    if(look.race==='skeleton'&&!look.chest){line(x,0,2,0,30,look.skin,3);for(let k=0;k<4;k++)line(x,-w+2+k,6+k*5,w-2-k,6+k*5,look.skin,2.2);}
    else{if(look.robe&&!look.chest)poly(x,[-w,0,w,0,w+6,50,-w-6,50],look.cloth);poly(x,[-w,0,w,0,w-3,31,-w+3,31],look.cloth);line(x,-w+3,27,w-3,27,look.belt,3.2);
      if(front&&!look.chest){line(x,-4,1,0,10,look.belt,1.6);line(x,4,1,0,10,look.belt,1.6);}
      if(look.zombie){poly(x,[-7,9,-2,19,-9,22],look.skin);line(x,3,7,8,17,'#5a1a1a',2);}}
    if(look.chest)G.drawChest(x,look.chest,front);
    if(look.amulet&&front){const s=G.SETS[look.amulet.tier];line(x,-5,1,0,11,s.trim,1.4);line(x,5,1,0,11,s.trim,1.4);x.save();x.shadowColor=s.gem;x.shadowBlur=8;poly(x,[0,9,3.5,13,0,17,-3.5,13],s.gem);x.restore();}
  });
}
function head(x,j,p,look,front){
  const ang=Math.atan2(j.head.x-j.neck.x,-(j.head.y-j.neck.y))/R,race=look.race;
  at(x,j.head,ang,()=>{const r=race==='goblin'?11:10;
    if(look.hood&&!look.helm)poly(x,[-14,10,-14,-5,-6,-15,6,-15,13,-5,12,10],look.hood);
    if(look.hair&&!look.helm&&!look.hood)poly(x,[-12,-3,-6,-13,7,-12,11,-3,front?-6:11,13,-13,12],look.hair);
    oval(x,0,0,r+1,r+1,'#120c10');oval(x,0,0,r,r,look.skin);
    if(race==='goblin'){poly(x,[-8,-3,-23,-10,-8,4],look.skin);poly(x,[8,-3,19,-11,9,3],look.skin);}
    if(race==='elf'){poly(x,[-8,-1,-17,-12,-7,4],look.skin);}
    if(race==='demon'||race==='dragon')for(const d of[-1,1])poly(x,[d*6,-7,d*16,-23,d*2,-10],'#2a1a14');
    if(front){if(race==='skeleton'){oval(x,-1,-1,2.8,3.2,'#0a0508');oval(x,6,-1,2.8,3.2,'#0a0508');oval(x,-1,-1,1,1,look.eye);oval(x,6,-1,1,1,look.eye);for(let k=-1;k<7;k+=2.5)line(x,k,6,k,9,'#0a0508',1);}
      else{oval(x,0,-1,1.8,2,look.eye);oval(x,6,-1,1.8,2,look.eye);line(x,-3,-4.5,2,-3.5,'#120c10',1.3);line(x,4,-3.5,9,-4.5,'#120c10',1.3);}
      if(race==='ork')for(const d of[1,7])poly(x,[d-2,7,d,1,d+2,7],'#f2ead8');
      if(race==='goblin')poly(x,[3,0,13,4,3,4],look.skin);
      if(race==='hero'&&!look.helm)line(x,2,5,6,5,'#7a4a3a',1.2);}
    if(look.hair&&!look.helm&&!look.hood&&front)poly(x,[-10,-3,-6,-11,6,-11,10,-4,2,-7],look.hair);
    if(look.hood&&!look.helm){poly(x,[-12,1,-9,-11,0,-14,10,-10,12,1,7,-6,-5,-6],look.hood);if(look.mask&&front)poly(x,[-5,3,11,3,6,11,-2,11],look.hood);}
    if(look.helm)G.drawHelm(x,look.helm,front);
    else if(look.hat==='wizard'){poly(x,[-14,-6,1,-31,13,-6],look.cloth);line(x,-14,-6,13,-6,look.belt,2.5);}
    else if(look.hat==='iron'){poly(x,[-11,-4,-8,-13,8,-13,11,-4],'#8b8f99');line(x,0,-13,0,-18,'#8b8f99',2.5);}
    else if(look.hat==='feather')for(const d of[-6,0,6])line(x,d,-9,d*1.6,-22,['#d33','#3bd','#ed3'][(d+6)/6],3);
    else if(look.hat==='mohawk')poly(x,[-6,-8,-7,-21,-1,-14,3,-23,5,-9],'#c22');
    else if(look.hat==='crown')poly(x,[-10,-8,-10,-20,-5,-13,0,-23,5,-13,10,-20,10,-8],'#e7b93e');
    if(look.earring){const s=G.SETS[look.earring.tier];x.save();x.shadowColor=s.gem;x.shadowBlur=7;line(x,-9,3,-9,7,s.trim,1.2);oval(x,-9,9,2.4,2.8,s.gem);x.restore();}
  });
}
function weapon(x,j,p,look){
  const w=look.weapon;if(!w)return;const h=j.armF[2],cat=w.cat;
  at(x,h,180-j.wang,()=>{G.drawWeapon(x,w,p.glow*6);
    if(cat==='bow'&&j.pull){x.restore();x.save();const t=(d)=>{const a=(180-j.wang)*R,l=d*26;return{x:h.x+Math.cos(a)*-6-Math.sin(a)*l,y:h.y+Math.sin(a)*-6+Math.cos(a)*l};};
      const a=t(-1),b=t(1);line(x,a.x,a.y,j.pull.x,j.pull.y,'#eee',1);line(x,b.x,b.y,j.pull.x,j.pull.y,'#eee',1);
      const e=v(j.pull,j.wang-90,30);line(x,j.pull.x,j.pull.y,e.x,e.y,'#c9a86a',2);oval(x,e.x,e.y,2.4,2.4,'#dde');}});
  if(cat==='twin')at(x,j.armB[2],180-(j.wang-p.aF-p.eF+p.aB+p.eB),()=>G.drawWeapon(x,w));
  if(p.glow>.1&&cat==='staff'){const tip=v(h,j.wang,G.tipLen(cat)-5),col=w.el?G.ELC[w.el]:'#8ab4ff';for(const[q,r]of[[tip,10],[j.armB[2],6]]){const g=x.createRadialGradient(q.x,q.y,0,q.x,q.y,r*p.glow+2);g.addColorStop(0,'#fff');g.addColorStop(.35,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(q.x,q.y,r*p.glow+2,0,7);x.fill();}}
}
function extras(x,look,pose){
  if(look.wings){const w=(pose&&pose.wing)||0;x.save();x.translate(0,-48);x.scale(1+.12*Math.abs(w),1+.5*w);x.translate(0,48);poly(x,[-6,-55,-50,-92,-40,-54,-49,-33,-12,-40],'#41718f');poly(x,[6,-55,50,-92,40,-54,49,-33,12,-40],'#41718f');line(x,-8,-30,-45,-6,look.skin,8);x.restore();}
}
/* opt: {front:true, flip:false} ; (ox,oy) ayak noktası */
/* Ana karakterler: kullanıcının görselleri PARÇALARA ayrılmış (gövde+kafa+pelerin, sağ kol, sol kol, iki bot) ve poz iskeletine bağlanır.
   Kollar omuz pivotundan iskeletin omuz→el vektörüne göre döner/uzar; el silahı tutar; botlar yürürken kalkar; gövde eğilir/sallanır. */
const HS={},IDLE={};
function heroSpr(look,front){
  const n=look.sprite,I=HS[n],M=window.HEROMETA&&window.HEROMETA[n];if(!I||!M||!I.f)return null;
  front=true;const vr=look.variant|0,key=n+'|1|'+vr;if(HS[key])return HS[key];
  const K=108/M.h,mk=(im,dark)=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');
    if(vr&&'filter' in g)g.filter=vr===1?'hue-rotate(-35deg) saturate(1.15)':'hue-rotate(190deg) brightness(.82) saturate(.9)';
    g.drawImage(im,0,0);g.filter='none';if(dark){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,0,c.width,c.height);}return c;};
  return HS[key]={body:mk(I[front?'f':'b']),aF:mk(I.aF,!front),aB:mk(I.aB,!front),bL:mk(I.bL,!front),bR:mk(I.bR,!front),K,M,w:M.w*K,h:108};
}
function loadHeroes(){if(!window.HEROIMG)return Promise.resolve();return Promise.all(Object.keys(window.HEROIMG).map(n=>Promise.all(['f','aF','aB','bL','bR'].map(k=>new Promise(ok=>{const im=new Image();im.onload=()=>{(HS[n]=HS[n]||{})[k]=im;ok();};im.onerror=ok;im.src=window.HEROIMG[n][k];})))));}
const rad=Math.atan2;
/* kol parçası: sprite koordinatlı pivot/el → yerel çizim uzayı; iskelet omuz→el vektörüne göre döndür/uzat */
function armXf(S,piv,hand,sk,ik0,extra){
  const K=S.K,M=S.M,px=(piv[0]-M.w/2)*K,py=(piv[1]-M.h)*K+(108-M.h*K),hx=(hand[0]-piv[0])*K,hy=(hand[1]-piv[1])*K;
  const v={x:sk[2].x-sk[0].x,y:sk[2].y-sk[0].y},v0={x:ik0[2].x-ik0[0].x,y:ik0[2].y-ik0[0].y};
  const rot=rad(v.y,v.x)-rad(v0.y,v0.x)+(extra||0),len=Math.max(.7,Math.min(1.5,Math.hypot(v.x,v.y)/Math.max(1,Math.hypot(v0.x,v0.y))));
  const c=Math.cos(rot),sn=Math.sin(rot),ty=hy*len;
  return{px,py,rot,len,hand:{x:px+hx*c-ty*sn,y:py+hx*sn+ty*c}};
}
function drawSprite(x,ox,oy,scale,pose,look,opt,j,front,S){
  const cat=look.weapon?look.weapon.cat:'sword',I0=IDLE[cat]||(IDLE[cat]=solve(window.ANIM.stance(cat),cat));
  const M=S.M,A=armXf(S,M.pf,M.hf,j.armF,I0.armF,-.2),Bm=armXf(S,M.pb,M.hb,j.armB,I0.armB);
  const jj=Object.assign({},j,{armF:[j.armF[0],j.armF[1],{x:A.hand.x,y:A.hand.y-3.5}],armB:[j.armB[0],j.armB[1],Bm.hand]});
  if(j.pull)jj.pull={x:j.pull.x+(Bm.hand.x-j.armB[2].x),y:j.pull.y+(Bm.hand.y-j.armB[2].y)};
  x.save();x.translate(ox,oy);x.scale(scale*(opt.flip?-1:1)*(opt.sx||1),scale);
  if(pose.rot){const cy=pose.rot<0?0:-30;x.translate(0,cy);x.rotate(pose.rot*R);x.translate(0,-cy);}
  const sway=(pose.lF+pose.lB+2)*.05,tilt=(pose.lean-4)*.55,lift=Math.max(0,Math.abs(pose.lF)+Math.abs(pose.lB)-16)*.035;
  x.translate(pose.hx*.7,-lift+pose.hy*.8);x.translate(0,-33);x.rotate((tilt+sway)*R);x.translate(0,33);
  const K=S.K,W=M.w;x.imageSmoothingEnabled=false;   // parça kenarlarında yarı saydam dikiş çizgisi oluşmasın
  const body=()=>{x.save();x.translate(-W*K/2,-108);x.scale(K,K);x.drawImage(S.body,0,0);x.restore();};
  const boot=(c,l)=>{const fx=Math.max(-5,Math.min(5,l*.1)),fy=-Math.min(4,Math.max(0,Math.abs(l)-9)*.1);x.save();x.translate(-W*K/2+fx,-108+fy);x.scale(K,K);x.drawImage(c,0,0);x.restore();};
  const arm=(c,Z,pv)=>{x.save();x.translate(Z.px,Z.py);x.rotate(Z.rot);x.scale(1,Z.len);x.scale(K,K);x.drawImage(c,-pv[0],-pv[1]);x.restore();};
  const shield=()=>{if(look.shield){const h=jj.armB[2];at(x,{x:h.x+(front?3:-2),y:h.y-2},pose.lean*.3,()=>G.drawShield(x,look.shield));}};
  if(front&&opt.staffRight&&look.weapon&&look.weapon.cat==='staff'){   // sınıf seçimi portresi: asa ekranda sağdaki elde, gövdeden/yüzden uzakta, hafif dışa eğik
    const fR=jj.armF[2].x>=jj.armB[2].x,h=fR?jj.armF[2]:jj.armB[2],st=()=>at(x,{x:h.x+5,y:h.y+4},opt.staffRight,()=>G.drawWeapon(x,look.weapon,0));
    body();boot(S.bL,pose.lB);boot(S.bR,pose.lF);if(fR){arm(S.aB,Bm,M.pb);st();arm(S.aF,A,M.pf);}else{st();arm(S.aB,Bm,M.pb);arm(S.aF,A,M.pf);}}
  else if(front){body();boot(S.bL,pose.lB);boot(S.bR,pose.lF);arm(S.aB,Bm,M.pb);shield();weapon(x,jj,pose,look);arm(S.aF,A,M.pf);}
  else{weapon(x,jj,pose,look);arm(S.aF,A,M.pf);body();boot(S.bL,pose.lB);boot(S.bR,pose.lF);arm(S.aB,Bm,M.pb);shield();}
  x.restore();return jj;
}
function draw(x,ox,oy,scale,pose,look,opt){
  opt=opt||{};const front=opt.front!==false,cat=look.weapon?look.weapon.cat:'sword',j=solve(pose,cat);
  if(look.sprite){const S=heroSpr(look,true);if(S)return drawSprite(x,ox,oy,scale,pose,look,opt,j,true,S);}   // ana karakter yalnızca sağa/sola döner, arkaya dönmez
  x.save();x.translate(ox,oy);x.scale(scale*(opt.flip?-1:1),scale);
  if(look.mount){oval(x,0,-14,31,15,look.mount);oval(x,28,-24,12,10,look.mount);for(const[l,d]of[[-20,0],[-8,1],[10,0],[20,1]])line(x,l,-8,l+Math.sin((opt.gait||0)+d*3)*6,6,'#3a2f30',6);oval(x,32,-26,2,2,'#f43');x.translate(0,-18);}
  if(pose.rot){const cy=pose.rot<0?0:-30;x.translate(0,cy);x.rotate(pose.rot*R);x.translate(0,-cy);}
  extras(x,look,pose);
  const cape=()=>{if(!look.cape)return;const sway=pose.lean*.7+Math.abs(pose.lF)*.2;poly(x,[j.neck.x-9,j.neck.y+1,j.neck.x+8,j.neck.y+1,j.hip.x+12-sway*.4,j.hip.y+17,j.hip.x-14-sway,j.hip.y+19],look.cape);};
  const shield=()=>{if(look.shield){const h=j.armB[2];at(x,{x:h.x+(front?3:-2),y:h.y-2},pose.lean*.3,()=>G.drawShield(x,look.shield));}};
  if(front){cape();arm(x,j,'B',look,true);leg(x,j,'B',look,true);leg(x,j,'F',look);torso(x,j,pose,look,true);head(x,j,pose,look,true);shield();weapon(x,j,pose,look);arm(x,j,'F',look);}
  else{weapon(x,j,pose,look);arm(x,j,'F',look,true);shield();leg(x,j,'F',look,true);leg(x,j,'B',look);torso(x,j,pose,look,false);arm(x,j,'B',look);cape();head(x,j,pose,look,false);}
  x.restore();return j;
}
const CLASSES={'Savaşçı':{cloth:'#6a4a3a',hair:'#3a2418'},'Okçu':{cloth:'#3f6a34',hood:'#4a7a38'},'Büyücü':{cloth:'#4f2f86',hood:'#5f3a9a',robe:1},'Suikastçı':{cloth:'#2c2838',hood:'#34304a',mask:1},'Paladin':{cloth:'#d8d0bc',hair:'#e8e2d0'}};
const VARIANTS=['Klasik','Kızıl','Gece'];
function heroLook(save){
  const h=save.hero||{cls:'Savaşçı',variant:0},c=Object.assign({},CLASSES[h.cls]||CLASSES['Savaşçı']);
  if(h.variant===1){c.cloth='#7a2428';if(c.hood)c.hood='#8a2a2e';}
  if(h.variant===2){c.cloth='#242c44';if(c.hood)c.hood='#2c3654';}
  const e=save.equip;
  const look=Object.assign({race:'hero',sprite:h.cls,variant:h.variant|0,skin:'#dcae88',eye:'#2a1a14',sleeve:c.cloth,pants:'#4a3c34',pantsDark:'#31271f',shoe:'#3a2a1e',belt:'#c9a24a'},c,{weapon:e.weapon,helm:e.helm,chest:e.chest,gloves:e.gloves,boots:e.boots,shield:e.shield,amulet:e.amulet,earring:e.earring,bracelet:e.bracelet,ring:e.ring});
  /* sınıfa özel ekipman görünümü: büyücü cübbe ve şapka, suikastçı/okçu kapüşon */
  if(e.chest&&e.chest.req==='mage')look.robe=1;
  if(e.helm){const r=e.helm.req;if(r==='mage'){look.hat='wizard';look.helm=null;}else if(r==='assassin'||r==='archer'){look.hood=look.hood||(r==='assassin'?'#34304a':'#4a7a38');look.helm=null;}}
  return look;
}
function hash(s){let h=7;for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;return h;}
const CATMAP={claw:'dagger',bomb:'dagger'};
function enemyLook(def,tier){
  const h=hash(def.n),race=def.race;
  const skin={goblin:['#6c9a35','#86a83c','#4f8444'],ork:['#55703f','#6a6a45','#47604c'],elf:['#e0bd9b','#cfd6e8','#e8c8a0'],demon:['#a8352c','#8a2440','#b8502a'],undead:['#8d8fa6','#7a9a88','#a59ab0'],dragon:['#6fa9c9'],skeleton:['#e0d8c0'],zombie:['#7d9a72']}[race][h%({goblin:3,ork:3,elf:3,demon:3,undead:3,dragon:1,skeleton:1,zombie:1})[race]];
  const hues=['#5b3a29','#39445c','#5a2530','#3d4a2c','#4a3560','#6a5a35','#2d2d33','#27515a'];
  const cloth=def.n.includes('Gölge')?'#241c38':def.n.includes('Kanlı')?'#6d0f16':def.n.includes('Lanetli')?'#3a2640':hues[h%8];
  const ai=def.ai,t=def.setTier!==undefined?def.setTier:h%10;
  const it=(slot,extra)=>Object.assign({slot,tier:t,rarity:0,name:'',up:0},extra);
  const cat=CATMAP[def.w]||def.w;
  const look={race:race==='zombie'?'undead':race,zombie:race==='zombie',skin,eye:race==='undead'||race==='demon'||race==='skeleton'||race==='zombie'?'#ff5a30':race==='dragon'?'#fff':'#ffe27a',cloth,sleeve:cloth,pants:'#3a3036',pantsDark:'#262026',shoe:'#2a201c',belt:'#b8903e',
    bulk:race==='ork'||race==='demon'?1.3:race==='goblin'?.95:race==='elf'?.88:1,
    weapon:{slot:'weapon',cat,tier:Math.min(9,tier),name:D.WNAMES[Math.min(9,tier)][h%10],rarity:def.king?4:0,el:def.el&&def.el!=='m'?def.el:null,up:0}};
  if(race==='elf')look.hair=['#e8e2c0','#c9d6e8','#9a4a24','#2a2630'][h%4];
  if(ai==='mage'||ai==='summoner'){look.hat='wizard';look.robe=1;}
  else if(ai==='healer'){look.hat='feather';look.robe=1;}
  else if(ai==='assassin'){look.hood='#1c1826';look.mask=1;}
  else if(ai==='shield'){look.shield=it('shield');look.chest=h%2?it('chest'):null;look.hat='iron';}
  else if(ai==='berserk')look.hat='mohawk';
  else if(ai==='commander'){look.hat='crown';look.chest=it('chest');look.cape='#6a1a20';}
  else if(ai==='melee'&&h%2)look.helm=it('helm');
  else if(ai==='ranged')look.hood=h%2?'#3f5a30':null;
  if(['elf','undead'].includes(race)&&!look.cape&&h%2)look.cape='#3a1a28';
  if(race==='dragon'||race==='demon')look.wings=1;
  if(def.mount)look.mount=race==='ork'?'#4b4650':'#6b5538';
  if(def.king){look.cape=look.cape||'#6a1018';look.chest=it('chest',{rarity:4});if(race==='goblin')look.hat='crown';else if(race!=='dragon'){look.helm=it('helm',{rarity:4,hard:race==='demon'});look.hat=null;}}
  return look;
}
window.RIG={loadHeroes,solve,draw,heroLook,enemyLook,CLASSES,VARIANTS,B};
})();
