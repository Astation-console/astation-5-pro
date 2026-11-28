/* STARK INDUSTRIES: additive gameplay module for the original workshop engine. */
function createStarkIndustries(B){
 const {T,scene,player,figure,box,cylinder,brick,glow,mat,batchRigid}=B;
 const $=id=>document.getElementById(id), KEY='brick-stark-industries-090';
 const names={tony:'Tony Stark',mark1:'Iron Man Mark I',mark2:'Iron Man Mark II',mark3:'Iron Man Mark III',war:'War Machine',pepper:'Pepper Potts',yinsen:'Ho Yinsen'};
 const prices={mark1:0,mark2:2200,mark3:0,war:4500,pepper:800};
 const abilities={yinsen:{label:'ANALIZA',desc:'Badanie obwodów i zasilania reaktora',speed:3.7,flight:0},tony:{label:'NAPRAWA',desc:'Budowanie i naprawa',speed:4.1,flight:0},mark1:{label:'TĄPNIĘCIE',desc:'Ciężkie tąpnięcie w pobliżu',speed:3.35,flight:0},mark2:{label:'DOPALACZ',desc:'Szybszy lot i dopalacz',speed:4.4,flight:8.4},mark3:{label:'IMPULS',desc:'Energetyczny impuls repulsora',speed:4.65,flight:9.2},war:{label:'SALWA',desc:'Wyrzutnia naramienna i ciężki pancerz',speed:3.75,flight:7.2},pepper:{label:'DOSTĘP',desc:'Obsługa terminali i tajnych przejść',speed:4.5,flight:0}};
 const skills=Object.fromEntries(Object.entries(abilities).map(([k,v])=>[k,v.desc]));
 let abilityCooldown=0,boostTime=0,abilityFx=[],testRings=[];
 const defaults=()=>({v:1,wallet:0,unlocked:['tony'],red:false,gold:0,mini:[],caveDone:false,workshopDone:false,detector:false,mult:1,ownedMult:[1],ach:[],workBuilt:false,workBroken:[],prototypeBuilt:false,prototypeTested:false,diagnostics:false,prototypeChecks:0,cave:null,last:'workshop'});
 let journey=null,caveSet=null,offsite=null,locationId='workshop';
 let meta=defaults();try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d&&d.v===1)meta={...meta,...d}}catch(e){}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(meta));return true}catch(e){return false}};
 const models={tony:B.tony,mark3:B.iron};let current='tony',area='workshop',free=false,cave=null,storyCut=null,picker=false,combo=0,attackTime=0,dodgeTime=0,damageTime=0,elapsed=0,hudClock=0;
 const workshop=new T.Group();scene.add(workshop);let caveRoot=null,yinsen=null,caveLights=[],worldLook=null,waypoint=null,assemblyBench=null,spoken=new Set(),voiceUntil=0,hidden=[],extras=[],holograms=[],particles=[],beams=[];
 function getModel(id){if(!models[id]){models[id]=figure.variant(id);models[id].visible=false;player.add(models[id])}return models[id]}
 function has(id){return meta.unlocked.includes(id)}
 function storyAllows(id){return has(id);}
 function canBuy(id){return free&&meta.workshopDone&&id==='pepper'&&!has(id);}
 function refreshArmory(){for(const e of extras){if(e.type==='suit'){const ready=has(e.id)&&(e.id==='mark1'||e.id==='mark2'&&(meta.prototypeBuilt||meta.workshopDone)||e.id==='mark3'&&(B.stage()>=2||meta.workshopDone)||e.id==='war'&&meta.workshopDone);e.display.visible=ready&&Math.hypot(player.position.x-e.x,player.position.z-e.z)<14;e.lockSign.visible=!ready}}}
 function newCampaign(){
   for(const key of Object.keys(meta))delete meta[key];
   Object.assign(meta,defaults());current='tony';free=false;abilityCooldown=boostTime=0;
   closePicker();journey.reset();build.visible=true;buildFinished.visible=false;
   for(const e of extras)if(e.type==='break')e.g.visible=true;
   refreshArmory();$('caveFree').disabled=true;makeCave();journey.start(null);
 }
 function unlock(id){if(!has(id)){meta.unlocked.push(id);achievement('Postać: '+names[id]);save()}}
 function achievement(name){if(!meta.ach.includes(name)){meta.ach.push(name);B.notice('OSIĄGNIĘCIE: '+name);save()}}
 function award(n){const value=n*meta.mult;meta.wallet+=value;if(area==='cave'&&cave)cave.score+=value;else B.addScore(value);if(meta.wallet>=1000)achievement('Pierwszy tysiąc');save();return value}
 function select(id,force=false){if(!names[id]||(!force&&(!has(id)||!storyAllows(id))))return false;const next=getModel(id);Object.values(models).forEach(m=>m.visible=false);B.reset(next);next.visible=true;current=id;boostTime=0;abilityCooldown=0;B.setArmor(isArmor(),false);B.hud();return true}
 function isArmor(){return ['mark1','mark2','mark3','war'].includes(current)}
 function canFly(){return abilities[current].flight>0}function moveSpeed(flying){return flying?abilities[current].flight*(boostTime>0?1.55:1):abilities[current].speed}
 function model(){return getModel(current)}
 function syncBase(v){Object.values(models).forEach(m=>m.visible=false);current=v?'mark3':'tony';models[current].visible=true;}
 function label(parent,title,x,y,z,w=2.4){const c=document.createElement('canvas');c.width=512;c.height=128;const q=c.getContext('2d');q.fillStyle='#101d2d';q.fillRect(0,0,512,128);q.fillStyle='#83d7ff';q.fillRect(0,0,9,128);q.font='bold 39px system-ui';q.fillText(title,24,77,470);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map:t}));m.position.set(x,y,z);parent.add(m);return m}
 function group(parent,x,y,z){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
 function addHolo(parent,x,y,z){const g=group(parent,x,y,z);const material=new T.MeshBasicMaterial({color:0x65dfff,transparent:true,opacity:.65,wireframe:true});const m=new T.Mesh(new T.IcosahedronGeometry(.44,1),material);g.add(m);holograms.push(m);return g}
 // Armory pedestals, interactive computer and building zone. Display suits
 // are low-detail sculpted display shells, not extra live character rigs.
 for(const [i,id] of ['mark1','mark2','mark3','war'].entries()){
   const x=-7.7+i*2.25,z=-7.0,g=group(workshop,x,0,z);
   brick(0,.23,0,1.65,.45,1.48,0x26394d,g);box(0,1.55,-.62,1.5,2.35,.16,0x1e354b,g);
   for(const side of [-1,1]){box(side*.78,1.45,0,.10,2.15,1.32,0x355675,g);glow(side*.73,1.5,.56,.055,1.95,.06,0x54bde9,g)}
   const display=figure.variant(id);display.scale.setScalar(.78);display.position.set(0,.47,-.05);display.rotation.y=0;label(g,names[id].replace('Iron Man ','').toUpperCase(),0,2.75,.13,1.45);batchRigid(g);g.add(display);
   const lockSign=label(g,'W BUDOWIE',0,1.57,.51,1.18);display.visible=false;extras.push({type:'suit',id,g,x,z,range:1.65,display,lockSign});
 }
 const pc=group(workshop,-7,0,0);brick(0,.55,0,1.8,1.1,1,0x364b60,pc);box(0,1.39,-.25,1.25,.54,.12,0x192d40,pc);glow(0,1.4,-.17,1.08,.43,.025,0x419fc4,pc);addHolo(pc,0,2.05,0);label(pc,'TERMINAL',0,2.68,0,1.5);extras.push({type:'terminal',g:pc,x:-7,z:0,range:2});
 for(const [i,p] of [[-3,2.5,3],[1,2.5,-2],[8,2.5,3]].entries()){const g=new T.Group();g.position.set(...p);const ring=new T.Mesh(new T.TorusGeometry(1.05,.065,6,32),new T.MeshBasicMaterial({color:0x63d6ff,transparent:true,opacity:.9}));ring.rotation.y=i*.55;g.add(ring);const glowRing=new T.Mesh(new T.TorusGeometry(1.16,.025,5,32),new T.MeshBasicMaterial({color:0xbcefff,transparent:true,opacity:.55}));glowRing.rotation.copy(ring.rotation);g.add(glowRing);g.visible=false;workshop.add(g);testRings.push(g)}
 const build=group(workshop,6,0,8);brick(0,.15,0,2.8,.26,2.3,0x465368,build);for(let i=0;i<9;i++)brick(Math.sin(i*2.4)*.85,.42+(i%3)*.13,Math.cos(i*2.4)*.70,.37,.19,.35,i%2?0xc4a340:0x3289bb,build);label(build,'BUDUJ',0,1.65,0,1.5);extras.push({type:'build',g:build,x:6,z:8,range:2.3});
 const buildFinished=group(workshop,6,0,8);box(0,.65,0,1.4,1.18,.85,0x35566c,buildFinished);glow(0,.85,.45,.95,.39,.06,0x57d9ef,buildFinished);addHolo(buildFinished,0,1.95,0);buildFinished.visible=meta.workBuilt;build.visible=!meta.workBuilt;
 for(let i=0;i<5;i++){let x=-8+i*3.6,z=9.5,g=group(workshop,x,0,z);brick(0,.36,0,.9,.7,.9,0x617b8e,g);brick(0,.81,0,.8,.23,.8,0xe5b34c,g);batchRigid(g);g.visible=!meta.workBroken.includes(i);extras.push({type:'break',id:i,g,x,z,range:1.5})}
 function openPicker(){picker=true;$('starkPanel').classList.remove('hidden');B.release();renderPicker()}
 function closePicker(){picker=false;$('starkPanel').classList.add('hidden')}
 function renderPicker(){
   $('starkWallet').textContent=meta.wallet+' STUDÓW · '+percent()+'%';
   $('characterList').replaceChildren();
   for(const id of Object.keys(names)){const b=document.createElement('button');b.className='starkChar';let unlocked=has(id),allowed=storyAllows(id),buy=canBuy(id);b.textContent=names[id]+' · '+(unlocked&&allowed?'WYBIERZ':!unlocked&&buy?'KUP '+prices[id]:'ZABLOKOWANY FABUŁĄ');const small=document.createElement('small');small.textContent=skills[id];b.append(small);b.disabled=!(unlocked&&allowed)&&!(!unlocked&&buy&&meta.wallet>=prices[id]);b.onclick=()=>{if(!has(id)){if(!canBuy(id)||meta.wallet<prices[id])return;meta.wallet-=prices[id];unlock(id)}if(select(id))closePicker();save()};$('characterList').append(b)}
   $('bonusList').replaceChildren();for(let m of [2,4,6,8,10]){let b=document.createElement('button');b.className='starkChar';let owned=meta.ownedMult.includes(m),price=m*450;b.textContent='Study ×'+m+' · '+(owned?'AKTYWUJ':price+' STUDÓW');b.disabled=!owned&&(!meta.red||meta.wallet<price);b.onclick=()=>{if(!owned){meta.wallet-=price;meta.ownedMult.push(m)}meta.mult=meta.mult===m?1:m;save();renderPicker();B.hud()};$('bonusList').append(b)}
   $('starkDetector').textContent='Wykrywacz: '+(meta.detector?'WŁ.':'KUP 600');$('starkDetector').disabled=!meta.detector&&meta.wallet<600;
   $('starkAchievements').textContent=meta.ach.length?meta.ach.join(' · '):'Brak osiągnięć';
 }
 $('starkClose').onclick=closePicker;$('starkDetector').onclick=()=>{if(!meta.detector&&meta.wallet>=600){meta.wallet-=600;meta.detector=true;save();renderPicker()}};
 function percent(){return Math.min(100,Math.round((meta.workshopDone?20:0)+(meta.caveDone?30:0)+meta.mini.length*2+Math.max(0,meta.unlocked.length-1)*3+(meta.red?5:0)+(meta.workBuilt?5:0)+(meta.detector?2:0)))}
 function onWorkshopDone(){if(!meta.workshopDone){meta.workshopDone=true;meta.gold++;unlock('mark3');achievement('Narodziny Mark III');save()}}
 function useWorkshop(){const p=player.position;if(Math.hypot(p.x-7,p.z+6)<2.8&&B.stage()>=2){if(current==='tony')openPicker();else select('tony',true);return true}
   const o=extras.find(e=>e.g.visible&&Math.hypot(p.x-e.x,p.z-e.z)<e.range);if(!o)return false;
   if(o.type==='suit'){if(has(o.id)&&storyAllows(o.id)){select(o.id);B.notice(names[o.id])}else B.notice('Gablota niedostępna na tym etapie fabuły')}
   if(o.type==='terminal'){B.gesture('terminal');if(!journey.enabled()&&B.stage()===1&&!meta.prototypeBuilt&&!meta.diagnostics){meta.diagnostics=true;B.notice('JARVIS · Diagnostyka zakończona. Platforma prototypu gotowa.');B.sfx('success');save();B.hud();return true}if(current==='pepper'&&!meta.ach.includes('Dostęp administracyjny')){award(100);achievement('Dostęp administracyjny')}openPicker()}
   if(o.type==='build'){if(current!=='tony'){B.notice('Tony potrafi zbudować to urządzenie.');return true;}B.gesture('build');meta.workBuilt=true;build.visible=false;buildFinished.visible=true;award(250);achievement('Mistrz budowania');B.sfx('success')}
   if(o.type==='break'){o.g.visible=false;meta.workBroken.push(o.id);scatter(o.x,.7,o.z,0xe9b955);for(let i=0;i<4;i++)B.stud(o.x+Math.cos(i*1.57)*.7,o.z+Math.sin(i*1.57)*.7);save()}
   return true;
 }
 // Cave: authored chamber layout, interactive gates, ten collectible kits.
 const solids=[],items=[],robots=[],switches=[],gateMap={};
 function gate(id,x,z,w){const g=group(caveRoot,x,0,z);box(0,1.25,0,w,2.5,.32,0x5e6268,g);for(let i=0;i<5;i++)box(0,.25+i*.43,.18,w-.12,.055,.08,0x242b36,g);glow(0,1.3,.21,.19,.19,.045,0xeac447,g);const collider={x,z,w,d:.6,active:true};solids.push(collider);gateMap[id]={g,collider,open:false}}
 function openGate(id){let o=gateMap[id];if(o){o.open=true;o.collider.active=false;o.g.visible=false}}
 function pickup(type,id,x,z){const g=group(caveRoot,x,.38,z);if(type==='part'){brick(0,0,0,.34,.20,.34,0x44bdd6,g);glow(0,.15,0,.14,.06,.14,0xc5faff,g)}
   else if(type==='mini'){box(0,0,0,.46,.28,.31,0xe1d5c4,g);box(0,.14,0,.20,.09,.12,0x303b4a,g);for(const s of [-1,1]){let wheel=cylinder(s*.19,-.10,.16,.075,.075,0x21262d,g);wheel.rotation.x=Math.PI/2}}
   else if(type==='red'){brick(0,0,0,.44,.24,.34,0xe52b37,g)}else if(type==='gold'){brick(0,0,0,.44,.24,.34,0xf8c950,g)}
   else cylinder(0,0,0,.15,.09,0xfac549,g,.4);
   batchRigid(g);items.push({type,id,g,x,z,live:true})}
 function terminal(id,x,z){let g=group(caveRoot,x,0,z);box(0,.48,0,.78,.96,.6,0x4b5057,g);glow(0,1.02,.20,.53,.36,.07,0x70e6a0,g);label(g,id==='power'?'ZASILANIE':id==='secret'?'SEKRET':'BRAMA',0,1.65,0,1.15);switches.push({id,x,z,g})}
 function enemy(id,x,z){
  const g=group(caveRoot,x,0,z),shell=id%2?0x657582:0x9b795a,trim=id%2?0x8c9da7:0xc1a17e,dark=0x323b43,arms=[],legs=[];
  // Toy construction robot with a molded-looking brick body and hinged limbs.
  brick(0,.86,0,.60,.48,.43,shell,g);box(0,.86,.239,.45,.32,.05,dark,g);glow(0,.89,.274,.24,.095,.025,0xffac55,g);
  box(0,.55,0,.53,.12,.38,trim,g);
  const head=group(g,0,1.43,0);brick(0,0,0,.60,.38,.49,trim,head);
  box(0,.014,.255,.49,.22,.055,dark,head);for(const side of [-1,1]){glow(side*.115,.041,.293,.145,.065,.023,0xffad6e,head);const hinge=cylinder(side*.31,-.017,0,.09,.07,dark,head);hinge.rotation.z=Math.PI/2}
  box(0,-.09,.288,.24,.037,.024,shell,head);
  for(let side of [-1,1]){
    const arm=group(g,side*.36,1.03,0),leg=group(g,side*.17,.48,0);
    const joint=cylinder(0,0,0,.117,.11,dark,arm);joint.rotation.z=Math.PI/2;
    box(side*.035,-.17,0,.20,.34,.24,shell,arm);box(side*.035,-.31,.016,.24,.13,.26,trim,arm);
    for(const dx of [-.06,.06])box(side*.035+dx,-.40,.04,.065,.12,.14,dark,arm);
    box(0,-.17,0,.23,.34,.27,shell,leg);box(0,-.36,.06,.27,.16,.38,trim,leg);
    arms.push(arm);legs.push(leg);batchRigid(arm);batchRigid(leg)
  }
  batchRigid(head);robots.push({id,g,arms,legs,hp:3,live:true,cool:0})
 }
 function makeCave(saved=null,mode=false){
   solids.length=items.length=robots.length=switches.length=0;for(const k of Object.keys(gateMap))delete gateMap[k];spoken.clear();voiceUntil=0;area='cave';locationId='cave';free=mode;meta.last='cave';caveRoot=new T.Group();worldLook={background:scene.background,fog:scene.fog,lights:scene.children.filter(o=>o.isLight).map(o=>({o,intensity:o.intensity,color:o.color?.clone(),ground:o.groundColor?.clone()}))};
   hidden=scene.children.filter(o=>!o.isLight&&o!==player&&!B.persistent(o)).map(o=>[o,o.visible]);for(const [o] of hidden)o.visible=false;scene.add(caveRoot);
   scene.background=new T.Color(0x3a3029);scene.fog=new T.Fog(0x3a3029,13,40);for(const light of scene.children.filter(o=>o.isLight)){if(light.isDirectionalLight){light.intensity*=.58;light.color.setHex(0xffcda0)}else if(light.isHemisphereLight){light.intensity=1.15;light.color.setHex(0xc5b8a8);light.groundColor.setHex(0x76604f)}}const lamp=new T.PointLight(0xffc18a,9,11,2);lamp.position.set(7,3.4,7);caveRoot.add(lamp);const blue=new T.PointLight(0xffd7a3,8,12,2);blue.position.set(0,3.1,-9);caveRoot.add(blue);
   cave={stage:0,parts:[],switches:[],killed:[],collected:[],score:0,hp:5,done:false,pos:[0,0,10],mode:free};if(saved)cave={...cave,...saved,mode:free};
   caveSet=BrickSets.cave(T,caveRoot);
   gate('power',0,3.1,4);gate('exit',0,-3.6,4.2);gate('secret',-7.15,-10,1.8);
   if(mode){yinsen=figure.variant('yinsen');yinsen.position.set(-14.4,.20,7.35);yinsen.rotation.y=.8;caveRoot.add(yinsen);}else yinsen=null;
   terminal('power',-7,6);terminal('exit',7,-1);terminal('secret',-4,-8);
   [[-9,10],[-1,9],[9,8],[-9,5],[3,5],[-8,0],[8,0],[0,-1],[9,-9],[-9,-9]].forEach((p,i)=>pickup('mini',i,...p));
   pickup('red',0,-9,-7);if(mode)pickup('gold',0,0,-10);
   [[-5,-.4],[4,0],[8,-7],[-1,-8]].forEach((p,i)=>enemy(i,...p));
   for(const o of items){if(cave.collected.includes(o.type+o.id)||o.type==='mini'&&meta.mini.includes(o.id)||o.type==='red'&&meta.red){o.live=false;o.g.visible=false}}
   for(const id of cave.switches)openGate(id);for(const r of robots)if(cave.killed.includes(r.id)){r.live=false;r.g.visible=false}
   if(free){openGate('power');openGate('exit');cave.stage=2;unlock('mark1')}
   B.enterCave();select(saved&&names[cave.character]&&has(cave.character)?cave.character:cave.stage>=1?'mark1':'tony',true);player.position.set(...cave.pos);player.position.y=0;B.hud();saveCave();
 }
 function leaveCave(){if(area!=='cave')return;saveCave();caveSet?.dispose();caveSet=null;if(caveRoot)caveRoot.removeFromParent();for(const [o,v] of hidden)o.visible=v;hidden=[];if(worldLook){scene.background=worldLook.background;scene.fog=worldLook.fog;for(const l of worldLook.lights){l.o.intensity=l.intensity;if(l.color)l.o.color.copy(l.color);if(l.ground)l.o.groundColor.copy(l.ground)}}area='workshop';meta.last='workshop';save();for(const v of particles)v.m.removeFromParent();for(const v of beams)v.g.removeFromParent();particles.length=0;beams.length=0;for(const o of abilityFx){o.g.removeFromParent();o.g.geometry.dispose();o.g.material.dispose()}abilityFx.length=0;boostTime=abilityCooldown=0;B.changeWorld();}
 function saveCave(){if(area!=='cave'||!cave)return save();cave.character=current;cave.pos=player.position.toArray();meta.cave=cave;meta.last='cave';return save()}
 function collide(oldX,oldZ){if(area!=='cave')return;const p=player.position;const blocked=(x,z)=>solids.some(o=>o.active&&Math.abs(x-o.x)<o.w/2+.28&&Math.abs(z-o.z)<o.d/2+.28);if(blocked(p.x,p.z)){if(!blocked(oldX,p.z))p.x=oldX;else if(!blocked(p.x,oldZ))p.z=oldZ;else{p.x=oldX;p.z=oldZ}}}
 const dialogue={
 'tony-01':['TONY STARK','Fantastycznie. Z luksusowego apartamentu do jaskini bez klimatyzacji.',5.303],
 'yinsen-01':['YINSEN','Tony, znalazłem kilka części. Może uda nam się zbudować coś, co pomoże nam stąd wyjść.',8.046],
 'tony-02':['TONY STARK','Daj mi trochę czasu. Stark Industries właśnie otwiera nowy oddział.',4.937],
 'tony-03':['TONY STARK','Nie jest elegancki, nie jest lekki i zdecydowanie nie jest gotowy do sprzedaży.',5.773],
 'yinsen-02':['YINSEN','Myślisz, że to naprawdę zadziała?',2.795],
 'tony-05':['TONY STARK','Mark I. Pierwszy prototyp. Nad wyglądem jeszcze popracujemy.',5.120],
 'tony-06':['TONY STARK','Zamknięte. Musi być gdzieś terminal.',4.154],
 'tony-07':['TONY STARK','Ciekawe, co ukryli za tą ścianą.',2.769],
 'tony-09':['TONY STARK','Koniec wycieczki. Następnym razem wybieram hotel.',4.284],
 'tony-10':['TONY STARK','Czas wrócić do warsztatu. Mam pomysł na znacznie lepszy pancerz.',5.355]};
 function hintVoice(id){if(B.isFilm()||spoken.has(id)||elapsed<voiceUntil)return;const d=dialogue[id];if(!d)return;spoken.add(id);B.voice('cave',id,d[0],d[1]);voiceUntil=elapsed+d[2]+.5;$('caveDialogue').textContent=d[0]+' — '+d[1];$('caveDialogue').classList.remove('hidden');}
 function collect(o){o.live=false;o.g.visible=false;cave.collected.push(o.type+o.id);B.pickup();
   if(o.type==='part'){cave.parts.push(o.id);award(100);B.notice('CZĘŚCI '+cave.parts.length+'/6')}
   if(o.type==='mini')B.gesture('pickup');
   if(o.type==='mini'&&!meta.mini.includes(o.id)){meta.mini.push(o.id);award(250);B.notice('MINIZESTAW '+meta.mini.length+'/10');if(meta.mini.length===10)achievement('Komplet minizestawów')}
   if(o.type==='red'){meta.red=true;achievement('Czerwony klocek')}
   if(o.type==='gold'){if(!meta.caveDone&&!free){meta.gold++;meta.caveDone=true;achievement('Ucieczka z jaskini');award(1000)}cave.done=true;if(free){leaveCave();free=false;chooseLocation('workshop');journey.start(B.readCheckpoint());return;}}
   if(o.type==='stud')award(20);saveCave();B.hud()
 }
 function useCave(){const p=player.position,sw=switches.find(o=>Math.hypot(p.x-o.x,p.z-o.z)<1.9);
   if(sw?.id!=='secret')return false;
   if(cave.switches.includes('secret'))return false;
   if(current!=='pepper'&&current!=='mark1'){B.notice('Panel wymaga dostępu Pepper lub siły Mark I.');return true;}
   hintVoice('tony-07');cave.switches.push('secret');openGate('secret');B.gesture(current==='pepper'?'terminal':'ability');award(150);return true;
 }
 function scatter(x,y,z,color){for(let i=0;i<7;i++){let m=box(x,y,z,.15,.13,.17,color,caveRoot||workshop),a=i*2.4;particles.push({m,v:new T.Vector3(Math.cos(a)*2.8,2.2+(i%3)*.5,Math.sin(a)*2.8),life:.65})}}
 function hitRobot(r,amount){if(!r.live)return;r.hp-=amount;r.g.rotation.z=.16;B.sfx('metal');if(r.hp<=0){r.live=false;r.g.visible=false;cave.killed.push(r.id);scatter(r.g.position.x,.9,r.g.position.z,0x8a7866);award(180);for(let i=0;i<3;i++)pickup('stud','r'+r.id+'-'+i,r.g.position.x+Math.cos(i*2.1)*.6,r.g.position.z+Math.sin(i*2.1)*.6);saveCave()}}
 function nearbyRobots(range){return area==='cave'?robots.filter(r=>r.live&&r.g.position.distanceTo(player.position)<range).sort((a,b)=>a.g.position.distanceTo(player.position)-b.g.position.distanceTo(player.position)):[]}
 function pulseFX(color,size,duration,atY){const parent=area==='cave'?caveRoot:offsite?.root||workshop,g=new T.Mesh(new T.TorusGeometry(.48,.045,6,32),new T.MeshBasicMaterial({color,transparent:true,opacity:.9,depthWrite:false}));g.position.copy(player.position);g.position.y=atY;g.rotation.x=Math.PI/2;parent.add(g);abilityFx.push({g,life:duration,max:duration,size})}

 function inFront(robot,cosine){
   const x=robot.g.position.x-player.position.x,z=robot.g.position.z-player.position.z;
   return (x*Math.sin(player.rotation.y)+z*Math.cos(player.rotation.y))/Math.max(.01,Math.hypot(x,z))>cosine;
 }
 const boltShape=new T.SphereGeometry(1,8,6),boltSilver=new T.MeshBasicMaterial({color:0xabf6ff}),boltGold=new T.MeshBasicMaterial({color:0xffbe66});
 function fireBolt(heavy,spread){
   const fig=model(),a=player.rotation.y+spread;
   const g=new T.Mesh(boltShape,heavy?boltGold:boltSilver);g.scale.set(.085,.085,heavy?.27:.38);
   if(heavy){g.position.set(.45,1.9,.48);fig.localToWorld(g.position);}else fig.userData.grips[1].getWorldPosition(g.position);
   g.rotation.y=a;scene.add(g);beams.push({g,v:new T.Vector3(Math.sin(a)*10,0,Math.cos(a)*10),life:.62});
 }
 function attack(special=false){
   if(picker||B.isFilm()||journey.blocked()||attackTime>0)return;
   if(special&&journey.action(true))return;
   if(!special){combo=combo%3+1;attackTime=.30;B.hit(combo);const r=nearbyRobots(1.95)[0];if(r)hitRobot(r,current==='mark1'?2:1);B.hud();return}
   if(abilityCooldown>0)return;
   const p=player.position;
   if(isArmor())B.gesture('ability');
   if(current==='tony'||current==='yinsen'){const ok=area==='cave'?useCave():locationId==='workshop'&&useWorkshop();if(!ok)B.notice(current==='yinsen'?'Yinsen · zbadaj urządzenie wskazane w zadaniu.':'Tony · podejdź do konstrukcji lub urządzenia.');else abilityCooldown=.6;return}
   if(current==='pepper'){const terminalNear=area==='cave'?switches.some(x=>Math.hypot(p.x-x.x,p.z-x.z)<2.1):Math.hypot(p.x+7,p.z)<2.2;if(terminalNear){area==='cave'?useCave():useWorkshop();abilityCooldown=.6}else B.notice('Pepper: podejdź do terminalu.');return}
   if(current==='mark1'){abilityCooldown=2.2;attackTime=.5;B.hit(2);pulseFX(0xd2b18c,5.6,.48,.25);B.sfx('metal');for(const r of nearbyRobots(2.65))hitRobot(r,2)}
   if(current==='mark2'){if(!B.isFlying()){B.notice('Mark II: dopalacz działa tylko podczas lotu.');return}boostTime=2.1;abilityCooldown=4.5;pulseFX(0xa7edff,3.8,.45,p.y+.3);B.sfx('power');B.notice('DOPALACZ MARK II')}
   if(current==='mark3'){abilityCooldown=.8;attackTime=.30;B.gesture('ability');fireBolt(false,0);B.sfx('power');const r=nearbyRobots(6).find(r=>inFront(r,.75));if(r)hitRobot(r,2);}
   if(current==='war'){
     abilityCooldown=2.4;attackTime=.52;B.gesture('ability');B.sfx('metal');
     for(const spread of [-.12,0,.12])fireBolt(true,spread);
     for(const r of nearbyRobots(6.0))if(inFront(r,.68))hitRobot(r,2);
   }
   B.hud()
 }
 function dodge(){if(dodgeTime>0||B.isFilm()||picker||journey.blocked())return;B.gesture('dodge');dodgeTime=.32;damageTime=.7;B.sfx('jump');}
 function update(dt){elapsed+=dt;abilityCooldown=Math.max(0,abilityCooldown-dt);boostTime=Math.max(0,boostTime-dt);for(let j=abilityFx.length-1;j>=0;j--){const o=abilityFx[j];o.life-=dt;let u=1-o.life/o.max;o.g.scale.setScalar(1+o.size*u);o.g.material.opacity=Math.max(0,1-u);if(o.life<=0){o.g.removeFromParent();o.g.geometry.dispose();o.g.material.dispose();abilityFx.splice(j,1)}}if(area==='workshop'){refreshArmory();}if(elapsed>=voiceUntil)$('caveDialogue').classList.add('hidden');attackTime=Math.max(0,attackTime-dt);dodgeTime=Math.max(0,dodgeTime-dt);damageTime=Math.max(0,damageTime-dt);for(let h of holograms)h.rotation.y+=dt*.6;
   for(let i=particles.length-1;i>=0;i--){let p=particles[i];p.life-=dt;p.v.y-=dt*9;p.m.position.addScaledVector(p.v,dt);p.m.rotation.x+=dt*5;if(p.life<=0){p.m.removeFromParent();particles.splice(i,1)}}
   for(let i=beams.length-1;i>=0;i--){let p=beams[i];p.life-=dt;p.g.position.addScaledVector(p.v,dt);if(p.life<=0){p.g.removeFromParent();beams.splice(i,1)}}
   if(area==='cave'&&cave){let p=player.position;if(!gateMap.power?.open&&Math.hypot(p.x,p.z-3.1)<2.4)hintVoice('tony-06');if(Math.hypot(p.x+4,p.z+8)<2.0)hintVoice('tony-07');for(let o of items){if(!o.live)continue;o.g.rotation.y+=dt*1.7;o.g.position.y=.40+Math.sin(elapsed*2+o.x)*.09;if(Math.hypot(p.x-o.x,p.z-o.z)<.73&&p.y<1.2){if(o.type!=='gold'||cave.stage>=2||free)collect(o)}}
     for(let r of robots){if(!r.live)continue;r.cool=Math.max(0,r.cool-dt);let dx=p.x-r.g.position.x,dz=p.z-r.g.position.z,d=Math.hypot(dx,dz);r.g.rotation.z*=Math.exp(-dt*8);if(d<5&&d>1.15){let x=r.g.position.x,z=r.g.position.z;r.g.position.x+=dx/d*dt*1.18;r.g.position.z+=dz/d*dt*1.18;if(solids.some(o=>o.active&&Math.abs(r.g.position.x-o.x)<o.w/2+.28&&Math.abs(r.g.position.z-o.z)<o.d/2+.28)){r.g.position.x=x;r.g.position.z=z}r.g.rotation.y=Math.atan2(dx,dz);for(let i=0;i<2;i++){r.arms[i].rotation.x=Math.sin(elapsed*7+i*Math.PI)*.45;r.legs[i].rotation.x=-r.arms[i].rotation.x}}
       else if(d<1.25&&r.cool<=0&&!damageTime){r.cool=1.5;damageTime=.85;cave.hp--;B.notice('Utrata serduszka');if(cave.hp<=0){cave.hp=5;player.position.set(0,0,10);cave.score=Math.max(0,cave.score-100);B.notice('Odrodzenie')}B.hud()}}
   }
   journey.update(dt);
   hudClock+=dt;if(hudClock>.20){hudClock=0;B.hud()}
 }
 function hud(){const power=$('starkAttack');power.textContent=abilities[current].label;power.disabled=abilityCooldown>0;power.title=skills[current];$('fly').disabled=!canFly();$('fly').textContent=canFly()?'LOT':'BRAK LOTU';if(area==='workshop'){$('obj').querySelector('small').textContent='MISJA 02 / WARSZTAT';if(B.stage()===1&&!meta.workshopDone){$('objective').textContent=!meta.prototypeBuilt?(!meta.diagnostics?'Terminal JARVIS · aktywuj diagnostykę':'Zbuduj prototyp Mark II na platformie'):!meta.prototypeTested?'Mark II · kalibracja '+(meta.prototypeChecks||0)+'/3':'Wróć na platformę · zbuduj Mark III'}}if(area==='cave'&&cave){$('counter').textContent=String(cave.score).padStart(5,'0');$('obj').querySelector('small').textContent='MISJA 01 / JASKINIA';$('objective').textContent=cave.done?'ROZDZIAŁ UKOŃCZONY':cave.stage===0?'Części '+cave.parts.length+'/6 · zbuduj Mark I':cave.stage===1?(!cave.switches.includes('power')?'Uruchom zasilanie':cave.killed.length<2?'Roboty strażnicze '+cave.killed.length+'/2':'Otwórz bramę wyjściową'):'Dotrzyj do wyjścia';$('progressFill').style.width=(cave.done?100:cave.stage===0?cave.parts.length/6*45:cave.stage===1?65:85)+'%'}
   $('hero').textContent=names[current].toUpperCase();$('starkStats').textContent='MINI '+meta.mini.length+'/10 · ZŁOTE '+meta.gold+' · ×'+meta.mult+(area==='cave'?' · HP '+cave.hp:'')+' · '+percent()+'%';$('trueHeroFill').style.width=Math.min(100,(area==='cave'&&cave?cave.score:B.score())/30)+'%';
   if(meta.detector&&area==='cave'){let a=items.filter(o=>o.live&&o.type==='mini').sort((a,b)=>Math.hypot(a.x-player.position.x,a.z-player.position.z)-Math.hypot(b.x-player.position.x,b.z-player.position.z))[0];$('starkDetect').textContent=a?'MINIZESTAW: '+Math.round(Math.hypot(a.x-player.position.x,a.z-player.position.z))+' m · '+(a.z<player.position.z?'N':'S')+(a.x<player.position.x?'W':'E'):'MINIZESTAWY ZEBRANE'}else $('starkDetect').textContent='';
 }
 function activeSet(){return caveSet||offsite||B.malibuSet;}
 function chooseLocation(id){
   if(locationId===id)return;
   B.changeWorld();
   if(area==='cave')leaveCave();
   if(offsite){offsite.dispose();offsite=null;}
   if(id==='cave'){makeCave(meta.cave,false);return;}
   locationId=id;area='workshop';meta.last='workshop';free=false;
   const atHome=id==='workshop';B.malibuSet.root.visible=atHome;workshop.visible=atHome;B.hideObjects(!atHome);
   if(!atHome)offsite=BrickSets.offsite(T,scene,id);
   save();
 }
 function campaignEvent(name,value){
   if(name==='location')chooseLocation(value);
   if(name==='gate'&&area==='cave'){openGate(value);if(cave&&!cave.switches.includes(value))cave.switches.push(value);}
   if(name==='legacy'){
     for(const k of ['caveDone','prototypeBuilt','prototypeTested','diagnostics','workshopDone'])if(value[k])meta[k]=true;
     if(cave&&value.caveDone)cave.done=true;B.stageFlags(value);
   }
   if(name==='reward'&&value.kind==='gold'){meta.gold++;achievement(value.name||value.id);}
   if(name==='refresh'){refreshArmory();$('caveFree').disabled=!meta.caveDone;B.hud();}
 }
 journey=createHeroCampaign({T,player,scene,figure,meta,save,area:()=>area,current:()=>current,model,free:()=>free,flying:B.isFlying,
   select,unlock,award,sfx:B.sfx,notice:B.notice,gesture:B.gesture,cinema:B.cinema,release:B.release,onEvent:campaignEvent});
 function action(){
   if(journey.action())return true;
   if(area==='cave'){if(!useCave())attack(false);return true;}
   return locationId==='workshop'&&useWorkshop();
 }
 function chooseCave(mode,resume=false){
   if(mode&&!meta.caveDone)return;if(mode)journey.suspend();
   makeCave(resume?meta.cave:null,mode);if(!mode)journey.start(B.readCheckpoint());
 }
 $('caveStory').onclick=()=>{if(meta.journey||meta.cave||B.readCheckpoint())B.resumeGame();else newCampaign();};
 $('caveFree').disabled=!meta.caveDone;$('caveFree').onclick=()=>chooseCave(true);
 $('starkChars').onclick=()=>{if(!B.isFilm()&&!journey.blocked())openPicker();};
 $('starkAttack').onclick=()=>attack(true);$('starkDodge').onclick=dodge;
 refreshArmory();return {meta,journey,select,model,syncBase,newCampaign,current:()=>current,refreshArmory,isArmor,canFly,moveSpeed,boosting:()=>boostTime>0,area:()=>area,activeSet,has,openPicker,closePicker,blocked:()=>picker||journey.blocked(),update,hud:()=>{hud();journey.hud();},collide,award,saveCave,onWorkshopDone,action,attack,dodge,dodgeFactor:()=>dodgeTime>0?1.8:1,chooseCave,reconcile:refreshArmory,
 resume:()=>{chooseCave(!!meta.cave?.mode,true);}};
}
