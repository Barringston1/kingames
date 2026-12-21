/* Demirci ara sahnesi (+4'ten sonraki geliştirmelerde) ve +5/+7/+10 parlama renkleri. */
(function(){
const GLOW=up=>up>=10?{c:'#ffd23f',n:0xffd23f,k:'g10'}:up>=7?{c:'#b46aff',n:0xb46aff,k:'g7'}:up>=5?{c:'#4aa8ff',n:0x4aa8ff,k:'g5'}:null;
const IM={};
function load(){return Promise.all(Object.keys(window.SMITHIMG||{}).map(k=>new Promise(r=>{const i=new Image();i.onload=()=>{IM[k]=i;r();};i.onerror=r;i.src=SMITHIMG[k];})));}
function dark(i){const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(8,5,14,.72)';x.fillRect(0,0,c.width,c.height);return c;}
/* res: 'ok' | 'fail'; it.up sonuçtan sonraki seviyedir */
function show(it,res,done,opt){
  opt=opt||{};const ok=res==='ok',img=IM[ok?'ok':'fail'];
  if(!img||document.getElementById('smith')){done&&done();return;}
  const ov=document.createElement('div');ov.id='smith';ov.style.cssText='position:fixed;inset:0;z-index:9999;background:radial-gradient(ellipse at 50% 60%,#2a1a14 0,#0a0608 75%);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#f3e6c8;font-family:Georgia,serif';
  const cv=document.createElement('canvas');cv.width=720;cv.height=470;cv.style.cssText='max-width:96vw;max-height:70vh';
  const tx=document.createElement('div');tx.style.cssText='font-size:26px;margin-top:10px;min-height:34px;text-shadow:0 0 8px #000';
  const sub=document.createElement('div');sub.style.cssText='font-size:14px;color:#c9b99a;min-height:20px';
  const bt=document.createElement('button');bt.textContent='Devam';bt.style.cssText='margin-top:12px;display:none';
  ov.append(cv,tx,sub,bt);document.body.appendChild(ov);
  const x=cv.getContext('2d'),wimg=IM.wait,ic=new Image();ic.src=ART.iconURL(it);
  const g=it.slot==='weapon'?GLOW(it.up):null,col=ok?(g?g.c:'#ffd877'):'#8a8a92';
  const REV=1.7,hits=[.5,1.0,1.4];if(window.SND)SND.suspense(REV);let t0=null,fx=[],hitDone=0,closed=false,sfx=false;
  const close=()=>{if(closed)return;closed=true;cancelAnimationFrame(raf);ov.remove();done&&done();};
  bt.onclick=close;
  tx.textContent='Demirci çalışıyor…';sub.textContent=(opt.from!==undefined?'+'+opt.from:'')+' → +'+((opt.from||0)+1)+' deneniyor';
  const burst=(px,py,n,c,up)=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,v=40+Math.random()*180;fx.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v*(up?1:.6)-(up?80:90),l:.6+Math.random()*.7,t:0,c,r:2+Math.random()*3});}};
  let raf;
  function frame(ts){
    if(t0===null)t0=ts;const t=(ts-t0)/1000,dt=Math.min(.05,t-(frame.p||0));frame.p=t;
    x.clearRect(0,0,cv.width,cv.height);
    const sc=350/img.height,w=img.width*sc,h=img.height*sc,cx=cv.width/2,by=cv.height-14,ax=cx+(ok?w*.12:w*.08),ay=by-h*.2;
    let shake=0;ov.style.transform=t<REV?'translate('+((Math.random()-.5)*10).toFixed(1)+'px,'+((Math.random()-.5)*8).toFixed(1)+'px)':'';   // sonuç belli olunca sallanma durur
    for(let i=hitDone;i<hits.length;i++)if(t>=hits[i]){hitDone=i+1;shake=1;burst(ax,ay,16,'#ffb347');}
    if(t<REV){const k=hitDone?Math.max(0,1-(t-hits[hitDone-1])/.18):0;x.save();x.translate(cx+(Math.random()-.5)*8*k,by+(Math.random()-.5)*6*k);{const ww=wimg.width*h/wimg.height;x.drawImage(wimg,-ww/2,-h,ww,h);}x.restore();
      const gl=x.createRadialGradient(ax,ay,0,ax,ay,90);gl.addColorStop(0,'rgba(255,150,40,'+(.25+.25*Math.sin(t*14))+')');gl.addColorStop(1,'rgba(255,150,40,0)');x.fillStyle=gl;x.fillRect(ax-100,ay-100,200,200);}
    else{
      if(!sfx){sfx=true;tx.textContent=ok?'Geliştirme başarılı!  +'+it.up:(opt.drop?'Başarısız… seviye düştü (+'+it.up+')':'Başarısız…');tx.style.color=ok?col:'#e07a7a';
        sub.textContent=it.name+(it.up?' +'+it.up:'');bt.style.display='';if(window.SND)SND.fx(ok?'level':'hurt');
        if(ok)burst(ax,ay,50,col,true);else burst(ax+20,ay-10,24,'#555',true);}
      const k=Math.min(1,(t-REV)/.25),bob=ok?Math.sin((t-REV)*7)*4:0;
      x.save();x.translate(cx,by+bob);x.globalAlpha=.4+.6*k;x.drawImage(img,-w/2,-h,w,h);x.restore();
      if(t-REV<.35){x.fillStyle='rgba(255,255,255,'+(.8*(1-(t-REV)/.35))+')';x.fillRect(0,0,cv.width,cv.height);}
      if(Math.random()<dt*(ok?30:10))fx.push({x:ax+(Math.random()-.5)*70,y:ay-20,vx:(Math.random()-.5)*30,vy:ok?-70-Math.random()*60:-40-Math.random()*30,l:1.1,t:0,c:ok?col:'#666',r:ok?2.5:4});}
    /* eşya + parlama (ekranın üstünde) */
    const ix=cv.width/2,iy=62,pulse=1+Math.sin(t*5)*.08;
    if(ok&&g&&t>REV||(!ok&&t>REV&&g)){const rg=x.createRadialGradient(ix,iy,6,ix,iy,70*pulse);rg.addColorStop(0,g.c+'cc');rg.addColorStop(1,g.c+'00');x.fillStyle=rg;x.fillRect(ix-80,iy-80,160,160);}
    if(ic.complete&&ic.naturalWidth){x.imageSmoothingEnabled=false;x.drawImage(ic,ix-32,iy-32,64,64);}
    x.fillStyle='#fff';x.font='bold 18px Georgia';x.textAlign='center';x.strokeStyle='#000';x.lineWidth=4;{const lv=t<REV?(opt.from||0):it.up;if(lv){const s='+'+lv;x.strokeText(s,ix+34,iy+34);x.fillText(s,ix+34,iy+34);}}
    for(const p of fx){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.c==='#555'||p.c==='#666'?-20:220)*dt*(ok?.4:1);}
    fx=fx.filter(p=>p.t<p.l);for(const p of fx){x.globalAlpha=1-p.t/p.l;x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill();}x.globalAlpha=1;
    if(!closed)raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
  setTimeout(close,opt.maxMs||7000);
}
window.SMITH={show,glow:GLOW,load,ready:()=>!!IM.ok&&!!IM.fail&&!!IM.wait};
})();
