/* Tanılama + güvenli mod: hata olursa ekranda kopyalanabilir rapor çıkar; WebGL kaybolursa Canvas moduna geçer. */
(function(){
const LOG=[];let game=null,box=null,btn=null;
const ls={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}},del(k){try{localStorage.removeItem(k);}catch(e){}}};
const q=new URLSearchParams(location.search);
if(q.get('safe')==='1')ls.set('bs_safe','1');if(q.get('safe')==='0')ls.del('bs_safe');
function safe(){return ls.get('bs_safe')==='1';}
function info(){
  const r=game&&game.renderer,o=[];
  o.push('BarringstoN tanı raporu');
  o.push('Mod: '+(safe()?'GÜVENLİ (Canvas)':'normal')+' | Renderer: '+(r?(r.type===1?'CANVAS':r.type===2?'WEBGL':r.type):'?'));
  try{if(r&&r.gl){const g=r.gl;o.push('MAX_TEXTURE_SIZE: '+g.getParameter(g.MAX_TEXTURE_SIZE)+' | contextLost: '+g.isContextLost());const d=g.getExtension('WEBGL_debug_renderer_info');if(d)o.push('GPU: '+g.getParameter(d.UNMASKED_RENDERER_WEBGL));}}catch(e){}
  o.push('Ekran: '+innerWidth+'x'+innerHeight+' dpr '+devicePixelRatio+' | RAM(GB): '+(navigator.deviceMemory||'?')+' | mobil: '+(window.MOB&&MOB.on));
  o.push('UA: '+navigator.userAgent);
  o.push('--- Hatalar ---');return o.concat(LOG.length?LOG:['(hata yok)']).join('\n');}
function ui(){
  if(btn)return;
  btn=document.createElement('button');btn.textContent='⚠ Sorun var';
  btn.style.cssText='position:fixed;left:6px;bottom:6px;z-index:99999;background:#7a1010;color:#fff;border:1px solid #f88;border-radius:6px;padding:6px 10px;font:13px sans-serif';
  btn.onclick=show;document.body.appendChild(btn);}
function show(){
  if(box)box.remove();
  box=document.createElement('div');
  box.style.cssText='position:fixed;inset:6px;z-index:100000;background:#120a0a;color:#eee;border:2px solid #c44;border-radius:8px;padding:10px;font:12px/1.4 sans-serif;display:flex;flex-direction:column;gap:8px';
  box.innerHTML='<b style="font-size:14px">Oyunda bir sorun oluştu</b><textarea readonly style="flex:1;background:#000;color:#9f9;font:11px monospace;border:1px solid #444"></textarea><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="dg1">Kopyala</button><button id="dg2">Güvenli modda yeniden başlat</button><button id="dg3">Kapat</button></div><span>Güvenli mod daha yavaştır ama telefonun GPU\'sunu kullanmaz. Raporu kopyalayıp bana gönder.</span>';
  box.querySelector('textarea').value=info();
  document.body.appendChild(box);
  box.querySelector('#dg1').onclick=()=>{const t=box.querySelector('textarea');t.select();try{navigator.clipboard.writeText(t.value);}catch(e){document.execCommand('copy');}};
  box.querySelector('#dg2').onclick=()=>{ls.set('bs_safe','1');location.reload();};
  box.querySelector('#dg3').onclick=()=>{box.remove();box=null;};}
function add(m){if(LOG.length<30)LOG.push(new Date().toLocaleTimeString()+' '+m);if(document.body)ui();}
addEventListener('error',e=>add((e.message||'hata')+' @'+(e.filename||'').split('/').pop()+':'+e.lineno));
addEventListener('unhandledrejection',e=>add('promise: '+((e.reason&&(e.reason.stack||e.reason.message))||e.reason)));
function watch(g){
  game=g;
  const hook=()=>{const c=g.canvas;if(!c)return;
    c.addEventListener('webglcontextlost',()=>{add('WebGL bağlamı kayboldu (GPU/bellek yetersiz)');
      setTimeout(()=>{const gl=g.renderer&&g.renderer.gl;if(gl&&gl.isContextLost()&&!safe()&&!sessionStorage.getItem('bs_ctx')){try{sessionStorage.setItem('bs_ctx','1');}catch(e){}ls.set('bs_safe','1');location.reload();}},2500);});
    c.addEventListener('webglcontextrestored',()=>add('WebGL bağlamı geri geldi'));};
  if(g.canvas)hook();else if(g.events&&g.events.once)g.events.once("ready",hook);else setTimeout(()=>hook(),500);}
function setSafe(v){if(v)ls.set('bs_safe','1');else ls.del('bs_safe');location.reload();}
/* ?debug=1: üstte canlı tanı satırı + WebGL hata/uyarı yakalama */
let dbg=null;
if(q.get('debug')==='1'){
  const oe=console.error,ow=console.warn;
  console.error=function(){add('console.error: '+[].slice.call(arguments).join(' ').slice(0,200));oe.apply(console,arguments);};
  console.warn=function(){add('console.warn: '+[].slice.call(arguments).join(' ').slice(0,200));ow.apply(console,arguments);};
  setInterval(()=>{if(!document.body)return;if(!dbg){dbg=document.createElement('div');dbg.style.cssText='position:fixed;left:50%;top:0;transform:translateX(-50%);z-index:99998;background:#000a;color:#9f9;font:10px monospace;padding:2px 6px;pointer-events:none;max-width:70vw';document.body.appendChild(dbg);}
    let t='';try{const sc=game&&game.scene.getScene('world'),r=game&&game.renderer,gl=r&&r.gl;
      t=(r&&r.type===2?'GL':'CV')+' fps '+Math.round(game.loop.actualFps)+' maxTex '+(r&&r.maxTextures);
      if(gl){const e=gl.getError();if(e)add('GL hata kodu '+e);t+=' ctxLost '+gl.isContextLost();}
      if(sc){const c=sc.cameras.main;t+=' cam '+Math.round(c.scrollX)+','+Math.round(c.scrollY)+' z'+c.zoom.toFixed(2)+' obj '+sc.children.list.length+' zemin '+(sc.ground?'var':'yok');}}catch(e){t+=' '+e.message;}
    dbg.textContent=t+(LOG.length?' | HATA '+LOG.length:'');if(LOG.length&&!btn)ui();},1000);}
window.DIAG={safe,setSafe,watch,info,show,add};
})();
