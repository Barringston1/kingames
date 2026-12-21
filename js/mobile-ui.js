/* Mobil dokunmatik arayüz: sanal joystick, saldırı/yetenek/kaçınma/iksir düğmeleri, ☰ menü, tam ekran, yatay uyarısı */
(function(){
if(!window.MOB||!MOB.on)return;
const $=s=>document.querySelector(s),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const root=document.createElement('div');root.id='mob';root.className='hidden';
root.innerHTML='<div id="mzone"></div><div id="mghost"><i></i></div><div id="mjoy"><i></i></div>'+
 '<button id="matk" class="mb"><span>⚔</span></button>'+
 [0,1,2,3,4].map(i=>'<button class="mb msk" data-i="'+i+'"><span class="ic"></span><small>'+'QERTG'[i]+'</small><em></em></button>').join('')+
 '<button id="mdodge" class="mb mo"><span>💨</span></button><button id="malt" class="mb mo"><span>⚡</span></button>'+
 '<button id="mpet" class="mb mo hidden"><span>🐾</span><em></em></button><button id="mint" class="mb mo hidden"><span>✋</span></button>'+
 '<div id="mpots">'+[0,1,2,3].map(i=>'<button class="mb mp" data-i="'+i+'"><img><small></small></button>').join('')+'</div>'+
 '<button id="mmenu" class="mb mm">☰</button><div id="mlist" class="hidden"></div>';
const nav=document.createElement('div');nav.id='pgnav';nav.className='hidden';nav.innerHTML='<button class="pgb pgp">◀ Önceki</button><span class="pgl"></span><button class="pgb pgn">Sonraki ▶</button>';document.body.appendChild(nav);
const cl=document.createElement('button');cl.id='mx';cl.className='hidden';cl.textContent='✕';document.body.appendChild(cl);
/* sol sekme çubuğu (oyun içi paneller) */
const rail=document.createElement('div');rail.id='mrail';rail.className='hidden';
const TABS=[['🎒','Çanta','inv'],['📜','Karakter','char'],['🗺','Harita','map'],['🐾','Yoldaş','pets'],['⚙','Ayar','pause']];
TABS.forEach(([ic,t,n])=>{const b=document.createElement('button');b.dataset.n=n;b.innerHTML=ic+'<small>'+t+'</small>';b.addEventListener('click',()=>{if(UI.cur()!==n)UI.show(n);});rail.appendChild(b);});
document.body.appendChild(rail);
/* sol üst HUD */
const hudm=document.createElement('div');hudm.id='mhud';hudm.className='hidden';
hudm.innerHTML='<div class="lv"><b>1</b></div><div class="bars"><div class="mbar hp"><i></i><span></span></div><div class="mbar mp"><i></i><span></span></div><div class="cur"></div></div>';document.body.appendChild(hudm);
document.body.appendChild(root);
cl.addEventListener('click',()=>{UI.close();});
const rot=document.createElement('div');rot.id='rot';rot.innerHTML='<div><div style="font-size:54px">📱↻</div><p>Daha iyi oynamak için telefonu <b>yatay</b> çevir.</p><button id="rotok">Yine de devam et</button></div>';document.body.appendChild(rot);
$('#rotok').onclick=()=>rot.classList.add('off');

/* ---- yerleşim (px, ekran boyutuna göre) ---- */
function place(el,cx,cy,sz){el.style.width=el.style.height=sz+'px';el.style.left=(cx-sz/2)+'px';el.style.top=(cy-sz/2)+'px';el.style.fontSize=(sz*.46)+'px';}
function layout(){
  document.documentElement.style.setProperty('--vh',innerHeight/100+'px');document.documentElement.style.setProperty('--vw',innerWidth/100+'px');
  const W=innerWidth,H=innerHeight,m=12,a=clamp(H*.22,64,100),s=clamp(H*.125,42,60),o=clamp(H*.11,38,50),STEP=28,rad=d=>d*Math.PI/180;
  const R=Math.max(a/2+s/2+8,(s+6)/(2*Math.sin(rad(STEP/2)))),r2=R+s/2+o/2+8,ax=Math.cos(rad(185-STEP*4))*R+s/2;
  const cx=W-m-Math.max(a/2,ax),cy=H-m-a/2;
  place($('#matk'),cx,cy,a);
  root.querySelectorAll('.msk').forEach((b,i)=>{const t=rad(185-STEP*i);place(b,cx+Math.cos(t)*R,cy-Math.sin(t)*R,s);});
  [['#mdodge',185],['#malt',155],['#mpet',125],['#mint',95]].forEach(([q,d])=>{const t=rad(d);place($(q),cx+Math.cos(t)*r2,cy-Math.sin(t)*r2,o);});
  const p=clamp(H*.105,36,46);root.querySelectorAll('.mp').forEach((b,i)=>{b.style.width=b.style.height=p+'px';b.style.left=m+'px';b.style.top=(H*.2+i*(p+6))+'px';});
  const g=$('#mghost');g.style.left=(m+60)+'px';g.style.top=(H-m-60-70)+'px';
  $('#mzone').style.width=(cx-r2-o/2-8)+'px';
}
addEventListener('resize',layout);addEventListener('orientationchange',()=>setTimeout(layout,250));layout();

/* ---- düğme yardımcıları ---- */
function press(el,down,up){
  el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{el.setPointerCapture(e.pointerId);}catch(_){}el.classList.add('dn');if(window.SND)SND.init();down(e);});
  const end=e=>{if(!el.classList.contains('dn'))return;el.classList.remove('dn');up&&up(e);};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);el.addEventListener('lostpointercapture',end);
}
const sc=()=>APP.scene();
press($('#matk'),()=>{MOB.atk=true;},()=>{MOB.atk=false;});
root.querySelectorAll('.msk').forEach(b=>press(b,()=>{const s=sc();if(s)s.cast(+b.dataset.i);}));
press($('#mdodge'),()=>{const s=sc();if(s)s.dodge();});
press($('#malt'),()=>{const s=sc();if(s)s.secondary();});
press($('#mpet'),()=>{const s=sc();if(s)s.petCast();});
press($('#mint'),()=>{const s=sc();if(s)s.interact();});
root.querySelectorAll('.mp').forEach(b=>press(b,()=>{const s=sc();if(s)s.drink(Object.keys(D.POTIONS)[+b.dataset.i]);}));

/* ---- sanal joystick (ekranın solunda herhangi bir yere dokun; taban parmağın altında belirir) ---- */
{const z=$('#mzone'),j=$('#mjoy'),g=$('#mghost'),RAD=56;let pid=null,ox=0,oy=0;
  const set=(x,y)=>{MOB.joy.x=x;MOB.joy.y=y;};
  z.addEventListener('pointerdown',e=>{if(pid!==null)return;e.preventDefault();pid=e.pointerId;try{z.setPointerCapture(pid);}catch(_){}if(window.SND)SND.init();
    ox=clamp(e.clientX,RAD,innerWidth);oy=clamp(e.clientY,RAD,innerHeight-RAD);j.style.left=(ox-RAD)+'px';j.style.top=(oy-RAD)+'px';j.classList.add('on');g.classList.add('off');j.firstChild.style.transform='';});
  z.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;let dx=e.clientX-ox,dy=e.clientY-oy;const d=Math.hypot(dx,dy);if(d>RAD){dx*=RAD/d;dy*=RAD/d;}
    j.firstChild.style.transform='translate('+dx+'px,'+dy+'px)';const n=Math.min(1,d/RAD);set(n<.18?0:dx/RAD,n<.18?0:dy/RAD);});
  const end=e=>{if(e.pointerId!==pid)return;pid=null;set(0,0);j.classList.remove('on');g.classList.remove('off');};
  z.addEventListener('pointerup',end);z.addEventListener('pointercancel',end);z.addEventListener('lostpointercapture',end);
  MOB.releaseAll=()=>{pid=null;set(0,0);MOB.atk=false;j.classList.remove('on');g.classList.remove('off');root.querySelectorAll('.dn').forEach(b=>b.classList.remove('dn'));};}

/* ---- ☰ menü ---- */
{const ml=$('#mlist'),fsOK=!!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen);
  const items=[['🎒 Envanter',()=>UI.key({key:'i'})],['📜 Karakter',()=>UI.key({key:'c'})],['🗺 Harita',()=>UI.key({key:'m'})],['🐾 Yoldaşlar',()=>UI.key({key:'p'})],['⏸ Duraklat',()=>UI.key({key:'Escape'})]];
  if(fsOK)items.push(['⛶ Tam ekran',()=>MOB.fullscreen()]);
  items.forEach(([t,f])=>{const b=document.createElement('button');b.className='mb ml';b.textContent=t;press(b,()=>{ml.classList.add('hidden');f();});ml.appendChild(b);});
  press($('#mmenu'),()=>ml.classList.toggle('hidden'));
  MOB.fullscreen=()=>{try{const d=document,e=d.documentElement;if(d.fullscreenElement||d.webkitFullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d);}
    else{const f=e.requestFullscreen||e.webkitRequestFullscreen,r=f.call(e,{navigationUI:'hide'});const lock=()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{});}catch(_){}};r&&r.then?r.then(lock).catch(()=>{}):lock();}}catch(_){}};}


/* ---- menü sayfalama: ekrana sığmayan paneller kaydırma yerine sayfalara bölünür (◀ ▶ düğmeleri / yana kaydırma) ---- */
const PG=MOB.pg={page:0,n:1,key:'',box:null,starts:[0],ends:[0]};
const NAVH=50;
MOB.page=pageShow;
function pageShow(k){
  const b=PG.box;if(!b||!b._in)return;k=Math.max(0,Math.min(PG.n-1,k));PG.page=k;
  b._in.style.transform=(b._f&&PG.n===1)?'scale('+b._f+')':'translateY('+(-PG.starts[k])+'px)';b._wr.style.height=(PG.ends[k]-PG.starts[k])+'px';
  nav.querySelector('.pgl').textContent='Sayfa '+(k+1)+' / '+PG.n;
  nav.querySelector('.pgp').disabled=k===0;nav.querySelector('.pgn').disabled=k===PG.n-1;
  const bx=b.querySelector('[data-pgfocus]');
}
function layoutPages(box){
  const wr=box._wr,inn=box._in;box._f=0;inn.style.transform='';inn.style.width='';inn.style.transformOrigin='';wr.style.height='';
  const cs=getComputedStyle(box),padY=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom)+parseFloat(cs.borderTopWidth)+parseFloat(cs.borderBottomWidth);
  const avail=Math.max(120,innerHeight-box.getBoundingClientRect().top-NAVH-padY-2),total=inn.offsetHeight;box._h=total;
  if(total<=avail+2){PG.n=1;PG.starts=[0];PG.ends=[total];PG.page=0;return;}
  for(let f=.95;f>=.74;f-=.03){      // hafif taşma: sayfalamak yerine içeriği küçültüp tek ekrana sığdır
    inn.style.width=(100/f)+'%';inn.style.transformOrigin='0 0';const h=inn.offsetHeight*f;
    if(h<=avail+1){box._f=f;inn.style.transform='scale('+f+')';wr.style.height=h+'px';PG.n=1;PG.starts=[0];PG.ends=[h];PG.page=0;box._h=inn.offsetHeight;return;}}
  inn.style.width='';inn.style.transformOrigin='';
  const base=inn.getBoundingClientRect().top,T=avail*.45,bl=[];
  const wt=e=>/^(BUTTON|INPUT|SELECT|A|TEXTAREA)$/.test(e.tagName)||/\b(slot|chip|tab)\b/.test(e.className+'')?1000:/^(IMG|CANVAS|SVG)$/i.test(e.tagName)?.5:e.children.length===0?3:/\bcard\b/.test(e.className+'')?40:8;
  inn.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(r.height<1||r.width<1)return;if(r.height<=T||e.children.length===0)bl.push([r.top-base,r.bottom-base,wt(e)]);});
  const cand=[...new Set(bl.flatMap(b=>[Math.round(b[0]),Math.round(b[1])]))].sort((a,b)=>a-b);
  const pen=y=>{let p=0;for(const b of bl)if(y>b[0]+1&&y<b[1]-1)p+=b[2];return p;};
  const starts=[0],ends=[];let st=0;
  while(total-st>avail){let y=st+avail,bp=pen(y)+.001;for(const c of cand){if(c>st+avail+.5)break;if(c<=st+avail*.5)continue;const q=pen(c);if(q<bp||(q===bp&&c>y)){bp=q;y=c;}}
    ends.push(y);let ns=1e9;for(const c of bl)if(c[0]>=y-1)ns=Math.min(ns,Math.max(y,c[0]));
    if(ns>y+avail*.25)ns=y;starts.push(ns);st=ns;}
  ends.push(total);PG.n=starts.length;PG.starts=starts;PG.ends=ends;
}
function paginate(){
  const box=$('#panel .box');if(!box||box._pg)return;box._pg=1;
  const key=((box.querySelector('h1,h2,h3')||{}).textContent||'').split(/[\s(·]/)[0];
  const wr=document.createElement('div'),inn=document.createElement('div');wr.className='pgv';inn.className='pgin';
  [...box.childNodes].forEach(n=>{if(!(n.classList&&n.classList.contains('pgfix')))inn.appendChild(n);});wr.appendChild(inn);box.insertBefore(wr,box.firstChild);box._wr=wr;box._in=inn;
  PG.box=box;layoutPages(box);
  const keep=(key&&key===PG.key)?PG.page:0;PG.key=key;pageShow(Math.min(keep,PG.n-1));
  setTimeout(()=>{if(PG.box===box&&box.isConnected&&Math.abs(inn.offsetHeight-box._h)>3){const k=PG.page;layoutPages(box);pageShow(Math.min(k,PG.n-1));}},350);
  let x0=null,y0=0;
  wr.addEventListener('touchstart',e=>{const t=e.touches[0];x0=t.clientX;y0=t.clientY;},{passive:true});
  wr.addEventListener('touchend',e=>{if(x0===null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)>70&&Math.abs(dy)<45&&PG.n>1)pageShow(PG.page+(dx<0?1:-1));},{passive:true});
}
nav.querySelector('.pgp').addEventListener('click',()=>pageShow(PG.page-1));
nav.querySelector('.pgn').addEventListener('click',()=>pageShow(PG.page+1));
new MutationObserver(()=>{PG.n=1;requestAnimationFrame(paginate);}).observe($('#panel'),{childList:true});
addEventListener('resize',()=>{const b=PG.box;if(b&&b.isConnected&&b._in){const k=PG.page;layoutPages(b);pageShow(Math.min(k,PG.n-1));}});

/* ---- durum güncelleme (100 ms): görünürlük, yetenek ikonları, bekleme süresi, iksir sayısı ---- */
const cache={};const set=(el,k,v,fn)=>{if(cache[k]!==v){cache[k]=v;fn(el,v);}};
let wasShown=false;
function tick(){
  const s=sc(),panelOpen=!$('#panel').classList.contains('hidden'),gm=!!$('#gm'),show=!!s&&!panelOpen&&!gm&&!(s.player&&s.player.dead);
  root.classList.toggle('hidden',!show);
  {const cur=window.UI&&UI.cur?UI.cur():null,inRail=!!s&&panelOpen&&TABS.some(t=>t[2]===cur);
   document.documentElement.classList.toggle('panel-open',panelOpen);$('#panel').classList.toggle('hasrail',inRail);rail.classList.toggle('hidden',!inRail);
   rail.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.n===cur));
   const pts=!!s&&((APP.save.points||0)>0||(APP.save.skillPoints||0)>0);rail.querySelector('[data-n="char"]').classList.toggle('badge',pts);
   hudm.classList.toggle('hidden',!(s&&!panelOpen&&!gm&&!(s.player&&s.player.dead)));}
  {const bx=$('#panel .box'),can=!!s&&panelOpen&&!!bx&&[...bx.querySelectorAll('button')].some(b=>/^Kapat/.test(b.textContent)),multi=panelOpen&&PG.n>1;
   cl.classList.toggle('hidden',!can);nav.classList.toggle('hidden',!multi);
   
   if(!panelOpen){PG.key='';PG.n=1;PG.page=0;}}
  if(!show){if(wasShown){MOB.releaseAll();$('#mlist').classList.add('hidden');}wasShown=false;return;}
  wasShown=true;
  const S=APP.save,pl=s.player,st=s.st;
  if(st){const need=L.xpNeed(S.level),f=(sel,v)=>{const e=hudm.querySelector(sel);if(e.firstChild)e.firstChild.style.width=Math.max(0,Math.min(100,v))+'%';};
    set(hudm,'lvl',S.level+'|'+Math.round(S.xp/need*100),(e,v)=>{const a=v.split('|');e.querySelector('.lv b').textContent=a[0];e.querySelector('.lv').style.setProperty('--xp',a[1]);});
    f('.hp',pl.hp/st.hp*100);f('.mp',pl.mana/st.mana*100);
    set(hudm,'hpt',Math.ceil(pl.hp)+'/'+st.hp,(e,v)=>{e.querySelector('.hp span').textContent=v;});set(hudm,'mpt',Math.floor(pl.mana)+'/'+st.mana,(e,v)=>{e.querySelector('.mp span').textContent=v;});
    set(hudm,'cur',S.akce+'|'+S.mat,(e,v)=>{const a=v.split('|');e.querySelector('.cur').textContent='🪙 '+a[0]+'  💎 '+a[1];});}
  set($('#mmenu'),'badge',(S.points||0)>0||(S.skillPoints||0)>0,(e,v)=>e.classList.toggle('badge',v));
  root.querySelectorAll('.msk').forEach((b,i)=>{const k=S.bar[i],x=k&&D.SKILLS[k],cd=k?Math.max(0,pl.cds[k]||0):0;
    set(b,'i'+i,k||'',(e,v)=>{e.querySelector('.ic').textContent=x?x[1]:'·';e.classList.toggle('empty',!x);b._max=0;});
    if(cd>b._max)b._max=cd;if(!cd)b._max=0;
    const p=cd>0?Math.round(cd/(b._max||cd)*100):0;
    set(b,'p'+i,p,(e,v)=>e.style.setProperty('--p',v));
    set(b,'c'+i,cd>0?Math.ceil(cd):0,(e,v)=>{e.querySelector('em').textContent=v||'';});
    set(b,'m'+i,x?pl.mana<x[3]:false,(e,v)=>e.classList.toggle('nomana',!!v));});
  Object.keys(D.POTIONS).slice(0,4).forEach((p,i)=>{const b=root.querySelectorAll('.mp')[i];
    set(b,'pi'+i,p,(e)=>{e.querySelector('img').src=window.REFDATA[D.POTIONS[p][1]];});
    set(b,'pn'+i,S.pot[p],(e,v)=>{e.querySelector('small').textContent=v;e.classList.toggle('empty',!v);});});
  const alt=pl.cds.alt>0?Math.ceil(pl.cds.alt):0;set($('#malt'),'alt',alt,(e,v)=>e.classList.toggle('nomana',v>0));
  const pet=window.PETS&&PETS.active(S);set($('#mpet'),'pet',!!pet,(e,v)=>e.classList.toggle('hidden',!v));
  if(pet){const c=Math.ceil(PETS.cdOf(pet.pet.id));set($('#mpet'),'petcd',c,(e,v)=>{e.querySelector('em').textContent=v>0?v:'';e.classList.toggle('nomana',v>0);});}
  set($('#mint'),'near',!!s.near,(e,v)=>e.classList.toggle('hidden',!v));
}
setInterval(tick,100);

/* ---- genel: kaydırma/yakınlaştırma engeli, sese izin, arka plana geçince duraklat ---- */
document.addEventListener('touchmove',e=>{if(!e.target.closest('#panel .box,#gm,#mlist'))e.preventDefault();},{passive:false});
['gesturestart','gesturechange','contextmenu'].forEach(t=>document.addEventListener(t,e=>e.preventDefault()));
document.addEventListener('pointerdown',e=>{if(window.SND)SND.init();if(!e.target.closest('#mlist,#mmenu'))$('#mlist').classList.add('hidden');},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){const s=sc();if(s){try{L.save(APP.save);}catch(_){}if(!UI.paused()&&!(s.player&&s.player.dead))UI.show('pause');}}});
})();
