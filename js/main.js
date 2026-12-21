(function(){
if(!window.Phaser){document.body.innerHTML='<p style="padding:40px">Phaser yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.</p>';return;}
let game,running=false;
const APP={save:L.load()||L.newSave(),
  scene(){return running?game.scene.getScene('world'):null;},
  start(tier,opts){opts=opts||{};SND.init();SND.volume(APP.save.vol);UI.close();UI.hud(true);
    const h=APP.save.hub;if(opts.hub){if(!(h&&h.open))return false;tier=h.tier;}else if(h&&h.open)h.open=false;   // yeni bir savaş haritası başlayınca meydan kapanır; sonraki boss'ta yeniden açılır
    L.save(APP.save);
    if(running)game.scene.stop('world');running=true;game.scene.start('world',{tier,hub:!!opts.hub});return true;},
  menu(){if(running){L.save(APP.save);game.scene.stop('world');running=false;}SND.stop();UI.hud(false);UI.show('menu');}};
window.APP=APP;
const SAFE=window.DIAG&&DIAG.safe();
game=new Phaser.Game({type:SAFE?Phaser.CANVAS:Phaser.AUTO,parent:'game',backgroundColor:'#07060a',render:{maxTextures:(window.MOB&&MOB.on)?1:-1,antialias:false,powerPreference:'high-performance'},scale:{mode:Phaser.Scale.RESIZE,width:'100%',height:'100%'},scene:[]});
game.scene.add('world',World,false);
if(window.DIAG)DIAG.watch(game);
window.addEventListener('beforeunload',()=>{if(running)L.save(APP.save);});
setInterval(()=>{if(running)L.save(APP.save);},10000);
GEAR.loadAssets().then(()=>PETS.load()).then(()=>RIG.loadHeroes()).then(()=>window.NPCART&&NPCART.load()).then(()=>window.SMITH&&SMITH.load()).then(()=>UI.show(L.load()?'menu':'classes'));
})();
