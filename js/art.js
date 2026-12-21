/* Prosedürel görseller: her doku bir canvas'a çizilip Phaser'a eklenir. */
(function(){
const D=window.D;
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')];}
function shade(hex,f){const n=parseInt(hex.slice(1),16);const k=v=>Math.max(0,Math.min(255,Math.round(v*f)));return'rgb('+k(n>>16)+','+k(n>>8&255)+','+k(n&255)+')';}
function poly(x,p,fill,stroke){x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fillStyle=fill;x.fill();if(stroke!==false){x.strokeStyle='#0008';x.lineWidth=1;x.stroke();}}
function oval(x,cx,cy,rx,ry,fill){x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.fillStyle=fill;x.fill();}
function line(x,a,b,c,d,col,w){x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();}
function tile(base,v,tier){
  const[c,x]=cv(66,34);const f=.86+v*.07;
  poly(x,[33,0,66,17,33,34,0,17],shade(base,f),false);
  for(let i=0;i<22;i++){const px=8+Math.random()*50,py=17+(Math.random()-.5)*(30-Math.abs(px-33)*.9);x.fillStyle=shade(base,f*(Math.random()<.5?.75:1.25));
    if(tier===0||tier===4||tier===6)x.fillRect(px,py,1,4);else if(tier===5)x.fillRect(px,py,3,1);else x.fillRect(px,py,2,2);}
  if(tier===8||tier===9||tier===3){x.strokeStyle=shade(base,.6);x.beginPath();x.moveTo(16,9);x.lineTo(50,26);if(v>1){x.moveTo(50,9);x.lineTo(16,26);}x.stroke();}
  if((tier===7||tier===1)&&v===3)line(x,20,15,45,21,tier===7?'#f4511e':'#6b4fa0',1.5);
  return c;
}
function decor(kind){
  const[c,x]=cv(120,140);x.translate(60,128);
  oval(x,0,0,28,10,'#0006');
  const trunk=(h,col,w)=>line(x,0,0,0,-h,col,w);
  const leaves=(col,list)=>list.forEach(([a,b,r])=>{oval(x,a,b,r,r*.8,col);oval(x,a-r*.25,b-r*.25,r*.55,r*.4,'#ffffff18');});
  const flame=(y)=>{x.shadowColor='#f60';x.shadowBlur=18;poly(x,[-9,y,-4,y-20,0,y-9,5,y-26,10,y],'#ff8a1f',false);x.shadowBlur=0;};
  if(kind==='oak'){trunk(52,'#4a3020',12);leaves('#2f5b24',[[-22,-60,24],[20,-64,26],[0,-86,28]]);}
  else if(kind==='silver'){trunk(70,'#c9d6dd',7);x.shadowColor='#8ef';x.shadowBlur=14;leaves('#5fb6c4',[[-16,-76,18],[18,-82,20],[0,-102,18]]);}
  else if(kind==='pine'){trunk(25,'#3c2c26',9);for(let i=0;i<3;i++){poly(x,[-34+i*8,-20-i*28,0,-62-i*28,34-i*8,-20-i*28],'#315463');poly(x,[-12,-47-i*28,0,-62-i*28,12,-47-i*28],'#eef6ff',false);}}
  else if(kind==='dead'){trunk(70,'#1b1520',10);line(x,0,-40,-30,-70,'#1b1520',5);line(x,0,-55,28,-92,'#1b1520',5);line(x,-18,-58,-22,-90,'#1b1520',3);}
  else if(kind==='bush')leaves('#406b2a',[[-14,-10,16],[12,-12,18],[0,-22,15]]);
  else if(kind==='tent'){poly(x,[-40,0,0,-60,40,0],'#7b5a33');poly(x,[-12,0,0,-34,12,0],'#1d130a');line(x,0,-60,0,-74,'#4a3020',3);}
  else if(kind==='crystal'){x.shadowColor='#a77bff';x.shadowBlur=16;poly(x,[-20,0,-26,-30,-14,-42,-8,0],'#7a52c9');poly(x,[-8,0,0,-66,14,-52,12,0],'#a47cf0');poly(x,[12,0,22,-34,30,-22,24,0],'#6a43b3');}
  else if(kind==='rock')poly(x,[-32,0,-26,-24,-6,-36,18,-28,32,-6,26,0],'#6d6a6c');
  else if(kind==='cart'){poly(x,[-28,-32,28,-32,20,-10,-20,-10],'#5b4030');leaves('#222',[[-8,-36,10],[10,-36,9]]);oval(x,-16,-5,7,7,'#999');oval(x,16,-5,7,7,'#999');}
  else if(kind==='banner'){trunk(90,'#4a3020',5);poly(x,[2,-90,36,-84,28,-66,36,-48,2,-54],'#8d1f16');oval(x,16,-70,6,7,'#ddd');}
  else if(kind==='spikes'){for(const d of[-24,-8,8,24]){line(x,d,0,d+12,-40,'#5a3c24',7);poly(x,[d+8,-36,d+16,-52,d+16,-34],'#c9bda0');}}
  else if(kind==='bones'){for(let i=0;i<4;i++){x.strokeStyle='#d8cdb4';x.lineWidth=4;x.beginPath();x.arc(-24+i*15,-2,17-i*2,3.4,5.4);x.stroke();}oval(x,22,-8,10,9,'#e3d9c2');oval(x,19,-9,2,3,'#000');oval(x,26,-9,2,3,'#000');}
  else if(kind==='pillar'){poly(x,[-16,0,-14,-80,14,-80,16,0],'#3d2b2a');poly(x,[-22,-80,22,-80,18,-92,-18,-92],'#58393a');line(x,-4,-10,5,-70,'#ff6a1f',2);}
  else if(kind==='brazier'){poly(x,[-6,0,-10,-30,10,-30,6,0],'#333');poly(x,[-18,-40,18,-40,12,-28,-12,-28],'#555');flame(-40);}
  else if(kind==='lava'){x.shadowColor='#f40';x.shadowBlur=20;oval(x,0,-4,40,16,'#d9420c');oval(x,-6,-6,20,7,'#ffb52e');}
  else if(kind==='mushroom'){x.shadowColor='#6ff';x.shadowBlur=12;for(const[a,h,r]of[[-16,22,13],[10,42,20],[26,14,9]]){line(x,a,0,a,-h,'#d9d2c0',5);oval(x,a,-h,r,r*.55,'#3f9fb0');}}
  else if(kind==='shrine'){poly(x,[-26,0,-22,-14,22,-14,26,0],'#aab8c2');line(x,-16,-14,-16,-58,'#c7d6df',6);line(x,16,-14,16,-58,'#c7d6df',6);x.shadowColor='#bdf';x.shadowBlur=22;oval(x,0,-52,10,10,'#eaffff');}
  else if(kind==='icespike'){x.shadowColor='#9ef';x.shadowBlur=10;poly(x,[-26,0,-16,-52,-6,0],'#bfe8ff');poly(x,[-8,0,6,-80,20,0],'#dff5ff');poly(x,[16,0,30,-36,34,0],'#9fd4f5');}
  else if(kind==='grave'){poly(x,[-16,0,-16,-36,-8,-48,8,-48,16,-36,16,0],'#5c5666');line(x,0,-40,0,-18,'#2c2832',4);line(x,-8,-32,8,-32,'#2c2832',4);}
  else if(kind==='horn'){x.strokeStyle='#2b1210';x.lineWidth=14;x.beginPath();x.moveTo(-10,0);x.quadraticCurveTo(-30,-60,22,-86);x.stroke();line(x,-12,-20,12,-48,'#e0481a',2);}
  else if(kind==='column'){poly(x,[-14,0,-12,-62,-4,-70,2,-60,13,-74,14,0],'#c3ad7c');for(const d of[-6,2,9])line(x,d,-4,d,-56,'#8e7a52',2);}
  else if(kind==='statue'){poly(x,[-22,0,-20,-16,20,-16,22,0],'#7b6b4a');poly(x,[-14,-16,-8,-56,8,-56,14,-16],'#b9a478');oval(x,0,-66,10,10,'#b9a478');line(x,18,-16,18,-84,'#d8c28a',4);}
  else if(kind==='obelisk'){poly(x,[-14,0,-9,-86,0,-102,9,-86,14,0],'#26222f');x.shadowColor='#c4f';x.shadowBlur=10;for(let i=1;i<5;i++)line(x,-4,-i*18,4,-i*18-6,'#c07bff',2);}
  else if(kind==='throne'){poly(x,[-30,0,-30,-30,-20,-30,-24,-96,-10,-70,0,-108,10,-70,24,-96,20,-30,30,-30,30,0],'#1c1526');poly(x,[-16,-26,16,-26,16,-14,-16,-14],'#7a1030');}
  return c;
}
function npc(type){if(window.NPCART){const k=NPCART.canvas(type);if(k)return k;}const[c,x]=cv(180,180);const w=type==='weapon',pt=type==='pet';
  const look={race:'hero',skin:'#c9966f',eye:'#2a1a14',cloth:w?'#7a3426':pt?'#2f6a46':'#2a5a6e',sleeve:w?'#7a3426':pt?'#2f6a46':'#2a5a6e',pants:'#3a3036',pantsDark:'#262026',shoe:'#2a201c',belt:'#e0b040',hair:w?'#6a3a1a':pt?'#8a5a2a':'#c8c8c8',cape:w?'#4a1a14':pt?'#4a2a6a':'#173644',bulk:1.15,weapon:{slot:'weapon',cat:w?'hammer':'staff',tier:w?2:4,name:window.D.WNAMES[w?2:4][w?2:3],rarity:2,up:0},shield:(w||pt)?null:{slot:'shield',tier:8,rarity:2,name:'',up:0}};
  RIG.draw(x,90,150,1,ANIM.stance(look.weapon.cat),look,{});
  if(pt&&window.PETS&&PETS.IMG[9]){const im=PETS.IMG[9];x.drawImage(im,118,92,im.width*.28,im.height*.28);}return c;}
function chest(open){const[c,x]=cv(64,60);oval(x,32,50,28,9,'#0006');poly(x,[8,28,56,28,54,52,10,52],'#6a4220');for(const d of[14,50])line(x,d,28,d,52,'#d8a83c',4);
  if(open){poly(x,[8,28,12,6,52,6,56,28,50,22,14,22],'#7a4e28');x.shadowColor='#ffd45a';x.shadowBlur=16;oval(x,32,27,20,4,'#ffe27a');x.shadowBlur=0;}else{poly(x,[8,28,12,14,52,14,56,28],'#85582e');line(x,8,28,56,28,'#d8a83c',3);poly(x,[27,25,37,25,37,37,27,37],'#e8c060');oval(x,32,31,2,3,'#2a1a10');}return c;}
function dot(r,col){const[c,x]=cv(r*2,r*2);const g=x.createRadialGradient(r,r,0,r,r,r);g.addColorStop(0,'#fff');g.addColorStop(.35,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,r*2,r*2);return c;}
function darkness(w,h){const[c,x]=cv(w,h);const g=x.createRadialGradient(w/2,h/2,h*.18,w/2,h/2,Math.max(w,h)*.62);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.82)');x.fillStyle=g;x.fillRect(0,0,w,h);return c;}
window.ART={tile,decor,npc,chest,dot,darkness,get ELC(){return GEAR.ELC},iconURL:it=>GEAR.iconURL(it),icon:it=>GEAR.icon(it)};
})();
