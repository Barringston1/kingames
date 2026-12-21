/* HTML arayüzü: HUD, menü, envanter, tüccar, karakter, harita, ayarlar. */
(function(){
const D=window.D,L=window.L,C=window.C,$=s=>document.querySelector(s);
let open=null,msgT,arg=null;
const hud=()=>$('#hud'),panel=()=>$('#panel');
function scene(){return window.APP.scene();}
function itemHTML(it){
  let h='<b class="c'+it.rarity+'">'+it.name+(it.up?' +'+it.up:'')+'</b><br><small>'+(it.req?'<span style="color:'+(it.req===L.clsId(APP.save)?'#8fd48f':'#e66')+'">Sınıf: '+D.CLASSES[it.req].name+'</span> · ':'')+D.RAR[it.rarity].n+' · '+(it.slot==='weapon'?D.CAT[it.cat][0]+' · '+D.CAT[it.cat][2]+' vuruş/sn'+(D.CAT[it.cat][5]?' · iki elli':''):D.SLOTS[it.slot])+'</small>';
  for(const k in it.stats)h+='<br>'+D.STATS[k]+': +'+L.upStat(it,k);
  if(it.el)h+='<br><i>'+{f:'Ateş: yakar',i:'Buz: yavaşlatır',l:'Yıldırım: sersemletebilir',p:'Zehir: zamanla hasar',d:'Karanlık: can çalar'}[it.el]+'</i>';
  if(it.boss)h+='<br><i class="c4">Boss\'a özel</i>';if(it.hard)h+='<br><i class="c5">Zor Mod\'a özel</i>';
  return h;
}
function slotEl(it,label){const d=document.createElement('div');d.className='slot'+(it?' r'+it.rarity:'');if(it&&it.req&&it.req!==L.clsId(APP.save)){d.style.opacity='.4';d.style.filter='grayscale(.9)';d.title='Sınıfına uygun değil';}
  if(it){d.innerHTML='<img src="'+ART.iconURL(it)+'" draggable="false">'+(it.up?'<b>+'+it.up+'</b>':'');{const g=window.SMITH&&it.slot==='weapon'&&SMITH.glow(it.up);if(g)d.classList.add('glow',g.k);else if(it.up)d.style.filter='drop-shadow(0 0 '+it.up+'px #ffd877)';}
    d.onmousemove=e=>{const t=$('#tip');t.innerHTML=itemHTML(it)+'<br><small>Satış: '+L.sellValue(it)+' Akçe</small>';t.classList.remove('hidden');t.style.left=Math.min(e.clientX+14,innerWidth-270)+'px';t.style.top=Math.max(4,Math.min(e.clientY+10,innerHeight-t.offsetHeight-6))+'px';};
    d.onmouseleave=hideTip;}
  else if(label)d.innerHTML='<label>'+label+'</label>';return d;}
function hideTip(){$('#tip').classList.add('hidden');}
function btn(text,fn,off){const b=document.createElement('button');b.textContent=text;b.disabled=!!off;b.onclick=()=>{SND.init();fn();};return b;}
function el(tag,cls,html){const d=document.createElement(tag);if(cls)d.className=cls;if(html!==undefined)d.innerHTML=html;return d;}
function show(name,a){if(name!=='shop')shopSel=null;open=name;arg=a;hideTip();const p=panel();p.innerHTML='';p.classList.remove('hidden');p.classList.toggle('mainmenu',name==='menu');p.dataset.screen=name;const box=el('div',name==='menu'?'':'box');p.appendChild(box);screens[name](box,a);
  if(!['menu','death','settingsMenu','charinfo','classes'].includes(name)){const kb=btn('Kapat (ESC)',close);kb.className='kapat';box.appendChild(kb);}}
function redraw(){if(open){const sc=panel().firstChild.scrollTop;show(open,arg);panel().firstChild.scrollTop=sc;}}
function close(){open=null;hideTip();panel().classList.add('hidden');const sc=scene();if(sc&&sc.input.keyboard)sc.input.keyboard.resetKeys();}
function persist(){L.save(APP.save);redraw();}
let bulkMode=false,bulk=new Set(),selected=null,clickAt=0;
/* Panel her tıkta yeniden çizildiği için çift tık elle ölçülür. */
function pickItem(id,twice){const now=Date.now();if(selected===id&&now-clickAt<400){clickAt=0;twice();persist();}else{selected=id;clickAt=now;redraw();}}
const screens={
  menu(b){const s=APP.save,has=!!L.load();
    /* Ana menü: referans görsel arka plan (logo, çerçeve, sahne) + üzerine gerçek, tıklanabilir düğmeler */
    const st=el('div','mmstage');b.appendChild(st);
    const rows=[[355,60],[430,54],[496,52],[561,53],[628,53],[694,53]];
    const defs=[['Oyuna Başla (yeni karakter)',()=>show('classes'),0,'pri'],
      ['Devam Et',()=>{APP.start(s.prog[s.mode].unlocked);},!has],
      [(s.mode==='normal'?'● ':'○ ')+'Normal Mod',()=>{s.mode='normal';has&&L.save(s);redraw();}],
      [(s.mode==='hard'?'● ':'○ ')+'Zor Mod'+(s.hardOpen?'':' 🔒 <small>(10. boss\'u yen)</small>'),()=>{s.mode='hard';L.save(s);redraw();},!s.hardOpen],
      ['Karakter Bilgileri',()=>show('charinfo')],['Ayarlar',()=>show('settingsMenu')]];
    defs.forEach((d,i)=>{const x=btn('',d[1],d[2]);x.innerHTML=d[0];x.className='mmb'+(d[3]?' pri':'');
      x.style.cssText='left:'+(584/16.72)+'%;width:'+(504/16.72)+'%;top:'+(rows[i][0]/9.41)+'%;height:'+(rows[i][1]/9.41)+'%';st.appendChild(x);});},
  charinfo(b){screens.char(b,true);b.appendChild(btn('Geri',()=>show('menu')));},
  classes(b){const has=!!L.load();let sel=arg||'warrior';
    if(MOB.on)return classesMobile(b,has,sel);
    b.appendChild(el('h2','','Sınıfını Seç'));b.appendChild(el('p','','<small>Bu seçim kalıcıdır; sonradan değiştirilemez.</small>'));
    const row=el('div','');row.style.cssText='display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:8px 0';b.appendChild(row);
    for(const id of D.CLASS_ORDER){const C=D.CLASSES[id],bt=document.createElement('button');bt.style.cssText='display:flex;flex-direction:column;align-items:center;padding:8px 10px;min-width:104px;'+(id===sel?'outline:2px solid '+C.color+';box-shadow:0 0 18px '+C.color+';':'');
      bt.appendChild(EMB.emblem(id,72));bt.appendChild(el('b','',C.name));bt.onclick=()=>{SND.init();show('classes',id);};row.appendChild(bt);}
    const C=D.CLASSES[sel],det=el('div','');det.style.cssText='display:flex;gap:18px;flex-wrap:wrap;justify-content:center;align-items:flex-start;margin-top:10px';b.appendChild(det);
    const pc=EMB.portrait(sel,250,330);pc.style.cssText='border:2px solid '+C.color+';background:#0a070c';det.appendChild(pc);
    const info=el('div','');info.style.cssText='max-width:430px;text-align:left';det.appendChild(info);
    const hd=el('div','');hd.style.cssText='display:flex;align-items:center;gap:10px';hd.append(EMB.emblem(sel,84),el('h2','',C.name));hd.lastChild.style.color=C.color;info.appendChild(hd);
    info.appendChild(el('p','',C.story));info.appendChild(el('p','','<b>Savaş tarzı:</b> '+C.style));info.appendChild(el('p','','<b>Silahlar:</b> '+C.weapons));
    const bs=C.base;info.appendChild(el('p','','<b>Başlangıç:</b> Can '+bs.hp+' · Mana '+bs.mana+' · Saldırı '+bs.atk+' · Savunma '+bs.def+' · Kritik %'+bs.crit+' · Saldırı hızı +%'+bs.aspd+'<br><small>Seviye başına: Can +'+C.grow.hp+' · Mana +'+C.grow.mana+' · Saldırı +'+C.grow.atk+' · Savunma +'+C.grow.def+'</small>'));
    info.appendChild(el('b','','Yetenekler'));for(const k of D.CLS[C.name]){const x=D.SKILLS[k];info.appendChild(el('div','','<small>'+x[1]+' <b>'+x[0]+'</b> (Sv.'+x[2]+') — '+x[5]+'</small>'));}
    const ok=btn('Sınıfı Seç ve Maceraya Başla',()=>{if(has&&!confirm('Mevcut kayıt silinecek. Emin misin?'))return;const keep=APP.save.vol;APP.save=L.newSave(C.name);APP.save.vol=keep;L.save(APP.save);APP.start(0);});ok.style.cssText='margin-top:12px;font-size:17px;padding:10px 18px;border:2px solid '+C.color;info.appendChild(ok);
    if(has)b.appendChild(btn('Geri',()=>show('menu')));},
  chestpick(b,obj){const info=C.info(obj.rec.tier,obj.rec.hard);b.appendChild(el('h2','',info.name));
    const cv=EMB.chest(obj.rec.tier,obj.rec.hard,false,200);cv.style.display='block';cv.style.margin='0 auto';b.appendChild(cv);
    b.appendChild(el('p','','<center>'+info.boss+' tarafından bırakıldı'+(obj.rec.hard?' · <b style="color:#ff7a5a">Zor Mod sandığı</b>':'')+'</center>'));
    const row=el('div','');row.style.cssText='display:flex;gap:10px;justify-content:center';
    row.append(btn('Doğrudan Aç',()=>{close();sc_takeChest(obj,true);}),btn('Envantere Al',()=>{close();sc_takeChest(obj,false);}));b.appendChild(row);},
  wheel(b,res){wheelScreen(b,res);},
  pets(b,npc){petsScreen(b,npc);},
  petreel(b,res){petReelScreen(b,res);},
  settingsMenu(b){volume(b);b.appendChild(btn('Geri',()=>show('menu')));},
  pause(b){b.appendChild(el('h2','','Duraklatıldı'));volume(b);
    b.appendChild(el('p','','<br>'+(MOB.on?'Sol joystick: hareket (hafif itersen yürür) · Büyük düğme: saldırı (basılı tut) · Çevresindeki düğmeler: yetenekler · 💨 kaçınma · ⚡ güçlü saldırı · 🧪 iksirler · ☰ menü: envanter, karakter, harita, yoldaşlar<br>Saldırı ve yetenekler en yakın düşmana otomatik nişan alır.':'WASD koşma · Shift yürüme · Boşluk kaçınma · Sol tık saldırı · Sağ tık güçlü saldırı<br>Q E R yetenek · V yoldaş skill · P yoldaşlar · 1-4 iksir · F etkileşim · I envanter · C karakter · M harita')+'<br><br>'));
    b.appendChild(btn('Ana Menü',()=>APP.menu()));},
  inv(b,shopMode){const s=APP.save;bulk=new Set([...bulk].filter(id=>s.inv.some(q=>q.id===id)));b.appendChild(el('h2','','Envanter ('+s.inv.length+'/'+L.CAP+') · 🪙 '+s.akce+' Akçe · 💎 '+s.mat+' Cevher'));
    const row=el('div','row'),eq=el('div','equip'),right=el('div');row.appendChild(preview());
    for(const k in D.SLOTS){const it=s.equip[k],d=slotEl(it,D.SLOTS[k]);
      if(it){d.draggable=true;d.ondragstart=e=>{hideTip();e.dataTransfer.setData('text','e:'+k);};d.onclick=()=>pickItem(it.id,()=>L.unequip(s,k));}
      d.ondragover=e=>e.preventDefault();d.ondrop=e=>{e.preventDefault();const[t,id]=e.dataTransfer.getData('text').split(':');const x=s.inv.find(q=>q.id===id);if(t==='i'&&x&&x.slot===k){L.equip(s,id);persist();}};eq.appendChild(d);}
    const g=el('div','grid');
    for(let i=0;i<L.CAP;i++){const it=s.inv[i],d=slotEl(it);
      if(it&&bulkMode){d.style.cursor='pointer';if(bulk.has(it.id)){d.style.outline='3px solid #ff5a3a';d.style.background='rgba(255,90,58,.25)';}d.onclick=()=>{bulk.has(it.id)?bulk.delete(it.id):bulk.add(it.id);redraw();};}
      else if(it){d.draggable=true;d.ondragstart=e=>{hideTip();e.dataTransfer.setData('text','i:'+it.id);};d.onclick=()=>pickItem(it.id,()=>L.equip(s,it.id));d.oncontextmenu=e=>{e.preventDefault();L.equip(s,it.id);persist();};}
      d.ondragover=e=>e.preventDefault();d.ondrop=e=>{e.preventDefault();const[t,id]=e.dataTransfer.getData('text').split(':');if(t==='e'){L.unequip(s,id);persist();}};g.appendChild(d);}
    const sellZone=el('div','card sellzone','Satmak için eşyayı buraya sürükle');sellZone.ondragover=e=>e.preventDefault();sellZone.ondrop=e=>{e.preventDefault();const[t,id]=e.dataTransfer.getData('text').split(':');if(t==='i'){L.sell(s,id);persist();}};
    const bar=el('div','card bulkbar');
    const tg=btn(bulkMode?'Toplu seçim: AÇIK':'Toplu Seç / Sil',()=>{bulkMode=!bulkMode;if(!bulkMode)bulk.clear();redraw();});if(MOB.on){tg.className='htog'+(bulkMode?' on':'');b.firstChild.appendChild(tg);}else bar.appendChild(tg);
    if(bulkMode){
      const sel=f=>{s.inv.forEach(q=>{if(f(q))bulk.add(q.id);});redraw();};
      bar.appendChild(el('br'));
      D.RAR.slice(0,4).forEach((r,i)=>bar.appendChild(btn(r.n+' ve altı',()=>sel(q=>q.rarity<=i))));
      bar.appendChild(btn('Sınıfıma uymayanlar',()=>sel(q=>q.req&&q.req!==L.clsId(s))));
      bar.appendChild(btn('Hepsi',()=>sel(()=>true)));bar.appendChild(btn('Temizle',()=>{bulk.clear();redraw();}));
      const items=s.inv.filter(q=>bulk.has(q.id)),tot=items.reduce((a,q)=>a+L.sellValue(q),0),hi=items.filter(q=>q.rarity>=3).length;
      bar.appendChild(el('div','','<br>Seçili: <b>'+items.length+'</b> eşya · yaklaşık <b>'+tot+'</b> Akçe'+(hi?' · <span style="color:#ff7a5a">'+hi+' Epik+ eşya içeriyor!</span>':'')));
      const sb=btn('Seçilenleri Sat ('+items.length+')',()=>{if(!items.length)return;if(!confirm(items.length+' eşya satılacak'+(hi?' (içinde '+hi+' Epik veya üstü var)':'')+'. Onaylıyor musun?'))return;const r=L.sellMany(s,items.map(q=>q.id));bulk.clear();UI.message(r.n+' eşya satıldı: +'+r.akce+' Akçe'+(r.mat?', +'+r.mat+' Cevher':''),2);SND.fx('coin');persist();},!items.length);if(MOB.on){sb.className='hsell';b.firstChild.appendChild(sb);}else bar.appendChild(sb);
    }
    right.append(g,bar,sellZone);
    const sel=s.inv.find(q=>q.id===selected)||Object.values(s.equip).find(q=>q&&q.id===selected);
    if(sel){const inInv=s.inv.includes(sel),c=L.upCost(sel),d=el('div','card itemdetail'),t=el('div','',itemHTML(sel)+'<br>');
      if(inInv)t.append(btn('Tak',()=>{L.equip(s,sel.id);persist();}),btn('Sat ('+L.sellValue(sel)+')',()=>{L.sell(s,sel.id);selected=null;persist();}));
      else t.append(btn('Çıkar',()=>{L.unequip(s,sel.slot);persist();}));
      if(sel.up<10){t.append(el('div','','+'+(sel.up+1)+' için: '+c.akce+' Akçe, '+c.mat+' Cevher · başarı %'+Math.round(c.chance*100)+(sel.up>=7?' · başarısızlıkta seviye düşer':'')),
        btn('Geliştir',()=>{const from=sel.up,r=L.upgrade(s,sel);UI.message(r==='ok'?'Geliştirme başarılı!':r==='fail'?'Geliştirme başarısız!':'Yetersiz kaynak',1.5);
          if((r==='ok'||r==='fail')&&from>=4&&window.SMITH&&SMITH.ready()){L.save(s);SMITH.show(sel,r,()=>persist(),{from,drop:r==='fail'&&sel.up<from});}   // +4'ten sonra demirci ara sahnesi
          else{SND.fx(r==='ok'?'level':'hurt');persist();}},s.akce<c.akce||s.mat<c.mat));}
      d.append(btn('✕',()=>{selected=null;redraw();}),slotEl(sel),t);d.firstChild.className='xsel';right.appendChild(d);}
    else right.appendChild(el('p','hint','Çift tık: tak/çıkar · Tek tık: sat/geliştir<br>Ender ve üstü eşyalar satılınca Cevher de verir.'));
    row.append(eq,right);b.appendChild(row);
    C.ensure(s);
    if(s.chests.length){b.appendChild(el('h3','','Boss Sandıkları ('+s.chests.length+')'));const cg=el('div','shop');
      for(const rec of s.chests){const info=C.info(rec.tier,rec.hard),c=el('div','card'),cv=EMB.chest(rec.tier,rec.hard,false,64);cv.style.cssText='float:left;margin-right:8px';c.appendChild(cv);
        const t=el('div','','<b style="color:'+(rec.hard?'#ff7a5a':'#ffd77a')+'">'+info.name+'</b><br><small>'+rec.from+(rec.hard?' · Zor Mod':'')+' · '+info.boss+'</small><br>');
        t.appendChild(btn('Aç',()=>openChestUI(rec.uid)));c.appendChild(t);cg.appendChild(c);}b.appendChild(cg);}
    if(s.rewards.length){b.appendChild(el('h3','','Ödül Deposu ('+s.rewards.length+') — envanter dolduğu için burada bekliyor'));const rg=el('div','shop');
      for(const it of s.rewards){const c=el('div','card'),t=el('div','',itemHTML(it)+'<br>');t.appendChild(btn('Envantere Al',()=>{if(!C.claimReward(s,it.id))L.onErr('Envanterde yer yok.');persist();}));c.append(slotEl(it),t);rg.appendChild(c);}b.appendChild(rg);}},
  shop(b,npc){const s=APP.save;if(npc.type!=='pet')npc.stock=L.hubShop(s,npc.type).stock;
    b.appendChild(el('h2','',npc.label+' · 🪙 '+s.akce+' Akçe'));
    if(npc.type!=='pet'){const ms=L.restockLeft(s,npc.type);b.appendChild(el('p','','<small>⏳ Stok yenilenmesine: <b>'+Math.floor(ms/60000)+' dk '+String(Math.floor(ms/1000)%60).padStart(2,'0')+' sn</b> · eşyaların nadirliği rastgeledir (en nadir: %'+L.SHOP_W[5]+')</small>'));}
    if(MOB.on){const g=el('div','shop compact');const sel=shopSel;
      const tile=(key,slot,name,price,cls,sold)=>{const c=el('div','card stile'+(sold?' sold':''));c.appendChild(slot);const t=el('div','','<span class="sname '+(cls||'')+'">'+name+'</span><br><b>'+price+' 🪙</b>');c.appendChild(t);c.onclick=()=>{shopSel=key;redraw();};g.appendChild(c);};
      for(const it of npc.stock)tile(it.id||it.name,slotEl(it),it.name+(it.up?' +'+it.up:''),it.sp||it.price,'c'+it.rarity,it.sold);
      if(npc.type==='armor')for(const k in D.POTIONS){const x=D.POTIONS[k],sl=el('div','slot','<img src="'+window.REFDATA[x[1]]+'">');tile('p_'+k,sl,x[0],L.potionPrice(k,scene().tier),'',false);}
      b.appendChild(g);
      const it=npc.stock.find(q=>(q.id||q.name)===sel),pk=sel&&sel.startsWith('p_')?sel.slice(2):null;
      if(it||pk){const d=el('div','card itemdetail'),x=btn('✕',()=>{shopSel=null;redraw();});x.className='xsel';d.appendChild(x);
        if(it){const pr=it.sp||it.price,t=el('div','',itemHTML(it)+'<br><b>'+pr+' Akçe</b><br>');t.appendChild(btn(it.sold?'Satıldı':'Satın Al',()=>{if(L.buyShop(s,it)){SND.fx('coin');UI.message(it.name+' envantere eklendi',1.5);}persist();},it.sold||s.akce<pr||s.inv.length>=L.CAP));d.append(slotEl(it),t);}
        else{const px=D.POTIONS[pk],price=L.potionPrice(pk,scene().tier),t=el('div','','<b>'+px[0]+'</b><br>'+px[3]+'<br>Sende: '+s.pot[pk]+'<br><b>'+price+' Akçe</b><br>');t.appendChild(btn('Satın Al',()=>{L.buyPotion(s,pk,scene().tier);persist();},s.akce<price||s.pot[pk]>=20));d.append(el('div','slot','<img src="'+window.REFDATA[px[1]]+'">'),t);}
        panel().appendChild(d);}
      b.appendChild(btn('Envanteri aç (sat / tak)',()=>show('inv')));return;}
    const g=el('div','shop');
    for(const it of npc.stock){const pr=it.sp||it.price,c=el('div','card'),t=el('div','',itemHTML(it)+'<br><b>'+pr+' Akçe</b><br>');
      t.appendChild(btn(it.sold?'Satıldı':'Satın Al',()=>{if(L.buyShop(s,it)){SND.fx('coin');UI.message(it.name+' envantere eklendi',1.5);}persist();},it.sold||s.akce<pr||s.inv.length>=L.CAP));c.append(slotEl(it),t);if(it.sold)c.style.opacity=.5;g.appendChild(c);}
    if(npc.type==='armor')for(const k in D.POTIONS){const x=D.POTIONS[k],price=L.potionPrice(k,scene().tier),c=el('div','card','<div class="slot"><img src="'+window.REFDATA[x[1]]+'"></div>'),t=el('div','','<b>'+x[0]+'</b><br>'+x[3]+'<br>Sende: '+s.pot[k]+'<br><b>'+price+' Akçe</b><br>');t.appendChild(btn('Satın Al',()=>{L.buyPotion(s,k,scene().tier);persist();},s.akce<price||s.pot[k]>=20));c.appendChild(t);g.appendChild(c);}
    b.appendChild(g);b.appendChild(btn('Envanteri aç (sat / tak)',()=>show('inv')));},
  char(b,ro){const s=APP.save,st=L.stats(s);b.appendChild(el('h2','','Seviye '+s.level+' · XP '+s.xp+'/'+L.xpNeed(s.level)));
    const row=el('div','row'),a=el('div'),c=el('div'),k=el('div'),kx=el('div');
    const look=el('div','look');look.appendChild(preview());look.appendChild(el('br'));{const C=D.CLASSES[L.clsId(s)],h=el('div','',''),em=EMB.emblem(C.id,56);em.style.cssText='vertical-align:middle;margin-right:8px';h.appendChild(em);h.appendChild(el('b','',C.name));h.style.cssText='margin:6px 0;font-size:18px;color:'+C.color;look.appendChild(h);}RIG.VARIANTS.forEach((n,i)=>look.appendChild(btn((s.hero.variant===i?'● ':'')+n,()=>{s.hero.variant=i;persist();})));look.appendChild(el('div','','<small>Sınıf görünümü yalnızca görseldir.</small>'));row.appendChild(look);
    a.appendChild(el('table','',Object.keys(D.STATS).map(q=>'<tr><td>'+D.STATS[q]+'</td><td>'+Math.round(st[q]*10)/10+'</td></tr>').join('')));
    c.appendChild(el('b','','Özellik puanı: '+s.points));
    const names={hp:'HP',atk:'Saldırı',def:'Savunma',crit:'Kritik',aspd:'Saldırı hızı',mspd:'Hareket hızı',mana:'Mana'};
    for(const q in names){const d=el('div','statrow','<span class="sn">'+names[q]+': <b>'+s.attr[q]+'</b></span> ');
      const one=(dir)=>{const n=dir>0?L.addAttr(s,q,1):L.subAttr(s,q,1);persist();};
      d.appendChild(btn('−',MOB.on?()=>one(-1):()=>statBox(q,names[q],-1),ro||s.attr[q]<1));d.appendChild(btn('+',MOB.on?()=>one(1):()=>statBox(q,names[q],1),ro||s.points<1));c.appendChild(d);}
    c.appendChild(btn('Tüm puanları sıfırla',()=>{const n=L.resetAttr(s);persist();UI.message(n+' özellik puanı geri alındı',1.6);},ro||!L.ATTRS.some(q=>s.attr[q]>0)));
    c.appendChild(el('div','','<small>'+(MOB.on?'+ / − : her dokunuşta 1 puan.':'+ / − : miktarı kendin yazarsın.')+' Sıfırlama ücretsizdir, tüm puanlar geri gelir.</small>'));
    k.appendChild(el('b','','Yetenek ağacı · puan: '+s.skillPoints));
    const slots=(q)=>{const w=el('span','');w.appendChild(el('small','',' Bara: '));[0,1,2,3,4].forEach(i=>w.appendChild(btn('QERTG'[i]+(s.bar[i]===q?'✔':''),()=>{if(L.setBar(s,i,q))persist();},ro||s.bar[i]===q)));return w;};
    for(const q of (D.CLS[s.hero.cls]||[])){const x=D.SKILLS[q],r=s.ranks[q]||0,d=el('div','card','<div>'+x[1]+' <b>'+x[0]+'</b> '+(r?'Kademe '+r+'/5':'🔒 Sv.'+x[2])+'<br><small>'+x[5]+' · '+x[3]+' mana · '+x[4]+' sn</small><br></div>');
      if(r&&!ro){d.firstChild.appendChild(btn('Geliştir',()=>{s.skillPoints--;s.ranks[q]++;persist();},s.skillPoints<1||r>=5));
        d.firstChild.appendChild(el('small','',' Tuş: '+(s.bar.indexOf(q)>=0?'QERTG'[s.bar.indexOf(q)]:'—')));d.firstChild.appendChild(slots(q));}
      k.appendChild(d);}
    const ext=(D.CLSX&&D.CLSX[s.hero.cls])||[];
    if(ext.length){const open=ext.filter(q=>s.unlocked2&&s.unlocked2[q]).length;
      kx.appendChild(el('b','','Ek yetenekler (Sv.'+L.SK2_LEVEL+' · her biri '+L.SK2_COST+' puan) · '+open+'/'+ext.length));
      for(const q of ext){const x=D.SKILLS[q],on=!!(s.unlocked2&&s.unlocked2[q]),lv=s.level>=L.SK2_LEVEL;
        const d=el('div','card sk2 '+(on?'open':'locked'),'<div>'+x[1]+' <b>'+x[0]+'</b> '+(on?'<span style="color:#7fe08a">✔ Açık</span>':'🔒 Sv.'+L.SK2_LEVEL+' gerekli')+'<br><small>'+x[5]+' · '+x[3]+' mana · '+x[4]+' sn</small><br></div>');
        const dv=d.firstChild;
        if(on){dv.appendChild(el('small','','Tuş: '+(s.bar.indexOf(q)>=0?'QERTG'[s.bar.indexOf(q)]:'—')));if(!ro)dv.appendChild(slots(q));}
        else if(pend2===q){dv.appendChild(el('small','','Maliyet: '+L.SK2_COST+' yetenek puanı. '));dv.appendChild(btn('Onayla',()=>{const r=L.unlockSkill(s,q);pend2=null;UI.message(r.ok?x[0]+' açıldı!':r.msg,1.8);persist();}));dv.appendChild(btn('Vazgeç',()=>{pend2=null;persist();}));}
        else if(!ro)dv.appendChild(btn('Aç ('+L.SK2_COST+' puan)',()=>{if(!lv)return UI.message('Bu yetenek Sv.'+L.SK2_LEVEL+' ile açılabilir',1.8);if(s.skillPoints<L.SK2_COST)return UI.message('Yetersiz yetenek puanı: '+L.SK2_COST+' gerekli, '+s.skillPoints+' var',2);pend2=q;persist();}));
        kx.appendChild(d);}}
    if(MOB.on){const T=[['📊','Özellikler',a],['➕','Puanlar'+(s.points?' ('+s.points+')':''),c],['✨','Yetenekler'+(s.skillPoints?' ('+s.skillPoints+')':''),k],['🔓','Ek yetenekler',kx]];
      if(ctab>=T.length)ctab=0;const strip=el('div','mtabs');T.forEach((t,i)=>{const x=btn(t[0]+' '+t[1],()=>{ctab=i;redraw();});if(i===ctab)x.classList.add('on');strip.appendChild(x);});
      b.appendChild(strip);row.className='row ctab ctab'+ctab;row.appendChild(T[ctab][2]);b.appendChild(row);}
    else{while(kx.firstChild)k.appendChild(kx.firstChild);row.append(a,c,k);b.appendChild(row);}},
  map(b){const s=APP.save,p=s.prog[s.mode],sc=scene();b.appendChild(el('h2','','Harita — '+(s.mode==='hard'?'Zor Mod':'Normal Mod')));const g=el('div','shop');
    D.MAPS.forEach((m,i)=>{const c=el('div','card'),t=el('div','','<b>'+(i+1)+'. '+m.name+'</b><br>'+m.sub+'<br>Boss: '+m.boss.n+(p.bosses.includes(i)?' ✔':'')+'<br>');
      if(i<=p.unlocked)t.appendChild(btn(sc&&!sc.hub&&sc.tier===i?'Yeniden başlat':'Git',()=>APP.start(i)));
      else if(p.keys.includes(i))t.appendChild(btn('🗝 Anahtarı kullan',()=>{L.useKey(s,i);persist();}));
      else t.appendChild(btn('🔒 Kilitli',()=>{},true));c.appendChild(t);c.style.borderColor=m.alt;g.appendChild(c);});
    if(s.hub&&s.hub.open){const hc=el('div','card'),ht=el('div','','<b>🏪 Tüccar Meydanı</b><br>Boss\'u yendin: tüccarlar seni bekliyor.<br>');ht.appendChild(btn(sc&&sc.hub?'Buradasın':'Git',()=>APP.start(0,{hub:true}),!!(sc&&sc.hub)));hc.appendChild(ht);hc.style.borderColor='#ffd877';g.appendChild(hc);}
    b.appendChild(g);},
  board(b){const s=APP.save,mm=t=>{const ms=L.restockLeft(s,t);return Math.floor(ms/60000)+' dk '+String(Math.floor(ms/1000)%60).padStart(2,'0')+' sn';};
    b.appendChild(el('h2','','İlan Panosu'));
    b.appendChild(el('p','','Silah Tüccarı stok yenilenmesi: <b>'+mm('weapon')+'</b><br>Ekipman Tüccarı stok yenilenmesi: <b>'+mm('armor')+'</b><br>Yoldaş Tüccarı stoğu yenilenmez.<br><br>'+
      'Dükkan eşyalarının nadirlik şansları: '+D.RAR.map((r,i)=>'<span class="c'+i+'">'+r.n+' %'+L.SHOP_W[i]+'</span>').join(' · ')+'<br><small>Nadir eşyalar çok daha pahalıdır. Zor Mod\'da eşyalar en az Epik olur (oyunun mevcut kuralı).</small>'));},
  death(b,lost){b.append(el('h2','','Öldün'),el('p','',lost+' Akçe kaybettin.<br><br>'),btn('Yeniden dene',()=>APP.start(scene().tier)),btn('Ana Menü',()=>APP.menu()));}
};
function classesMobile(b,has,sel){
  const C=D.CLASSES[sel],g=el('div','clsgrid'),side=el('div','clsside');
  for(const id of D.CLASS_ORDER){const CC=D.CLASSES[id],x=document.createElement('button');x.className='clsbtn'+(id===sel?' on':'');x.style.setProperty('--c',CC.color);x.append(EMB.emblem(id,46),el('span','',CC.name));x.onclick=()=>{SND.init();show('classes',id);};side.appendChild(x);}
  const main=el('div','clsmain'),pc=EMB.portrait(sel,250,330);pc.className='clspc';pc.style.borderColor=C.color;
  const info=el('div','clsinfo'),bs=C.base;info.appendChild(el('h2','',C.name));info.lastChild.style.color=C.color;
  info.appendChild(el('p','clsnote','Bu seçim kalıcıdır; sonradan değiştirilemez.'));info.appendChild(el('p','',C.story));
  info.appendChild(el('p','','<b>Tarz:</b> '+C.style));
  info.appendChild(el('p','clsstat','<span>❤ '+bs.hp+'</span><span>🔷 '+bs.mana+'</span><span>⚔ '+bs.atk+'</span><span>🛡 '+bs.def+'</span><span>✦ %'+bs.crit+'</span>'));
  info.appendChild(el('b','','Yetenekler'));const sk=el('div','clssk');for(const k of D.CLS[C.name]){const x=D.SKILLS[k];sk.appendChild(el('div','',x[1]+' <b>'+x[0]+'</b>'));}info.appendChild(sk);
  main.append(pc,info);
  const ok=btn('⚔ Seç ve Maceraya Başla',()=>{if(has&&!confirm('Mevcut kayıt silinecek. Emin misin?'))return;const keep=APP.save.vol;APP.save=L.newSave(C.name);APP.save.vol=keep;L.save(APP.save);APP.start(0);});ok.className='clsgo pgfix';
  g.append(side,main);b.appendChild(g);b.appendChild(ok);if(has){const bk=btn('← Geri',()=>show('menu'));bk.className='clsback pgfix';b.appendChild(bk);}
}
/* özellik puanı miktar kutusu: istenen sayıyı yaz, tek seferde ver (+) veya geri al (−) */
let pend2=null,ctab=0,shopSel=null;
function statBox(q,name,dir){const s=APP.save,max=dir>0?s.points:s.attr[q];if(max<1)return;
  const bg=el('div','statbox');bg.id='statbox';const bx=el('div','card'),inp=document.createElement('input');inp.type='number';inp.min=1;inp.max=max;inp.value=Math.min(max,1);inp.id='statamt';
  const close=()=>bg.remove(),go=()=>{const v=Math.floor(+inp.value);if(!(v>=1)){inp.focus();return;}const n=dir>0?L.addAttr(s,q,v):L.subAttr(s,q,v);close();persist();UI.message((dir>0?'+':'−')+n+' '+name,1.4);};
  inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')go();else if(e.key==='Escape')close();};inp.onkeyup=e=>e.stopPropagation();
  bx.appendChild(el('b','',name+(dir>0?' — kaç puan verilsin?':' — kaç puan geri alınsın?')));bx.appendChild(el('br'));bx.appendChild(el('small','',(dir>0?'Elindeki puan: ':'Bu özellikteki puan: ')+max));bx.appendChild(el('br'));bx.appendChild(inp);
  const row=el('div','');[['1',1],['5',5],['10',10],['Tümü',max]].forEach(([t,v])=>row.appendChild(btn(t,()=>{inp.value=Math.min(max,v);inp.focus();})));bx.appendChild(row);
  const ok=el('div','');ok.appendChild(btn(dir>0?'Puan Ver':'Geri Al',go));ok.appendChild(btn('İptal',close));bx.appendChild(ok);bg.appendChild(bx);bg.onclick=e=>{if(e.target===bg)close();};
  document.body.appendChild(bg);inp.focus();inp.select();}
/* canlı karakter önizlemesi: takılı ekipman iskelet üzerinde gösterilir */
let view=0;
function preview(){
  const c=document.createElement('canvas');c.width=200;c.height=270;c.className='preview';
  const an=new ANIM.Animator((APP.save.equip.weapon||{}).cat||'dagger');let last=performance.now();
  c.title='Tıkla: saldır · Sağ tık: çevir';c.onclick=()=>an.start('attack',.8,{});c.oncontextmenu=e=>{e.preventDefault();view=(view+1)%2;};
  const tick=now=>{const s=APP.save,x=c.getContext('2d');an.setWeapon(s.equip.weapon?s.equip.weapon.cat:'dagger');const p=an.update(Math.max(0,Math.min(.05,(now-last)/1000)),null);last=now;
    x.clearRect(0,0,200,270);x.fillStyle='#0006';x.beginPath();x.ellipse(100,228,52,15,0,0,7);x.fill();RIG.draw(x,92,226,2,p,RIG.heroLook(s),{front:true,flip:view===1});if(c.isConnected)requestAnimationFrame(tick);};
  requestAnimationFrame(tick);return c;
}
function volume(b){const s=APP.save,fq=el('div','','Efekt yoğunluğu: '),
  _q=['Düşük','Orta','Yüksek'].map((n,i)=>btn(((s.fxq===undefined?(MOB.on?0:1):s.fxq)===i?'● ':'')+n,()=>{s.fxq=i;if(L.load())L.save(s);const sc=scene();if(sc&&sc.fx){sc.fx.q=[.4,1,1.6][i];sc.fx.cap=[110,250,420][i];}redraw();}));_q.forEach(x=>fq.appendChild(x));b.appendChild(fq);const d=el('div','','Ses: '),i=document.createElement('input');i.type='range';i.min=0;i.max=1;i.step=.05;i.value=s.vol;i.oninput=()=>{s.vol=+i.value;SND.volume(s.vol);if(L.load())L.save(s);};d.appendChild(i);b.appendChild(d);
  if(window.DIAG){const g=el('div','','Grafik: ');g.appendChild(btn((DIAG.safe()?'● ':'')+'Güvenli mod (Canvas, zemin/beyaz ekran sorunu için)',()=>DIAG.setSafe(!DIAG.safe())));b.appendChild(g);}}
function buildHud(){hud().innerHTML='<div id="danger"></div><div class="top"><div id="info"></div><div id="bossbar" class="bar boss hidden"><i></i><span></span><b style="position:absolute;left:30%;top:0;bottom:0;width:2px;background:#000c"></b><b style="position:absolute;left:65%;top:0;bottom:0;width:2px;background:#000c"></b></div></div><div id="msg"></div><div id="hint"></div>'+hudFrame()+'';}
function hudFrame(){const H=window.HUDIMG,P=r=>'left:'+r[0]+'%;top:'+r[1]+'%;width:'+r[2]+'%;height:'+r[3]+'%';
  return'<div class="bottom"><div id="petslot"></div><div id="hudframe" style="background-image:url('+H.src+');aspect-ratio:'+H.aspect+'">'+
   H.slots.map((r,i)=>'<div class="hs" id="hs'+i+'" style="'+P(r)+'"></div>').join('')+
   '<div class="hp hb" style="'+P(H.hp)+'"><i></i><span></span></div><div class="mp hb" style="'+P(H.mp)+'"><i></i><span></span></div>'+
   '<div class="xp lvl" style="'+P(H.lv)+'"><div class="dia"><div class="lvfill"></div></div><b>1</b></div></div></div>';}
function petSlot(s){const a=PETS.active(s);if(!a)return'';const p=a.pet,cd=Math.ceil(PETS.cdOf(p.id));return'<div class="sk" title="'+p.name+' · '+p.skill+'"><img src="'+PETS.iconURL(p.id)+'" style="width:38px;height:38px;object-fit:contain"><small>'+(p.passive?'pasif':'V')+'</small>'+(cd>0?'<em>'+cd+'</em>':'')+'</div>';}
function bar(sel,v,max,text){const e=$(sel);e.firstChild.style.width=Math.max(0,Math.min(100,v/max*100))+'%';e.lastChild.textContent=text;}
let last=0;
/* ---- GM / hile paneli: köşedeki buton, şifre ister ---- */
const GM_PASS='hile31';let gmOpen=false;window.GMFLAGS={god:false,mana:false,dmg:false};
function gmBox(){let g=$('#gm');if(!g){g=el('div','');g.id='gm';g.style.cssText='position:fixed;inset:0;background:#050307e6;z-index:20;display:flex;justify-content:center;align-items:flex-start;padding-top:4vh;overflow:auto';document.body.appendChild(g);
  g.addEventListener('keydown',e=>e.stopPropagation());g.addEventListener('keyup',e=>e.stopPropagation());}
  g.innerHTML='';const b=el('div','box');g.appendChild(b);gmOpen=true;return b;}
function gmClose(){const g=$('#gm');if(g)g.remove();gmOpen=false;const sc=scene();if(sc&&sc.input&&sc.input.keyboard)sc.input.keyboard.resetKeys();}
function gmLogin(){const b=gmBox();b.appendChild(el('h2','','GM Paneli'));b.appendChild(el('p','','Şifre gir:'));
  const i=document.createElement('input');i.type='password';i.autocomplete='off';i.style.cssText='font-size:16px;padding:6px;margin:6px 0;width:100%';b.appendChild(i);
  const m=el('p','','');m.style.color='#e66';b.appendChild(m);
  const go=()=>{if(i.value===GM_PASS){window.GMOK=true;gmPanel();}else{m.textContent='Yanlış şifre.';i.value='';}};
  i.onkeydown=e=>{if(e.key==='Enter')go();};b.append(btn('Giriş',go),btn('İptal',gmClose));setTimeout(()=>i.focus(),30);}
function gmDo(fn,msg){return()=>{const s=APP.save,sc=scene();fn(s,sc);L.save(s);if(sc&&sc.player&&sc.st)UI.message(msg,1.5);gmPanel(msg);};}
function gmPanel(note){const b=gmBox(),s=APP.save;b.appendChild(el('h2','','GM Paneli — Hileler'));if(typeof note==='string')b.appendChild(el('p','','✔ '+note));
  const F=window.GMFLAGS,g=el('div','col');b.appendChild(g);
  const T=(k,t)=>btn((F[k]?'● ':'○ ')+t,()=>{F[k]=!F[k];gmPanel(t+(F[k]?' açık':' kapalı'));});
  g.append(
   btn('Seviyeyi 100 yap',gmDo(s=>{const d=100-s.level;if(d>0){s.level=100;s.xp=0;s.points+=3*d;s.skillPoints+=d;}L.ensureSkills(s);},'Seviye 100')),
   btn('Tüm skilleri tam geliştir (Kademe 5)',gmDo(s=>{L.ensureSkills(s);for(const id of D.CLS[s.hero.cls])s.ranks[id]=5;},'Skiller Kademe 5')),
   btn('Tüm haritaların kilidini aç (Normal + Zor)',gmDo(s=>{for(const m of['normal','hard']){const p=s.prog[m];p.unlocked=9;p.keys=[];p.bosses=[0,1,2,3,4,5,6,7,8,9];}s.hardOpen=true;},'Tüm haritalar açıldı')),
   btn('+1.000.000 Akçe, +1000 malzeme',gmDo(s=>{s.akce+=1000000;s.mat+=1000;},'Akçe ve malzeme eklendi')),
   btn('+100 özellik puanı, +20 yetenek puanı',gmDo(s=>{s.points+=100;s.skillPoints+=20;},'Puanlar eklendi')),
   btn('Giyili ekipmanı +10 yap',gmDo(s=>{for(const k in s.equip)if(s.equip[k])s.equip[k].up=10;},'Ekipman +10')),
   btn('Tüm iksirleri 20 yap',gmDo(s=>{for(const k in s.pot)s.pot[k]=20;},'İksirler dolduruldu')),
   btn('Tüm yoldaşlara 10 parça ekle',gmDo(s=>{PETS.ensure(s);PETS.LIST.forEach(p=>PETS.addShard(s,p.id,10));},'Her yoldaşa 10 parça eklendi (Sv.15 gerekir)')),
   btn('Yoldaş sandığı için 20.000 Akçe ekle',gmDo(s=>{s.akce+=20000;},'+20.000 Akçe')),
   btn('Her haritadan 1 sandık ekle (Normal + Zor)',gmDo(s=>{for(let t=0;t<10;t++){C.addChest(s,t,false);C.addChest(s,t,true);}},'20 boss sandığı eklendi (Envanter ▸ Boss Sandıkları)')),
   btn('Canı ve manayı doldur',gmDo((s,sc)=>{if(sc&&sc.player&&sc.st){sc.player.hp=sc.st.hp;sc.player.mana=sc.st.mana;sc.player.cds={};}},'Can/mana dolu')),
   btn('Bekleme sürelerini sıfırla',gmDo((s,sc)=>{if(sc&&sc.player)sc.player.cds={};},'Bekleme sıfırlandı')),
   btn('Sahnedeki tüm düşmanları öldür',gmDo((s,sc)=>{if(sc&&sc.enemies)for(const e of sc.enemies.slice())if(!e.dead){e.hp=0;sc.kill(e);}},'Düşmanlar öldürüldü')),
   T('god','Ölümsüzlük'),T('mana','Sınırsız mana'),T('dmg','10x hasar'));
  b.appendChild(el('p','','<small>Değişiklikler kayda yazılır (bayraklar yalnızca bu oturum için). Haritaları yeniden başlatmadan menü/harita ekranında kilitler güncellenir.</small>'));
  b.appendChild(btn('Kapat',gmClose));}
function gmButton(){if($('#gmbtn'))return;const b=el('button','','GM');b.id='gmbtn';b.style.cssText='position:fixed;right:8px;top:8px;z-index:30;opacity:.6;padding:4px 9px;font-size:12px;cursor:pointer';b.onmouseenter=()=>b.style.opacity=1;b.onmouseleave=()=>b.style.opacity=.6;
  b.onclick=()=>{SND.init();if(gmOpen){gmClose();return;}window.GMOK?gmPanel():gmLogin();};document.body.appendChild(b);}
gmButton();
L.onErr=msg=>{let t=$('#toast');if(!t){t=el('div','');t.id='toast';t.style.cssText='position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#2a0c10;border:2px solid #b3262e;color:#ffd6d6;padding:10px 18px;z-index:40;font-size:15px;pointer-events:none';document.body.appendChild(t);}t.textContent=msg;t.style.display='block';clearTimeout(t._t);t._t=setTimeout(()=>t.style.display='none',2600);};
function banner(name,title){let b=$('#banner');if(!b){b=el('div','');b.id='banner';b.style.cssText='position:fixed;left:0;right:0;top:22%;text-align:center;z-index:12;pointer-events:none;transition:opacity .6s;text-shadow:0 0 20px #000,0 0 40px #a00';document.body.appendChild(b);}
  b.innerHTML='<div style="font-size:44px;letter-spacing:6px;color:#ffd9a0">☠ '+name+' ☠</div><div style="font-size:19px;color:#e8b0a0;margin-top:6px">'+title+'</div>';b.style.opacity=1;clearTimeout(b._t);b._t=setTimeout(()=>b.style.opacity=0,3600);}
const sc_takeChest=(obj,openNow)=>{const sc=scene();if(sc&&sc.takeBossChest)sc.takeBossChest(obj);if(openNow)openChestUI(obj.rec.uid);else UI.message(C.info(obj.rec.tier,obj.rec.hard).name+' envantere eklendi',2.5);};
function openChestUI(uid){const s=APP.save,res=C.openChest(s,uid);if(!res)return;L.save(s);SND.init();show('wheel',res);}
/* ---- Yoldaşlar: yönetim ekranı + pet sandığı rulet ---- */
function petsScreen(b,npc){const s=APP.save,PT=window.PETS;PT.ensure(s);const C0=PT.CFG,lock=s.level<C0.unlockLevel;
  b.appendChild(el('h2','',(npc?npc.label:'Yoldaşlar')+' · 🪙 '+s.akce+' Akçe'));
  b.appendChild(el('p','',lock?'<b style="color:#ff7a5a">Yoldaşların kilidi Sv. '+C0.unlockLevel+'\'te açılır (şu an Sv. '+s.level+').</b> Parçalar şimdiden toplanır.':'Aynı anda tek yoldaş çağrılır. Skill: <b>V</b> tuşu · Yoldaş ekranı: <b>P</b>. Yoldaş değiştirince aktif etkisi biter, bekleme süreleri devam eder, yeni yoldaş '+C0.swapLock+' sn hazırlanır.'));
  if(npc){const cd=el('div','card');cd.appendChild(el('div','','<b>🎁 Yoldaş Sandığı — '+C0.chestPrice.toLocaleString('tr-TR')+' Akçe</b><br><small>13 yoldaşın her biri eşit şansla (%'+(100/13).toFixed(2)+') çıkar; her sandıktan mutlaka bir yoldaş gelir. Zaten sahip olduğun çıkarsa +'+C0.dupShards+' parça verir.</small><br>'));
    cd.appendChild(btn('Sandığı Aç',()=>{const r=PT.openChest(s);if(!r.ok){L.onErr(r.why);return;}L.save(s);SND.init();show('petreel',r);},lock||s.akce<C0.chestPrice));b.appendChild(cd);}
  for(const g of['def','dmg','buff']){b.appendChild(el('h3','',PT.GR[g]+' Yoldaşlar'));const grid=el('div','shop');
    PT.LIST.filter(p=>p.group===g).forEach(p=>{const lv=s.pets.owned[p.id]||0,sh=s.pets.shards[p.id]||0,act=s.pets.active===p.id,c=el('div','card');
      const im=new Image();im.src=PT.iconURL(p.id);im.style.cssText='height:96px;float:left;margin-right:8px;'+(lv?'':'filter:grayscale(.85) brightness(.7)');c.appendChild(im);
      const v=p.f(Math.max(1,lv)),t=el('div','','<b style="color:'+p.col+'">'+p.name+'</b> <small>'+PT.GR[p.group]+(lv?' · Sv. '+lv+'/'+C0.maxLevel:' · 🔒')+'</small><br><i>'+p.skill+'</i> <small>('+(p.passive?'pasif · bekleme '+v.icd:'bekleme '+p.cd)+' sn)</small><br><small>'+p.d(v)+'</small><br><small>Parça: <b>'+Math.min(sh,999)+'</b>'+(lv?(lv<C0.maxLevel?' / '+PT.upgradeCost(lv)+' (geliştirme)':' (en yüksek seviye)'):' / '+C0.shardsToUnlock)+'</small><br>');
      if(lv){t.appendChild(btn(act?'✔ Aktif (geri gönder)':'Çağır',()=>{const r=PT.setActive(s,act?null:p.id);if(!r.ok)L.onErr(r.why);persist();}));
        if(lv<C0.maxLevel)t.appendChild(btn('Geliştir',()=>{const r=PT.upgrade(s,p.id);if(!r.ok)L.onErr(r.why);else SND.fx('level');persist();},sh<PT.upgradeCost(lv)));
        if(lv<C0.maxLevel)t.appendChild(el('small','',' → '+p.d(p.f(lv+1))));}
      else if(npc)t.appendChild(btn('Kilidi Aç ('+C0.shardsToUnlock+' parça)',()=>{const r=PT.unlock(s,p.id);if(!r.ok)L.onErr(r.why);else{SND.fx('level');UI.message(p.name+' yoldaşın oldu!',2);}persist();},lock||sh<C0.shardsToUnlock));
      else t.appendChild(el('small','','Kilidi Yoldaş Tüccarı\'nda açılır.'));
      c.appendChild(t);grid.appendChild(c);});b.appendChild(grid);}
  const sc=scene();if(sc&&sc.petSync)sc.petSync();}
function petReelScreen(b,res){const PT=window.PETS,{index,pet,dup}=res,LIST=PT.LIST,TAU=Math.PI*2;
  b.appendChild(el('h2','','Yoldaş Sandığı'));
  const wrap=el('div','');wrap.style.cssText='display:flex;flex-direction:column;gap:12px;align-items:center';b.appendChild(wrap);
  const W=960,H=300,CW=118,CH=168,GAP=6,STEP=CW+GAP,cv=document.createElement('canvas');cv.width=W;cv.height=H;
  cv.style.cssText='max-width:94vw;height:auto;border:3px solid #c9a24a;border-radius:6px;box-shadow:0 0 30px #000,inset 0 0 40px #000;background:radial-gradient(#2a1c10,#0a0608)';wrap.appendChild(cv);const g=cv.getContext('2d');
  const out=el('div','');out.style.cssText='text-align:center';wrap.appendChild(out);
  wrap.appendChild(el('div','','<small>13 yoldaşın her biri eşit şansla (%7,69) çıkar. Sonuç çark dönmeden belirlenmiştir.</small>'));
  const N=64,WIN=52,strip=[];for(let i=0;i<N;i++){let v=i===WIN?index:Math.floor(Math.random()*LIST.length),n=0;while(i!==WIN&&n++<8&&(v===strip[i-1]||v===strip[i-2]||v===index))v=Math.floor(Math.random()*LIST.length);strip.push(v);}
  const icons=LIST.map(p=>{const im=new Image();im.src=PT.iconURL(p.id);return im;});
  const jit=(Math.random()-.5)*.7*CW,dist=WIN*STEP+CW/2+jit-W/2,TA=1.4,TD=6.4,P=2.6,vmax=dist/(TA/4+TD/(P+1));
  const pos=t=>t<TA?vmax*TA/4*Math.pow(t/TA,4):vmax*TA/4+vmax*TD/(P+1)*(1-Math.pow(1-Math.min(1,(t-TA)/TD),P+1));
  function card(x,i,hl){const p=LIST[strip[i]],col=PT.GCOL[p.group],y=(H-CH)/2,gr=g.createLinearGradient(0,y,0,y+CH);gr.addColorStop(0,'#1b1418');gr.addColorStop(1,p.col+'66');g.fillStyle=gr;g.fillRect(x,y,CW,CH);
    g.fillStyle=p.col;g.fillRect(x,y+CH-6,CW,6);g.strokeStyle=hl?'#fff':p.col+'88';g.lineWidth=hl?3:1.5;g.strokeRect(x+.5,y+.5,CW-1,CH-1);
    const im=icons[strip[i]];if(im.complete&&im.naturalWidth){const k=Math.min(96/im.naturalWidth,96/im.naturalHeight);g.drawImage(im,x+CW/2-im.naturalWidth*k/2,y+12+(96-im.naturalHeight*k)/2,im.naturalWidth*k,im.naturalHeight*k);}
    g.fillStyle='#e8dcc0';g.font='bold 13px Georgia';g.textAlign='center';g.fillText(p.name,x+CW/2,y+CH-40);g.fillStyle=col;g.font='11px Georgia';g.fillText(PT.GR[p.group],x+CW/2,y+CH-22);}
  const t0=performance.now();let lastIdx=-1,done=false,snd=false,raf=0;
  function frame(now){if(open!=='petreel'||!cv.isConnected){cancelAnimationFrame(raf);return;}
    const t=(now-t0)/1000,c=W/2;g.clearRect(0,0,W,H);
    if(t<1.2){g.save();g.translate(c,H/2);g.rotate(t*2);g.strokeStyle='#ffd34a';g.globalAlpha=.8;g.lineWidth=3;g.beginPath();g.arc(0,0,40+t*70,0,TAU);g.stroke();for(let i=0;i<6;i++){g.rotate(TAU/6);g.fillStyle='#ffd34a';g.fillRect(40+t*70-3,-3,6,6);}g.restore();if(t>.9){g.fillStyle='rgba(255,246,192,'+Math.max(0,(t-.9)/.3*.7)+')';g.fillRect(0,0,W,H);}}
    if(t>=1.0){const tt=Math.min(TA+TD,t-1.0),off=pos(tt);if(!snd){snd=true;SND.fx('spin');}
      g.save();g.globalAlpha=Math.min(1,(t-1.0)/.3);const first=Math.max(0,Math.floor(off/STEP)-1),last=Math.min(N-1,Math.ceil((off+W)/STEP));
      for(let i=first;i<=last;i++)card(i*STEP-off,i,done&&i===WIN&&(Math.floor(now/180)%2===0));g.restore();
      const ed=g.createLinearGradient(0,0,W,0);ed.addColorStop(0,'rgba(8,4,6,.95)');ed.addColorStop(.14,'rgba(8,4,6,0)');ed.addColorStop(.86,'rgba(8,4,6,0)');ed.addColorStop(1,'rgba(8,4,6,.95)');g.fillStyle=ed;g.fillRect(0,0,W,H);
      g.shadowColor='#ffd34a';g.shadowBlur=14;g.fillStyle='#ffd34a';g.fillRect(c-2,10,4,H-20);g.shadowBlur=0;g.strokeStyle='#000';g.lineWidth=2;
      for(const[y0,dir]of[[4,1],[H-4,-1]]){g.beginPath();g.moveTo(c-14,y0);g.lineTo(c+14,y0);g.lineTo(c,y0+dir*20);g.closePath();g.fill();g.stroke();}
      const k=Math.floor((off+c)/STEP);if(k!==lastIdx){if(lastIdx>=0)SND.fx('tick');lastIdx=k;cv._under=strip[Math.min(N-1,Math.max(0,k))];}
      if(tt>=TA+TD&&!done){done=true;cv._done=true;finish();}}
    raf=requestAnimationFrame(frame);}
  function finish(){SND.fx('winbig');const cd=el('div','card');cd.style.cssText='display:inline-block;border:2px solid '+pet.col+';box-shadow:0 0 28px '+pet.col+';animation:pop .5s';
    const im=new Image();im.src=PT.iconURL(pet.id);im.style.cssText='height:130px;float:left;margin-right:12px';cd.appendChild(im);
    cd.appendChild(el('div','','<b style="color:'+pet.col+';font-size:18px">'+pet.name+'</b> <small>'+PT.GR[pet.group]+'</small><br><i>'+pet.skill+'</i><br><small>'+pet.d(pet.f(1))+'</small><br><b>'+(dup?'Zaten sahiptin: +'+PT.CFG.dupShards+' parça verildi.':'Yeni yoldaş! Listeden çağırabilirsin.')+'</b>'));
    out.appendChild(el('h3','','Kazandın!'));out.appendChild(cd);cv._shown=pet.name;cv._index=index;}
  cv.id='petcv';cv._expect=index;b.appendChild(btn('Yoldaşlara dön',()=>show('pets',scene()&&scene().npcs&&scene().npcs.find(n=>n.type==='pet'))));raf=requestAnimationFrame(frame);}
const RC=['#c8c8c8','#4fc95a','#4a8dff','#b45cff','#ff9a2e','#ff3b3b'];
function wheelScreen(b,res){
  const {rec,index,item,where}=res,pool=C.pool(rec.tier,rec.hard),info=C.info(rec.tier,rec.hard),TAU=Math.PI*2;
  b.appendChild(el('h2','',info.name));
  const wrap=el('div','');wrap.style.cssText='display:flex;flex-direction:column;gap:12px;align-items:center';b.appendChild(wrap);
  const W=960,H=300,CW=118,CH=168,GAP=6,STEP=CW+GAP,cv=document.createElement('canvas');cv.width=W;cv.height=H;
  cv.style.cssText='max-width:94vw;height:auto;border:3px solid #c9a24a;border-radius:6px;box-shadow:0 0 30px #000,inset 0 0 40px #000;background:radial-gradient(#2a1c10,#0a0608)';wrap.appendChild(cv);const g=cv.getContext('2d');
  const out=el('div','');out.style.cssText='min-height:10px;text-align:center';wrap.appendChild(out);
  const side=el('div','');side.style.cssText='max-width:560px;text-align:left';wrap.appendChild(side);if(MOB.on)side.style.display='none';
  const pr=C.probs(rec.tier,rec.hard);let h='<b>Şans oranları</b> <small>(harita ilerledikçe nadir eşya şansı artar)</small><table>';pr.forEach((p,i)=>h+='<tr><td style="color:'+RC[rec.hard?Math.max(3,i<3?3:i):i]+'">'+C.CATNAME[i]+'</td><td>%'+(p<1?p.toFixed(2):p.toFixed(1))+'</td></tr>');h+='</table>';side.appendChild(el('div','',h));
  const det=el('details','','<summary>Tüm ödüller ve ihtimalleri</summary>');const lst=el('div','');lst.style.cssText='max-height:190px;overflow:auto;font-size:12px';
  lst.innerHTML=pool.slice().sort((a,b)=>b.pct-a.pct).map(e=>'<div style="color:'+RC[e.rarity]+'">'+e.item.name+' <small>('+D.CLASSES[e.item.req].name+') %'+e.pct.toFixed(e.pct<1?3:2)+'</small></div>').join('');det.appendChild(lst);side.appendChild(det);
  /* şerit: kazanan önceden belirli; diğer kartlar havuz ağırlığına göre doldurulur */
  const N=64,WIN=52,cum=[];let acc=0;pool.forEach(e=>{acc+=e.pct;cum.push(acc);});
  const draw=()=>{const r=Math.random()*acc;let i=cum.findIndex(c=>r<c);return i<0?0:i;};
  const strip=[];for(let i=0;i<N;i++){let v=i===WIN?index:draw(),n=0;while(i!==WIN&&n++<8&&(v===strip[i-1]||v===strip[i-2]||v===index))v=draw();strip.push(v);}
  const icons=pool.map(e=>{const im=new Image();im.onload=()=>{};im.src=ART.iconURL(e.item);return im;});
  const jit=(Math.random()-.5)*.7*CW,dist=WIN*STEP+CW/2+jit-W/2;      // son konum: kazanan kartın içinde, işaretçinin altında
  const TA=1.4,TD=6.4,P=2.6,vmax=dist/(TA/4+TD/(P+1));
  const pos=t=>t<TA?vmax*TA/4*Math.pow(t/TA,4):vmax*TA/4+vmax*TD/(P+1)*(1-Math.pow(1-Math.min(1,(t-TA)/TD),P+1));
  const chestC=[EMB.chest(rec.tier,rec.hard,false,300),EMB.chest(rec.tier,rec.hard,true,300)];
  function card(x,i,hl){const e=pool[strip[i]],col=RC[e.rarity],y=(H-CH)/2;
    const gr=g.createLinearGradient(0,y,0,y+CH);gr.addColorStop(0,'#1b1418');gr.addColorStop(1,col+'66');g.fillStyle=gr;g.fillRect(x,y,CW,CH);
    g.fillStyle=col;g.fillRect(x,y+CH-6,CW,6);g.strokeStyle=hl?'#fff':col+'88';g.lineWidth=hl?3:1.5;g.strokeRect(x+.5,y+.5,CW-1,CH-1);
    const im=icons[strip[i]];if(im.complete&&im.naturalWidth)g.drawImage(im,x+CW/2-40,y+20,80,80);
    g.fillStyle='#e8dcc0';g.font='11px Georgia';g.textAlign='center';const nm=e.item.name,w=nm.length>17?nm.slice(0,16)+'…':nm;g.fillText(w,x+CW/2,y+CH-34);
    g.fillStyle=col;g.fillText(D.RAR[e.rarity].n,x+CW/2,y+CH-18);}
  const t0=performance.now();let lastIdx=-1,opened=false,done=false,spinSnd=false,raf=0,tEnd=0;
  function frame(now){
    if(open!=='wheel'||!cv.isConnected){cancelAnimationFrame(raf);return;}
    const t=(now-t0)/1000,c=W/2;g.clearRect(0,0,W,H);
    if(t<1.5){const shake=t<.9?Math.sin(t*60)*(3+t*5):0;if(t>.9&&!opened){opened=true;SND.fx('chestopen');}
      g.save();g.translate(c+shake,H/2+20);const k=.9+Math.max(0,t-.9)*.4;g.scale(k,k);g.globalAlpha=Math.max(0,Math.min(1,1-(t-1.1)/.4));g.drawImage(chestC[t>.9?1:0],-150,-130);g.restore();
      if(t>.9){g.save();g.globalAlpha=Math.max(0,1-(t-.9)/.6);g.fillStyle='#fff6c0';g.fillRect(0,0,W,H);g.restore();}}
    if(t>=1.1){const tt=Math.min(TA+TD,t-1.1),off=pos(tt);if(!spinSnd){spinSnd=true;SND.fx('spin');}
      g.save();g.globalAlpha=Math.min(1,(t-1.1)/.4);
      const first=Math.max(0,Math.floor(off/STEP)-1),last=Math.min(N-1,Math.ceil((off+W)/STEP));
      for(let i=first;i<=last;i++)card(i*STEP-off,i,done&&i===WIN&&(Math.floor(now/180)%2===0));
      g.restore();
      const ed=g.createLinearGradient(0,0,W,0);ed.addColorStop(0,'rgba(8,4,6,.95)');ed.addColorStop(.14,'rgba(8,4,6,0)');ed.addColorStop(.86,'rgba(8,4,6,0)');ed.addColorStop(1,'rgba(8,4,6,.95)');g.fillStyle=ed;g.fillRect(0,0,W,H);
      g.shadowColor='#ffd34a';g.shadowBlur=14;g.fillStyle='#ffd34a';g.fillRect(c-2,10,4,H-20);g.shadowBlur=0;
      g.strokeStyle='#000';g.lineWidth=2;for(const[y0,dir]of[[4,1],[H-4,-1]]){g.beginPath();g.moveTo(c-14,y0);g.lineTo(c+14,y0);g.lineTo(c,y0+dir*20);g.closePath();g.fill();g.stroke();}
      const k=Math.floor((off+c)/STEP);if(k!==lastIdx){if(lastIdx>=0)SND.fx('tick');lastIdx=k;cv._under=strip[Math.min(N-1,Math.max(0,k))];}
      if(tt>=TA+TD&&!done){done=true;cv._done=true;finish();}}
    raf=requestAnimationFrame(frame);}
  function finish(){SND.fx(item.rarity>=4?'winbig':'win');
    const cd=el('div','card');cd.style.cssText='display:inline-block;border:2px solid '+RC[item.rarity]+';box-shadow:0 0 28px '+RC[item.rarity]+';animation:pop .5s';
    const big=slotEl(item);big.style.transform='scale(1.6)';big.style.margin='14px 18px';cd.appendChild(big);
    cd.appendChild(el('div','',itemHTML(item)+'<br><b>'+(where==='inv'?'Envantere eklendi.':'Envanter dolu: Ödül Deposu\'na aktarıldı.')+'</b>'));out.appendChild(el('h3','','Kazandın!'));out.appendChild(cd);cv._shown=item.name;cv._index=index;
    if(MOB.on){cv.style.display='none';side.style.display='none';big.style.transform='none';big.style.margin='4px 10px';cd.classList.add('wincard');setTimeout(()=>dispatchEvent(new Event('resize')),30);}}
  cv.id='wheelcv';cv._expect=index;
  raf=requestAnimationFrame(frame);
}
const UI={
  banner,
  show,close,
  paused:()=>!!open||gmOpen,
  hud(on){if(on&&!$('#info'))buildHud();if(!on){const d=$('#danger');if(d)d.classList.remove('on');if(window.SND)SND.danger(false);}hud().classList.toggle('hidden',!on);},
  message(t,sec){if(!$('#msg'))buildHud();$('#msg').textContent=t;clearTimeout(msgT);msgT=setTimeout(()=>{$('#msg').textContent='';},sec*1000);},
  death(lost){setTimeout(()=>show('death',lost),900);},
  update(sc){if(sc.time0-last<80&&sc.time0>last)return;last=sc.time0;const s=APP.save,pl=sc.player,st=sc.st;if(window.GMOK&&st){if(GMFLAGS.god){pl.inv=Math.max(pl.inv,.5);pl.hp=Math.max(pl.hp,st.hp*.999);}if(GMFLAGS.mana)pl.mana=st.mana;}
    const total=sc.waveList.length,w=sc.hub?'Güvenli bölge':sc.cleared?'Bölge temizlendi':sc.portal?'Portal açık':sc.boss?'BOSS':sc.wave<0?'Hazırlan':'Dalga '+(sc.wave+1)+'/'+total+' · Kalan '+(sc.enemies.length+sc.queue.length);
    $('#info').innerHTML=MOB.on?sc.map.name+(s.mode==='hard'?' <span class="c5">ZOR</span>':'')+' · '+w:sc.map.name+(s.mode==='hard'?' <span class="c5">ZOR</span>':'')+' · '+w+' · <b>🪙 '+s.akce+' Akçe</b> · 💎 '+s.mat+' · Sv. '+s.level+(s.points?' <b>(+'+s.points+' puan: C)</b>':'');
    bar('.hp',pl.hp,st.hp,'HP '+Math.ceil(pl.hp)+' / '+st.hp);bar('.mp',pl.mana,st.mana,'Mana '+Math.floor(pl.mana)+' / '+st.mana);
    const bb=$('#bossbar');bb.classList.toggle('hidden',!sc.boss);if(sc.boss)bar('#bossbar',sc.boss.hp,sc.boss.max,sc.boss.def.n+' · '+['Faz 1','Faz 2 — Öfke','Faz 3 — Son Savaş'][sc.boss.phase-1]+' · '+Math.ceil(sc.boss.hp/sc.boss.max*100)+'%');
    const cells=s.bar.map((k,i)=>{const x=k&&D.SKILLS[k],cd=k?pl.cds[k]:0;return(x?'<span class="ic">'+x[1]+'</span>':'<span class="ic dim">·</span>')+'<small>'+'QERTG'[i]+'</small>'+(cd>0?'<em>'+Math.ceil(cd)+'</em>':'');});
    cells.push('<span class="ic">🖱</span><small>Sağ tık</small>'+(pl.cds.alt>0?'<em>'+Math.ceil(pl.cds.alt)+'</em>':''));
    Object.keys(D.POTIONS).slice(0,4).forEach((p,i)=>cells.push('<img src="'+window.REFDATA[D.POTIONS[p][1]]+'"><small>'+(i+1)+' · '+s.pot[p]+'</small>'));
    for(let i=0;i<10;i++){const e=$('#hs'+i);if(!e)break;const h=cells[i]||'';if(e._h!==h){e._h=h;e.innerHTML=h;}}
    $('#petslot').innerHTML=petSlot(s);
    {const need=L.xpNeed(s.level),pc=Math.max(0,Math.min(100,s.xp/need*100)),lv=$('.xp.lvl');lv.title='XP '+s.xp+' / '+need;lv.querySelector('.lvfill').style.height=pc+'%';lv.querySelector('b').textContent=s.level;}
    {const r=st.hp>0?pl.hp/st.hp:1,d=$('#danger'),was=d.classList.contains('on'),on=!pl.dead&&(was?r<=.35:r<=.25);   // %25'te açılır, %35'in üstüne çıkınca kapanır
      if(on!==was){d.classList.toggle('on',on);SND.danger(on);}}
    $('#hint').textContent=sc.near?sc.near.hint:'';},
  key(e){if(gmOpen)return;const k=(e.code&&/^Key[A-Z]$/.test(e.code)?e.code.slice(3):e.key).toLowerCase(),sc=scene();if(!sc||(sc.player&&sc.player.dead))return;
    if(open==='classes')return;if(k==='escape'){open?close():show('pause');return;}
    const panels={i:'inv',c:'char',m:'map',p:'pets'};
    if(panels[k]){open===panels[k]?close():show(panels[k]);return;}
    if(open)return;
    if(k==='q')sc.cast(0);else if(k==='e')sc.cast(1);else if(k==='r')sc.cast(2);else if(k==='t')sc.cast(3);else if(k==='g')sc.cast(4);else if(k==='f')sc.interact();else if(k==='v')sc.petCast();else if(k===' ')sc.dodge();else if('1234'.includes(k))sc.drink(Object.keys(D.POTIONS)[+k-1]);}
};
UI.cur=()=>open;
window.UI=UI;
})();
