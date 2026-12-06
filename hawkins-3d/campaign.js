'use strict';

window.createHawkinsCampaign = function createHawkinsCampaign(api) {
  const {T, $, tr, scene, camera, locations, propGroup, box, cyl, mesh, mat, emissive, geos, pass} = api;
  const panel = $('campaignPanel');
  const panelTitle = $('campaignTitle');
  const panelBody = $('campaignBody');
  const paper = $('campaignCard');
  const closeButton = $('campaignClose');
  const I = (pl, en) => ({pl, en});
  const localized = value => tr(value.pl, value.en);
  const items = {
    fuseA: {title:I('Bezpiecznik z ciężarówki','Truck fuse'), body:I('Cała wkładka ceramiczna. Powinna pasować do szafki stacji.','The ceramic insert is intact. It should fit the power cabinet.')},
    fuseB: {title:I('Bezpiecznik ze skrzynki','Toolbox fuse'), body:I('Zapasowa wkładka do drugiego gniazda w szafce zasilania.','Spare insert for the second slot in the power cabinet.')},
    willNote: {note:true, title:I('Notatka Willa','Will’s note'), body:I('Alex, jeśli radio zacznie nadawać samo, sprawdź rejestrator. Każde echo wraca w trzech impulsach. Na taśmie zapisaliśmy je w kolejności: 3 → 1 → 2.\n\nZnaczniki leżą przy kamieniach na ścieżce. Weź wszystkie trzy.\n\n— Will','Alex, if the radio starts transmitting on its own, check the recorder. Each echo returns in three bursts. On the tape we recorded them in this order: 3 → 1 → 2.\n\nThe markers are by the stones along the trail. Take all three.\n\n— Will')},
    circuit: {note:true,title:I('Schemat Lucasa','Lucas’s circuit diagram'),body:I('Dwie wkładki na dole, trzy obwody u góry. Kolejność uruchamiania: NIEBIESKI → ŻÓŁTY → CZERWONY.\n\n— Lucas','Two fuses at the bottom, three circuits at the top. Startup order: BLUE → YELLOW → RED.\n\n— Lucas')},
    markerA:{title:I('Znacznik polowy 1','Field marker 1'),body:I('Pierwszy przenośny znacznik Willa.','Will’s first portable marker.')},
    markerB:{title:I('Znacznik polowy 2','Field marker 2'),body:I('Drugi przenośny znacznik Willa.','Will’s second portable marker.')},
    markerC:{title:I('Znacznik polowy 3','Field marker 3'),body:I('Trzeci przenośny znacznik Willa.','Will’s third portable marker.')},
    masterTape:{title:I('Taśma 23:17','Tape 23:17'),body:I('Po rozdzieleniu impulsów słychać czwartą ścieżkę. Na jej końcu ktoś powtarza numer 071.','Separating the bursts reveals a fourth track. Someone repeats number 071 at the end.')},
    finalLetter:{note:true,title:I('Koperta od Joyce','Joyce’s envelope'),body:I('Polana, godzina 22:41. Na zdjęciu widać trzy ustawione przekaźniki i ślady prowadzące do miasta.\n\nZdjęcie powstało przed pierwszą rozmową Alexa z Mikiem. Ktoś wiedział, którędy pójdziemy.','The clearing, 10:41 PM. The photograph shows three relays in place and tracks leading into town.\n\nIt was taken before Alex first spoke to Mike. Someone knew where we were going.')},
    frequency:{note:true,title:I('Dziennik radioamatora','Radio log'),body:I('22:39 — lokalna muzyka.\n22:41 — szum na kanale 7.\n22:45 — trzy impulsy.\n\nDo sprawdzenia: czy radio odpowiada również po odłączeniu anteny?','10:39 PM — local music.\n10:41 PM — static on channel 7.\n10:45 PM — three bursts.\n\nDoes the radio still answer when the antenna is disconnected?')},
    postcard:{note:true,title:I('Pocztówka z Hawkins','Hawkins postcard'),body:I('Pozdrowienia z Hawkins! Na odwrocie ktoś dopisał: „Jeśli znów zgaśnie światło, patrz na wschodnią stronę ulicy”.','Greetings from Hawkins! Someone added a line on the back: “If the lights go out again, watch the east side of the street.”')},
    arcade:{title:I('Żeton z salonu gier','Arcade token'),body:I('Mosiężny żeton miejscowego salonu. Ktoś wyrył na nim małą błyskawicę.','A brass token from the local arcade with a small lightning bolt scratched into it.')},
    map:{note:true,title:I('Mapa ścieżek Max','Max’s trail map'),body:I('Skrót z ulicy do szopy zaczyna się przy skrzyżowaniu. Od szopy można obejść mokradło zachodnią ścieżką.\n\n— Max','The shortcut from the street to the shed starts at the junction. From the shed, take the west trail around the marsh.\n\n— Max')},
    photo:{title:I('Zdjęcie nadajnika','Relay photograph'),body:I('Na zdjęciu widać starszą wersję nadajnika. Obok numeru 071 jest ręcznie dopisana litera W.','The picture shows an older relay. Someone wrote a W next to the number 071.')},
    key:{title:I('Zapasowy klucz','Spare key'),body:I('Na przywieszce widnieje „Warsztat”. Ktoś schował klucz daleko od drzwi, które otwiera.','The tag reads “Workshop.” Someone hid the key far from the door it opens.')},
    mixtape:{title:I('Kaseta Max','Max’s mixtape'),body:I('Ręcznie opisana kaseta. Na stronie B widnieje napis „na drogę do domu”.','A handwritten cassette. Side B is labelled “for the way home.”')},
    dispatch:{note:true,title:I('Zapis dyżurnego','Dispatch log'),body:I('Zgłoszenie 071: sześć domów bez światła. Na miejscu stwierdzono zasilanie.\n\nDopisek: wszystkie zegary zatrzymały się na 22:41.','Call 071: six houses without lights. Power was confirmed on site.\n\nAddendum: every clock stopped at 10:41 PM.')}
  };
  const names = {mike:'Mike',max:'Max',lucas:'Lucas',joyce:'Joyce',will:'Will',eleven:'Nastka / Eleven',hopper:'Hopper'};
  const speech = {
    'mike-call':['mike','Alex? Tu Mike. Przestaw radio na kanał siedem. Słyszysz trzy krótkie impulsy? Jeden jest mój. Dwa pozostałe nie.','Alex? Mike here. Set the radio to channel seven. Hear those three short bursts? One is mine. The other two aren’t.'],
    'max-fuse':['max','Bezpieczniki zniknęły z szafki. Na ciężarówce widziałam jeden, a drugi leżał przy skrzynce na narzędzia. Pokażę ci, gdzie szukać.','The fuses are missing. I saw one on the truck and another by the toolbox. I’ll show you where to look.'],
    'lucas-power':['lucas','Mam schemat obwodu. Zasilanie idzie od niebieskiego przewodu. Najpierw niebieski, potem żółty, na końcu czerwony.','I have the circuit diagram. Power starts at the blue wire. Blue first, then yellow, then red.'],
    'joyce-shed':['joyce','Byłam tu wcześniej z Willem. Zostawił ci notatkę na stole. Przeczytaj ją, zanim pójdziesz za nim.','Will and I were here earlier. He left you a note on the table. Read it before you follow him.'],
    'will-trail':['will','Ten sygnał wraca do mnie jak echo. Przy skałach są trzy znaczniki. Weź je ze sobą, żebyśmy mogli sprawdzić, skąd wraca dźwięk.','The signal comes back to me like an echo. There are three markers by the rocks. Bring them so we can trace where it comes from.'],
    'mike-field':['mike','Rejestrator jest tutaj. Rozdziel nagranie na trzy impulsy. W notatce Willa jest kolejność. Gdy skończysz, zanieś taśmę Hopperowi.','The recorder is here. Separate the tape into three bursts. The order is in Will’s note. When you’re done, take the tape to Hopper.'],
    'hopper-brief':['hopper','Dobra robota z taśmą. To nie awaria. Ktoś odpowiada naszym sygnałem. Załóż trzy przekaźniki przy polanie. Nastka będzie tam na ciebie czekać.','Good work on the tape. This is no blackout. Someone is answering with our signal. Set up three relays by the clearing. Eleven will be there.'],
    'eleven-plan':['eleven','Czuję je. Słyszą nas z drugiej strony. Włącz przekaźniki po kolei. Potem podejdź do mnie. Razem uciszymy sygnał.','I feel them. They can hear us from the other side. Turn on the relays in order. Then come to me. We’ll quiet the signal together.'],
    'eleven-close':['eleven','Teraz. Trzymaj częstotliwość jeszcze chwilę. Słyszysz? Już ciszej. To działa.','Now. Hold the frequency a little longer. Hear that? It’s getting quieter. It’s working.'],
    'will-safe':['will','Tym razem echo zamilkło. Chodźmy do warsztatu. Mama pewnie już tam czeka.','The echo stopped this time. Let’s head to the workshop. Mom is probably waiting there.'],
    'joyce-end':['joyce','Zostawiłam na stole kopertę. To zdjęcie zrobiono, zanim ruszyliśmy na polanę. Spójrz na zegar w rogu.','I left an envelope on the desk. This photo was taken before we went to the clearing. Look at the clock in the corner.'],
    'hopper-end':['hopper','Zabezpieczymy dowody. Ale jutro przyjdź do mnie, Alex. Ktoś znał naszą częstotliwość jeszcze zanim włączyłeś radio.','We’ll secure the evidence. But come see me tomorrow, Alex. Someone knew our frequency before you turned on the radio.']
  };

  const optional = ['frequency','postcard','arcade','map','photo','key','mixtape','dispatch'];
  const goals = [
    [I('Dostrój radio w warsztacie','Tune the workshop radio'),['radio']],
    [I('Spotkaj Max przy stacji zasilania','Meet Max at the power station'),['max']],
    [I('Zbierz dwa bezpieczniki','Find both fuses'),['fuseA','fuseB']],
    [I('Poproś Lucasa o schemat','Ask Lucas for his diagram'),['lucas']],
    [I('Uruchom stację zasilania','Restore power'),['power']],
    [I('Spotkaj Joyce przy szopie','Meet Joyce at the shed'),['joyceShed']],
    [I('Odczytaj notatkę Willa','Read Will’s note'),['willNote']],
    [I('Znajdź Willa na leśnej ścieżce','Find Will on the forest trail'),['will']],
    [I('Zbierz trzy znaczniki Willa','Collect Will’s three markers'),['markerA','markerB','markerC']],
    [I('Podejdź do Mike’a przy rejestratorze','Meet Mike at the recorder'),['mike']],
    [I('Rozdziel impulsy na taśmie','Separate the bursts on the tape'),['recorder']],
    [I('Przekaż taśmę Hopperowi','Bring the tape to Hopper'),['hopperRelay']],
    [I('Spotkaj Nastkę na polanie','Meet Eleven at the clearing'),['eleven']],
    [I('Włącz przekaźniki 1 → 2 → 3','Activate relays 1 → 2 → 3'),['relay1','relay2','relay3']],
    [I('Pomóż Nastce ustabilizować sygnał','Help Eleven stabilize the signal'),['eleven']],
    [I('Sprawdź, co u Willa','Check on Will'),['willSafe']],
    [I('Wróć do Joyce w warsztacie','Return to Joyce at the workshop'),['joyceEnd']],
    [I('Otwórz kopertę na stole','Open the envelope on the desk'),['finalLetter']],
    [I('Porozmawiaj z Hopperem','Talk to Hopper'),['hopperEnd']],
    [I('Rozdziały ukończone','Chapters complete'),[]]
  ];
  const coordinates = {
    radio:[-10.95,22.0],max:[10.7,7.2],fuseA:[9.6,.65],fuseB:[15.7,8.35],lucas:[14.65,7.85],power:locations.power,
    joyceShed:[-21.1,-24.4],willNote:[-20.10,-25.32],will:[-15.35,-29.3],
    markerA:[-16.7,-32.8],markerB:[-9.4,-36.75],markerC:[-3.85,-40.6],mike:[12.1,-35.6],recorder:[10.4,-35.65],
    hopperRelay:[-11.17,-29.55],eleven:[1.22,-42.35],relay1:[4.6,-40.65],relay2:[-4.9,-41.0],relay3:[.15,-47.1],
    willSafe:[-1.6,-40.1],joyceEnd:[-12.6,22.65],finalLetter:[-10.60,20.98],hopperEnd:[-9.23,23.62],
    frequency:[-12.8,23.1],postcard:[-9.02,31.4],arcade:[-7.9,10.6],map:[-11,-21.5],photo:[-13.25,-31.2],
    key:[-24.65,-20.3],mixtape:[7.6,-38.9],dispatch:[15.7,3.8]
  };
  const entries = {};
  const bag = new Set();
  const heard = new Set();
  let step = 0, relayCount = 0, mode = '', panelCleanup = null, lastSpeaker = '', speakingUntil = 0;

  function safePoint(point) {
    if (pass(...point)) return point;
    for (const radius of [.45,.9,1.35,1.8,2.25,2.7]) {
      for (let i=0;i<12;i++){
        const angle=i*Math.PI/6;
        const candidate=[point[0]+radius*Math.cos(angle),point[1]+radius*Math.sin(angle)];
        if(pass(...candidate))return candidate;
      }
    }
    return point;
  }

  const profiles = {
    mike:[0xe0b292,0x423129,0x547487,0x283544,1.03],max:[0xe0a98e,0x923e2b,0x9d4c50,0x48536d,1.0],
    lucas:[0x946142,0x251d1a,0x917152,0x334159,1.02],joyce:[0xd1a083,0x4c3027,0x657657,0x56434e,1.10],
    will:[0xd8ad93,0x473b30,0x9a6f5c,0x34495a,.99],eleven:[0xd3a68c,0x574139,0x866b99,0x3c465e,.97],
    hopper:[0xd3a585,0x594638,0x8a7954,0x4a4b39,1.18]
  };
  function avatar(key, group) {
    const [skin,hair,shirt,pants,scale]=profiles[key];
    const limb=mat(shirt), denim=mat(pants), face=mat(skin), locks=mat(hair), boot=mat(0x28272a);
    const body = new T.Group(); group.add(body); body.scale.setScalar(scale);
    box(0,1.06,0,.39,.45,.24,limb,body);
    box(0,.82,0,.32,.13,.23,denim,body);
    const arms=[];
    for(const side of [-1,1]){
      box(side*.091,.49,0,.145,.63,.168,denim,body);
      box(side*.091,.12,.038,.158,.17,.268,boot,body);
      const arm=new T.Group();arm.position.set(side*.24,1.22,0);arm.rotation.z=side*.095;body.add(arm);
      box(0,-.17,0,.125,.36,.15,limb,arm);
      mesh(geos.sphere,face,0,-.387,.002,.071,.091,.069,arm);arms.push(arm);
    }
    cyl(0,1.35,0,.074,.15,face,body);
    mesh(geos.sphere,face,0,1.51,.017,.155,.188,.139,body);
    mesh(geos.sphere,locks,0,1.605,-.024,.165,.125,.149,body);
    mesh(geos.sphere,face,0,1.505,.148,.037,.041,.035,body);
    for(const side of [-1,1]){
      mesh(geos.sphere,face,side*.15,1.50,.003,.031,.053,.034,body);
      box(side*.052,1.546,.148,.044,.024,.014,mat(0xe4d8c8),body);
      box(side*.052,1.547,.157,.022,.021,.009,mat(0x332f30),body);
      if(key==='max'||key==='joyce')mesh(geos.sphere,locks,side*.137,1.445,-.069,.061,.215,.081,body);
    }
    box(0,1.448,.135,.055,.013,.008,mat(0x71463d),body);
    box(0,1.03,.128,.03,.35,.019,mat(0x332e30),body);
    if(key==='hopper'){
      cyl(0,1.665,0,.193,.032,limb,body);
      cyl(0,1.719,-.015,.135,.10,limb,body);
      box(-.09,1.16,.135,.053,.061,.015,mat(0xc8af67),body);
      box(0,1.469,.141,.064,.023,.012,locks,body);
    }
    return {body,arms};
  }
  function pickupModel(id,group) {
    const object=items[id];
    const isNote=object?.note||id==='photo';
    const y=id==='willNote'?.77:id==='finalLetter'?.998:.12;
    if(isNote){
      box(0,y,0,.26,.022,.35,mat(0xd0bf97),group).rotation.y=.22;
      for(let i=0;i<4;i++)box(0,y+.012,-.08+i*.043,.17,.003,.007,mat(0x62574a),group);
      return;
    }
    if(id.startsWith('relay')){
      cyl(0,.34,0,.035,.68,mat(0x42494e),group);
      box(0,.72,0,.26,.24,.21,mat(0x555d57),group);
      return box(0,.76,.116,.099,.063,.029,emissive(0xd08a4d,1.6),group);
    }
    if(id.startsWith('marker')){
      box(0,.14,0,.17,.21,.23,mat(0x445556),group);
      box(0,.27,0,.085,.043,.081,emissive(0x6bbdc2,1.3),group);
      return;
    }
    if(id.startsWith('fuse')){
      box(0,.074,0,.46,.144,.35,mat(0x45495a),group);
      const fuse=cyl(0,.196,0,.059,.28,mat(0xd2c7a6),group);
      fuse.rotation.z=Math.PI/2;
      for(const side of [-1,1])cyl(side*.132,.196,0,.064,.052,mat(0x898e91),group).rotation.z=Math.PI/2;
      return;
    }
    if(id==='arcade'){
      cyl(0,.044,0,.09,.032,mat(0xb69b59,.56),group);
      box(0,.063,0,.017,.007,.102,mat(0x827346),group).rotation.y=.43;
      return;
    }
    if(id==='key'){
      cyl(-.079,.062,0,.062,.025,mat(0x9ca6a6,.5),group);
      box(0,.059,0,.18,.022,.035,mat(0x9ca6a6,.5),group);
      box(.071,.058,.032,.039,.022,.05,mat(0x9ca6a6,.5),group);
      return;
    }
    if(id==='mixtape'){
      box(0,.084,0,.25,.047,.16,mat(0x2d303a),group);
      box(0,.111,0,.205,.006,.094,mat(0xc78b76),group);
      for(const x of [-.053,.053])cyl(x,.117,0,.024,.009,mat(0xd3c5a5),group);
      return;
    }
    box(0,y,0,.23,.09,.16,mat(0x795b43),group);
    box(0,y+.053,0,.13,.017,.07,mat(0xc8a87a),group);
  }
  const people = {max:'max',lucas:'lucas',joyceShed:'joyce',will:'will',mike:'mike',hopperRelay:'hopper',eleven:'eleven',willSafe:'will',joyceEnd:'joyce',hopperEnd:'hopper'};
  const worldWindows = {max:[1,4],lucas:[3,4],joyceShed:[5,7],will:[7,8],mike:[9,10],hopperRelay:[11,11],eleven:[12,15],willSafe:[15,15],joyceEnd:[16,19],hopperEnd:[16,19]};
  for(const [id,p] of Object.entries(coordinates)){
    const position=safePoint(p);
    const group=propGroup(id==='willNote'||id==='finalLetter'?p:position);
    const person=people[id];
    const model=person?avatar(person,group):null;
    const indicator=!person&&id!=='radio'&&id!=='power'&&id!=='recorder'?pickupModel(id,group):null;
    entries[id]={id, position, group, person, model, indicator};
  }

  function load(saved) {
    bag.clear();
    heard.clear();
    step=0;
    relayCount=0;
    if(saved?.campaign?.revision===1) {
      step=T.MathUtils.clamp(saved.campaign.step|0,0,goals.length-1);
      const restored=Array.isArray(saved.campaign.items)?saved.campaign.items:[];
      for(const item of restored)if(Object.hasOwn(items,item))bag.add(item);
      const messages=Array.isArray(saved.campaign.messages)?saved.campaign.messages:[];
      for(const message of messages)if(Object.hasOwn(speech,message))heard.add(message);
      relayCount=step===13?T.MathUtils.clamp(saved.campaign.relayCount|0,0,3):step>13?3:0;
    } else if(saved) {
      const checkpoint=Number.isInteger(saved.stage)?saved.stage:0;
      step=[0,1,5,7,9,11,16][T.MathUtils.clamp(checkpoint,0,6)];
      if(step>=5)['fuseA','fuseB','circuit'].forEach(id=>bag.add(id));
      if(step>=7)bag.add('willNote');
      if(step>=9)['markerA','markerB','markerC'].forEach(id=>bag.add(id));
      if(step>=11)bag.add('masterTape');
      if(step>=16)relayCount=3;
    }
    lastSpeaker='';
    updateWorld();
  }
  function snapshot() {
    return {revision:1,step,items:[...bag],relayCount,messages:[...heard]};
  }
  function legacyStage() {
    if(step<1)return 0;
    if(step<5)return 1;
    if(step<7)return 2;
    if(step<9)return 3;
    if(step<11)return 4;
    if(step<16)return 5;
    return 6;
  }
  function updateWorld(){
    for(const [id,entry] of Object.entries(entries)){
      const range=worldWindows[id];
      if(range)entry.group.visible=step>=range[0]&&step<=range[1];
      else if(optional.includes(id))entry.group.visible=!bag.has(id);
      else if(id.startsWith('relay'))entry.group.visible=step>=12;
      else entry.group.visible=goals[step][1].includes(id)&&!bag.has(id);
      if(entry.indicator)entry.indicator.material=emissive(Number(id.at(-1))<=relayCount?0x60ce98:0xe0944b,1.6);
    }
    $('bagButton').textContent=tr('EKWIPUNEK','INVENTORY')+' · '+bag.size;
  }
  function advance(){
    step=Math.min(goals.length-1,step+1);
    updateWorld();api.sync();api.save();
  }
  function activeEntries(){
    const active=goals[step][1].filter(id=>!bag.has(id)&&(step!==13||Number(id.at(-1))>relayCount));
    return active.map(id=>entries[id]);
  }
  function nearest(entriesToCheck){
    return entriesToCheck.reduce((best,e)=>{
      const d=Math.hypot(camera.position.x-e.position[0],camera.position.z-e.position[1]);
      return !best||d<best.distance?{entry:e,distance:d}:best;
    },null);
  }
  function nav(){
    const active=activeEntries();
    const priority=step===13?active.slice(0,1):active;
    const target=nearest(priority)||nearest(optional.filter(id=>!bag.has(id)).map(id=>entries[id]));
    let name=localized(goals[step][0]);
    if([2,8,13].includes(step)){
      const total=goals[step][1].length;
      const done=step===13?relayCount:total-active.length;
      name+=' · '+done+'/'+total;
    }
    return {
      point:target?.entry.position??null,
      distance:target?.distance??Infinity,
      nearby:nearby(active),
      title:name,
      chapter:step<7?tr('1 / ZAGINIONA CZĘSTOTLIWOŚĆ','1 / THE LOST FREQUENCY'):tr('2 / DRUGA STRONA SYGNAŁU','2 / THE OTHER SIDE OF THE SIGNAL'),
      collected:optional.filter(id=>bag.has(id)).length
    };
  }
  function nearby(active=activeEntries()){
    const candidates=[...active,...optional.filter(id=>!bag.has(id)).map(id=>entries[id])];
    const found=nearest(candidates);
    return found&&found.distance<2.1?found.entry:null;
  }
  function actionLabel(entry){
    const id=entry.id;
    if(entry.person)return tr('Porozmawiaj · ','Talk · ')+names[entry.person];
    if(id.startsWith('relay'))return tr('Przełącz przekaźnik ','Switch relay ')+id.at(-1);
    if(items[id])return (items[id].note?tr('Przeczytaj · ','Read · '):tr('Podnieś · ','Pick up · '))+localized(items[id].title);
    return {radio:tr('Dostrój radio','Tune the radio'),power:tr('Otwórz panel','Open the panel'),recorder:tr('Uruchom rejestrator','Operate the recorder')}[id]??'';
  }
  function add(id,quiet=false){
    bag.add(id);
    updateWorld();api.save();
    if(!quiet)api.toast(tr('Dodano do ekwipunku · ','Added to inventory · ')+localized(items[id].title));
  }

  function button(label,action){
    const node=document.createElement('button');
    node.type='button';node.className='campaignButton';
    node.textContent=label;node.addEventListener('click',action);
    return node;
  }
  function text(value,className=''){
    const node=document.createElement('p');node.textContent=value;node.className=className;
    return node;
  }
  function open(nextMode,title){
    if(mode===''){api.freeze(true);panel.classList.remove('hide');}
    panelCleanup?.();
    panelCleanup=null;
    mode=nextMode;paper.classList.toggle('paper',mode==='note');
    panelTitle.textContent=title;panelBody.replaceChildren();panelBody.scrollTop=0;
    closeButton.textContent=tr('Wróć do gry','Return to game');
    closeButton.focus({preventScroll:true});
  }
  function close(){
    if(!mode)return;
    panelCleanup?.();panelCleanup=null;mode='';
    panel.classList.add('hide');api.freeze(false);
  }
  function read(id,fromBag=false){
    const item=items[id];
    open(item.note?'note':'item',localized(item.title));
    panelBody.append(text(localized(item.body),'documentText'));
    closeButton.textContent=item.note?tr('Schowaj notatkę','Put away note'):tr('Wróć do gry','Return to game');
    if(fromBag)panelBody.append(button(tr('Ekwipunek','Inventory'),inventory));
    else panelBody.append(text(tr('Zapisano w ekwipunku','Saved in inventory'),'campaignHint'));
  }
  function inventory(){
    open('inventory',tr('Ekwipunek','Inventory'));
    if(!bag.size)panelBody.append(text(tr('Tu trafią zebrane przedmioty i notatki.','Collected items and notes will appear here.')));
    if(heard.size)panelBody.append(button(tr('Odebrane rozmowy','Received conversations'),archive));
    for(const id of bag)panelBody.append(button((items[id].note?'▤  ':'◆  ')+localized(items[id].title),()=>read(id,true)));
  }
  function archive(){
    open('archive',tr('Odebrane rozmowy','Received conversations'));
    for(const id of heard){
      const [person,pl,en]=speech[id],line=tr(pl,en);
      panelBody.append(button(names[person]+' · '+line.slice(0,40)+'…',()=>{
        open('recording',names[person]);
        panelBody.append(text(line,'documentText'),
          button(tr('Odtwórz nagranie','Play recording'),()=>api.speak(names[person],line,id)),
          button(tr('Wróć do rozmów','Back to conversations'),archive));
      }));
    }
    panelBody.append(button(tr('Ekwipunek','Inventory'),inventory));
  }
  closeButton.onclick=close;

  function tune(){
    open('tune',tr('Radio w warsztacie','Workshop radio'));
    panelBody.append(text(tr('W trzech krótkich impulsach kryje się rozmowa. Przesuwaj pokrętło, aż wskaźnik sygnału zapali się na zielono.','Three short bursts conceal a conversation. Turn the dial until the signal indicator lights up green.')));
    const meter=document.createElement('progress');meter.max=6;
    const label=document.createElement('label');
    const dial=document.createElement('input');dial.type='range';dial.min=1;dial.max=12;dial.value=2;
    dial.setAttribute('aria-label',tr('Kanał','Channel'));
    const confirm=button(tr('Odbierz transmisję','Receive transmission'),()=>{close();advance();speak('mike-call');});
    function update(){
      const value=Number(dial.value);
      label.textContent=tr('Kanał ','Channel ')+value;
      meter.value=Math.max(0,6-Math.abs(7-value));
      confirm.disabled=value!==7;
    }
    dial.oninput=update;update();
    panelBody.append(label,dial,meter,confirm);
  }
  function puzzle(kind){
    const isPower=kind==='power';
    open(kind,isPower?tr('Rozdzielnia 071','Power cabinet 071'):tr('Rejestrator 23:17','Recorder 23:17'));
    const choices=isPower?[tr('Niebieski','Blue'),tr('Żółty','Yellow'),tr('Czerwony','Red')]:['1','2','3'];
    const sequence=isPower?[0,1,2]:[2,0,1];
    const info=isPower?'circuit':'willNote';
    const display=text('', 'campaignProgress');
    const feedback=text('', 'campaignHint');
    let position=0;
    function update(){
      display.textContent='●'.repeat(position)+'○'.repeat(sequence.length-position);
      display.setAttribute('aria-label',position+'/'+sequence.length);
    }
    update();
    const row=document.createElement('div');row.className='campaignOptions';
    for(const [index,name] of choices.entries()){
      const option=button(name,()=>{
        if(sequence[position]!==index){
          position=0;update();
          feedback.textContent=tr('Kolejność zresetowana. Spróbuj jeszcze raz.','Order reset. Try again.');
          return;
        }
        position++;update();feedback.textContent='';
        if(position===sequence.length){
          close();
          if(!isPower)add('masterTape');
          advance();
          if(isPower)api.toast(tr('Zasilanie przywrócone','Power restored'));
        }
      });
      if(isPower)option.dataset.wire=String(index);
      row.append(option);
    }
    panelBody.append(text(isPower
      ?tr('Bezpieczniki są na miejscu. Włącz trzy obwody według schematu Lucasa.','The fuses are installed. Turn on the three circuits in Lucas’s order.')
      :tr('Odtwórz impulsy we właściwej kolejności, żeby odzyskać nagranie.','Play the bursts in the correct order to recover the recording.')),
      display,row,feedback,button(localized(items[info].title),()=>{
        if(!panelBody.querySelector('.documentText'))panelBody.append(text(localized(items[info].body),'documentText'));
      }));
  }
  function stabilize(){
    open('stabilize',tr('Ustabilizuj częstotliwość','Stabilize the frequency'));
    panelBody.append(text(tr('Przytrzymaj przycisk przez 3 sekundy, żeby Nastka zdążyła domknąć szczelinę.','Hold for three seconds so Eleven can seal the opening.')));
    const meter=document.createElement('progress');meter.max=3000;
    const hold=button(tr('Przytrzymaj sygnał','Hold the signal'),()=>{});
    let started=0,frame=0;
    function reset(){
      started=0;cancelAnimationFrame(frame);meter.value=0;
    }
    function tick(now){
      if(!started)return;
      meter.value=now-started;
      if(now-started>=3000){
        close();advance();api.toast(tr('Sygnał wygaszony','Signal silenced'));return;
      }
      frame=requestAnimationFrame(tick);
    }
    function begin(){
      if(started)return;
      started=performance.now();frame=requestAnimationFrame(tick);
    }
    hold.addEventListener('pointerdown',event=>{
      event.preventDefault();hold.setPointerCapture(event.pointerId);begin();
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture','blur'])hold.addEventListener(event,reset);
    hold.onkeydown=event=>{if(event.key===' '||event.key==='Enter'){event.preventDefault();begin();}};
    hold.onkeyup=event=>{if(event.key===' '||event.key==='Enter')reset();};
    panelCleanup=reset;
    const [,pl,en]=speech['eleven-close'];
    panelBody.append(text(tr(pl,en),'campaignHint'),meter,hold);
    speak('eleven-close');
  }
  function speak(id){
    const [person,pl,en]=speech[id];
    lastSpeaker=person;speakingUntil=performance.now()+Math.max(5000,pl.length*65);
    heard.add(id);api.save();
    api.speak(names[person],tr(pl,en),id);
  }
  const talk = {max:'max-fuse',lucas:'lucas-power',joyceShed:'joyce-shed',will:'will-trail',mike:'mike-field',
    hopperRelay:'hopper-brief',eleven:'eleven-plan',willSafe:'will-safe',joyceEnd:'joyce-end',hopperEnd:'hopper-end'};
  function interact(){
    const entry=nearby();
    if(!entry)return;
    const {id}=entry;
    if(optional.includes(id)){
      add(id,items[id].note);
      if(items[id].note)read(id);
      return;
    }
    if(id==='radio'){tune();return;}
    if(id==='power'||id==='recorder'){puzzle(id);return;}
    if(id==='eleven'&&step===14){stabilize();return;}
    if(entry.person){
      if(id==='lucas')add('circuit',true);
      advance();speak(talk[id]);
      if(step===goals.length-1){
        api.toast(tr('Finał · możesz szukać pozostałych znajdziek','Finale · you can keep exploring for collectibles'));
      }
      return;
    }
    if(id.startsWith('relay')){
      if(Number(id.at(-1))!==relayCount+1){
        api.toast(tr('Najpierw włącz przekaźnik ','Switch on relay ')+(relayCount+1));return;
      }
      relayCount++;
      updateWorld();api.save();
      if(relayCount===3)advance();
      else api.toast(tr('Przekaźnik działa','Relay online'));
      return;
    }
    add(id,items[id].note);
    if(goals[step][1].every(key=>bag.has(key)))advance();
    if(items[id].note)read(id);
  }
  function animate(time){
    for(const {group,model,person} of Object.values(entries)){
      if(!group.visible||!model)continue;
      const dx=camera.position.x-group.position.x,dz=camera.position.z-group.position.z;
      if(Math.hypot(dx,dz)<11)group.rotation.y=Math.atan2(dx,dz);
      model.body.position.y=.008*Math.sin(time*2.9+group.position.x);
      for(const [i,arm] of model.arms.entries()){
        arm.rotation.x=Math.sin(time*3+i*1.6)*(person===lastSpeaker&&performance.now()<speakingUntil?.14:.035);
      }
    }
  }
  return {load,snapshot,legacyStage,nav,actionLabel,interact,inventory,close,animate,
    repaired:()=>step>=5, anomalyOpen:()=>step>=7&&step<=14, finished:()=>step===goals.length-1,
    optionalPoints:()=>optional.filter(id=>!bag.has(id)).map(id=>entries[id].position),
    markers:()=>{const active=activeEntries();return (step===13?active.slice(0,1):active).map(entry=>entry.position);}};
};
