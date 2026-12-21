/* Portal, boss arenası, sandık ve etkileşim. Bütün haritalarda ortak, modüler sistem. */
(function(){
const{iso,dist,N}=window.ISO,L=window.L,P=window.World.prototype;
const STYLE={wave:{a:0x2ee6e0,b:0x8a4dff,c:0x5aa8ff,size:1,label:'Sonraki Wave'},boss:{a:0xff3b2a,b:0xffb428,c:0xb0102a,size:1.35,label:'☠ Boss Arenası ☠'},hub:{a:0xffd877,b:0xff9a3c,c:0x8a5a14,size:1.1,label:'Tüccar Meydanı'}};
P.openPortal=function(kind){
  if(this.portal)return;
  const st=STYLE[kind],c={x:N/2,y:N/2},p=iso(c.x,c.y);
  this.tex('pglow'+kind,()=>ART.dot(64,kind==='boss'?'rgba(255,70,30,.8)':kind==='hub'?'rgba(255,200,90,.8)':'rgba(70,180,255,.8)'));
  const glow=this.add.image(p.x,p.y-52*st.size,'pglow'+kind).setBlendMode('ADD').setDepth(p.y-3).setScale(.1);
  const g=this.add.graphics().setDepth(p.y-2);
  const label=this.add.text(p.x,p.y-122*st.size,st.label,{fontFamily:'Georgia',fontSize:'17px',color:kind==='boss'?'#ffb46a':kind==='hub'?'#ffe9a8':'#9ff4ff',stroke:'#000',strokeThickness:4}).setOrigin(.5).setDepth(97000).setAlpha(0);
  this.portal={kind,x:c.x,y:c.y,t:0,g,glow,label,ready:false,used:false};
  this.cameras.main.flash(260,60,kind==='boss'?20:120,kind==='boss'?20:200);this.cameras.main.shake(450,.006);
  this.ring(c.x,c.y,4.5*st.size,st.a,800);this.ring(c.x,c.y,3*st.size,st.b,1100);this.burst(c.x,c.y,st.a,36);this.burst(c.x,c.y,st.b,24);SND.fx(kind==='boss'?'boss':'skill');
  UI.message(kind==='hub'?'Tüccar Meydanı\'na açılan portal belirdi! Haritanın merkezine git.':kind==='boss'?'Karanlık portal açıldı! Haritanın merkezine git.':'Dalga tamamlandı! Portal haritanın merkezinde.',3);
};
P.updatePortal=function(dt){
  const o=this.portal;if(!o)return;o.t+=dt;
  const st=STYLE[o.kind],p=iso(o.x,o.y),k=Math.min(1,o.t/1.2),grow=k<1?1-Math.pow(1-k,3)+Math.sin(k*9)*.08*(1-k):1;
  o.ready=k>=1;const s=st.size*grow,breath=1+Math.sin(o.t*3)*.04,cy=p.y-52*st.size,g=o.g,t=o.t;
  g.clear();
  g.fillStyle(st.c,.25);g.fillEllipse(p.x,p.y,130*s,52*s);g.lineStyle(2,st.a,.8);g.strokeEllipse(p.x,p.y,112*s*breath,45*s*breath);
  g.fillStyle(0x07040e,.95);g.fillEllipse(p.x,cy,62*s*breath,96*s*breath);
  for(let i=7;i>0;i--){g.fillStyle(i%2?st.b:st.a,.09+(7-i)*.012);g.fillEllipse(p.x+Math.cos(t*2+i)*3,cy+Math.sin(t*2.3+i)*4,60*s*i/7,94*s*i/7);}
  /* dönen enerji kolları */
  for(let arm=0;arm<4;arm++){g.lineStyle(3,arm%2?st.a:st.b,.9);g.beginPath();for(let n=0;n<=14;n++){const r=n/14,a=t*3.2+arm*1.571+r*4.2,x=p.x+Math.cos(a)*30*r*s,y=cy+Math.sin(a)*46*r*s;n?g.lineTo(x,y):g.moveTo(x,y);}g.strokePath();}
  /* taş kemer */
  for(let i=0;i<14;i++){const a=i/14*6.283,x=p.x+Math.cos(a)*38*s,y=cy+Math.sin(a)*55*s;if(y>p.y)continue;g.fillStyle(0x2a2434,1);g.fillEllipse(x,y,15*s,15*s);g.fillStyle(st.a,.5+.5*Math.sin(t*4+i));g.fillEllipse(x,y,4*s,4*s);}
  /* yörünge parçacıkları */
  for(let i=0;i<26;i++){const a=t*(1+i%3*.4)+i*.74,r=44+i%5*5,h=(t*22+i*17)%110;g.fillStyle(i%2?st.a:st.b,1-h/120);g.fillEllipse(p.x+Math.cos(a)*r*s,p.y-h*s+Math.sin(a)*r*.35*s,4,4);}
  if(o.kind==='boss')for(const d of[-1,1]){g.fillStyle(0xffb428,.9);g.fillEllipse(p.x+d*52*s,p.y-8,7,12+Math.sin(t*13+d)*4);}
  o.glow.setScale(grow*st.size*1.5*(1+Math.sin(t*5)*.07)).setAlpha(.5+Math.sin(t*2.4)*.12+(1-k)*.5);
  o.label.setAlpha(k).setPosition(p.x,p.y-122*st.size+Math.sin(t*2.5)*4);
};
P.closePortal=function(){const o=this.portal;if(!o)return;o.g.destroy();o.glow.destroy();o.label.destroy();this.portal=null;};
P.usePortal=function(){
  const o=this.portal;if(!o||!o.ready||dist(o,this.player)>2.4)return false;
  if(o.kind==='wave'){this.burst(o.x,o.y,STYLE.wave.a,30);this.closePortal();this.beginWave(this.wave+1);return true;}
  /* boss: yerdeki ganimet kaybolmasın diye önce toplanır */
  const s=APP.save;let left=0;
  for(const d of this.drops.slice()){if(d.kind==='item'&&s.inv.length>=L.CAP){left++;continue;}this.collect(d);}
  if(left&&!o.warned){o.warned=true;UI.message(left+' eşya envantere sığmıyor. Yine de girmek için tekrar F.',3);return true;}
  const pl=this.player;L.save(s);this.closePortal();
  if(o.kind==='hub'){this.scene.restart({tier:s.hub.tier,hub:true,carry:{hp:pl.hp,mana:pl.mana,cds:pl.cds}});return true;}
  this.scene.restart({tier:this.tier,arena:true,carry:{hp:pl.hp,mana:pl.mana,cds:pl.cds}});return true;
};
P.addChest=function(x,y){
  const key=this.tex('chest',()=>ART.chest(false));this.tex('chestOpen',()=>ART.chest(true));
  const p=iso(x,y);this.chests.push({x,y,open:false,img:this.add.image(p.x,p.y,key).setOrigin(.5,.85).setDepth(p.y)});this.blocks.push({x,y,r:.4});
};
P.openChest=function(c){
  c.open=true;c.img.setTexture('chestOpen');SND.fx('item');this.burst(c.x,c.y,0xffd45a,22);
  const t=this.tier;this.addDrop(c.x,c.y+.9,'akce',L.ri(40,90)*(t+1));this.addDrop(c.x+.9,c.y,'item',L.randomItem(t,L.ri(1,2),this.hard));
  this.addDrop(c.x+.7,c.y+.7,'pot',L.pick(['hp','mana','anti']));if(Math.random()<.5)this.addDrop(c.x-.6,c.y+.8,'gem',L.ri(0,9));
};
/* boss sandığı: yerde parıldayan nesne; kayda anında yazılır, harita terk edilirse envantere geçer */
P.addBossChest=function(x,y,tier,hard){
  const s=APP.save,rec=C.addChest(s,tier,hard,true);L.save(s);
  const key=this.tex('bc'+tier+(hard?'h':'n'),()=>EMB.chest(tier,hard,false,110)),p=iso(x,y);
  const img=this.add.image(p.x,p.y-420,key).setOrigin(.5,.85).setDepth(p.y+5).setAlpha(0).setScale(1.5);
  const glow=this.add.image(p.x,p.y-20,this.tex('p_glow',()=>ART.dot(32,'#fff'))).setTint(hard?0xff5a2a:0xffd34a).setBlendMode('ADD').setScale(3.2).setAlpha(0).setDepth(p.y+4);
  const o={x,y,rec,img,glow,t:0};this.bchests.push(o);
  this.tweens.add({targets:img,y:p.y,alpha:1,scale:1,duration:900,ease:'Bounce.Out',onComplete:()=>{this.cameras.main.shake(180,.008);this.emit('dust',x,y,14,{z:6,spread:30});this.ring(x,y,2.4,hard?0xff5a2a:0xffd34a,500);SND.fx('item');}});
  this.tweens.add({targets:glow,alpha:.55,duration:900});
  UI.message('✦ '+C.info(tier,hard).name+' düştü! (F)',4);return o;
};
P.updateBossChests=function(dt){for(const o of this.bchests){o.t+=dt;if(Math.random()<dt*6)this.emit(o.rec.hard?'fire':'holy',o.x+L.rnd(-.4,.4),o.y+L.rnd(-.4,.4),1,{z:30,spread:6});o.glow.setScale(3+Math.sin(o.t*3)*.4);}};
P.takeBossChest=function(o){const s=APP.save;C.pickUp(s,o.rec.uid);L.save(s);o.img.destroy();o.glow.destroy();this.bchests.splice(this.bchests.indexOf(o),1);SND.fx('item');};
P.nearby=function(){
  const pl=this.player,o=this.portal;
  const bc=this.bchests.find(c=>dist(c,pl)<2);if(bc)return{type:'bchest',obj:bc,hint:'F — Boss Sandığı'};
  if(o&&o.ready&&dist(o,pl)<=2.4)return{type:'portal',hint:o.kind==='boss'?'F — Boss arenasına gir':o.kind==='hub'?'F — Tüccar Meydanı\'na git':'F — Sonraki Wave'};
  const c=this.chests.find(c=>!c.open&&dist(c,pl)<1.6);if(c)return{type:'chest',obj:c,hint:'F — Sandığı aç'};
  const n=this.npcs.find(n=>dist(n,pl)<2.2);if(n)return{type:'npc',obj:n,hint:'F — '+n.label+' ile konuş'};
  if(this.hub){if(dist(this.hubGate,pl)<2)return{type:'gate',hint:'F — Haritayı aç (yola çık)'};if(dist(this.hubBoard,pl)<2.4)return{type:'board',hint:'F — İlan Panosu'};}
  return null;
};
P.interact=function(){const n=this.nearby();if(!n)return;if(n.type==='bchest'){UI.show('chestpick',n.obj);return;}if(n.type==='gate'){UI.show('map');return;}if(n.type==='board'){UI.show('board');return;}if(n.type==='portal')this.usePortal();else if(n.type==='chest')this.openChest(n.obj);else if(n.obj.type==='pet')UI.show('pets',n.obj);else UI.show('shop',n.obj);};
})();
