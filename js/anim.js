/* Animasyon verisi ve durum makinesi (çizimden bağımsız, Node ile test edilir).
   Açılar derece: uzuvlarda 0 = aşağı, 90 = baktığı yön, 180 = yukarı. */
(function(G){
const BASE={wing:0,hx:0,hy:0,lean:4,head:0,twist:1,aF:18,eF:35,wF:75,aB:-14,eB:20,lF:7,kF:-6,lB:-9,kB:-7,rot:0,draw:0,glow:0};
const P=o=>Object.assign({},BASE,o);
const ease=t=>t*t*(3-2*t);
function mix(a,b,t){const o={};for(const k in BASE)o[k]=a[k]+(b[k]-a[k])*t;return o;}
function track(keys,t){let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;const[t0,a]=keys[i],[t1,b]=keys[i+1];return mix(a,b,ease(Math.max(0,Math.min(1,(t-t0)/(t1-t0||1)))));}
const STANCE={great:{aF:35,eF:55,wF:65,lF:14,lB:-16},gaxe:{aF:35,eF:55,wF:70,lF:14,lB:-16},hammer:{aF:30,eF:55,wF:70,lF:14,lB:-16},spear:{aF:5,eF:65,wF:45,lF:16,lB:-18},bow:{aF:25,eF:30,wF:120},xbow:{aF:30,eF:60,wF:5},staff:{aF:30,eF:50,wF:100},dagger:{aF:30,eF:60,wF:30,lean:12,kF:-16,kB:-16},twin:{aF:35,eF:55,wF:30,aB:15,eB:60,lean:12,kF:-16,kB:-16}};
const stance=cat=>P(STANCE[cat]||{});
/* her saldırı: w = hazırlık sonu, a = aktif sonu; poses: [hazırlık, vuruş ortası, savurma sonu] */
const A=(w,a,wind,mid,end,extra)=>Object.assign({w,a,wind,mid,end},extra||{});
const cut=A(.38,.62,{aF:165,eF:50,wF:55,lean:-12,twist:.75,aB:35,lF:-4,lB:-16,head:-6},{aF:100,eF:12,wF:15,lean:16,twist:1.05,lF:28,kF:-22,lB:-24},{aF:5,eF:5,wF:5,lean:24,twist:1.15,aB:-45,lF:30,kF:-24,lB:-26});
const back=A(.35,.6,{aF:-45,eF:35,wF:10,lean:14,twist:1.15,lF:20,lB:-18},{aF:75,eF:8,wF:30,lean:6,twist:.95},{aF:150,eF:30,wF:60,lean:-8,twist:.75,aB:-40});
const over=A(.48,.68,{aF:188,eF:35,wF:50,lean:-22,hy:-3,head:-10,lF:2,lB:-20},{aF:112,eF:8,wF:15,lean:18,hy:3,lF:30,kF:-30,lB:-24},{aF:38,eF:6,wF:8,lean:38,hy:9,head:12,lF:40,kF:-55,lB:-28,kB:-10});
const shoulder=A(.45,.66,{aF:195,eF:80,wF:55,lean:-16,twist:.8,head:-6},{aF:115,eF:15,wF:20,lean:14,lF:24,kF:-22},{aF:40,eF:8,wF:15,lean:30,hy:6,lF:32,kF:-38});
const stab=A(.3,.55,{aF:-30,eF:115,wF:15,lean:2,twist:.85},{aF:80,eF:15,wF:-5,lean:20,hx:6,lF:34,kF:-24,lB:-28},{aF:92,eF:0,wF:-5,lean:22,hx:8,lF:34,kF:-24,lB:-28});
const flick=A(.25,.55,{aF:140,eF:70,wF:25,lean:-4},{aF:90,eF:20,wF:15,lean:16,lF:24,kF:-20},{aF:20,eF:25,wF:10,lean:20});
const both=A(.34,.62,{aF:155,eF:60,wF:30,aB:165,eB:55,lean:-10,hy:-4},{aF:95,eF:15,wF:10,aB:110,eB:15,lean:20,hx:5,lF:30,kF:-26},{aF:15,eF:15,wF:5,aB:25,eB:15,lean:30,hy:5,lF:32,kF:-34});
const thrust=A(.4,.62,{aF:-50,eF:105,wF:35,lean:-8,twist:.8,hx:-6,lF:0,lB:-26},{aF:75,eF:18,wF:0,lean:18,hx:9,lF:38,kF:-30,lB:-32},{aF:88,eF:2,wF:0,lean:22,hx:11,lF:40,kF:-32,lB:-34});
const bow=A(.68,.76,{aF:92,eF:0,wF:88,lean:-4,draw:1,head:-3,lF:18,lB:-20},{aF:92,eF:0,wF:88,lean:-6,draw:.02,lF:18,lB:-20},{aF:84,eF:6,wF:100,lean:-9,draw:0,lF:18,lB:-20},{ranged:1,raise:{aF:92,eF:0,wF:88,draw:.05,lF:18,lB:-20}});
const xbow=A(.55,.66,{aF:60,eF:32,wF:0,lean:6,draw:1,lF:18,lB:-18},{aF:66,eF:40,wF:4,lean:-12,hx:-4,lF:18,lB:-18},{aF:45,eF:45,wF:10,lean:0},{ranged:1});
const cast=A(.52,.72,{aF:150,eF:30,wF:25,aB:110,eB:55,lean:-14,hy:-5,glow:1,head:-10},{aF:95,eF:5,wF:55,aB:90,eB:10,lean:14,hx:4,glow:1.3,lF:24,kF:-20},{aF:75,eF:15,wF:75,aB:60,eB:25,lean:12,glow:.4},{ranged:1});
const ATTACKS={sword:[cut,back],rune:[cut,back,over],ancient:[back,over],great:[over,back],axe:[shoulder,cut],gaxe:[shoulder,over],hammer:[over],spear:[thrust],dagger:[stab,flick,back],twin:[both,stab,flick],bow:[bow],xbow:[xbow],staff:[cast]};
const spinPose={aF:100,eF:5,wF:10,aB:-100,eB:5,lean:8,lF:22,lB:-22,kF:-16,kB:-16};
const heavyMelee=A(.55,.72,{aF:200,eF:55,wF:45,lean:-28,hy:7,head:-12,lF:28,kF:-55,lB:-28,kB:-38},{aF:105,eF:5,wF:10,lean:24,hy:-8,hx:8,lF:34,kF:-20,lB:-26},{aF:20,eF:3,wF:5,lean:46,hy:13,head:16,lF:48,kF:-75,lB:-34,kB:-12});
function attackPose(def,cat,t){const s=stance(cat),keys=[[0,s]];
  if(def.raise)keys.push([def.w*.35,P(def.raise)]);
  keys.push([def.w,P(def.wind)],[(def.w+def.a)/2,P(def.mid)],[def.a,P(def.end)],[Math.min(.99,def.a+.1),P(def.end)],[1,s]);return track(keys,t);}
function pose(state,cat,t,variant){
  const s=stance(cat);
  if(state==='idle'){const b=Math.sin(t*2.4);return Object.assign({},s,{hy:s.hy+b*1.1,aF:s.aF+b*2,aB:s.aB-b*2,eF:s.eF+b*3,head:b*1.5});}
  if(state==='walk'||state==='run'){const run=state==='run',f=t*(run?11.5:7.5),a=Math.sin(f),c=Math.cos(f),leg=run?42:25;
    const two=['great','gaxe','hammer','spear','bow','xbow'].includes(cat);
    return Object.assign({},s,{lF:a*leg,lB:-a*leg,kF:-Math.max(0,c)*(run?80:42)-5,kB:-Math.max(0,-c)*(run?80:42)-5,hy:-Math.abs(c)*(run?4.5:2.2)+(run?2:0),lean:(run?17:6)+Math.abs(a)*2,aF:s.aF-a*(two?7:run?34:20),aB:s.aB+a*(run?48:26),eB:run?70:s.eB+8,eF:s.eF+(run?18:0),twist:1+a*.06,head:run?-8:0});}
  if(state==='attack'){const l=ATTACKS[cat]||ATTACKS.sword;return attackPose(l[variant%l.length],cat,t);}
  if(state==='heavy'){const d=ATTACKS[cat]&&ATTACKS[cat][0].ranged?ATTACKS[cat][0]:heavyMelee;return attackPose(d,cat,t);}
  if(state==='skill'){const sk=G.ANIM.SKT&&G.ANIM.SKT[variant];if(sk)return sk.fn(t,cat);
    return track([[0,s],[.4,P({aF:178,eF:12,wF:5,aB:168,eB:14,lean:-12,hy:-9,head:-14,glow:1})],[.65,P({aF:105,eF:30,wF:45,aB:95,eB:30,lean:16,hy:5,glow:1.4,lF:26,kF:-32,lB:-22,kB:-14})],[1,s]],t);}
  if(state==='hit')return track([[0,s],[.3,Object.assign({},s,{lean:-24,head:-20,hx:-6,aF:s.aF-30,aB:-60,eB:35,kF:-24})],[1,s]],t);
  if(state==='dodge'){const tuck=P({lean:70,head:30,hy:15,aF:70,eF:100,aB:50,eB:100,lF:75,kF:-115,lB:20,kB:-100});return track([[0,s],[.2,Object.assign({},tuck,{rot:30})],[.75,Object.assign({},tuck,{rot:325})],[1,Object.assign({},s,{rot:360})]],t);}
  if(state==='death')return track([[0,s],[.25,P({lean:-26,head:-28,aF:-40,aB:-70,kF:-35,hx:-5})],[.55,P({lean:-12,hy:17,head:22,aF:5,aB:-10,lF:55,kF:-105,lB:-5,kB:-80})],[1,P({rot:-88,hy:6,lean:-4,head:-15,aF:150,eF:20,aB:-30,lF:16,kF:-8,lB:-4,kB:-4,hx:-8})]],t);
  return s;
}
/* Durum makinesi: bir eylem bitmeden yenisi başlamaz; geçişler harmanlanır. */
class Animator{
  constructor(cat){this.cat=cat;this.state='idle';this.t=0;this.clock=0;this.action=null;this.cur=stance(cat);this.combo=0;this.dead=false;}
  setWeapon(cat){if(cat!==this.cat){this.cat=cat;this.action=null;this.combo=0;}}
  busy(){return!!this.action||this.dead;}
  /* ev: {onEvent(): vuruş/ok/büyü anı, onActive(): aktif pencere boyunca her karede} */
  start(name,dur,ev){
    if(this.dead)return false;
    const a=this.action;
    if(a){const cancel=name==='dodge'&&a.name!=='dodge'&&a.t/a.dur>a.a;if(!cancel&&!(a.name==='hit'&&name!=='hit'))return false;}
    let w=.5,end=.65,variant=0;
    if(name==='attack'){const l=ATTACKS[this.cat]||ATTACKS.sword;variant=this.combo++%l.length;w=l[variant].w;end=l[variant].a;}
    else if(name==='heavy'){const d=ATTACKS[this.cat]&&ATTACKS[this.cat][0].ranged?ATTACKS[this.cat][0]:heavyMelee;w=d.w;end=d.a;}
    else if(name==='dodge'){w=0;end=.8;}else if(name==='hit'){w=0;end=0;}
    if(ev&&ev.variant!==undefined)variant=ev.variant;
    if(ev&&ev.skill){variant=ev.skill;w=ev.w;end=ev.a;}
    this.action={name,dur,t:0,w,a:end,variant,ev:ev||{},fired:false};if(ev&&ev.onStart)ev.onStart();return true;
  }
  phase(){const a=this.action;if(!a)return null;const k=a.t/a.dur;return k<a.w?'windup':k<=a.a?'active':'recovery';}
  die(){this.dead=true;this.action=null;this.state='death';this.t=0;}
  update(dt,move){
    this.clock+=dt;let target;
    if(this.dead){this.t+=dt;target=pose('death',this.cat,Math.min(1,this.t/.9),0);}
    else if(this.action){const a=this.action;const before=a.t/a.dur;a.t+=dt;const k=Math.min(1,a.t/a.dur);
      if(!a.fired&&k>=a.w&&a.ev.onEvent){a.fired=true;a.ev.onEvent();}
      if(a.ev.onActive&&k>=a.w&&before<=a.a)a.ev.onActive();
      if(this.action!==a)return this.cur;
      if(a.ev.onUpdate)a.ev.onUpdate(k,dt);
      this.state=a.name;target=pose(a.name,this.cat,k,a.variant);
      if(k>=1&&this.action===a)this.action=null;}
    else{this.state=move||'idle';target=pose(this.state,this.cat,this.clock,0);}
    if(this.state==='dodge'){this.cur=target;}
    else{if(this.cur.rot>180)this.cur.rot-=360;this.cur=mix(this.cur,target,Math.min(1,dt*(this.action?32:14)));}
    return this.cur;
  }
}
G.ANIM={BASE,pose,stance,mix,ATTACKS,Animator,track,P,ease};
})(typeof window!=='undefined'?window:globalThis);
