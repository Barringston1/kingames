/* Mobil algılama + dokunmatik nişan (erken yüklenir; dokunmatik olmayan cihazda hiçbir şeyi değiştirmez) */
(function(){
const q=location.search,coarse=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
const on=/[?&]mobile=0/.test(q)?false:(/[?&]mobile=1/.test(q)||coarse);
const zm=/[?&]zoom=([0-9.]+)/.exec(q);
const MOB={on,zoom:zm?Math.max(.4,Math.min(1.2,+zm[1])):.7,joy:{x:0,y:0},atk:false,
  /* en yakın canlı düşmana otomatik nişan; düşman yoksa yürüme/bakış yönüne */
  aim(sc){const pl=sc.player;let best=null,bd=1e9;
    for(const e of sc.enemies){if(e.dead||e.hidden)continue;const d=Math.hypot(e.x-pl.x,e.y-pl.y);if(d<bd){bd=d;best=e;}}
    if(best&&bd<11)return{x:best.x,y:best.y};
    const f=pl.moveDir||pl.face||{x:1,y:0};return{x:pl.x+f.x*4,y:pl.y+f.y*4};}};
window.MOB=MOB;
if(on)document.documentElement.classList.add('touch');
})();
