/* Brick Iron Hero — film stages, screenplay and camera director.
   Stages share the gameplay renderer. Foreground action and stage flats occupy
   separate depth ranges so close-ups stay readable even on a narrow screen. */
(() => {
  'use strict';
  const names = {tony:'Tony Stark',pepper:'Pepper Potts',yinsen:'Yinsen',mark1:'Tony Stark',mark2:'Tony Stark',mark3:'Tony Stark',war:'Rhodey',jarvis:'J.A.R.V.I.S.',radio:'Sygnał ratunkowy'};
  const beats = {};
  const recordings = {};
  function cue(id,actor,text,seconds,group='film',slot=id) {
    beats[id]={actor,text,seconds,group,slot};
    if(group==='film') recordings[group+'-'+slot]={actor:names[actor],text};
  }
  cue('wake','tony','Fantastycznie. Z luksusowego apartamentu do jaskini bez klimatyzacji.',5.30,'cave','tony-01');
  cue('offer','yinsen','Tony, znalazłem kilka części. Może uda nam się zbudować coś, co pomoże nam stąd wyjść.',8.05,'cave','yinsen-01');
  cue('business','tony','Daj mi trochę czasu. Stark Industries właśnie otwiera nowy oddział.',4.94,'cave','tony-02');
  cue('bulk','tony','Nie jest elegancki, nie jest lekki i zdecydowanie nie jest gotowy do sprzedaży.',5.77,'cave','tony-03');
  cue('doubt','yinsen','Myślisz, że to naprawdę zadziała?',2.80,'cave','yinsen-02');
  cue('prototype','mark1','Mark I. Pierwszy prototyp. Nad wyglądem jeszcze popracujemy.',5.12,'cave','tony-05');
  cue('checkout','mark1','Koniec wycieczki. Następnym razem wybieram hotel.',4.28,'cave','tony-09');
  cue('back','mark1','Czas wrócić do warsztatu. Mam pomysł na znacznie lepszy pancerz.',5.36,'cave','tony-10');
  cue('welcome','jarvis','Witaj, panie Stark. Warsztat jest gotowy.',3.1,'intro',0);
  cue('parts','tony','Świetnie. Tylko gdzie podziały się moje części?',3.5,'intro',1);
  cue('cells','jarvis','Sześć ogniw energii. Proponuję zacząć od skrzyń.',3.3,'intro',2);
  cue('assemble','tony','JARVIS, uruchom sekwencję montażu.',3.1,'armor',0);
  cue('lock','jarvis','Montaż nóg. Stabilizacja pancerza.',3.2,'armor',1);
  cue('calibrate','jarvis','Reaktor aktywny. Kalibracja hełmu.',3.25,'armor',2);
  cue('letsfly','mark3','No dobra. Sprawdźmy, czy to lata.',2.8,'armor',3);
  cue('passed','jarvis','Wszystkie bramy zaliczone. Test zakończony sukcesem.',4.0,'outro',0);
  cue('bar','mark3','Nieźle. Następnym razem ustawmy poprzeczkę wyżej.',4.1,'outro',1);
  cue('arrival-garage','pepper','Przy garażu. Spotkajmy się tam, a potem obudzimy platformę.',3.7);
  cue('test-relays','jarvis','Oba odbiorniki potwierdzają sygnał. Repulsory gotowe do pracy.',3.9);
  cue('npc-lamp','yinsen','Jeśli lampka na twojej piersi zgaśnie, mamy problem. Jeśli zgaśnie moja, wystarczy wymienić żarówkę.',5.9);
  cue('npc-invoice','pepper','Zakładam, że faktura za zniszczoną koszulę też pójdzie na badania i rozwój?',4.6);
  cue('arrival-pepper','pepper','Zostawiłam ci warsztat dokładnie tak, jak go porzuciłeś. Nawet kawa czekała.',4.0);
  cue('mk2-pepper','pepper','Narysowałeś linię bezpieczeństwa na suficie?',3.1);
  cue('mk2-tony','mark2','To linia mety. Na razie spróbuję dolecieć do garażu.',3.6);
  cue('ice-jarvis','jarvis','Lód na lewym stabilizatorze. Proponuję wrócić na platformę.',4.0);
  cue('ice-tony','mark2','Zapamiętaj tę temperaturę. Do następnego modelu zamawiam podgrzewanie.',4.2);
  cue('expo-pepper','pepper','Zgasły światła. Otworzę wyjścia, ty sprawdź, kto wydaje polecenia dronom.',4.4);
  cue('expo-tony','mark3','Podpis jest mój. Tyle że ja nigdy nie piszę „uprzejmie proszę”.',4.0);
  cue('rhodey-war','war','Przytrzymam kładkę. Jeśli zapytają o rysę na pancerzu, to była próba obciążeniowa.',5.0);
  cue('rhodey-pepper','pepper','Próba zaliczona. Zostań tam, dopóki wszyscy nie przejdą.',3.8);
  cue('storm-radio','radio','Tu nocna zmiana. Zasilanie chłodzenia padło. Latarnia też milczy.',4.2);
  cue('storm-war','war','Słyszałem. Osłaniam pomost od strony morza.',3.0);
  cue('storm-tony','mark3','Pepper, poprowadź nas przez burzę. Odeślemy tę załogę do domu.',4.0);
  cue('kit-pepper','pepper','Apteczka, latarka, radio. Tony, dlaczego w zestawie ratunkowym jest śrubokręt?',4.8);
  cue('kit-tony','tony','Bo kiedyś dostałem jeden w jaskini. Zobacz, dokąd nas zaprowadził.',4.3);

  // A beat specifies two camera setups, subject motion and a practical effect.
  // Setup times are measured against the real take even when its duration differs.
  function b(line,first,second,cut,acting,effect='',duration=0) {
    return {line,first,second,cut,acting,effect,duration};
  }
  const films={
    caveIntro:{title:'Jaskinia • Nowy oddział',set:'sickbay',actors:['tony','yinsen'],beats:[
      b(null,'room','pillow',.66,'nightwatch','bulb',2.65),
      b('wake','pillow','tony',.55,'situp','fan'),
      b('offer','pair','socket',.59,'bringTool','handoff'),
      b('business','tony','pair',.64,'inspectTool','nod')]},
    caveArmor:{title:'Jaskinia • Pierwszy odlew',set:'foundry',actors:['tony','yinsen','mark1'],beats:[
      b(null,'bench','hammer',.52,'strike','forge',2.3),
      b('bulk','tony','bench',.53,'measure','forge'),
      b('doubt','yinsen','pair',.64,'waitSwitch','switch'),
      b('prototype','boots','hero',.38,'markReveal','ignite')]},
    caveExit:{title:'Pustynia • Kasa wymeldowania',set:'desert',actors:['mark1'],beats:[
      b(null,'desert','boots',.65,'emerge','dust',2.1),
      b('checkout','hero','face',.46,'shakeDust','sand'),
      b('back','profile','sunset',.57,'lookHome','signal')]},
    malibuArrival:{title:'Malibu • Powrót do domu',set:'terrace',actors:['tony','pepper'],beats:[
      b(null,'coast','pair',.67,'enterHome','ocean',2.15),
      b('arrival-pepper','pepper','mug',.62,'offerMug','coffee'),
      b('welcome','pair','terminal',.61,'hearJarvis','scan'),
      b('parts','tony','pepper',.56,'findParts','coffee'),
      b('arrival-garage','pepper','pair',.53,'pointCrates','scan')]},
    mk2First:{title:'Malibu • Próba pułapu',set:'hangar',actors:['pepper','mark2'],beats:[
      b(null,'boots','room',.45,'powerTest','ignite',1.85),
      b('mk2-pepper','pepper','highline',.67,'readLine','tape'),
      b('mk2-tony','hero','lift',.46,'firstHover','jets')]},
    mk2Ice:{title:'Wybrzeże • Granica oblodzenia',set:'sky',actors:['mark2'],beats:[
      b(null,'skywide','wing',.52,'crossSky','vapor',1.65),
      b('ice-jarvis','wing','face',.48,'iceFault','ice'),
      b('ice-tony','face','skywide',.59,'breakDive','ice')]},
    mk3Assembly:{title:'Malibu • Mark III',set:'hangar',actors:['tony','mark3'],beats:[
      b('assemble','terminal','tony',.46,'callSuit','scan'),
      b('lock','boots','rack',.64,'attachBoots','forge'),
      b('calibrate','chest','helmet',.49,'closeVisor','ignite'),
      b('letsfly','hero','lift',.66,'launch','jets')]},
    mk3Test:{title:'Malibu • Nowy rekord',set:'terrace',actors:['mark3','pepper'],beats:[
      b(null,'coast','boots',.56,'touchdown','jets',1.8),
      b('test-relays','hero','pepper',.58,'scorecard','scan'),
      b('bar','face','pair',.60,'raiseBar','tape')]},
    expoBlackout:{title:'Stark Expo • Awaria świateł',set:'expo',actors:['pepper','mark3'],beats:[
      b(null,'room','terminal',.55,'expoEntry','blackout',2.25),
      b('expo-pepper','pepper','terminal',.51,'openDoors','emergency'),
      b('expo-tony','hero','socket',.62,'readDrone','drone')]},
    rhodeyArrival:{title:'Stark Expo • Próba obciążeniowa',set:'expo',actors:['war','pepper'],beats:[
      b(null,'boots','rack',.48,'brace','girder',2.0),
      b('rhodey-war','hero','profile',.57,'holdBeam','girder'),
      b('rhodey-pepper','pepper','pair',.52,'waveCrowd','emergency')]},
    offshoreStorm:{title:'Platforma • Nocna zmiana',set:'rig',actors:['war','mark3'],beats:[
      b(null,'ocean','radio',.65,'hearRadio','rain',2.55),
      b('storm-radio','radio','pair',.42,'decode','distress'),
      b('storm-war','war','ocean',.60,'holdRail','rain'),
      b('storm-tony','hero','sunset',.59,'sendHeading','signal')]},
    cleanSlate:{title:'Malibu • Zestaw awaryjny',set:'terrace',actors:['pepper','tony'],beats:[
      b(null,'coast','mug',.60,'inventory','ocean',2.0),
      b('kit-pepper','pepper','socket',.61,'toolKit','handoff'),
      b('kit-tony','tony','sunset',.56,'gift','signal')]}
  };
  window.BrickCinemaRecordings=Object.keys(recordings);
  window.BrickCinemaScript=Object.freeze(Object.fromEntries(Object.entries(films).map(([id,s])=>[id,{title:s.title,lines:s.beats.filter(v=>v.line).map(v=>beats[v.line].text)}])));
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const ramp=(t,a,b)=>smooth((t-a)/(b-a));
  function makeFilmSet(T,kind) {
    const world=new T.Scene(), owned=new Set(), batches=new Map();
    const keep=x=>(owned.add(x),x);
    const shape={
      box:keep(new T.BoxGeometry(1,1,1)),
      tube:keep(new T.CylinderGeometry(.5,.5,1,12)),
      rock:keep(new T.IcosahedronGeometry(.5,0)),
      hill:keep(new T.ConeGeometry(.5,1,7)),
      disk:keep(new T.CylinderGeometry(.5,.5,1,28)),
      bead:keep(new T.SphereGeometry(.5,16,10))
    };
    const shell=keep(new T.MeshStandardMaterial({color:0xffffff,roughness:.51,metalness:.16}));
    const glow=keep(new T.MeshBasicMaterial({color:0xffffff}));
    const transform=new T.Object3D(), tint=new T.Color();
    function piece(k,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,lit=false) {
      const key=k+(lit?'*':'');
      if(!batches.has(key))batches.set(key,{shape:k,lit,parts:[]});
      transform.position.set(x,y,z);transform.scale.set(w,h,d);transform.rotation.set(rx,ry,rz);transform.updateMatrix();
      batches.get(key).parts.push([transform.matrix.clone(),c]);
    }
    const box=(...p)=>piece('box',...p),tube=(...p)=>piece('tube',...p);
    let seed=991;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    function strut(x,y,z,X,Y,Z,r,color) {
      const a=new T.Vector3(x,y,z),v=new T.Vector3(X-x,Y-y,Z-z);
      const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()));
      a.addScaledVector(v,.5);tube(a.x,a.y,a.z,r,v.length(),r,color,e.x,e.y,e.z);
    }
    function block(x,y,z,w,h,d,c,knobs=0) {
      box(x,y,z,w,h,d,c);
      for(let i=0;i<knobs;i++)tube(x+w*((i+.5)/knobs-.5),y+h/2+.045,z,.19,.09,.19,c);
    }
    function cable(x1,y1,x2,y2,z,drop,color) {
      let last=[x1,y1];for(let i=1;i<=12;i++){
        const t=i/12,next=[mix(x1,x2,t),mix(y1,y2,t)-4*t*(1-t)*drop];
        strut(...last,z,...next,z,.048,color);last=next;
      }
    }
    function scaff(x,y,z,len) {
      for(const dy of [0,.38])box(x,y+dy,z,len,.075,.15,0x607078);
      for(let i=0;i<Math.floor(len/.65);i++)
        box(x-len/2+.30+i*.65,y+.18,z,.079,.68,.10,0x57646c,0,0,i%2?.90:-.90);
    }
    const caves=kind==='sickbay'||kind==='foundry',coast=['terrace','sky','desert'].includes(kind),night=kind==='rig'||kind==='expo';
    const palette=caves?['#171d22','#574536','#b58c56']:kind==='desert'?['#7cafd3','#efd09a','#c38a55']:kind==='sky'?['#264e88','#8bb6d1','#d5dcce']:night?['#111a30','#39445c','#405063']:['#7897b6','#f1bd99','#87a9a9'];
    const can=document.createElement('canvas');can.width=16;can.height=256;const cx=can.getContext('2d'),grad=cx.createLinearGradient(0,0,0,256);
    grad.addColorStop(0,palette[0]);grad.addColorStop(.62,palette[1]);grad.addColorStop(1,palette[2]);cx.fillStyle=grad;cx.fillRect(0,0,16,256);
    const bg=keep(new T.CanvasTexture(can));bg.colorSpace=T.SRGBColorSpace;world.background=bg;
    world.fog=new T.Fog(palette[2],13,coast?52:33);
    const hemi=new T.HemisphereLight(caves?0xffe8c8:0xe2f1ff,caves?0x684431:0x75686a,1.75);
    const key=new T.DirectionalLight(caves?0xffc891:night?0xb2dfff:0xffddbf,2.65);key.position.set(-4,7,6);
    const rim=new T.DirectionalLight(caves?0x74c6db:0xffcea0,2.15);rim.position.set(4,4,-3);
    world.add(hemi,key,rim);
    const floor=caves?0x574442:kind==='desert'?0xce9b69:night?0x374454:0x879599;
    if(kind!=='sky')box(0,-.20,0,28,.39,22,floor);
    if(caves){
      for(let i=0;i<79;i++){
        const x=(i%17-8)*1.05+rand()*.7,y=Math.floor(i/17)*1.05-.1,z=-3.4-rand()*1.2;
        piece('rock',x,y,z,2.25+rand(),1.6+rand(),1.0+rand(),[0x4c3634,0x5a443c,0x765441,0x84624c,0x473b38][i%5],rand(),rand(),rand()*.4);
      }
      for(let x=-9;x<=9;x+=3){
        box(x,2.15,-2.7,.20,4.3,.20,0x48332b,0,0,.06*Math.sign(x));box(x,4.27,-2.7,3,.23,.21,0x594036);
        cable(x,3.9,x+3,3.85,-2.51,.34,0x211f24);
        box(x+.30,3.12,-2.54,.07,.82,.08,0x3a3834);
        tube(x+.30,2.73,-2.54,.31,.49,.31,0xffb85c,0,0,0,true);
        for(let j=-1;j<=1;j++)box(x+.30+j*.11,2.74,-2.33,.022,.47,.03,0x69583c);
        tube(x+.30,2.47,-2.54,.37,.085,.37,0x524333);
      }
      for(let i=0;i<22;i++){const x=(rand()-.5)*16,z=-1.65-rand();piece('rock',x,.10,z,.20+rand()*.4,.18+rand()*.2,.35,0x80614e,0,rand(),0)}
      if(kind==='sickbay'){
        // The cot stands side-on. Its mattress supports the seated actor.
        box(-1.25,.56,-.30,1.22,.18,2.35,0x515b50);box(-1.25,.72,-.30,1.18,.16,2.30,0x8b8b74);
        for(const x of [-1.80,-.70])for(const z of [-1.34,.74])tube(x,.32,z,.095,.65,.095,0x535b58);
        box(-1.25,.85,-1.10,1.02,.20,.55,0xc7bda4,.10);
        block(2.15,.40,-1.74,1.08,.8,.74,0x63716a,3);box(2.14,.99,-1.7,.63,.35,.26,0x819092);tube(2.22,1.14,-1.52,.21,.05,.21,0xcee6ca,Math.PI/2);
        box(-3.0,1.66,-2.40,1.5,1.7,.06,0x557370);for(let j=0;j<5;j++)box(-3.03,1.15+j*.2,-2.36,1.04,.014,.01,0x90aba2);
      }else{
        box(0,1.06,-1.48,4.20,.24,1.05,0x655c50);
        for(const x of [-1.85,1.85])box(x,.49,-1.50,.21,.98,.73,0x454746);
        block(2.75,.49,-2.1,1.1,1,1.0,0x6c6555,3);box(0,1.37,-1.60,.98,.35,.52,0x39414a);
        scaff(0,3.65,-1.98,6.3);
        for(let i=0;i<8;i++)tube(-3.8+i*.13,1.35,-2.14,.08,2.3-i*.16,.08,0x817263);
      }
    } else if(kind==='desert'||kind==='sky'||kind==='terrace'||kind==='hangar'||night){
      const sea=kind!=='desert';
      box(0,-1.46,-26,100,1.1,49,sea?(night?0x334d62:0x649ca5):0xd39b69);
      for(let i=0;i<18;i++){
        const x=(i-8)*3.2,z=-19-rand()*13;
        piece('hill',x,.03,z,6.5+rand()*6,1.5+rand()*(kind==='desert'?8:3),4.5+rand()*4.4,kind==='desert'?0xb68362:night?0x3b4c64:0x909a9f,0,rand()*5.5,0);
      }
      for(let i=0;i<45;i++){
        const x=(rand()-.5)*42,z=-6-rand()*26;
        box(x,-.87,z,.40+rand()*3,.025,.045,sea?(night?0x7393a0:0xb1c9c0):0xddac77,0,rand()*.3,0);
      }
      if(!night){piece('disk',5.5,4.2,-24,3.2,.1,3.2,kind==='sky'?0xffead3:0xffce94,Math.PI/2,0,0,true)}
      if(kind==='sky'){
        for(let i=0;i<28;i++){const x=(rand()-.5)*36,z=-6-rand()*11;piece('bead',x,rand()*3-1.9,z,4.5+rand()*3,1.0+rand(),1.4+rand()*3,0xd6e4e6)}
      }else if(kind==='desert'){
        for(let i=0;i<17;i++){const x=(i-8)*1.35,z=-3.3-rand()*5;if(x<1.9&&x>-1.9)continue;piece('rock',x,.45,z,1.5+rand()*2,.6+rand()*3,1.4+rand(),0xa47959,0,rand(),rand()*.5)}
      }else{
        for(let i=-7;i<=7;i++){box(i*1.4,.012,-.5,.026,.018,11,0x515b63)}
        for(let i=-4;i<3;i++)box(0,.013,i*1.40,23,.019,.024,0x58626c);
        if(kind==='terrace'||kind==='hangar'){
          for(let i=-3;i<=3;i++){box(i*2.8,2.16,-3.6,.115,4.4,.16,0x526974);box(i*2.8,1.30,-3.58,2.8,.055,.10,0xc1c1af)}
          box(0,4.40,-3.45,18,.33,1.7,0xc7bfb3);box(0,4.21,-2.83,17,.04,.10,0xffdfad,0,0,0,true);
          for(let i=0;i<3;i++){block(-5.2+i*.83,.38,-2.1,.80,.76,.76,i%2?0xae6f43:0x637781,2)}
          if(kind==='hangar'){
            for(const x of [-2.9,2.9]){box(x,1.8,-2.18,.39,3.6,.48,0x586571);box(x,.65,-1.94,.12,1.0,.10,0x68e9f1,0,0,0,true)}
            scaff(0,3.49,-2.23,5.8);piece('disk',0,.045,-.15,3.7,.085,2.15,0x596871);
          }else{
            for(const x of [-4.5,3.75]){box(x,.45,-2.6,1.4,.86,1.1,0xa4a59d);for(let k=0;k<12;k++){piece('hill',x+(rand()-.5)*.96,1.10,-2.6+(rand()-.5)*.50,.52,1.2,.57,0x466662,rand()*.45,rand()*5,(rand()-.5)*.9)}}
          }
        }else if(kind==='expo'){
          for(let i=-4;i<=4;i++){
            const x=i*1.33,y=1.2+rand()*1.9;
            box(x,y,-4.2,1.18,2*y,.6,0x273952);for(let j=0;j<5;j++)box(x-.43+j*.22,y,-3.88,.075,y*1.48,.04,j%2?0x5cc8d5:0xffc77b,0,0,0,true);
          }
          for(const x of [-3.6,3.6])box(x,1.75,-2.4,.19,3.5,.3,0x9c8154);
          scaff(0,3.4,-2.43,7.4);
        }else{
          for(let x=-8;x<=8;x+=1.5){box(x,.7,-2.37,.10,1.4,.09,0xc38143)}
          for(let k=0;k<2;k++)box(0,.84+.46*k,-2.36,17,.075,.075,0xd89d4c);
          for(let i=0;i<3;i++){const x=-7+i*6;tube(x,2.5,-6,.55,5,.55,0x45586a);box(x,4.2,-6,2.72,.20,.22,0xc98044);scaff(x,4.48,-5.94,2.7)}
        }
        // Monitor faces and printed buttons point toward camera in reverse shots.
        box(2.15,.62,-1.38,.98,1.2,.55,0x485560);box(2.15,1.65,-1.40,1.18,.72,.12,0x25343f);
        box(2.15,1.65,-1.32,.99,.54,.02,0x28677a,0,0,0,true);
        for(let k=0;k<5;k++)box(1.99+.045*k,1.46+k*.083,-1.303,.49-k*.054,.027,.01,0x92e8da,0,0,0,true);
      }
    }
    for(const batch of batches.values()){
      const m=new T.InstancedMesh(shape[batch.shape],batch.lit?glow:shell,batch.parts.length);
      batch.parts.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,tint.setHex(c))});m.computeBoundingSphere();world.add(m);owned.add(m);
    }
    function dispose(){for(const item of owned)item.dispose?.();world.clear()}
    return {world,key,rim,hemi,dispose};
  }
  // Local rig coordinates. The shaft passes through the middle of a C grip
  // along its +Z axis. The tool and the wrist therefore share every transform.
  function filmProps(T) {
    const assets=new Set(),objects={};
    const keep=o=>(assets.add(o),o);
    function mesh(g,geo,colour,pos,rotation=[0,0,0],emissive=false) {
      const m=new T.Mesh(keep(geo),keep(emissive?new T.MeshBasicMaterial({color:colour}):new T.MeshStandardMaterial({color:colour,roughness:.40,metalness:.21})));
      m.position.set(...pos);m.rotation.set(rotation[0]||0,rotation[1]||0,rotation[2]||0);g.add(m);return m;
    }
    function obj(id){return objects[id]=new T.Group()}
    function cub(g,c,x,y,z,w,h,d,rot,lit){return mesh(g,new T.BoxGeometry(w,h,d),c,[x,y,z],rot,lit)}
    function rod(g,c,x,y,z,r,h,rz=0){return mesh(g,new T.CylinderGeometry(r,r,h,12),c,[x,y,z],[Math.PI/2,rz,0])}
    const tool=obj('tool');rod(tool,0x434b51,0,0,0,.060,.40);rod(tool,0xd4ac57,0,0,-.17,.097,.30);rod(tool,0xb4c3c8,0,0,.33,.040,.32);cub(tool,0x687981,0,0,.50,.087,.030,.08);
    const mug=obj('mug');rod(mug,0xe0d5b9,0,0,.03,.057,.23);
    const cup=mesh(mug,new T.CylinderGeometry(.148,.127,.31,16),0xd4ddd1,[0,.10,.18]);mesh(mug,new T.CircleGeometry(.121,16),0x70492b,[0,.257,.18],[-Math.PI/2,0,0]);cub(mug,0xa49e8b,0,.02,.11,.21,.065,.15);
    const hammer=obj('hammer');rod(hammer,0xa27a4e,0,0,.10,.054,.64);cub(hammer,0x87949c,0,0,.39,.34,.18,.16);
    const pad=obj('pad');rod(pad,0x404d59,0,0,0,.05,.19);cub(pad,0x344556,0,.16,.14,.34,.40,.08);cub(pad,0x54c6d0,0,.17,.19,.26,.29,.02,[],true);
    const bar=obj('bar');rod(bar,0xc79443,0,0,.27,.054,1.10);cub(bar,0xffe8ad,0,0,.77,.13,.13,.075,[],true);
    const beam=obj('beam');rod(beam,0x495461,0,0,.07,.062,.25);
    cub(beam,0xb39964,0,.09,.16,2.75,.11,.35);cub(beam,0x7f6b50,0,.22,.16,2.70,.16,.11);cub(beam,0xd4b27a,0,.35,.16,2.75,.10,.38);
    const radio=obj('radio');rod(radio,0x415564,0,0,0,.056,.20);cub(radio,0xc47642,0,.09,.14,.23,.32,.15);cub(radio,0x99d4c1,0,.15,.23,.14,.045,.02,[],true);cub(radio,0x515b60,.065,.32,.12,.025,.18,.03);
    const drone=obj('drone');cub(drone,0x3c4d5e,0,0,0,.49,.22,.39);cub(drone,0xfc9463,0,0,.204,.21,.055,.03,[],true);
    for(const x of [-.32,.32])for(const z of [-.18,.18]){const disc=mesh(drone,new T.TorusGeometry(.139,.029,6,16),0xa1aaa5,[x,.022,z],[Math.PI/2,0,0]);cub(drone,0x5f7686,x,0,z,.15,.025,.029)}
    for(const side of ['left','right']){
      const assembly=obj(side+'Arm');
      const linkMaterial=keep(new T.MeshStandardMaterial({color:0xc89a47,metalness:.25,roughness:.37}));
      const pinMaterial=keep(new T.MeshStandardMaterial({color:0x4b5861,metalness:.25,roughness:.40}));
      const links=[],pins=[];
      for(let i=0;i<2;i++){const l=new T.Mesh(keep(new T.BoxGeometry(.15,1,.17)),linkMaterial);assembly.add(l);links.push(l)}
      for(let i=0;i<3;i++){const pin=new T.Mesh(keep(new T.CylinderGeometry(.13,.13,.25,12)),pinMaterial);pin.rotation.x=Math.PI/2;assembly.add(pin);pins.push(pin)}
      assembly.userData={links,pins};
    }
    const sparks=obj('sparks'),particleGeo=keep(new T.BoxGeometry(.045,.045,.11)),particleMat=keep(new T.MeshBasicMaterial({color:0xffc375})),cloud=new T.InstancedMesh(particleGeo,particleMat,26);
    cloud.frustumCulled=false;sparks.add(cloud);assets.add(cloud);
    const streaks=obj('rain');const xyz=[];
    for(let i=0;i<65;i++){const x=Math.sin(i*73.71)*6,y=i*.73%7,z=-1.6-Math.abs(Math.cos(i*45.3))*3;xyz.push(x,y,z,x+.065,y+.34,z)}
    const rainGeom=keep(new T.BufferGeometry());rainGeom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));streaks.add(new T.LineSegments(rainGeom,keep(new T.LineBasicMaterial({color:0x96b7cb,transparent:true,opacity:.57}))));
    const frost=obj('frost');
    for(let i=0;i<7;i++)mesh(frost,new T.ConeGeometry(.026+(i%2)*.015,.14+(i%3)*.043,5),0xd9f6ff,[(i%3-1)*.065,-.25-(i%2)*.085,.10+Math.cos(i)*.08],[Math.PI,i,0]);
    return {objects,cloud,dispose(){for(const o of Object.values(objects))o.removeFromParent();for(const o of assets)o.dispose?.()}};
  }
  // A take has a fixed blocking diagram in stage space. Paths are in metres.
  function actorState(clip='listen',mood='neutral',x=0,z=0,yaw=0){return {clip,mood,x,z,yaw,y:0,tilt:0,bank:0,visor:0,jet:false,visible:true,legBend:0}}
  function stageBlocking(c,b,t) {
    const p=clamp(t),states={},ids=c.film.actors;
    for(const id of ids)states[id]=actorState();
    const set=(id,clip,mood,x,z,yaw)=>Object.assign(states[id],actorState(clip,mood,x,z,yaw));
    const shift=(a,endX,endZ,from,to)=>{const u=ramp(p,from,to);a.x=mix(a.x,endX,u);a.z=mix(a.z,endZ,u)};
    const acting=b.acting, film=c.id;
    if(film==='caveIntro'){
      const a=set('tony','listen','concern',-.43,.56,.63),y=set('yinsen','listen','concern',.96,.02,-.69);
      if(acting==='nightwatch'||acting==='situp'){
        const rise=acting==='nightwatch'?0:ramp(p,.19,.61),step=acting==='nightwatch'?0:ramp(p,.60,.90);
        a.x=mix(-1.25,-.76,rise)+.33*step;a.z=mix(.72,.44,rise)+.12*step;
        a.y=.85*(1-rise);a.tilt=-1.54*(1-rise);a.yaw=.79*rise-.16*step;a.legBend=-1.04*rise*(1-step);
        a.clip=rise<.84?'wake':step<.99?'reach':'talk';a.mood=rise<.4?'surprise':'smug';
        y.clip=rise<.5?'think':'react';y.yaw=-.72;
      }else if(acting==='bringTool'){
        y.x=mix(1.08,.54,ramp(p,.06,.45));y.z=mix(-.16,.37,ramp(p,.06,.45));y.clip=p<.42?'walk':p<.72?'point':'handoff';y.mood='focus';
        a.clip=p<.53?'listen':p<.90?'reach':'react';a.mood='surprise';
      }else{
        y.x=.54;y.z=.37;y.clip='nod';y.mood='smile';a.clip=p<.51?'think':'talk';a.mood='smug';
      }
    }else if(film==='caveArmor'){
      const a=set('tony','build','focus',-.70,.12,.68),y=set('yinsen','think','concern',1.04,-.14,-.76),m=set('mark1','hero','focus',-.12,.19,.12);
      m.visible=acting==='markReveal';a.visible=!m.visible;
      if(acting==='measure'){a.clip=p<.43?'point':'talk';a.mood='smug';y.clip=p<.56?'listen':'react'}
      if(acting==='waitSwitch'){y.clip='terminal';y.mood='concern';a.clip='nod'}
      if(m.visible){m.visor=-.94*(1-ramp(p,.59,.80));m.z+=.32*ramp(p,.44,.82);m.clip=p<.66?'walk':'hero';y.clip='react';y.mood='surprise'}
    }else if(film==='caveExit'){
      const a=set('mark1','walk','smug',-.29,.10,.27);a.visor=-.93;
      if(acting==='emerge'){a.z=mix(-1.4,.10,p);a.x=mix(.21,-.29,p)}
      if(acting==='shakeDust'){a.clip=p<.58?'react':'talk';a.bank=.11*Math.sin(p*Math.PI*3)*(1-p)}
      if(acting==='lookHome'){a.clip=p<.48?'think':'point';a.yaw=mix(.27,.81,ramp(p,.40,.78))}
    }else if(film==='malibuArrival'||film==='cleanSlate'){
      const a=set('tony','listen','smile',-.80,.18,.61),pep=set('pepper','listen','smile',.87,-.1,-.64);
      if(acting==='enterHome'){a.x=mix(-2.26,-.80,p);a.z=mix(-.40,.18,p);a.clip='walk';pep.clip='nod'}
      if(acting==='offerMug'){pep.clip=p<.37?'talk':'handoff';a.clip=p<.45?'nod':'reach';a.mood='surprise'}
      if(acting==='hearJarvis'){a.clip='react';pep.clip='point';pep.mood='smug';a.yaw=mix(.61,.93,p)}
      if(acting==='findParts'){a.clip='talk';a.mood='concern';pep.clip='think'}
      if(acting==='pointCrates'){pep.clip='point';a.clip=p<.55?'nod':'walk';shift(a,-1.55,-.15,.56,1);a.yaw=p<.55?.70:-1.15}
      if(acting==='inventory'){pep.clip='pickup';a.clip='think'}
      if(acting==='toolKit'){pep.clip=p<.50?'think':'handoff';pep.mood='surprise';a.clip='reach'}
      if(acting==='gift'){a.clip=p<.48?'think':'talk';a.mood='smile';pep.clip='nod';pep.mood='smile'}
    }else if(film==='mk2First'){
      const a=set('mark2','hero','smug',-.73,.10,.5),pep=set('pepper','listen','concern',.92,-.05,-.54);
      a.visor=-1;
      if(acting==='powerTest'){a.clip='react';a.y=.17*ramp(p,.3,.70);a.jet=p>.28}
      if(acting==='readLine'){a.y=.17;a.jet=true;a.clip='listen';pep.clip=p<.65?'point':'talk'}
      if(acting==='firstHover'){a.clip=p<.40?'talk':'hero';a.y=.17+.66*ramp(p,.35,.87);a.bank=-.16*Math.sin(Math.PI*p);a.jet=true;pep.clip='react';a.visor=-1+ramp(p,.61,.80)}
    }else if(film==='mk2Ice'){
      const a=set('mark2','hero','focus',-.30,.10,.48);a.jet=true;a.y=.45;a.tilt=-.58;
      if(acting==='crossSky'){a.x=mix(-1.3,-.30,p);a.bank=-.17}
      if(acting==='iceFault'){a.bank=.28*Math.sin(p*Math.PI*3);a.tilt=mix(-.58,-.10,p);a.clip='react';a.mood='surprise';a.y-=.28*p}
      if(acting==='breakDive'){a.y=.17+.20*p;a.bank=-.24*p;a.tilt=-.10-.49*p;a.clip='point';a.visor=-.84*(1-ramp(p,.47,.74))}
    }else if(film==='mk3Assembly'){
      const a=set('tony','terminal','focus',-.20,.28,.25),m=set('mark3','hero','focus',-.20,.28,.25);
      a.visible=acting!=='launch';m.visible=acting!=='callSuit';m.visor=-1.34;
      if(acting==='attachBoots'){m.clip='react';m.mood='surprise'}
      if(acting==='closeVisor'){m.clip='hero';m.visor=-1.34*(1-ramp(p,.58,.91))}
      if(acting==='launch'){m.clip=p<.52?'talk':'hero';m.visor=-.9*(1-ramp(p,.53,.71));m.y=.51*ramp(p,.65,1);m.jet=p>.60}
    }else if(film==='mk3Test'){
      const a=set('mark3','hero','smug',-.78,.32,.45),pep=set('pepper','listen','focus',1.03,-.27,-.64);
      if(acting==='touchdown'){const u=ramp(p,0,.78);a.y=1.15*(1-u);a.bank=-.21*(1-u);a.tilt=-.22*(1-u);a.jet=p<.71;pep.clip='react'}
      if(acting==='scorecard'){pep.clip='terminal';a.clip='react';a.visor=-ramp(p,.2,.61)}
      if(acting==='raiseBar'){a.clip=p<.53?'talk':'point';a.visor=-1;pep.clip=p<.55?'reach':'react';pep.mood='smug'}
    }else if(film==='expoBlackout'){
      const a=set('mark3','listen','focus',-.79,.11,.48),pep=set('pepper','terminal','focus',1.03,-.19,-.46);
      if(acting==='expoEntry'){pep.clip=p<.55?'walk':'react';pep.x=mix(1.76,1.03,ramp(p,0,.54));a.clip='react'}
      if(acting==='openDoors'){pep.clip=p<.62?'terminal':'point';a.clip='nod'}
      if(acting==='readDrone'){a.clip=p<.46?'think':'talk';a.visor=-1;pep.clip='listen'}
    }else if(film==='rhodeyArrival'){
      const w=set('war','hero','focus',-.81,.20,.35),pep=set('pepper','listen','concern',1.05,-.34,-.64);
      w.clip=acting==='brace'?'reach':'handoff';w.bank=-.08;
      if(acting==='brace'){w.x=mix(-1.4,-.81,p);w.clip=p<.46?'walk':'reach'}
      if(acting==='holdBeam'){w.visor=-.83*ramp(p,.18,.43);pep.clip='react'}
      if(acting==='waveCrowd'){pep.yaw=mix(-.64,.25,ramp(p,.30,.70));pep.clip='point';w.visor=-.83}
    }else if(film==='offshoreStorm'){
      const a=set('mark3','listen','concern',-.70,.14,.41),w=set('war','listen','focus',1.05,-.22,-.62);
      if(acting==='hearRadio'||acting==='decode'){w.clip='terminal';a.clip='think'}
      if(acting==='holdRail'){w.clip=p<.48?'talk':'point';w.visor=-.77*(1-ramp(p,.60,.85));a.clip='nod'}
      if(acting==='sendHeading'){a.clip=p<.56?'talk':'point';a.visor=-.84*(1-ramp(p,.56,.82));a.yaw=mix(.41,-.35,ramp(p,.41,.79));w.clip='nod'}
    }
    return states;
  }
  // [subject, height above boots, vertical coverage, minimum horizontal
  // coverage, yaw, eye rise]. Camera always remains in the clear front aisle.
  const setups={
    room:['pair',1.35,3.95,4.85,-.26,.82], pair:['pair',1.43,3.10,3.30,.10,.36],
    pillow:['skull',.01,1.48,1.65,-.36,1.25],tony:['tony',1.98,1.33,1.02,-.19,.12],
    yinsen:['yinsen',1.98,1.36,1.07,.18,.17],pepper:['pepper',1.98,1.36,1.07,.19,.15],war:['war',1.71,2.19,1.6,.38,.04],
    socket:['prop',0,.96,1.13,.30,.35],mug:['prop',0,1.10,1.36,-.18,.39],hammer:['prop',0,1.04,1.36,.20,.40],
    bench:['pair',1.24,2.95,3.60,-.38,.63],boots:['lead',.46,1.13,1.33,-.31,.14],
    hero:['lead',1.27,2.96,1.96,-.21,-.38],face:['lead',2.00,1.13,1.05,.14,.03],
    chest:['lead',1.51,.96,.90,-.19,.04],helmet:['lead',2.15,1.06,1.01,.25,.05],
    profile:['lead',1.71,1.99,1.62,.78,.15],skywide:['lead',1.42,3.95,4.75,-.40,.27],
    sunset:['pair',1.32,3.70,5.10,-.49,.11],coast:['pair',1.48,4.20,6.25,.34,1.03],
    desert:['lead',1.39,3.90,5.85,.44,.73],terminal:['panel',0,2.17,2.08,-.27,.42],
    highline:['pair',1.96,3.26,3.75,.27,-.16],lift:['lead',1.38,3.20,2.55,.25,-.40],
    wing:['wrist',0,1.34,1.29,.40,.19],rack:['pair',1.49,3.12,3.75,-.28,.16],
    ocean:['pair',1.48,4.30,5.90,.32,.67],radio:['prop',0,1.16,1.22,.22,.25]
  };
  const speakerColour={tony:'#ffca83',mark1:'#ffd9a1',mark2:'#a4eaff',mark3:'#ffd492',war:'#bfdef2',pepper:'#a9e8d7',yinsen:'#ecddb2',jarvis:'#91e4ff',radio:'#ffd394'};
  function createBrickCinema(B) {
    const {T,renderer}=B,cam=new T.PerspectiveCamera(37,1,.055,95), actors=new Map();
    const up=new T.Vector3(0,1,0);
    const focus=new T.Vector3(), eye=new T.Vector3(), bodyPos=new T.Vector3(), tmp=new T.Vector3(),matrix=new T.Object3D();
    const overlay=document.getElementById('starkCut'),title=document.getElementById('starkCutTitle');
    const caption=document.getElementById('starkCutLine'),skipButton=document.getElementById('starkCutSkip');
    const speakerSpan=document.createElement('span'),speechSpan=document.createElement('span');
    speakerSpan.className='film-speaker';speechSpan.className='film-speech';
    let c=null;
    function rig(id){
      if(!actors.has(id)){
        const fig=id==='tony'?B.figure(false):B.figure.variant(id);
        const mount=new T.Group();mount.add(fig);
        const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
        const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,2,32,32,31);
        g.addColorStop(0,'rgba(8,7,15,.48)');g.addColorStop(.50,'rgba(8,7,15,.23)');g.addColorStop(1,'rgba(8,7,15,0)');
        ctx.fillStyle=g;ctx.fillRect(0,0,64,64);const shadow=new T.Mesh(new T.PlaneGeometry(1.70,1.13),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(canvas),depthWrite:false}));
        shadow.rotation.x=-Math.PI/2;shadow.renderOrder=1;
        actors.set(id,{fig,mount,shadow,origins:fig.children.map(part=>[part,part.position.clone()])});
      }
      return actors.get(id);
    }
    function grip(fig,hand) {
      const u=fig.userData;
      if(u.handSockets?.[hand])return u.handSockets[hand];
      if(u.grips?.[hand])return u.grips[hand];
      // For a legacy rig create a named grip socket once at the actual wrist.
      const a=u.arms[hand],name='film-grip-'+hand;
      let s=a.getObjectByName(name);if(!s){s=new T.Group();s.name=name;s.position.set(hand?.14:-.14,-.70,.07);a.add(s)}return s;
    }
    function play(id,done) {
      const film=films[id];if(!film||c)return false;
      const set=makeFilmSet(T,film.set),props=filmProps(T);
      c={id,film,set,props,index:0,t:0,elapsed:0,done,shot:'',sound:new Set(),prop:null,oldFog:null};
      for(const id of film.actors){const a=rig(id);set.world.add(a.mount,a.shadow)}
      title.textContent=film.title;
      caption.replaceChildren(speakerSpan,document.createTextNode(' '),speechSpan);
      document.body.classList.add('cinematic');overlay.classList.remove('hidden');
      skipButton.onclick=skip;B.stopVoice?.();B.onActive?.(true,id);
      startBeat();update(0);return true;
    }
    function startBeat(){
      const b=c.film.beats[c.index],d=beats[b.line];c.t=0;c.sound.clear();c.shot='';
      c.data=d;c.timing=d?.seconds||b.duration;c.wait=0;
      if(!d){speakerSpan.textContent='';speechSpan.textContent='';caption.hidden=true;return}
      caption.hidden=false;speakerSpan.textContent=names[d.actor].toUpperCase();speakerSpan.style.color=speakerColour[d.actor];speechSpan.textContent=d.text;
      const clip=B.clipUrl?.(d.group,d.slot);
      c.audible=B.voiceEnabled?.()!==false&&(!!clip||(!B.clipUrl&&d.group!=='film'));
      if(c.audible)B.voice?.(d.group,d.slot,names[d.actor].toUpperCase(),d.text);
    }
    function replayVoice(){
      if(!c?.data)return;
      const d=c.data;c.t=0;c.wait=0;c.sound.clear();c.audible=B.voiceEnabled?.()!==false&&!!B.clipUrl?.(d.group,d.slot);
      if(c.audible)B.voice?.(d.group,d.slot,names[d.actor].toUpperCase(),d.text);
    }
    function skip() {
      if(!c)return false;
      const prev=c;c=null;
      for(const id of prev.film.actors){
        const a=rig(id);a.mount.removeFromParent();a.shadow.removeFromParent();
        for(const [part,base] of a.origins){part.visible=true;part.position.copy(base)}
        a.fig.userData.setExpression?.('neutral',0,0);
      }
      prev.props.dispose();prev.set.dispose();
      caption.hidden=false;overlay.classList.add('hidden');document.body.classList.remove('cinematic');B.stopVoice?.();
      B.onActive?.(false,prev.id);prev.done?.();return true;
    }
    function fallbackPose(fig,key,t){
      const u=fig.userData,sw=Math.sin(t*7),lift=key==='point'||key==='reach'||key==='handoff'?-1.13:key==='think'?-.82:key==='build'?-.86+sw*.39:key==='talk'?-.46-.18*Math.sin(t*3):-.07;
      u.arms.forEach((a,i)=>a.rotation.set(key==='walk'?(i?1:-1)*sw*.49:i?lift:-.10,0,(i?1:-1)*.075));
      u.legs.forEach((l,i)=>l.rotation.set(key==='walk'?(i?-1:1)*sw*.59:0,0,0));
      u.head.rotation.set(key==='think'?.14:0,key==='react'?.27:0,0);
    }
    function mouth(d,sample) {
      if(!d||!c.audible||B.voiceEnabled?.()===false)return 0;
      const playback=sample?.time;
      if(!(typeof playback==='number'&&Number.isFinite(playback)))return 0;
      if(sample.buffer){
        const data=sample.buffer.getChannelData(0),start=Math.floor(playback*sample.buffer.sampleRate),samples=Math.round(sample.buffer.sampleRate*.027);
        let sum=0,n=0;for(let j=Math.max(0,start-60);j<Math.min(data.length,start+samples);j+=8){sum+=data[j]*data[j];n++}
        return clamp((Math.sqrt(sum/(n||1))-.012)*5.8);
      }
      const envelope=envelopes[d.group+'-'+d.slot];if(!envelope)return 0;
      const i=Math.floor(playback*20);return (envelope.charCodeAt(i)-65)/25||0;
    }
    function pose(states,delta,lips){
      const motion=B.getMotion?.()||B.motion;
      for(const [id,s] of Object.entries(states)){
        const {mount,fig,shadow}=rig(id),u=fig.userData;
        mount.visible=s.visible;shadow.visible=s.visible&&c.film.set!=='sky';if(!s.visible)continue;
        // Motion offsets live on the child. Blocking and floor contact stay on the mount.
        fig.position.set(0,0,0);fig.rotation.set(0,0,0);
        if(motion?.stage)motion.stage(fig,id,s.clip,c.t);
        else fallbackPose(fig,s.clip,c.t);
        mount.position.set(s.x,s.y+.015,s.z);mount.rotation.set(s.tilt,s.yaw,s.bank,'YXZ');
        for(const l of u.legs||[])l.rotation.x+=s.legBend;
        if(u.visor)u.visor.rotation.x=s.visor;
        for(const j of u.jets||[]){j.visible=s.jet;if(s.jet)j.scale.y=.76+.19*Math.sin(c.elapsed*18)}
        const blinkAt=(c.elapsed+id.length*.37)%3.94,blink=blinkAt<.16?Math.sin(blinkAt/.16*Math.PI):0;
        u.setExpression?.(s.mood,c.data?.actor===id?lips:0,blink);
        shadow.position.set(s.x,.029,s.z);shadow.material.opacity=clamp(1-s.y*.47);shadow.scale.setScalar(1+.18*s.y);
      }
    }
    function hold(name,id,side,tilt=0){
      const o=c.props.objects[name],a=rig(id);
      const socket=grip(a.fig,side);if(o.parent!==socket)socket.add(o);
      o.visible=a.mount.visible;o.position.set(0,0,0);o.rotation.set(0,0,tilt);o.scale.setScalar(1);c.prop=o;
    }
    function onWorld(name,x,y,z){
      const o=c.props.objects[name];if(o.parent!==c.set.world)c.set.world.add(o);
      o.visible=true;o.position.set(x,y,z);o.rotation.set(0,0,0);return o;
    }
    function pulse(key,at,p,type){
      if(p>=at&&!c.sound.has(key)){c.sound.add(key);B.sfx?.(type)}
    }
    function installShell(act,p) {
      const a=rig('tony'),m=rig('mark3'),s=m.fig.userData;
      const phase=(act==='attachBoots'?0:1)+p;
      const w=rig('tony').fig.userData;
      // Before a piece reaches its locking pin we still see the wearer's
      // original leg, torso or arm. Every piece keeps its own socket position.
      const fittings=[
        [s.legs[0],w.legs[0],.04,-1,-.02,-.55],
        [s.legs[1],w.legs[1],.25,1,-.02,-.55],
        [s.hips,w.hips,.53,0,0,-.78],
        [s.torso,w.torso,.65,0,.10,-1.23],
        [s.arms[0],w.arms[0],.82,-.92,.18,-.37],
        [s.arms[1],w.arms[1],.98,.92,.18,-.37],
        [s.head,w.head,1.20,0,.92,-.14]
      ];
      for(const [part,skin,when,dx,dy,dz] of fittings){
        const u=ramp(phase,when,when+.30),entry=phase>=when;
        const base=m.origins.find(row=>row[0]===part)[1];
        part.position.set(base.x+dx*(1-u),base.y+dy*(1-u),base.z+dz*(1-u));part.visible=entry;
        skin.visible=u<.87;
      }
      a.shadow.visible=false;
      if(m.fig.getObjectByName('Neck'))m.fig.getObjectByName('Neck').visible=phase>1.45;
      for(const [i,id] of ['leftArm','rightArm'].entries()){
        const sign=i?1:-1,arm=onWorld(id,0,0,0),{links,pins}=arm.userData;
        const lift=ramp(phase,.52+i*.10,1.27+i*.10),withdraw=ramp(phase,1.50,1.90);
        const feed=Math.sin(Math.PI*clamp((phase-.04-i*.185)/.8));
        pins[0].position.set(sign*2.78,1.59,-1.68);
        pins[1].position.set(sign*(1.96+.23*withdraw),1.22+lift*1.35,-.92);
        pins[2].position.set(sign*(1.22-.50*feed+.36*withdraw),.53+1.40*lift,-.40-.49*withdraw);
        for(let k=0;k<2;k++){
          const v=tmp.subVectors(pins[k+1].position,pins[k].position);
          links[k].position.copy(pins[k].position).addScaledVector(v,.5);links[k].scale.y=v.length();links[k].quaternion.setFromUnitVectors(up,v.normalize());
        }
      }
    }
    function stageEffects(b,p){
      const o=c.props.objects;for(const v of Object.values(o))v.visible=false;c.prop=null;
      const effect=b.effect,act=b.acting;
      if(c.id==='mk3Assembly'&&(act==='attachBoots'||act==='closeVisor'))installShell(act,p);
      if(c.id==='caveIntro'){
        const owner=act==='inspectTool'?'tony':'yinsen';
        if(act!=='nightwatch')hold('tool',owner,owner==='tony'?1:0,.15);
      }
      if(c.id==='caveArmor'&&['strike','measure'].includes(act))hold('hammer','tony',1);
      if(c.id==='malibuArrival'&&['offerMug','hearJarvis','findParts'].includes(act))hold('mug',act==='offerMug'?'pepper':'tony',act==='offerMug'?0:1,-.14);
      if(c.id==='cleanSlate')hold(act==='inventory'?'radio':'tool',act==='gift'?'tony':'pepper',act==='gift'?1:0);
      if(act==='readLine'||act==='raiseBar')hold('bar','pepper',0,.64);
      if(act==='openDoors'||act==='scorecard'||act==='callSuit')hold('pad',act==='callSuit'?'tony':'pepper',act==='callSuit'?1:0,-.45);
      if(['hearRadio','decode','holdRail','sendHeading'].includes(act))hold('radio','war',1);
      if(act==='holdBeam'||act==='brace'||c.id==='rhodeyArrival'&&act==='waveCrowd')hold('beam','war',1);
      if(effect==='drone'){const d=onWorld('drone',-.05+.25*Math.sin(p*Math.PI*1.3),1.48+.12*Math.sin(p*Math.PI*2),.38);d.rotation.y=mix(-.9,-.12,p);c.prop=d}
      if(c.id==='mk2Ice'&&act!=='crossSky'){
        const a=rig('mark2'),f=o.frost,arm=a.fig.userData.arms[0];if(f.parent!==arm)arm.add(f);f.visible=true;f.position.set(0,-.12,.04);f.scale.setScalar(.15+.9*(act==='iceFault'?ramp(p,.08,.62):1-p*.84));
      }
      if(c.film.set==='rig')onWorld('rain',0,-(c.elapsed*3.2%2.0),0);
      const flash=effect==='blackout'?ramp(p,.38,.44)-.12*Math.sin(p*90)*(1-ramp(p,.44,.65)):c.id==='expoBlackout'&&c.index>0?1:0;
      c.set.key.intensity=2.65-1.48*flash;
      c.set.rim.color.setHex(flash>.55?0xe77547:c.film.set==='sickbay'||c.film.set==='foundry'?0x74c6db:0xffcea0);
      if(effect==='forge'||effect==='ignite'||effect==='dust'||effect==='sand'){
        const dur=b.duration||beats[b.line]?.seconds||3,elapsed=p*dur;
        const age=effect==='forge'?(elapsed+.2)%1.05:elapsed-(effect==='ignite'?.40:.16)*dur;
        if(age>=0&&age<.56){
          let x=0,y=1.26,z=-.7;
          if(c.prop){c.prop.updateWorldMatrix(true,false);c.prop.getWorldPosition(tmp);x=tmp.x;y=tmp.y;z=tmp.z}
          else if(effect!=='forge'){const lead=rig(c.film.actors.find(id=>rig(id).mount.visible));x=lead.mount.position.x;y=effect==='ignite'?1.36:.19;z=lead.mount.position.z+.20}
          onWorld('sparks',x,y,z);const cloud=c.props.cloud;
          for(let i=0;i<26;i++){const a=i*2.399,v=.55+i%5*.19;matrix.position.set(Math.cos(a)*v*age,age*(1.25+i%4*.27)-4.3*age*age,Math.sin(a)*v*age);matrix.rotation.set(a,age*4,i*.3);matrix.scale.setScalar(Math.max(.02,1-age/.56));matrix.updateMatrix();cloud.setMatrixAt(i,matrix.matrix)}
          cloud.instanceMatrix.needsUpdate=true;
        }
      }
      if(effect==='forge'){pulse('hammer1',.26,p,'metal');pulse('hammer2',.70,p,'metal')}
      if(['ignite','scan','switch','emergency','jets','blackout'].includes(effect))pulse('on',.34,p,effect==='blackout'?'metal':'power');
      if(effect==='handoff')pulse('grip',.69,p,'metal');
    }
    function shot(b,p){
      const first=p<Number(b.cut),id=first?b.first:b.second,a=setups[id]||setups.pair;
      const cut=Number(b.cut),w=clamp(first?p/Math.max(.01,cut):(p-cut)/Math.max(.01,1-cut));
      const visible=c.film.actors.filter(id=>rig(id).mount.visible);
      const leadId=visible.includes('mark3')?'mark3':visible.includes('war')&&c.id==='rhodeyArrival'?'war':visible.find(id=>id.startsWith('mark'))||visible[0];
      const lead=rig(leadId),whom=a[0];
      const actor=actors.has(whom)&&visible.includes(whom)?rig(whom):lead;
      if(whom==='pair'){
        focus.set(0,0,0);for(const k of visible)focus.add(rig(k).mount.position);focus.multiplyScalar(1/visible.length);
      }else if(whom==='skull'){
        lead.fig.userData.head.getWorldPosition(focus);
      }else if(whom==='prop'&&c.prop){
        c.prop.getWorldPosition(focus);focus.y+=.08;
      }else if(whom==='wrist'){grip(lead.fig,0).getWorldPosition(focus)}
      else if(whom==='panel'){if(c.prop)c.prop.getWorldPosition(focus);else focus.set(2.15,1.55,-1.35)}
      else focus.copy(actor.mount.position);
      focus.y+=a[1];if(id==='tony'||id==='pepper'||id==='yinsen'||id==='face'||id==='helmet'){
        const h=actor.fig.userData.head;h.getWorldPosition(bodyPos);focus.lerp(bodyPos,.72);focus.y+=.04;
      }
      // Width guards frame both actors at phone aspect ratios. The push-in is
      // constrained optically and never crosses into the stage scenery.
      const size=renderer.domElement;cam.aspect=(size.clientWidth||size.width)/(size.clientHeight||size.height||1);
      cam.fov=id==='face'||id==='pillow'||id==='socket'?32:38;cam.updateProjectionMatrix();
      const span=Math.max(a[2],a[3]/Math.max(.27,cam.aspect))*(1-.052*smooth(w));
      const d=span/(2*Math.tan(cam.fov*Math.PI/360)),angle=a[4]+.045*smooth(w);
      eye.set(focus.x+Math.sin(angle)*d,Math.max(.29,focus.y+a[5]*Math.min(1.7,d/2.5)),focus.z+Math.cos(angle)*d);
      cam.position.copy(eye);cam.lookAt(focus);
    }
    function update(dt){
      if(!c)return false;
      // Sound playback follows the audio device clock, including frame drops.
      let b=c.film.beats[c.index];const sample=B.voiceSample?.()||null;
      const withVoice=c.data&&c.audible&&B.voiceEnabled?.()!==false;
      const realTime=withVoice&&typeof sample?.time==='number'&&Number.isFinite(sample.time)?sample.time:null;
      if(withVoice&&sample?.buffer?.duration>0)c.timing=sample.buffer.duration;
      c.elapsed+=dt;c.t+=dt;
      if(realTime!==null)c.t=realTime;
      const limit=c.timing+(c.data ? .35 : 0);
      if(c.t>=limit){
        const busy=withVoice&&B.voiceBusy?.();c.wait+=dt;
        if(!busy||c.wait>12){
          if(++c.index>=c.film.beats.length){skip();return true}
          startBeat();b=c.film.beats[c.index];
        }
      }
      const p=clamp(c.t/Math.max(.01,c.timing)),states=stageBlocking(c,b,p);
      pose(states,dt,mouth(c.data,sample));stageEffects(b,p);
      c.set.world.updateMatrixWorld(true);shot(b,p);renderer.render(c.set.world,cam);return true;
    }
    return {play,update,skip,replayVoice,get active(){return !!c},get id(){return c?.id||null}};
  }
  window.createBrickCinema=createBrickCinema;
  // RMS measured at 20 Hz from the original MP3s, for media-element playback.
  const envelopes={"cave-tony-07": "AABNZBVZWPROLBAAAAAIZZZGCKZVSMKQCIOKGBHPLJGEDAAAAAAAAAA", "cave-tony-03": "AAAIZZZXFBSLQDLPLIBBAJKKDAAAKZZZJBFMSKAAAGJGCAAAAAAMXHBZZDDTQVISWVQQRZZZZXQBBULBMRFOELCBAFLHNICBBBAAAAAAAAAAAAAAAAA", "cave-yinsen-02": "AAMZYHEGZZODDBAMPXZIBZVXTIATZWOJHZTFYTKJYSPRTSLCAAAAAAAA", "cave-tony-01": "AAABZZZIXIAAOEEDIGDBAAAAAAAAAAILUZGEJJGZKZXNZZLMZFASWZZZPPTIZWZUDDBBZZZZULKUZXEFEIVUTHBJGLIBAAEDAAAAAAAAAA", "cave-tony-02": "AAYZWQZPHYTZPHRZOIGDAAAAAAAAAAAAAAAADBTZZMCFZZZVIDOZYNFDEUZZNEBUSLBDSNOKONFOJLJBBDDCBAAAAAAAAAAAAAA", "cave-tony-05": "AAVZZZPCGZZZLIGEAAAAAAAAAACIZZKHQQBKZGBUOAEEAAAAAAAAAAAAAAAAAANZLIZHZZYPZWYYGDJBRCKQEDDHIHECBAAAAAAAAA", "cave-tony-10": "AABZZZZJPLZZZHPTIMZVZZHFCZSCCECAAAAAAAAAAZZZZZRBIZZXZZMCKZZZZMFFPZZZVDECMYYQSUZTDDEODAKMDBABDBCEDBAAAAAAAAA", "cave-yinsen-01": "AACZVQSSVONKCBAAAAASTZZWXWJIUWVWEGZWQEZYEHZVWRGDAFPMNBAAAAAAAAAAZZZQJZLANZZQZQTUVOIVVOLLVZMZZJXQCCBAAGZUSJFFCBAAAAAAHZJAUVTZYWHTRMSTRPECAZSVPJNUYRNIDFDABDAAAAAAA", "cave-tony-06": "AAAGZZOBCCRMIEAABCAAAAAAAAAAAAAAAAAZZZNUTQZIEEZZQGAJZPMLJEEEEDDBAAAAAAAAAAAAAAAAAAA", "cave-tony-09": "AAQZZWZWLWZHPZOEBCGDAAAAAAAAAAAAAZZNDAZZVDZZZZZZZKZXYPGAAAAKPTGUZNNJEENFAGEBAAAAAAAAAA", "intro-0": "AAMZZPXZUCUSPQIAAWWIBADAAAAAAJJZZTIEKZMCZZMEIZUBZZHEEAAAAAAAGA", "intro-1": "AACDZZDHOIBAAAAAAAAAAAAAAAAALFBJZBMSKZZZNFZZZYMBIKZZZIDBEHICAAAAAAAAAAA", "intro-2": "AABFSZTDEJZZLZZRFPXZVPKFFIDAAAAAAAABZZCZZZZZYMZNDZYJPSAABDJJVRGEBAAAAAAA", "armor-0": "AADZZZZTZOEEBAAAAAAAWZZZMZZMLZFCZZZCZZZZZNZZZJEJFBAAAAAAAAAAAA", "armor-1": "AAPZZZXBZZNFUZZQCACAAAAAAAAFZRZZZZMZZAAWZYAZYZHBZSKGJKDCAAAAAAAA", "armor-2": "AAJZZZZRDAZZWHTJFAZZIIOICAAAAAAAAAALZZZZUZZOAAWTNEMUSQONGBAAAAAAAA", "armor-3": "AAZZZZPRNCAAAAAAAAAAABEZZWHDWZZEESFBXXSRJAAEEBAAAAAAAAAA", "outro-0": "AAAKLZZGABZZUZZZZZVXZZZKGZZPKECAAAAAAAZZZLAARSZZFZZXZZZZQBZJAAZNAAKEBAAAAAAAAA", "outro-1": "AANZZRFNLFBAAAAAAAAAAAAAAAZWEDZVFXZZZZZLZZYHZNEAZZGFZZFZPDHZZGFZZMQZKGFDCAAAAAAAAA"};
})();
