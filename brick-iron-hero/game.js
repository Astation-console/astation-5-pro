(()=>{'use strict';const $=x=>document.getElementById(x);if(!window.THREE){$('err').textContent='Nie udało się załadować silnika 3D. Sprawdź internet i odśwież stronę.';return}
const T=THREE, scene=new T.Scene();scene.background=new T.Color(0x9bc7df);scene.fog=new T.Fog(0x9bc7df,48,125);
const touchGPU=matchMedia('(pointer:coarse)').matches||/iPhone|iPad|Android/i.test(navigator.userAgent);let quality='auto';try{const q=localStorage.getItem('brick-quality');if(['auto','fast','low','medium','high'].includes(q))quality=q==='fast'?'low':q}catch(e){}
let renderer;try{renderer=new T.WebGLRenderer({antialias:!touchGPU,powerPreference:'high-performance',alpha:false,stencil:false});}catch(e){$('err').textContent='WebGL jest niedostępny w tej przeglądarce.';return}
let renderScale=Math.min(devicePixelRatio,touchGPU?.85:1.5);renderer.setPixelRatio(renderScale);renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=!(touchGPU&&quality!=='high');renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;document.body.prepend(renderer.domElement);
const camera=new T.PerspectiveCamera(48,innerWidth/innerHeight,.1,140);scene.add(new T.HemisphereLight(0xc6d8eb,0x696261,1.55));const sun=new T.DirectionalLight(0xffe3bf,2.45);sun.position.set(-10,16,10);sun.castShadow=true;sun.shadow.mapSize.set(touchGPU?512:1024,touchGPU?512:1024);Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:65});sun.shadow.normalBias=.025;sun.shadow.bias=-.0002;scene.add(sun);workshopLighting(T,scene,renderer);
const audioState=document.createElement('button');audioState.id='audioState';audioState.textContent='DŹWIĘK';audioState.style.cssText='position:fixed;right:10px;top:36px;z-index:35;color:#e6f9ff;background:#14293be8;border:1px solid #749ab6;border-radius:7px;padding:5px 8px;font:700 10px system-ui;touch-action:manipulation';document.body.appendChild(audioState);audioState.onclick=()=>{voiceOn=true;try{localStorage.setItem('brick-voice-enabled','1')}catch(e){}unlockGameAudio();if(cinema.active)cinema.replayVoice();else sfx('success')};
const perfEl=$('perfReadout');let perfStart=0,perfFrames=0,perfCooldown=0,perfFPS=0,slowWindows=0,fastWindows=0;
function setRenderScale(v){v=Math.max(.65,Math.min(touchGPU?1.15:1.5,v));if(Math.abs(v-renderScale)<.015)return;renderScale=v;renderer.setPixelRatio(v);renderer.setSize(innerWidth,innerHeight)}
function applyQuality(){renderer.shadowMap.enabled=quality==='high'||(!touchGPU&&quality==='auto');sun.castShadow=renderer.shadowMap.enabled;setRenderScale(quality==='low'?.60:quality==='medium'?.86:quality==='high'?Math.min(devicePixelRatio,touchGPU?1.15:1.5):Math.min(devicePixelRatio,touchGPU?.85:1.5));$('qualityMode').textContent=quality==='auto'?'AUTO':quality==='low'?'LOW':quality==='medium'?'MEDIUM':'HIGH';slowWindows=fastWindows=0;perfCooldown=performance.now()+2500}
$('qualityMode').onclick=()=>{quality=quality==='auto'?'low':quality==='low'?'medium':quality==='medium'?'high':'auto';try{localStorage.setItem('brick-quality',quality)}catch(e){}applyQuality()};applyQuality();
function measurePerformance(now){if(!perfStart)perfStart=now;perfFrames++;const elapsed=now-perfStart;if(elapsed<1100)return;perfFPS=Math.round(perfFrames*1000/elapsed);perfFrames=0;perfStart=now;perfEl.textContent=perfFPS+' FPS · '+Math.round(renderScale*100)+'% · 2.0';if(quality!=='auto'||now<perfCooldown||document.body.classList.contains('cinematic'))return;if(perfFPS<(touchGPU?27:48)){slowWindows++;fastWindows=0;if(slowWindows>=2){setRenderScale(renderScale-.12);slowWindows=0;perfCooldown=now+2200}}else if(perfFPS>=(touchGPU?29:56)){fastWindows++;slowWindows=0;if(fastWindows>=5&&renderScale<(touchGPU?.85:1.5)){setRenderScale(Math.min(touchGPU?.85:1.5,renderScale+.07));fastWindows=0;perfCooldown=now+3500}}else{fastWindows=slowWindows=0}}
const glowMaterials=new Map();const cache=new Map(),geo=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,16);function mat(c,metal=0){const k=c+':'+metal;if(!cache.has(k))cache.set(k,new T.MeshStandardMaterial({color:c,metalness:metal,roughness:.30}));return cache.get(k)}
function mesh(g,s,x,y,z,c,p=scene,metal=0){const o=new T.Mesh(g,mat(c,metal));o.scale.set(...s);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function box(x,y,z,w,h,d,c,p=scene,m=0){return mesh(geo,[w,h,d],x,y,z,c,p,m)}
function cylinder(x,y,z,r,h,c,p=scene,m=0){return mesh(cyl,[r,h,r],x,y,z,c,p,m)}
function glow(x,y,z,w,h,d,c,p){const o=box(x,y,z,w,h,d,c,p);if(!glowMaterials.has(c))glowMaterials.set(c,new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.82}));o.material=glowMaterials.get(c);return o}
function brick(x,y,z,w,h,d,c,p=scene){box(x,y,z,w,h,d,c,p);let nx=Math.max(1,Math.round(w/.45)),nz=Math.max(1,Math.round(d/.45));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)cylinder(x-w/2+w*(i+.5)/nx,y+h/2+.05,z-d/2+d*(j+.5)/nz,.13,.10,c,p)}

const malibuSet=BrickSets.malibu(T,scene);
const motion=BrickMotion.create(T);
const figure=buildMinifigureFactory(T,renderer,mat);
let tony=figure(false),iron=figure(true),player=new T.Group();player.add(tony,iron);iron.visible=false;player.position.set(0,0,7);scene.add(player);
const contactMap=(()=>{
  const c=document.createElement('canvas');c.width=c.height=96;const ctx=c.getContext('2d');
  const g=ctx.createRadialGradient(48,48,2,48,48,46);g.addColorStop(0,'rgba(8,17,24,.76)');g.addColorStop(.46,'rgba(12,20,24,.55)');g.addColorStop(1,'rgba(10,19,24,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96);return new T.CanvasTexture(c);
})();
function contactShade(){
  const mesh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  mesh.rotation.x=-Math.PI/2;scene.add(mesh);return mesh;
}
const footShadows=[contactShade(),contactShade()],footOrigin=new T.Vector3();
function drawWorkshop(){
  (stark&&started?[stark.model(),null]:[tony,iron]).forEach((fig,i)=>{
    const shadow=footShadows[i];
    shadow.visible=!!fig?.visible;
    if(!shadow.visible)return;
    
    fig.getWorldPosition(footOrigin);
    const x=footOrigin.x,z=footOrigin.z;
    const floor=stark?.area()==='cave'?.198:Math.hypot(x-7,z+6)<1.26?.436:.109;
    const lift=Math.max(0,footOrigin.y-floor);
    shadow.position.set(x,floor+.002,z+.014);
    shadow.scale.set(1.65+lift*.26,1.12+lift*.20,1);shadow.material.opacity=.9/(1+lift*.68);
  });
  syncCoins();renderer.render(scene,camera);
}

let stark=null;let crates=[],studs=[];let score=0,cells=0,hitTimer=0,built=false,armored=false,flying=false,stage=0,ringIndex=0,started=false,vy=0,noticeUntil=0;let paused=false,trailerStart=null,menuScreen="menuRoot",menuActive=0,lastAutosave=0;let motionX=0,motionZ=0,ac=null;const positions=[[-6,5],[-4,-1],[1,-5],[7,4],[-7,-6],[4,0]];
// All animated collectibles share only two GPU draw calls.
const studBody=new T.CylinderGeometry(.185,.198,.095,touchGPU?12:24),studRim=new T.TorusGeometry(.109,.040,touchGPU?5:8,touchGPU?12:24);
const coinLimit=128,coinMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.30,metalness:.43});
const coinBodies=new T.InstancedMesh(studBody,coinMat,coinLimit),coinRims=new T.InstancedMesh(studRim,coinMat,coinLimit);
for(const m of [coinBodies,coinRims]){m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m)}
const goldCoin=new T.Color(0xf9ba32),goldRim=new T.Color(0xffda6c),blueCoin=new T.Color(0x35cce0),blueRim=new T.Color(0x9ff6ff);
const coinPivot=new T.Object3D(),coinLocal=new T.Object3D(),coinMatrix=new T.Matrix4();coinLocal.rotation.x=Math.PI/2;coinLocal.position.y=.069;coinLocal.updateMatrix();
const coinFrustum=new T.Frustum(),coinProjection=new T.Matrix4(),coinSphere=new T.Sphere(new T.Vector3(),.38);
function syncCoins(){if(stark?.area()!=='workshop'||!malibuSet.root.visible){coinBodies.count=coinRims.count=0;return}
  camera.updateMatrixWorld();coinProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);coinFrustum.setFromProjectionMatrix(coinProjection);
  let n=0;for(let i=0;i<studs.length&&n<coinLimit;i++){
    const o=studs[i];coinSphere.center.copy(o.g.position);if(!coinFrustum.intersectsSphere(coinSphere))continue;
    coinPivot.position.copy(o.g.position);coinPivot.rotation.set(0,o.g.rotation.y,.83,'YXZ');coinPivot.scale.setScalar(o.energy?1.36:1.08);coinPivot.updateMatrix();
    coinBodies.setMatrixAt(n,coinPivot.matrix);coinMatrix.multiplyMatrices(coinPivot.matrix,coinLocal.matrix);coinRims.setMatrixAt(n,coinMatrix);
    coinBodies.setColorAt(n,o.energy?blueCoin:goldCoin);coinRims.setColorAt(n,o.energy?blueRim:goldRim);n++;
  }
  for(const m of [coinBodies,coinRims]){m.count=n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
}
function stud(x,z,y=.35,energy=false){const g=new T.Object3D();g.position.set(x,y,z);g.rotation.y=x+z;studs.push({g,y,energy});}
// Batch rigid pieces inside destructible crates and flight gates; the parent
// remains independently removable by gameplay and the save system.
function batchRigid(parent){
  parent.updateMatrixWorld(true);const buckets=new Map(),inv=new T.Matrix4().copy(parent.matrixWorld).invert(),local=new T.Matrix4();
  parent.traverse(m=>{if(m!==parent&&m.isMesh&&!m.isInstancedMesh&&!Array.isArray(m.material)){const key=m.geometry.uuid+'|'+m.material.uuid;if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(m)}});
  for(const items of buckets.values()){if(items.length<2)continue;const first=items[0],inst=new T.InstancedMesh(first.geometry,first.material,items.length);inst.castShadow=first.castShadow;inst.receiveShadow=first.receiveShadow;
    items.forEach((m,i)=>{local.multiplyMatrices(inv,m.matrixWorld);inst.setMatrixAt(i,local);m.removeFromParent()});inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();parent.add(inst)}
}
positions.forEach(([x,z],i)=>{let g=new T.Group();g.position.set(x,0,z);brick(0,.23,0,1.2,.46,1.2,0xbc742d,g);brick(0,.70,0,1.2,.46,1.2,0xe1a045,g);for(let s of [-1,1]){box(s*.42,.48,.61,.13,.91,.06,0x855021,g);box(s*.42,.48,-.61,.13,.91,.06,0x855021,g)}box(0,.54,.625,.36,.23,.045,0x32485a,g);glow(0,.54,.654,.18,.09,.028,0x65e6ff,g);batchRigid(g);scene.add(g);crates.push({g,x,z,live:true});});
for(let i=0;i<32;i++){let a=i*Math.PI*2/32;stud(9.8*Math.cos(a),9.8*Math.sin(a))}
function notice(s){$('msg').textContent=s;$('msg').style.display='block';noticeUntil=performance.now()+2200}
function hud(){
 $('counter').textContent=String(stark?.meta.wallet??score).padStart(5,'0');
 if(stark&&started){stark.hud();if(stark.meta.journey?.done&&stark.area()==='workshop'){
 $('objective').textContent='Swobodna gra · warsztat w Malibu';$('progressFill').style.width='100%';}}
}
function suit(v){armored=v;tony.visible=!v;iron.visible=v;if(stark)stark.syncBase(v);if(!v)flying=false;hud()}
let ignition=0,landing=false,altitude=2.5,ascentHeld=false,descentHeld=false,sprintHeld=false;
function playable(){return started&&!paused&&!cinema.active&&!stark.blocked();}
function action(){
  if(!playable())return;
  if(stark.action())return;
  const near=crates.find(c=>c.live&&Math.hypot(player.position.x-c.x,player.position.z-c.z)<2);
  if(!near||!malibuSet.root.visible){stark.attack(false);return;}
  motion.act(stark.model(),'strike');near.live=false;near.g.removeFromParent();
  for(let i=0;i<5;i++){const a=i*1.26;stud(near.x+Math.cos(a)*.8,near.z+Math.sin(a)*.8);}
  sfx('metal');
}
function jump(){if(playable()&&!flying&&player.position.y<.05){vy=6.6;sfx('jump');}}
function flight(){
  if(!playable()||!stark.canFly())return;
  if(flying){landing=true;return;}
  flying=true;landing=false;ignition=player.position.y<.15?BrickMotion.ignitionTime(stark.current()):0;
  altitude=Math.max(2.5,player.position.y);vy=0;sfx('power');
}
$('fly').onclick=flight;$('act').onclick=action;
$('swap').onclick=()=>{if(playable())stark.openPicker();};
function heldButton(id,set,onPress){
  const el=$(id);
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);set(true);onPress?.();};
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>set(false);
  el.onclick=e=>{if(e.detail===0)onPress?.();};
}
heldButton('jump',v=>ascentHeld=v,jump);
heldButton('descend',v=>descentHeld=v);
heldButton('sprint',v=>sprintHeld=v);
$('view').onclick=()=>{if(!playable())return;if(stark?.area()==='cave'){caveWide=!caveWide;notice(caveWide?'JASKINIA · WIDOK SZERSZY':'JASKINIA · KAMERA BLISKA');return}showFront=!showFront;notice(showFront?'WIDOK POSTACI':'KAMERA GRY')};let joy={x:0,y:0},pointer=null,keys={};const stick=$('stick'),knob=$('knob');function move(e){let r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,rad=r.width*.32,k=Math.max(1,Math.hypot(dx,dy)/rad);joy.x=dx/k/rad;joy.y=dy/k/rad;knob.style.transform='translate('+dx/k+'px,'+dy/k+'px)'}
stick.onpointerdown=e=>{pointer=e.pointerId;stick.setPointerCapture(pointer);move(e)};stick.onpointermove=e=>{if(e.pointerId===pointer)move(e)};function release(){pointer=null;joy.x=joy.y=0;knob.style.transform='none'}stick.onpointerup=release;stick.onpointercancel=release;stick.onlostpointercapture=release;

const SAVE_KEY='brick-iron-checkpoint-v070';
function readCheckpoint(){try{let d=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(!d||d.v!==1||!Number.isInteger(d.stage)||d.stage<0||d.stage>3||!Number.isInteger(d.cells)||d.cells<0||d.cells>6||!Number.isInteger(d.ringIndex)||d.ringIndex<0||d.ringIndex>5||!Number.isFinite(d.score)||!Array.isArray(d.crates)||d.crates.length!==crates.length||!Array.isArray(d.studs)||d.studs.length>100||!Array.isArray(d.pos)||d.pos.length!==3||!d.pos.every(Number.isFinite)||!d.studs.every(o=>o&&[o.x,o.y,o.z].every(Number.isFinite)))return null;return d}catch(e){return null}}
function saveCheckpoint(){if(!started)return false;if(stark.journey.enabled())stark.journey.checkpoint();if(stark?.area()==='cave')return stark.saveCave();try{let d={v:1,location:stark.journey.location(),stage,cells,ringIndex,score,built,armored,flying,character:stark?.current(),pos:[player.position.x,player.position.y,player.position.z],rotation:player.rotation.y,crates:crates.map(c=>c.live),studs:studs.map(o=>({x:o.g.position.x,z:o.g.position.z,y:o.y,energy:o.energy}))};localStorage.setItem(SAVE_KEY,JSON.stringify(d));return true}catch(e){return false}}
function restoreCheckpoint(d){for(let c of crates){scene.remove(c.g)}crates.forEach((c,i)=>{c.live=!!d.crates[i];if(c.live)scene.add(c.g)});for(let o of studs)scene.remove(o.g);studs.length=0;for(let o of d.studs)stud(o.x,o.z,o.y,!!o.energy);score=Math.max(0,d.score);cells=d.cells;stage=d.stage;ringIndex=d.ringIndex;built=!!d.built;suit(built&&!!d.armored);if(d.character&&stark?.has(d.character))stark.select(d.character);flying=stark.canFly()&&!!d.flying;altitude=flying?Math.max(.5,d.pos[1]):2.5;player.position.set(d.pos[0],flying?Math.max(.2,d.pos[1]):0,d.pos[2]);player.rotation.y=Number.isFinite(d.rotation)?d.rotation:0;hud()}
function showMenuScreen(id){menuScreen=id;for(let n of ['menuRoot','levelScreen','optionsScreen','confirmScreen'])$(n).classList.toggle('hidden',n!==id);menuActive=0;markMenu(0)}
function menuItems(){let parent=paused?$('pauseOverlay'):$(menuScreen);return [...parent.querySelectorAll('button:not(:disabled)')].filter(b=>b.offsetParent!==null)}
function markMenu(index,focus=false){let items=menuItems();if(!items.length)return;menuActive=(index+items.length)%items.length;for(let b of document.querySelectorAll('.menu-choice.selected'))b.classList.remove('selected');items[menuActive].classList.add('selected');if(focus)items[menuActive].focus({preventScroll:true})}
function updateSaveInfo(){
 const d=readCheckpoint(),m=stark.meta,exists=!!(d||m.cave||m.journey);
 $('continueGame').disabled=!exists;$('levelOne').disabled=!m.caveDone;
 $('saveInfo').textContent=exists?'Zapis kampanii · '+m.wallet+' studów':'Rozpocznij w jaskini Yinsena';
}
function enterPlay(){
 started=true;paused=false;document.body.classList.add('playing');$('overlay').classList.add('hidden');
 release();keys={};clearTrails();motionX=motionZ=vy=0;landing=flying=false;ignition=0;
 resetFigure(tony);resetFigure(iron);ensureAudio();preparePickups();
}
function resumeGame(){
 if(started)return;
 const d=readCheckpoint(),m=stark.meta;
 if(m.last==='cave'&&m.cave){stark.resume();}
 else {
   enterPlay();player.position.set(0,0,7);
   if(d)restoreCheckpoint(d);else stark.select('tony',true);
   stark.journey.start(d);stark.reconcile();if(d?.location===stark.journey.location()&&d.character&&stark.has(d.character)){stark.select(d.character);player.position.fromArray(d.pos);flying=stark.canFly()&&!!d.flying;if(!flying)player.position.y=0;altitude=flying?Math.max(.5,d.pos[1]):2.5;}hud();
 }
}
function newGame(){
 try{localStorage.removeItem(SAVE_KEY);}catch{}
 score=cells=stage=ringIndex=0;built=armored=flying=false;
 stark.newCampaign();saveCheckpoint();hud();
}
function requestNew(){if(readCheckpoint()||stark.meta.cave||stark.meta.journey||stark.meta.wallet)showMenuScreen('confirmScreen');else newGame();}
function togglePause(v){if(!started||cinema.active)return;engineMute();paused=!!v;release();keys={};document.body.classList.toggle('paused',paused);$('pauseOverlay').classList.toggle('hidden',!paused);if(paused){saveCheckpoint();markMenu(0)}else{document.activeElement?.blur();ensureAudio()}}
function endTrailer(){trailerStart=null;$('trailerScreen').classList.add('hidden');$('overlay').classList.remove('hidden');resetFigure(tony);resetFigure(iron);markMenu(0)}
$('start').onclick=requestNew;$('confirmNew').onclick=newGame;
$('continueGame').onclick=()=>resumeGame();
$('selectLevel').onclick=()=>showMenuScreen('levelScreen');
$('levelOne').onclick=()=>{if(stark.meta.caveDone)resumeGame();};
$('openOptions').onclick=()=>showMenuScreen('optionsScreen');for(let b of document.querySelectorAll('[data-back]'))b.onclick=()=>{stopVoice();showMenuScreen('menuRoot')};
$('watchTrailer').onclick=()=>{stopVoice();ensureAudio();trailerStart=performance.now();$('overlay').classList.add('hidden');$('trailerScreen').classList.remove('hidden');sfx('power')};$('skipTrailer').onclick=endTrailer;$('pauseGame').onclick=()=>{if(!stark?.blocked())togglePause(true)};$('resumeGame').onclick=()=>togglePause(false);$('saveReturn').onclick=()=>{if(!saveCheckpoint()){notice('Nie można zapisać postępu');togglePause(false);return}location.reload()};$('menuVoice').onclick=()=>{voiceOn=!voiceOn;if(!voiceOn)stopVoice();$('menuVoice').textContent=voiceOn?'WŁ.':'WYŁ.';$('voiceToggle').textContent='GŁOS: '+(voiceOn?'ON':'OFF');try{localStorage.setItem('brick-voice-enabled',voiceOn?'1':'0')}catch(e){}};
for(let el of document.querySelectorAll('#menu button,#pauseOverlay button'))el.addEventListener('pointerenter',()=>{let n=menuItems().indexOf(el);if(n>=0)markMenu(n)});
function menuInput(code){if(trailerStart!==null){if(code==='Escape'||code==='Enter'||code==='Space')endTrailer();return true}if(started&&!paused)return false;let items=menuItems();if(code==='ArrowDown'||code==='ArrowUp'){markMenu(menuActive+(code==='ArrowDown'?1:-1),true);return true}if(code==='Enter'||code==='Space'){items[menuActive]?.click();return true}if(code==='Escape'){if(paused)togglePause(false);else if(menuScreen!=='menuRoot'){stopVoice();showMenuScreen('menuRoot')}return true}return false}
addEventListener('keydown',e=>{
 if(['SELECT','INPUT','SUMMARY'].includes(e.target.tagName))return;
 if(menuInput(e.code)){e.preventDefault();return;}
 if(!started||paused)return;
 if(cinema.active){if(e.code==='Escape')cinema.skip();return;}
 if(stark.blocked()){if(e.code==='Escape'&&!stark.journey.blocked())stark.closePicker();return;}
 keys[e.code]=true;
 if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
 if(e.repeat)return;
 if(e.code==='Escape')togglePause(true);
 if(e.code==='KeyE')action();if(e.code==='Space')jump();if(e.code==='KeyF')flight();
 if(e.code==='KeyQ')$('swap').click();if(e.code==='KeyR')stark.attack(true);if(e.code==='KeyX')stark.dodge();
});
addEventListener('keyup',e=>keys[e.code]=false);
function clearInput(){keys={};release();ascentHeld=descentHeld=sprintHeld=false;}
addEventListener('blur',clearInput);addEventListener('pagehide',saveCheckpoint);
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();engineMute();saveCheckpoint();}});
const pickupURL='./audio/fx/stud.mp3?v=101';
const pickupData=fetch(pickupURL).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
let pickupReady;
function preparePickups(){
  if(!pickupReady&&ac)pickupReady=pickupData.then(b=>b?ac.decodeAudioData(b):null).catch(()=>null);
}
let lastPickup=-Infinity;
function playPickup(){
  ensureAudio();if(!ac)return;
  const now=performance.now();
  // Several studs can reach the same player in one render frame.
  if(now-lastPickup<60)return;
  lastPickup=now;preparePickups();
  const play=buf=>{
    if(!buf){const a=new Audio(pickupURL);a.volume=.61;a.play().catch(()=>{});return;}
    const s=ac.createBufferSource(),vol=ac.createGain();s.buffer=buf;vol.gain.value=.62;
    s.connect(vol);vol.connect(ac.destination);s.onended=()=>{s.disconnect();vol.disconnect();};s.start();
  };
  pickupReady.then(play);
}

function sfx(kind){if(!ac||ac.state!=='running')return;try{let now=ac.currentTime;let notes=kind==='power'?[210,340,520,780]:kind==='success'?[523,659,784,1047]:kind==='jump'?[300,480]:kind==='metal'?[130,75]:[240];notes.forEach((f,i)=>{let o=ac.createOscillator(),g=ac.createGain(),t=now+i*.075;o.type=kind==='metal'?'triangle':'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.065,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+.13);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.145)})}catch(e){}}
const smooth=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x)};
function resetFigure(fig){
  motion.reset(fig);
  fig.position.set(0,0,0);fig.rotation.set(0,0,0);fig.scale.set(1,1,1);
  for(const part of fig.children){part.visible=true;part.rotation.set(0,0,0);}
  if(fig.userData.visor)fig.userData.visor.rotation.x=0;
  for(const j of fig.userData.jets)j.visible=false;
}
const jarvisRecordings = {
  'intro-0': './audio/jarvis/warsztat.mp3',
  'intro-2': './audio/jarvis/ogniwa.mp3',
  'armor-1': './audio/jarvis/montaz.mp3',
  'armor-2': './audio/jarvis/reaktor.mp3',
  'outro-0': './audio/jarvis/bramy.mp3'
};
const tonyRecordings = {
  'intro-1': './audio/tony/czesci.mp3?v=061',
  'armor-0': './audio/tony/montaz.mp3?v=061',
  'armor-3': './audio/tony/lot.mp3?v=061',
  'outro-1': './audio/tony/poprzeczka.mp3?v=061'
};
const caveRecordings={};for(const id of ['tony-01','tony-02','tony-03','tony-05','tony-06','tony-07','tony-09','tony-10','yinsen-01','yinsen-02'])caveRecordings['cave-'+id]='./audio/cave/'+id+'.mp3?v=091';
const voiceClips = {...jarvisRecordings, ...tonyRecordings,...caveRecordings};
let recordingProgressAt=0,voiceBufferSource=null,voiceBufferGain=null,voicePlaying=false,voicePlaybackUntil=0,voiceBlocked=false;
const decodedVoice=new Map(),pendingVoice=new Map();
function audioBadge(message){const el=document.getElementById('audioState');if(el)el.textContent=message;}
function decodeVoice(url){if(decodedVoice.has(url))return Promise.resolve(decodedVoice.get(url));if(pendingVoice.has(url))return pendingVoice.get(url);if(!ac)return Promise.resolve(null);
 const task=fetch(url).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).then(b=>{decodedVoice.set(url,b);return b}).catch(()=>null).finally(()=>pendingVoice.delete(url));pendingVoice.set(url,task);return task;}
function prewarmVoices(){if(!ac)return;for(const url of Object.values(voiceClips))decodeVoice(url);}
let didPrewarm=false,unlockAttempt=false;
function unlockGameAudio(){ensureAudio();if(ac){if(!didPrewarm){didPrewarm=true;prewarmVoices()}if(ac.state==='running'){voiceBlocked=false;audioBadge(voiceOn?'DŹWIĘK ✓':'DŹWIĘK OFF')}else{audioBadge('DOTKNIJ: DŹWIĘK');ac.resume().then(()=>{voiceBlocked=false;audioBadge(voiceOn?'DŹWIĘK ✓':'DŹWIĘK OFF')}).catch(()=>{voiceBlocked=true;audioBadge('DOTKNIJ: DŹWIĘK')})}
 if(!unlockAttempt){unlockAttempt=true;try{const b=ac.createBuffer(1,1,22050),node=ac.createBufferSource();node.buffer=b;node.connect(ac.destination);node.start(0)}catch(e){}}}}
document.addEventListener('pointerdown',unlockGameAudio,{capture:true,passive:true});
document.addEventListener('touchend',unlockGameAudio,{capture:true,passive:true});
document.addEventListener('keydown',unlockGameAudio,{capture:true});

let packData={},recordPlayer=new Audio(),voiceOn=true,voiceAudio=null,voiceSerial=0,voiceList=[],robotReady=false,robotSource=null,robotNodes=[],robotCache=new Map();
recordPlayer.preload='auto';recordPlayer.playsInline=true;
const allowedKeys = [...Object.keys(voiceClips),...(window.BrickCinemaRecordings||[])];
const jarvisKeys = Object.keys(jarvisRecordings);
const tonyKeys = Object.keys(tonyRecordings);
function installPack(p,persist=true){if(!p||p.format!=='brick-iron-voice-pack-v1'||!p.clips||typeof p.clips!=='object')throw Error('Nieprawidłowy pakiet');let valid={};for(let k of allowedKeys){let c=p.clips[k];if(!c)continue;if(c.mime!=='audio/mpeg'||typeof c.base64!=='string'||c.base64.length>1800000||!/^[A-Za-z0-9+/]+={0,2}$/.test(c.base64))throw Error('Nieprawidłowe nagranie: '+k);atob(c.base64);valid[k]=c}if(!Object.keys(valid).length)throw Error('Brak nagrań');Object.assign(packData,valid);for(let [k,c] of Object.entries(valid))voiceClips[k]='data:audio/mpeg;base64,'+c.base64;let saved=true;if(persist){try{localStorage.setItem('brick-voice-pack-v1',JSON.stringify({format:'brick-iron-voice-pack-v1',clips:packData}))}catch(e){saved=false}}let el=$('packStatus');el.textContent='JARVIS: '+jarvisKeys.filter(k=>voiceClips[k]).length+'/5 • Tony: '+tonyKeys.filter(k=>voiceClips[k]).length+'/4'+(saved?'':' • tylko ta sesja');return saved}
try{let stored=localStorage.getItem('brick-voice-pack-v1');if(stored)installPack(JSON.parse(stored),false)}catch(e){}
recordPlayer.src=voiceClips['intro-0'];
$('importPack').onclick=()=>$('packFile').click();$('packFile').onchange=async e=>{let f=e.target.files&&e.target.files[0];if(!f)return;try{if(f.size>5000000)throw Error('Pakiet jest za duży');let p=JSON.parse(await f.text());installPack(p);$('err').textContent='Dubbing wczytany.'}catch(err){$('err').textContent='Import: '+err.message}e.target.value=''};
const robotBase='https://cdn.jsdelivr.net/gh/btopro/mespeak@master/';
let selectedTony='';try{selectedTony=localStorage.getItem('brick-tony-voice')||''}catch(e){}
function voiceQuality(v){let n=v.name.toLowerCase();return (/premium|enhanced|natural|neural|rozszerzon|ulepszon|wysokiej jakości|siri/.test(n)?100:0)+(/marek|adam|piotr|krzysztof|jan|male|mężczyzna/.test(n)?25:0)+(v.default?2:0)}
function refreshVoices(){if(!window.speechSynthesis)return;voiceList=speechSynthesis.getVoices();let pl=voiceList.filter(v=>v.lang.toLowerCase().startsWith('pl')).sort((a,b)=>voiceQuality(b)-voiceQuality(a));let el=$('tonyVoice');el.replaceChildren(new Option('Automatycznie — naturalny polski',''));for(let v of pl){let option=new Option(v.name,v.voiceURI);el.add(option)}if(pl.some(v=>v.voiceURI===selectedTony))el.value=selectedTony;}
try{refreshVoices();if(window.speechSynthesis){speechSynthesis.addEventListener('voiceschanged',refreshVoices);window.addEventListener('pageshow',refreshVoices)}}catch(e){}
$('tonyVoice').onchange=e=>{selectedTony=e.target.value;try{localStorage.setItem('brick-tony-voice',selectedTony)}catch(e){}ensureAudio();speakLine('system',3,'TONY STARK','No dobra. Sprawdźmy, czy to lata.')};
let robotRequested=false;
function loadRobot(){if(robotRequested)return;robotRequested=true;let script=document.createElement('script');script.src=robotBase+'mespeak.js';script.async=true;script.onload=()=>{try{let ms=window.meSpeak;if(!ms)return;let config=false,voice=false;function ready(){if(config&&voice){robotReady=true;}}ms.loadConfig(robotBase+'mespeak_config.json',ok=>{config=!!ok;ready()});ms.loadVoice(robotBase+'voices/pl.json',ok=>{voice=!!ok;ready()})}catch(e){}};script.onerror=()=>{};document.head.appendChild(script)}
function ensureAudio(){try{if(!ac){let C=window.AudioContext||window.webkitAudioContext;if(C)ac=new C()}if(ac&&ac.state==='suspended')ac.resume().catch(()=>{})}catch(e){}}
function stopVoice(){voiceSerial++;voicePlaying=false;voicePlaybackUntil=0;if(voiceBufferSource){try{voiceBufferSource.onended=null;voiceBufferSource.stop();voiceBufferSource.disconnect();voiceBufferGain?.disconnect()}catch(e){}voiceBufferSource=null;voiceBufferGain=null}try{if(robotSource){try{robotSource.stop()}catch(e){}robotSource=null}for(let node of robotNodes){try{node.disconnect();if(node.stop)node.stop()}catch(e){}}robotNodes=[];if(voiceAudio){voiceAudio.onerror=voiceAudio.onended=voiceAudio.ontimeupdate=null;voiceAudio.pause();voiceAudio=null}if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}}
function robotChime(){if(!ac||ac.state!=='running')return;try{let t=ac.currentTime;for(let i=0;i<2;i++){let o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=i?720:510;g.gain.setValueAtTime(.035,t+i*.07);g.gain.exponentialRampToValueAtTime(.001,t+i*.07+.1);o.connect(g);g.connect(ac.destination);o.start(t+i*.07);o.stop(t+i*.07+.11)}}catch(e){}}
function speakLine(type,index,who,line){stopVoice();if(!voiceOn)return;ensureAudio();let serial=voiceSerial,jarvis=who.indexOf('J.A.R.V.I.S.')>=0;
const local=()=>{if(serial!==voiceSerial||!voiceOn||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;try{let u=new SpeechSynthesisUtterance(line);u.lang='pl-PL';let pl=(voiceList.length?voiceList:speechSynthesis.getVoices()).filter(v=>v.lang.toLowerCase().startsWith('pl'));let ranked=pl.slice().sort((a,b)=>voiceQuality(b)-voiceQuality(a));let chosen=jarvis?ranked.find(v=>v.voiceURI!==selectedTony)||ranked[0]:ranked.find(v=>v.voiceURI===selectedTony)||ranked[0];if(chosen)u.voice=chosen;u.rate=jarvis?.79:.96;u.pitch=jarvis?.40:1;u.volume=jarvis?.89:1;if(jarvis)robotChime();window.speechSynthesis.speak(u)}catch(e){}};
const synthRobot=async()=>{if(!robotReady||!ac||ac.state!=='running'){local();return}try{let buf=robotCache.get(line);if(!buf){let raw=window.meSpeak.speak(line,{voice:'pl',variant:'m3',pitch:31,speed:153,amplitude:100,rawdata:true});if(!raw)throw Error('empty synthesis');let data=raw instanceof ArrayBuffer?raw.slice(0):ArrayBuffer.isView(raw)?raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength):new Uint8Array(raw).buffer;buf=await ac.decodeAudioData(data);robotCache.set(line,buf)}if(serial!==voiceSerial||!voiceOn)return;
let src=ac.createBufferSource();src.buffer=buf;let high=ac.createBiquadFilter();high.type='highpass';high.frequency.value=190;let low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=3800;let eq=ac.createBiquadFilter();eq.type='peaking';eq.frequency.value=1100;eq.Q.value=.75;eq.gain.value=4;let mod=ac.createGain();mod.gain.value=.81;let osc=ac.createOscillator(),depth=ac.createGain();osc.frequency.value=37;depth.gain.value=.18;osc.connect(depth);depth.connect(mod.gain);let dry=ac.createGain();dry.gain.value=.85;let delay=ac.createDelay(.2);delay.delayTime.value=.045;let wet=ac.createGain();wet.gain.value=.13;src.connect(high);high.connect(low);low.connect(eq);eq.connect(mod);mod.connect(dry);dry.connect(ac.destination);mod.connect(delay);delay.connect(wet);wet.connect(ac.destination);robotSource=src;robotNodes=[src,high,low,eq,mod,osc,depth,dry,delay,wet];src.onended=()=>{try{osc.stop()}catch(e){};if(robotSource===src){robotSource=null;for(let node of robotNodes){try{node.disconnect()}catch(e){}}robotNodes=[]}};robotChime();osc.start();src.start()}catch(e){local()}};
const clip = voiceClips[type+'-'+index];
let usedFallback = false;
const fallback = () => {
  if (serial !== voiceSerial || usedFallback) return;
  usedFallback = true;
  voiceAudio = null;
  if (jarvis) { loadRobot(); synthRobot(); } else local();
};
if(!clip){fallback();return}
voicePlaying=true;recordingProgressAt=performance.now();
function mediaFallback(){if(serial!==voiceSerial)return;try{voiceAudio=recordPlayer;recordPlayer.src=clip;recordPlayer.muted=false;recordPlayer.volume=1;recordPlayer.ontimeupdate=()=>{recordingProgressAt=performance.now()};recordPlayer.onended=()=>{if(serial===voiceSerial){voiceAudio=null;voicePlaying=false;audioBadge('DŹWIĘK ✓')}};recordPlayer.onerror=()=>{voicePlaying=false;audioBadge('BŁĄD NAGRANIA');fallback()};recordPlayer.play().then(()=>audioBadge('GŁOS ✓')).catch(()=>{voicePlaying=false;voiceBlocked=true;audioBadge('DOTKNIJ: DŹWIĘK');fallback()})}catch(e){voicePlaying=false;fallback()}}
function startBuffer(buf){if(serial!==voiceSerial||!voiceOn)return;if(!buf||!ac||ac.state!=='running'){mediaFallback();return}try{const src=ac.createBufferSource(),gain=ac.createGain();src.buffer=buf;gain.gain.value=1;src.connect(gain);gain.connect(ac.destination);voiceBufferSource=src;voiceBufferGain=gain;voicePlaying=true;voicePlaybackUntil=performance.now()+buf.duration*1000;recordingProgressAt=performance.now();src.onended=()=>{if(serial===voiceSerial){voicePlaying=false;voiceBufferSource=null;voiceBufferGain=null;audioBadge('DŹWIĘK ✓')}try{src.disconnect();gain.disconnect()}catch(e){}};src.start();audioBadge('GŁOS ✓')}catch(e){mediaFallback()}}
if(ac){decodeVoice(clip).then(startBuffer)}else mediaFallback();
}
function voiceBusy(){return voicePlaying&&(voiceBufferSource?performance.now()<voicePlaybackUntil+500:performance.now()-recordingProgressAt<12000)}

const cinema=createBrickCinema({T,scene,camera,renderer,figure,voice:speakLine,stopVoice,voiceBusy,
 voiceEnabled:()=>voiceOn,clipUrl:(type,index)=>voiceClips[type+'-'+index],
 getMotion:()=>motion,voiceSample:()=>({buffer:voiceBufferSource?.buffer,time:voiceBufferSource?
 Math.max(0,voiceBufferSource.buffer.duration-(voicePlaybackUntil-performance.now())/1000):voiceAudio?.currentTime??null}),sfx});
function playFilm(id,done){clearInput();clearTrails();engineMute();motionX=motionZ=0;cinema.play(id,()=>{clearInput();cameraReady=false;done?.();});}
$('voiceToggle').onclick=()=>{$('menuVoice').click();if(voiceOn&&cinema.active)cinema.replayVoice();};
$('testJarvis').onclick=()=>{ensureAudio();speakLine('intro',0,'J.A.R.V.I.S.','Witaj, panie Stark. Warsztat jest gotowy.');};
$('testTony').onclick=()=>{ensureAudio();speakLine('armor',3,'TONY STARK','No dobra. Sprawdźmy, czy to lata.');};
function lens(fov){if(Math.abs(camera.fov-fov)>.02){camera.fov=fov;camera.updateProjectionMatrix();}}
function titleFrame(t,render=true){
  const narrow=camera.aspect<1, dist=narrow?7.15:5.28,angle=.095+.065*Math.sin(t*.32);
  player.position.set(2.95,.108,-2.95);
  tony.visible=iron.visible=true;
  iron.position.set(.42,0,.25);iron.rotation.y=-.12;iron.userData.head.rotation.y=.16+.06*Math.sin(t*.58);
  tony.position.set(-.65,.015,-.57);tony.rotation.y=.27;tony.userData.head.rotation.y=-.16+.07*Math.sin(t*.48);
  tony.userData.arms[0].rotation.set(-.16,0,-.10);
  iron.userData.arms[1].rotation.set(-.43-.13*Math.sin(t*.7),0,.14);
  lens(narrow?39:37);
  const shift=narrow?0:Math.min(4.8,dist*Math.tan(T.MathUtils.degToRad(camera.fov/2))*camera.aspect*.415);
  const target=new T.Vector3(player.position.x-shift,narrow?.61:1.37,player.position.z+.10);
  camera.position.set(target.x+Math.sin(angle)*dist,narrow?2.52:1.98,target.z+dist);
  camera.lookAt(target);if(render)drawWorkshop();
}
function trailerFrame(now){let t=(now-trailerStart)/1000;if(t>=10.5){endTrailer();return}titleFrame(t,false);let p=player.position;let u=t<3.5?t/3.5:t<7?(t-3.5)/3.5:(t-7)/3.5;if(t<3.5){camera.position.set(p.x+2.7-u*1.2,2.0,p.z+4.8-u*.9);camera.lookAt(p.x-.2,1.25,p.z);$('trailerText').textContent='WARSZTAT STARKA'}else if(t<7){camera.position.set(p.x+1.6-u*.7,1.82,p.z+2.9-u*.45);camera.lookAt(p.x+.38,1.65,p.z+.18);iron.userData.arms[1].rotation.x=-.7-u*.65;$('trailerText').textContent='NARODZINY MARK III'}else{let q=Math.sin(u*Math.PI);iron.position.y=.08+.75*q;iron.userData.jets.forEach(j=>{j.visible=true;j.scale.y=.65+q*.5});camera.position.set(p.x-1.8+u*1.2,2.1+q*.5,p.z+4.1);camera.lookAt(p.x+.4,1.55+q*.3,p.z);$('trailerText').textContent='BRICK IRON HERO'}drawWorkshop()}
let gamepadLatch={};function pollMenuPad(){if(started&&!paused||!navigator.getGamepads)return;let p=[...navigator.getGamepads()].find(Boolean);if(!p){gamepadLatch={};return}let actions={ArrowUp:!!p.buttons[12]?.pressed||p.axes[1]<-.65,ArrowDown:!!p.buttons[13]?.pressed||p.axes[1]>.65,Enter:!!p.buttons[0]?.pressed,Escape:!!p.buttons[1]?.pressed};for(let k in actions){if(actions[k]&&!gamepadLatch[k])menuInput(k);gamepadLatch[k]=actions[k]}}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}addEventListener('resize',resize);
const trailGroup=new T.Group();scene.add(trailGroup);
const trailGeom=new T.SphereGeometry(.09,6,4);
const trails=Array.from({length:touchGPU?18:30},(_,i)=>{let m=new T.Mesh(trailGeom,new T.MeshBasicMaterial({color:i%3===0?0xefffff:0x53ceff,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));m.visible=false;trailGroup.add(m);return{m,life:0,max:1,vel:new T.Vector3()}});
let trailCursor=0;const emitPos=new T.Vector3(),localDir=new T.Vector3(),quat=new T.Quaternion();
function emitTrail(jet,amount){const p=trails[trailCursor++%trails.length];jet.getWorldPosition(emitPos);jet.getWorldQuaternion(quat);localDir.set(0,-1,0).applyQuaternion(quat).normalize();p.m.position.copy(emitPos).addScaledVector(localDir,.22);p.vel.copy(localDir).multiplyScalar(2.4+amount*3.8);p.life=p.max=.30+amount*.23;p.m.scale.set(.75,.95,.75);p.m.visible=true;p.m.material.opacity=.65;}
const dustGeom=new T.BoxGeometry(.09,.09,.09);const dust=Array.from({length:touchGPU?10:18},(_,i)=>{let m=new T.Mesh(dustGeom,new T.MeshBasicMaterial({color:i%3===0?0x9fcde0:0x8796a5,transparent:true,opacity:0,depthWrite:false}));m.visible=false;trailGroup.add(m);return {m,life:0,max:1,v:new T.Vector3()}});let dustCursor=0;
function dustBurst(x,z,count,power){for(let i=0;i<count;i++){let p=dust[dustCursor++%dust.length],a=i*2.399+clock*.7;p.m.position.set(x+Math.cos(a)*.24,.15,z+Math.sin(a)*.24);p.v.set(Math.cos(a)*power,.6+power*.45,Math.sin(a)*power);p.life=p.max=.32+.08*(i%3);p.m.visible=true;p.m.material.opacity=.56;p.m.scale.setScalar(.8);}}
function tickDust(dt){for(let p of dust){if(!p.m.visible)continue;p.life-=dt;if(p.life<=0){p.m.visible=false;continue}p.v.y-=dt*5;p.m.position.addScaledVector(p.v,dt);p.m.position.y=Math.max(.11,p.m.position.y);p.m.rotation.x+=dt*3;p.m.material.opacity=.6*p.life/p.max;p.m.scale.setScalar(.8+(1-p.life/p.max)*.9)}}
function clearTrails(){for(let p of dust){p.life=0;p.m.visible=false}anim.lookReady=false;anim.lastStep=-1;for(let p of trails){p.life=0;p.m.visible=false}anim.trailClock=0}
function tickTrails(dt,fig,speed){for(let p of trails){if(!p.m.visible)continue;p.life-=dt;if(p.life<=0){p.m.visible=false;continue}let q=p.life/p.max;p.m.position.addScaledVector(p.vel,dt);p.m.scale.setScalar(.6+(1-q)*1.7);p.m.material.opacity=q*q*.56}if(flying&&armored){anim.trailClock+=dt;if(anim.trailClock>=(touchGPU?.085:.05)){anim.trailClock%=touchGPU?.085:.05;fig.updateMatrixWorld(true);for(let j of fig.userData.jets)emitTrail(j,speed)}}else anim.trailClock=0}
const anim={lookReady:false,trailClock:0,lastStep:-1};
let cameraReady=false,caveWide=false,showFront=false,clock=0,previous=performance.now(),engine=null;
const target=new T.Vector3(),eye=new T.Vector3(),focus=new T.Vector3();
const easeRate=(rate,dt)=>1-Math.exp(-rate*dt);
function engineMute(){
 if(engine&&ac){engine.gain.gain.setTargetAtTime(.0001,ac.currentTime,.09);}
}
function engineSound(active,thrust,id){
 if(!active||!ac||ac.state!=='running'){engineMute();return;}
 if(!engine){
   const oscillator=ac.createOscillator(),filter=ac.createBiquadFilter(),gain=ac.createGain(),hum=ac.createOscillator();
   oscillator.type='sawtooth';hum.type='sine';filter.type='lowpass';filter.Q.value=.6;gain.gain.value=.0001;
   oscillator.connect(filter);hum.connect(filter);filter.connect(gain);gain.connect(ac.destination);
   oscillator.start();hum.start();engine={oscillator,filter,gain,hum};
 }
 const now=ac.currentTime,base=id==='war'?39:id==='mark2'?70:54;
 engine.oscillator.frequency.setTargetAtTime(base+thrust*54,now,.13);
 engine.hum.frequency.setTargetAtTime(base*.5+thrust*25,now,.12);
 engine.filter.frequency.setTargetAtTime(180+thrust*460,now,.16);
 engine.gain.gain.setTargetAtTime(.025+thrust*.022,now,.12);
}
let padHistory=[];
function pollPad(){
 const pad=Array.from(navigator.getGamepads?.()||[]).find(Boolean);
 const down=(i)=>!!pad?.buttons[i]?.pressed,pressed=(i)=>down(i)&&!padHistory[i];
 if(cinema.active){if(pressed(9)||pressed(1))cinema.skip();}
 else if(started&&!paused){
  if(stark.journey.blocked()){
   for(const [i,key] of [[12,'ArrowUp'],[13,'ArrowDown'],[14,'ArrowLeft'],[15,'ArrowRight'],[0,'Enter'],[1,'Escape']])if(pressed(i))stark.journey.input(key);
  }else if(stark.blocked()){
   const choices=[...$('starkPanel').querySelectorAll('button:not(:disabled)')];
   if(pressed(1))stark.closePicker();
   if(pressed(12)||pressed(13)){let n=choices.indexOf(document.activeElement);choices[(n+(pressed(12)?-1:1)+choices.length)%choices.length]?.focus();}
   if(pressed(0)&&choices.includes(document.activeElement))document.activeElement.click();
  }else{
   if(pressed(0))jump();if(pressed(2))action();if(pressed(3))flight();if(pressed(1))stark.dodge();
   if(pressed(5))stark.attack(true);if(pressed(4))stark.openPicker();if(pressed(9))togglePause(true);
  }
 }
 padHistory=pad?pad.buttons.map(b=>b.pressed):[];
 function axis(i){const n=pad?.axes[i]||0;return Math.abs(n)<.15?0:n;}
 return {x:axis(0),z:axis(1),run:down(10)||down(7),up:down(0),down:down(6)};
}
function pilot(dt,pad){
 const id=stark.current(),p=player.position;
 const vx=joy.x+pad.x+Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft));
 const vz=joy.y+pad.z+Number(!!(keys.KeyS||keys.ArrowDown))-Number(!!(keys.KeyW||keys.ArrowUp));
 const mag=Math.hypot(vx,vz),run=sprintHeld||pad.run||keys.ShiftLeft||keys.ShiftRight||stark.boosting();
 const speed=stark.moveSpeed(flying)*(flying?(run?1.45:.72):(run?1.37:.65))*stark.dodgeFactor();
 const accel=easeRate(flying?(id==='war'?2.4:3.8):mag?10:16,dt),den=Math.max(1,mag);
 ignition=Math.max(0,ignition-dt);
 const drive=(ignition>0||landing)?0:speed;
 motionX+=(vx/den*drive-motionX)*accel;motionZ+=(vz/den*drive-motionZ)*accel;
 const oldX=p.x,oldZ=p.z;
 p.x+=motionX*dt;p.z+=motionZ*dt;
 const set=stark.activeSet();set.collide(p,oldX,oldZ);stark.collide(oldX,oldZ);
 const travel=Math.hypot(p.x-oldX,p.z-oldZ);
 if(mag>.08){
   const desired=Math.atan2(vx,vz),turn=Math.atan2(Math.sin(desired-player.rotation.y),Math.cos(desired-player.rotation.y));
   player.rotation.y+=turn*easeRate(flying?(id==='war'?4:7):12,dt);
 }
 if(flying){
   if(!ignition){
     const up=ascentHeld||pad.up||keys.Space,down=descentHeld||pad.down||keys.KeyC;
     altitude=landing?0:T.MathUtils.clamp(altitude+(Number(!!up)-Number(!!down))*dt*(id==='war'?2.6:3.6),.5,stark.area()==='cave'?3.3:9);
     const rise=T.MathUtils.clamp((altitude-p.y)*2.6,-3.5,4.2);
     vy+=(rise-vy)*easeRate(5,dt);p.y=Math.max(0,p.y+vy*dt);
     if(landing&&p.y<.09){flying=landing=false;p.y=vy=0;dustBurst(p.x,p.z,9,2);}
   }
 }else{vy-=18*dt;p.y=Math.max(0,p.y+vy*dt);if(!p.y)vy=0;}
 const gait=Math.min(1,travel/Math.max(.0001,dt)/(flying?stark.moveSpeed(true)*1.12:stark.moveSpeed(false)*1.30));
 const fig=stark.model(),floor=stark.area()==='cave'?.20:.112;
 const m=motion.update(fig,{id,dt,travel,gait,yaw:player.rotation.y,vertical:vy,flying,airborne:p.y>.075,boost:!!run,floor,descending:landing});
 if(m.landed)dustBurst(p.x,p.z,7,1.3);
 tickTrails(dt,fig,m.thrust||0);tickDust(dt);engineSound(flying,m.thrust||0,id);
 document.body.classList.toggle('in-flight',flying);$('descend').hidden=!flying;$('jump').textContent=flying?'WYŻEJ':'SKOK';$('fly').textContent=flying?'LĄDUJ':stark.canFly()?'LOT':'BRAK LOTU';
 return gait;
}
function follow(dt,gait){
 const p=player.position,set=stark.activeSet(),portrait=camera.aspect<1,cave=stark.area()==='cave';
 const dist=(portrait?7.4:6.0)+(caveWide&&cave?1.3:0)+(flying?gait*1.25:0);
 target.set(p.x+motionX*.15,p.y+1.12,p.z-.66+motionZ*.1);
 eye.set(p.x+(showFront?Math.sin(player.rotation.y)*dist:0),p.y+(showFront?2.3:cave?3.9:3.55),p.z+(showFront?Math.cos(player.rotation.y)*dist:dist));
 if(!cameraReady||camera.position.distanceTo(eye)>12){camera.position.copy(eye);focus.copy(target);cameraReady=true;}
 else {camera.position.lerp(eye,easeRate(7,dt));focus.lerp(target,easeRate(9,dt));}
 set.camera(camera.position,focus);
 lens(camera.fov+((portrait?49:44)+(flying?gait*7:0)-camera.fov)*easeRate(5,dt));camera.lookAt(focus);
}
function tickStuds(dt){
 if(!malibuSet.root.visible)return;
 for(let i=studs.length-1;i>=0;i--){
   const s=studs[i];s.g.rotation.y+=dt*2.5;s.g.position.y=s.y+Math.sin(clock*3+i)*.08;
   if(Math.hypot(s.g.position.x-player.position.x,s.g.position.z-player.position.z)<1&&player.position.y<1.2){
     studs.splice(i,1);stark.award(s.energy?100:10);playPickup();
   }
 }
}
function frame(now){
 requestAnimationFrame(frame);
 const dt=Math.max(0,Math.min((now-previous)/1000,.085));previous=now;
 if(document.hidden)return;
 clock+=dt;measurePerformance(now);
 if(!started){pollMenuPad();if(trailerStart!==null)trailerFrame(now);else if(!document.querySelector('#overlay').classList.contains('hidden')&&!document.body.dataset.titleDrawn){titleFrame(clock);document.body.dataset.titleDrawn='1';}return;}
 const pad=pollPad();
 if(cinema.update(dt))return;
 if(paused){pollMenuPad();return;}
 if(now>noticeUntil)$('msg').style.display='none';
 if(stark.blocked()){engineMute();return;}
 if(now-lastAutosave>2200){lastAutosave=now;saveCheckpoint();}
 const gait=pilot(dt,pad);stark.update(dt);stark.activeSet().tick(clock);
 if(cinema.active)return;
 tickStuds(dt);follow(dt,gait);drawWorkshop();
}
function changeWorld(){cameraReady=false;clearInput();clearTrails();engineMute();flying=landing=false;ignition=motionX=motionZ=vy=0;}
stark=createStarkIndustries({T,scene,player,figure,box,cylinder,brick,glow,mat,batchRigid,tony,iron,camera,malibuSet,reset:resetFigure,notice,hud,release,sfx,stud,pickup:playPickup,voice:speakLine,stopVoice,voiceEnabled:()=>voiceOn,voiceBusy,isFlying:()=>flying,
 cinema:playFilm,isFilm:()=>cinema.active,gesture:key=>motion.act(stark.model(),key),readCheckpoint,changeWorld,
 resumeGame,npcIdle:(fig,dt)=>motion.update(fig,{id:'yinsen',dt,travel:0,gait:0,yaw:fig.rotation.y,floor:.20}),stage:()=>stage,score:()=>score,addScore:n=>{score+=n},hit:()=>motion.act(stark.model(),'strike'),
 stageFlags:flags=>{if(flags.mark3Built){built=true;stage=2;}if(flags.workshopDone)stage=3;},
 setArmor:v=>{armored=v;flying=landing=false;vy=0;engineMute();},enterCave:enterPlay,
 hideObjects:hide=>{for(const c of crates)c.g.visible=!hide&&c.live;coinBodies.visible=coinRims.visible=!hide;},
 persistent:o=>o===trailGroup||footShadows.includes(o)});
hud();$('start').disabled=false;$('start').textContent='Nowa gra';
try{if(localStorage.getItem('brick-voice-enabled')==='0'){voiceOn=false;$('menuVoice').textContent='WYŁ.';$('voiceToggle').textContent='GŁOS: OFF';audioBadge('DŹWIĘK OFF');}}catch{}
updateSaveInfo();markMenu(0);requestAnimationFrame(frame);
})();
