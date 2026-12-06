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
    willNote: {note:true, title:I('Notatka Willa','Will’s note'), body:I('Alex, jeśli radio zacznie nadawać samo, sprawdź rejestrator. Trzy nagrane impulsy nachodzą na siebie. Mike mówi, że pod nimi jest jeszcze jeden sygnał. Żeby go odsłonić, odtwórz je tak: 3 → 1 → 2.\n\nZnaczniki leżą przy kamieniach na ścieżce. Weź wszystkie trzy.\n\n— Will','Alex, if the radio starts transmitting on its own, check the recorder. The three recorded bursts overlap. Mike says there’s another signal underneath. To uncover it, play them in this order: 3 → 1 → 2.\n\nThe markers are by the stones along the trail. Take all three.\n\n— Will')},
    circuit: {note:true,title:I('Schemat Lucasa','Lucas’s circuit diagram'),body:I('Dwie wkładki na dole, trzy obwody u góry. Kolejność uruchamiania: NIEBIESKI → ŻÓŁTY → CZERWONY.\n\n— Lucas','Two fuses at the bottom, three circuits at the top. Startup order: BLUE → YELLOW → RED.\n\n— Lucas')},
    markerA:{title:I('Znacznik polowy 1','Field marker 1'),body:I('Pierwszy przenośny znacznik Willa.','Will’s first portable marker.')},
    markerB:{title:I('Znacznik polowy 2','Field marker 2'),body:I('Drugi przenośny znacznik Willa.','Will’s second portable marker.')},
    markerC:{title:I('Znacznik polowy 3','Field marker 3'),body:I('Trzeci przenośny znacznik Willa.','Will’s third portable marker.')},
    masterTape:{title:I('Taśma 23:17','Tape 23:17'),body:I('Po rozdzieleniu impulsów słychać czwartą ścieżkę. Na jej końcu ktoś powtarza numer 071.','Separating the bursts reveals a fourth track. Someone repeats number 071 at the end.')},
    finalLetter:{note:true,title:I('Koperta od Joyce','Joyce’s envelope'),body:I('Na zdjęciu widać polanę i trzy ustawione przekaźniki. Na odwrocie widnieje godzina 22:41, ta sama, o której przestały działać zegary.\n\nZdjęcie powstało przed pierwszą rozmową Alexa z Mikiem. Ktoś wiedział, którędy pójdziemy.','The photograph shows the clearing and three relays in place. The back is marked 10:41 PM, the time the clocks stopped.\n\nIt was taken before Alex first spoke to Mike. Someone knew where we were going.')},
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
    "mike-call":["mike", "Alex, wreszcie cię słyszę. Kiedy zgasło światło, radio odtworzyło mój głos, zanim zdążyłem nacisnąć nadawanie. Max i Lucas są przy stacji. Pomóż im przywrócić prąd. Wtedy sprawdzimy, czy echo zniknie.", "Alex, I can finally hear you. When the lights went out, the radio replayed my voice before I even pressed transmit. Max and Lucas are at the station. Help them restore power. Then we can see if the echo goes away."],
    "max-fuse":["max", "Otworzyłam szafkę i znalazłam puste gniazda. Jeden bezpiecznik jest przy ciężarówce, drugi przy skrzynce z narzędziami. Weź oba, a ja zostanę tu, żeby nikogo nie dopuścić do przewodów.", "I opened the cabinet and found empty sockets. One fuse is by the truck and the other is by the toolbox. Get both. I’ll stay here to keep people away from the wires."],
    "lucas-power":["lucas", "Masz oba? Dobra. Odtworzyłem kolejność ze schematu: niebieski, żółty, czerwony. Po uruchomieniu sprawdź radio. Jeśli dalej będzie szumiało, to nie przez brak prądu.", "Got both? Good. I worked out the order from the diagram: blue, yellow, red. Check the radio after you bring the power back. If it’s still hissing, the blackout wasn’t the cause."],
    "joyce-shed":["joyce", "Światła wróciły, ale Will wciąż słyszy to samo echo. Rozpoznał je jeszcze w domu i poszedł sprawdzić starą linię w lesie. Zostawił ci notatkę na stole. Przeczytaj ją, proszę, i znajdź go na ścieżce.", "The lights are back, but Will can still hear the echo. He recognized it at home and went to check the old line in the woods. He left you a note on the table. Read it, please, and find him on the trail."],
    "will-trail":["will", "Głos Mike’a wrócił z polany, ale na nagraniu jest jeszcze coś pod spodem. Wbiłem trzy znaczniki tam, gdzie echo brzmiało najmocniej. Zabierz je. Możemy na nich zamontować przekaźniki i sprawdzić każdy punkt osobno.", "Mike’s voice came back from the clearing, but there’s something else underneath it on the tape. I put three markers where the echo sounded strongest. Bring them. We can mount relays on them and check each point."],
    "mike-field":["mike", "Taśma jest gotowa. Impulsy nałożyły się na siebie. Odtwórz je w kolejności z notatki Willa, żeby odsłonić czwartą ścieżkę. Jeśli jest tam nazwa urządzenia, Hopper będzie wiedział, do czego służyło.", "The tape is ready. The pulses overlapped. Play them in the order from Will’s note to uncover the fourth track. If there’s a device name on it, Hopper will know what it was for."],
    "hopper-brief":["hopper", "Zero siedem jeden. To oznaczenie starego nadajnika laboratorium. Biegnie od stacji prosto pod polanę. Odłączyłem go, ale odpowiedź wciąż wraca. Weź przekaźniki. Nastka spróbuje domknąć szczelinę, kiedy odetniecie echo z trzech stron.", "Zero seven one. That’s the old lab transmitter’s number. Its line runs from the station under the clearing. I disconnected it, but the answer still comes back. Take the relays. Eleven will try to close the opening once you cut the echo from three sides."],
    "eleven-plan":["eleven", "To, co jest po drugiej stronie, powtarza wszystko, co usłyszy. Każde echo wzmacnia następne. Włącz przekaźniki w kolejności od jednego do trzech. Wtedy wróć do mnie i utrzymaj stałą częstotliwość.", "Whatever is on the other side repeats everything it hears. Each echo makes the next one stronger. Turn on the relays in order, from one to three. Then come back and hold the frequency steady."],
    "eleven-close":["eleven", "Pierwszy impuls zgasł. Jeszcze chwilę, Alex. Nie puszczaj. Już jest ciszej.", "The first pulse is gone. A little longer, Alex. Keep holding it. It’s getting quieter."],
    "will-safe":["will", "Teraz nic nie słyszę. Chyba naprawdę ją zamknęliśmy. Wracajmy do warsztatu. Chcę, żeby mama usłyszała to ode mnie.", "I can’t hear anything now. I think we really closed it. Let’s get back to the workshop. I want Mom to hear it from me."],
    "joyce-end":["joyce", "Dobrze, że wróciliście. Ktoś wsunął kopertę pod drzwi, kiedy nas nie było. Na zdjęciu z polany widać wszystkie trzy przekaźniki. Na odwrocie jest godzina, o której pierwszy raz zgasło światło.", "I’m glad you’re back. Someone slipped an envelope under the door while we were gone. The photo shows all three relays in the clearing. The time written on the back is when the lights first went out."],
    "hopper-end":["hopper", "Szczelina jest zamknięta. Stacja działa, Will jest w domu. Tego nam nikt nie zabierze. Ale fotograf wiedział, co zrobimy, zanim to zrobiliśmy. Zostaw zdjęcie u mnie. Rano sprawdzę, kto miał dostęp do nadajnika.", "The opening is closed. The station is running, and Will is home. No one can take that away from us. But whoever took that photo knew what we would do before we did it. Leave it with me. In the morning I’ll check who had access to the transmitter."]
  };

  const leads = [
    I('Mike próbuje przebić się przez szum po awarii.','Mike is trying to get through after the blackout.'),
    I('Radio powtórzyło głos Mike’a, zanim zaczął nadawać.','The radio replayed Mike’s voice before he spoke.'),
    I('Bez dwóch wkładek stacja nie przywróci zasilania.','The station needs both fuses to restore power.'),
    I('Lucas ma instrukcję bezpiecznego rozruchu.','Lucas has the startup instructions.'),
    I('Sprawdź, czy sygnał zniknie po powrocie prądu.','Find out whether restoring power silences the signal.'),
    I('Prąd wrócił. Echo nadal słychać.','Power is back. The echo is still there.'),
    I('Will zostawił wskazówki do odsłuchania taśmy.','Will left instructions for recovering the tape.'),
    I('Will śledzi sygnał poza miastem.','Will is tracking the signal outside town.'),
    I('Znaczniki pokazują, gdzie echo jest najsilniejsze.','The markers show where the echo is strongest.'),
    I('Mike nagrał echo do porównania z głosem z radia.','Mike recorded the echo to compare it to the radio voice.'),
    I('Impulsy zasłaniają ścieżkę z oznaczeniem urządzenia.','The bursts are masking a track with a device number.'),
    I('Oznaczenie 071 prowadzi do starego sprzętu w lesie.','Number 071 leads to old equipment in the woods.'),
    I('Szczelina powtarza sygnał. Nastka spróbuje go zatrzymać.','The opening repeats the signal. Eleven will try to stop it.'),
    I('Trzy przekaźniki odetną kolejne drogi powrotu echa.','Three relays will cut off the routes the echo uses.'),
    I('Utrzymaj częstotliwość, aż Nastka domknie szczelinę.','Hold the frequency until Eleven seals the opening.'),
    I('Echo ucichło. Dowiedz się, czy Will nadal je słyszy.','The echo stopped. Ask Will whether he can still hear it.'),
    I('Joyce czeka na wiadomość, że Will jest bezpieczny.','Joyce is waiting to hear that Will is safe.'),
    I('Zdjęcie w kopercie wskazuje na kogoś, kto obserwował polanę.','The photo suggests someone was watching the clearing.'),
    I('Pokaż Hopperowi zdjęcie z godziny pierwszej awarii.','Show Hopper the photograph marked with the time of the blackout.'),
    I('Szczelina jest zamknięta. Nadal możesz szukać znajdziek.','The opening is sealed. You can still look for collectibles.')
  ];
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
  // Rounded, articulated silhouettes and individual period-inspired costumes.
  const characterSphere=new T.SphereGeometry(1,28,20);
  const characterCapsule=new T.CapsuleGeometry(1,1,6,16);
  const characterTorso=new T.LatheGeometry([
    new T.Vector2(0,0),new T.Vector2(.116,0),new T.Vector2(.153,.04),new T.Vector2(.173,.15),
    new T.Vector2(.184,.28),new T.Vector2(.177,.37),new T.Vector2(.145,.435),new T.Vector2(.076,.455),new T.Vector2(0,.455)],24);
  const costumes={
    max:{top:0x9b443d,trim:0xf0b787,eyes:0x557c70,hair:'long',shoes:0x936a50},
    mike:{top:0x607d8b,trim:0xe1d6b4,eyes:0x5c4c3a,hair:'waves',shoes:0x405261},
    lucas:{top:0x857451,trim:0xb8a176,eyes:0x47372d,hair:'curls',shoes:0x78694e},
    joyce:{top:0x63745b,trim:0x9f9e84,eyes:0x675341,hair:'bob',shoes:0x554539},
    will:{top:0x99715b,trim:0xd9c499,eyes:0x655749,hair:'bowl',shoes:0x655a4d},
    eleven:{top:0x7d7492,trim:0xd9bfa0,eyes:0x65513e,hair:'bob',shoes:0x80694d},
    hopper:{top:0x8c7953,trim:0x5e624c,eyes:0x686b55,hair:'short',shoes:0x3c3935}
  };
  function avatar(key,group){
    const [skin,hair,shirt,pants,scale]=profiles[key],style=costumes[key];
    const face=mat(skin,.79),locks=mat(hair,.89),limb=mat(style.top,.93),denim=mat(pants,.95),trim=mat(style.trim,.88),boot=mat(style.shoes,.8);
    const body=new T.Group();group.add(body);body.scale.setScalar(scale);
    const oval=(p,m,x,y,z,a,b,c)=>mesh(characterSphere,m,x,y,z,a,b,c,p);
    const capsule=(p,m,x,y,z,a,b,c)=>mesh(characterCapsule,m,x,y,z,a,b/3,c,p);
    const segment=(p,m,a,b,rx,rz)=>{let v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v),mid=v.add(w).multiplyScalar(.5);let o=capsule(p,m,mid.x,mid.y,mid.z,rx,d.length()+rx,rz);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o};
    const torso=mesh(characterTorso,limb,0,.79,0,key==='hopper'?1.18:1,1.05,.73,body);
    oval(body,denim,0,.79,0,.153,.104,.112);
    const arms=[],legs=[];
    for(const side of [-1,1]){
      const leg=new T.Group();leg.position.set(side*.086,.78,0);body.add(leg);legs.push(leg);
      segment(leg,denim,[0,-.015,0],[side*.012,-.32,.006],.075,.081);
      segment(leg,denim,[side*.012,-.32,.006],[side*.015,-.65,.002],.061,.067);
      oval(leg,boot,side*.015,-.706,.039,.079,.065,.132);
      oval(leg,mat(0xb1a99a),side*.015,-.747,.039,.08,.019,.132);
      for(let k=0;k<3;k++)oval(leg,trim,side*.015,-.675,.075+k*.021,.041,.007,.006);
      const arm=new T.Group();arm.position.set(side*.185,1.22,0);arm.rotation.z=side*.19;body.add(arm);
      segment(arm,limb,[0,0,0],[side*.015,-.19,0],.065,.071);
      const elbow=new T.Group();elbow.position.set(side*.015,-.19,0);arm.add(elbow);
      segment(elbow,limb,[0,0,0],[0,-.145,.015],.051,.055);
      oval(elbow,trim,0,-.145,.015,.054,.024,.056);
      oval(elbow,face,0,-.208,.024,.042,.063,.029);
      oval(elbow,face,-side*.033,-.193,.049,.015,.031,.017);
      arms.push(arm);arm.userData.elbow=elbow;
    }
    const head=new T.Group();head.position.set(0,1.435,0);body.add(head);
    capsule(body,face,0,1.305,0,.067,.157,.065);
    oval(head,face,0,.078,.007,.129,.167,.119);
    oval(head,face,0,.003,.026,.097,.083,.101);
    oval(head,face,0,.053,.118,.023,.039,.034);
    const browMat=mat(hair,.86),eyeWhite=mat(0xe9ddd2),iris=mat(style.eyes,.51),pupil=mat(0x1d1b19,.5);
    for(const side of [-1,1]){
      oval(head,face,side*.127,.061,.003,.025,.039,.024);
      oval(head,eyeWhite,side*.048,.087,.110,.030,.015,.017);
      oval(head,iris,side*.048,.087,.125,.012,.013,.008);
      oval(head,pupil,side*.048,.087,.132,.006,.009,.004);
      const brow=oval(head,browMat,side*.048,.115,.111,.030,.007,.010);brow.rotation.z=side*.10;
    }
    const mouth=oval(head,mat(0x805448,.9),0,-.006,.106,.034,.006,.007);
    oval(head,locks,0,.177,-.022,.137,.089,.126);
    if(style.hair==='long'||style.hair==='bob'){
      for(const side of [-1,1])for(let i=0;i<5;i++){
        const lock=oval(head,locks,side*(.096+i*.005),.06-i*.012,-.057-i*.004,.040,style.hair==='long'?.17:.105,.072);lock.rotation.z=side*(.14+i*.03);
      }
      oval(head,locks,0,.015,-.104,.117,style.hair==='long'?.143:.087,.042);
      const fringe=oval(head,locks,-.047,.17,.073,.092,.047,.048);fringe.rotation.z=.31;
    }else if(style.hair==='curls'){
      for(let i=0;i<13;i++){let a=i*2.399;oval(head,locks,Math.cos(a)*.098,.177+(i%3)*.016,Math.sin(a)*.086,.047,.049,.047)}
    }else{
      for(let i=0;i<7;i++){const bang=oval(head,locks,-.093+i*.028,.151+(i%2)*.012,.077,.034,style.hair==='bowl'?.048:.038,.045);bang.rotation.z=style.hair==='waves'?.35:0}
    }
    // Costume-specific seams, collar, pockets and layered fabric.
    for(const side of [-1,1]){
      const collar=oval(body,trim,side*.050,1.23,.092,.054,.033,.020);collar.rotation.z=side*.42;
      if(key==='max'||key==='mike'||key==='joyce')oval(body,trim,side*.094,1.02,.119,.047,.013,.011);
    }
    if(key==='will'||key==='eleven'||key==='max'){
      for(let i=0;i<3;i++){const stripe=oval(body,i===1?trim:mat(0xd0b7a0),0,.95+i*.065,.124,.136,.013,.016);stripe.rotation.z=key==='eleven'?.11:0}
    }else{
      box(0,1.035,.13,.012,.28,.009,trim,body);
      for(let i=0;i<4;i++)oval(body,mat(0x4c4942),0,.92+i*.071,.142,.009,.009,.006);
    }
    if(key==='hopper'){
      cyl(0,.219,-.007,.164,.023,limb,head);oval(head,limb,0,.264,-.014,.115,.058,.103);
      oval(body,mat(0xc9ae62,.48),-.091,1.143,.136,.023,.030,.010);
      oval(head,locks,0,.019,.12,.038,.012,.009);
      oval(body,mat(0x3b342a),0,.812,0,.153,.037,.119);
    }
    return {body,arms,legs,head,mouth};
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
    const position=safePoint(id==='finalLetter'?[-10.60,21.82]:p);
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
    updateWorld();api.sync();api.save();api.missionCue?.(step,localized(goals[step][0]));
    if(step===7)api.chapter(tr('ROZDZIAŁ DRUGI','CHAPTER TWO'),tr('Druga strona sygnału','The Other Side of the Signal'));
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
      reason:localized(leads[step]),
      chapter:step<7?tr('1 / ZAGINIONA CZĘSTOTLIWOŚĆ','1 / THE LOST FREQUENCY'):tr('2 / DRUGA STRONA SYGNAŁU','2 / THE OTHER SIDE OF THE SIGNAL'),
      collected:optional.filter(id=>bag.has(id)).length
    };
  }
  function nearby(active=activeEntries()){
    const candidates=[...active,...optional.filter(id=>!bag.has(id)).map(id=>entries[id])];
    const reachable=candidates.filter(entry=>{const [x,z]=entry.position;return Math.hypot(camera.position.x-x,camera.position.z-z)<2.1&&(!api.clearInteraction||api.clearInteraction(camera.position.x,camera.position.z,x,z));});
    const found=nearest(reachable);return found?found.entry:null;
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
    api.fx(items[id].note?'note':'pickup');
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
    mode=nextMode;api.fx('ui');paper.classList.toggle('paper',mode==='note');
    panelTitle.textContent=title;panelBody.replaceChildren();panelBody.scrollTop=0;
    closeButton.textContent=tr('Wróć do gry','Return to game');
    closeButton.focus({preventScroll:true});
  }
  function close(){
    if(!mode)return;
    panelCleanup?.();panelCleanup=null;mode='';
    panel.classList.add('hide');api.freeze(false);api.fx('ui');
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
    panelBody.append(button(tr('Sprawa 071','Case 071'),caseFile));
    if(heard.size)panelBody.append(button(tr('Odebrane rozmowy','Received conversations'),archive));
    for(const id of bag)panelBody.append(button((items[id].note?'▤  ':'◆  ')+localized(items[id].title),()=>read(id,true)));
  }
  function caseFile(){
    open('case',tr('Sprawa 071','Case 071'));
    const findings=[
      tr('Na ulicy stanęły zegary i zgasły światła. Mike usłyszał w radiu własny głos, zanim zaczął mówić.','The street clocks stopped and the power went out. Mike heard his own voice on the radio before he spoke.'),
      tr('Naprawiliśmy stację, ale echo wracało. Awaria zasilania była skutkiem sygnału.','We repaired the station, but the echo persisted. The blackout was an effect of the signal.'),
      tr('Czwarta ścieżka taśmy zawiera numer 071, oznaczenie nadajnika starego laboratorium. Jego linia biegnie pod polaną.','The fourth track carries number 071, the ID of an old lab transmitter. Its line runs beneath the clearing.'),
      tr('Przekaźniki odcięły echo i Nastka zamknęła szczelinę. Will jest bezpieczny.','The relays cut off the echo and Eleven sealed the opening. Will is safe.'),
      tr('Zdjęcie oznaczone godziną pierwszej awarii pokazuje przekaźniki, zanim je zamontowaliśmy. Hopper sprawdza, kto znał trasę nadajnika.','A photo marked with the time of the first outage shows the relays before we installed them. Hopper is looking into who knew the transmitter route.')
    ];
    const thresholds=[0,5,11,15,18];
    for(const [index,entry] of findings.entries()){
      if(step>=thresholds[index])panelBody.append(text(entry,'documentText'));
    }
    panelBody.append(button(tr('Wróć do ekwipunku','Back to inventory'),inventory));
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
    const confirm=button(tr('Odbierz transmisję','Receive transmission'),()=>{api.fx('radio');close();advance();speak('mike-call');});
    function update(){
      const value=Number(dial.value);
      label.textContent=tr('Kanał ','Channel ')+value;
      meter.value=Math.max(0,6-Math.abs(7-value));
      confirm.disabled=value!==7;
    }
    dial.oninput=()=>{update();api.fx('tune',Number(dial.value));};update();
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
        if(!isPower)api.fx('playback',index);
        if(sequence[position]!==index){
          api.fx('fault');
          position=0;update();
          feedback.textContent=tr('Kolejność zresetowana. Spróbuj jeszcze raz.','Order reset. Try again.');
          return;
        }
        if(isPower)api.fx('switch');
        position++;update();feedback.textContent='';
        if(position===sequence.length){
          close();api.fx('success');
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
        close();advance();api.fx('portal');api.toast(tr('Szczelina zamknięta · echo ucichło','Opening sealed · the echo has stopped'));return;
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
      advance();speak(talk[id]);api.focusPerson?.(entry.group.position);
      if(step===goals.length-1){
        api.fx('finale');
        api.toast(tr('Sprawa 071 · podsumowanie w ekwipunku','Case 071 · summary in your inventory'));
      }
      return;
    }
    if(id.startsWith('relay')){
      if(Number(id.at(-1))!==relayCount+1){
        api.fx('fault');
        api.toast(tr('Najpierw włącz przekaźnik ','Switch on relay ')+(relayCount+1));return;
      }
      relayCount++;api.fx('relay');api.missionCue?.(13,tr('PRZEKAŹNIK '+relayCount+'/3','RELAY '+relayCount+'/3'));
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
      const dx=camera.position.x-group.position.x,dz=camera.position.z-group.position.z,d=Math.hypot(dx,dz);
      if(d<11){let angle=Math.atan2(dx,dz)-group.rotation.y;group.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*.065}
      const talking=person===lastSpeaker&&performance.now()<speakingUntil;
      const f=time*2.8+group.position.x;
      model.body.position.y=.006*Math.sin(f);
      model.body.rotation.z=.012*Math.sin(f*.56);
      model.head.rotation.x=talking?.025+.045*Math.sin(f*1.6):.016*Math.sin(f*.52);
      model.head.rotation.y=.035*Math.sin(f*.6);
      model.mouth.scale.y=.006*(talking?1.1+1.6*Math.abs(Math.sin(time*16)):1);
      for(const [i,arm] of model.arms.entries()){
        arm.rotation.x+=( (talking?-.18-.16*Math.sin(f*1.5+i):.035*Math.sin(f+i))-arm.rotation.x)*.09;
        arm.rotation.z+=( (i===0?-1:1)*(talking?.26+.07*Math.sin(f):.17)-arm.rotation.z)*.09;
        arm.userData.elbow.rotation.x=talking?-.35-.20*Math.sin(f+i):-.045;
      }
    }
  }

  return {load,snapshot,legacyStage,nav,actionLabel,interact,inventory,close,animate,
    soundPhase:()=>step<5?1:step<12?2:step<15?3:4,
    repaired:()=>step>=5, anomalyOpen:()=>step>=7&&step<=14, finished:()=>step===goals.length-1,
    optionalPoints:()=>optional.filter(id=>!bag.has(id)).map(id=>entries[id].position),
    markers:()=>{const active=activeEntries();return (step===13?active.slice(0,1):active).map(entry=>entry.position);}};
};
