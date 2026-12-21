/* BarringstoN service worker — sürüm 7fbfce7748 (build_mobile.py üretir) */
const CACHE='barringston-7fbfce7748',FILES=["./", "index.html", "manifest.webmanifest", "css/style.css", "css/mobile.css", "assets/menu.jpg", "assets/icon-192.png", "assets/icon-512.png", "js/diag.js", "js/mobile.js", "js/data.js", "js/classes.js", "js/logic.js", "js/audio.js", "js/assets-data.js", "js/anim.js", "js/skills.js", "js/skills2.js", "js/chests.js", "js/gear.js", "js/rig.js", "js/art.js", "js/terrain.js", "js/props3d.js", "js/mapart.js", "js/layouts.js", "js/npcimg.js", "js/world.js", "js/hub.js", "js/combat.js", "js/fx.js", "js/fx2.js", "js/ai.js", "js/bosses.js", "js/portal.js", "js/petimg.js", "js/heroimg.js", "js/pets.js", "js/emblems.js", "js/smithimg.js", "js/smith.js", "js/hudimg.js", "js/ui.js", "js/main.js", "js/mobile-ui.js", "js/pwa.js"],PHASER='https://cdnjs.cloudflare.com/ajax/libs/phaser/3.80.1/phaser.min.js';
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);
  await Promise.allSettled(FILES.map(f=>c.add(new Request(f,{cache:'reload'}))));
  try{await c.add(new Request(PHASER,{mode:'no-cors'}));}catch(_){}   // Phaser CDN'den bir kez indirilip saklanır
  self.skipWaiting();})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);await self.clients.claim();})());});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin!==location.origin&&r.url!==PHASER)return;
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{const y=x.clone();caches.open(CACHE).then(c=>c.put('./index.html',y));return x;}).catch(()=>caches.match('./index.html').then(x=>x||caches.match('./'))));return;}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(x=>x||fetch(r).then(y=>{if(y&&(y.ok||y.type==='opaque')){const z=y.clone();caches.open(CACHE).then(c=>c.put(r,z));}return y;})));});
