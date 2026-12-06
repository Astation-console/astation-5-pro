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
    operatorTape:{note:true,title:I('Archiwum 181 · Operator nocny','Archive 181 · Night Operator'),body:I('Odebrano o 22:41. Znacznik nadania: 23:17. Na końcu taśmy wydrukowano: SEKTOR 164 / SZAFKA PRZY SYRENIE.','Received at 10:41 PM. Transmitted at 11:17 PM. The end of the tape is stamped: SECTOR 164 / CABINET BY THE SIREN.')},
    fieldTape:{note:true,title:I('Archiwum 181 · Druga strona taśmy','Archive 181 · Side B'),body:I('Operator nie uciekł z przepompowni. Przeniósł swój nadajnik do warsztatu i puścił ostrzeżenie wstecz. Godzina 22:41 to moment, w którym Alex odebrał wiadomość.','The operator never fled the pumping station. He moved the transmitter to the workshop and sent his warning back in time. Alex picked up the message at 10:41 PM.')},
    stoppedClock:{note:true,title:I('Zegar 22:41','Clock 10:41 PM'),body:I('Zegar uliczny zatrzymał się o 22:41. Lampy już działają, a wskazówki nadal stoją. To nie zwykła awaria.','The street clock stopped at 10:41 PM. The lights work again, but its hands have not moved. This was no ordinary outage.')},
    relayLog:{note:true,title:I('Dziennik nadajnika 071','Transmitter 071 log'),body:I('071 — próba zakończona przed uruchomieniem. Zapis odebrano o 22:41, wysłano o 23:17. Źródło: polana. Ktoś odbierał odpowiedzi, zanim nadano pytania.','071 — test completed before startup. Received at 10:41 PM, transmitted at 11:17 PM. Source: clearing. Someone received replies before sending the questions.')},
    silentReceiver:{title:I('Odczyt po zamknięciu','Post-closure reading'),body:I('Sygnał 071 zniknął. Pozostał pojedynczy impuls z kierunku miasta. Nie pochodzi z polany.','Signal 071 is gone. A single pulse remains from the direction of town. It is not coming from the clearing.')},
    signalTrace:{title:I('Zapis anomalii','Anomaly reading'),body:I('Lampy znów świecą, ale przenośny odbiornik pokazuje powtarzający się impuls. Coś zakłóca radio niezależnie od awarii prądu. Ślad prowadzi w stronę lasu.','The lights are back, but the portable receiver still detects a repeating pulse. Something is interfering independently of the blackout. The trail leads toward the woods.')},
    fuseA: {title:I('Bezpiecznik z ciężarówki','Truck fuse'), body:I('Cała wkładka ceramiczna. Powinna pasować do szafki stacji.','The ceramic insert is intact. It should fit the power cabinet.')},
    fuseB: {title:I('Bezpiecznik ze skrzynki','Toolbox fuse'), body:I('Zapasowa wkładka do drugiego gniazda w szafce zasilania.','Spare insert for the second slot in the power cabinet.')},
    willNote: {note:true, title:I('Notatka Willa','Will’s note'), body:I('Alex, jeśli radio zacznie nadawać samo, sprawdź rejestrator. Trzy nagrane impulsy nachodzą na siebie. Mike mówi, że pod nimi jest jeszcze jeden sygnał. Żeby go odsłonić, odtwórz je tak: 3 → 1 → 2.\n\nZnaczniki leżą przy kamieniach na ścieżce. Weź wszystkie trzy.\n\n— Will','Alex, if the radio starts transmitting on its own, check the recorder. The three recorded bursts overlap. Mike says there’s another signal underneath. To uncover it, play them in this order: 3 → 1 → 2.\n\nThe markers are by the stones along the trail. Take all three.\n\n— Will')},
    circuit: {note:true,title:I('Schemat Lucasa','Lucas’s circuit diagram'),body:I('Dwie wkładki na dole, trzy obwody u góry. Kolejność uruchamiania: NIEBIESKI → ŻÓŁTY → CZERWONY.\n\n— Lucas','Two fuses at the bottom, three circuits at the top. Startup order: BLUE → YELLOW → RED.\n\n— Lucas')},
    markerA:{title:I('Znacznik polowy 1','Field marker 1'),body:I('Pierwszy przenośny znacznik Willa.','Will’s first portable marker.')},
    markerB:{title:I('Znacznik polowy 2','Field marker 2'),body:I('Drugi przenośny znacznik Willa.','Will’s second portable marker.')},
    markerC:{title:I('Znacznik polowy 3','Field marker 3'),body:I('Trzeci przenośny znacznik Willa.','Will’s third portable marker.')},
    masterTape:{title:I('Taśma 23:17','Tape 23:17'),body:I('Po rozdzieleniu impulsów słychać czwartą ścieżkę. Na jej końcu ktoś powtarza numer 071.','Separating the bursts reveals a fourth track. Someone repeats number 071 at the end.')},
    finalLetter:{note:true,title:I('Koperta od Joyce','Joyce’s envelope'),body:I('Na zdjęciu widać polanę i trzy ustawione przekaźniki. Na odwrocie widnieje godzina 22:41, ta sama, o której przestały działać zegary.\n\nZdjęcie powstało przed pierwszą rozmową Alexa z Mikiem. Ktoś wiedział, którędy pójdziemy.','The photograph shows the clearing and three relays in place. The back is marked 10:41 PM, the time the clocks stopped.\n\nIt was taken before Alex first spoke to Mike. Someone knew where we were going.')},
    frequency:{note:true,title:I('Dziennik radioamatora','Radio log'),body:I('22:39 — lokalna muzyka.\n22:41 — szum na kanale 7.\n22:45 — trzy impulsy.\n\nNa marginesie: 11 / 8 / 1 · zapisywać każdy kanał osobno.\n\nDo sprawdzenia: czy radio odpowiada również po odłączeniu anteny?','10:39 PM — local music.\n10:41 PM — static on channel 7.\n10:45 PM — three bursts.\n\nIn the margin: 11 / 8 / 1 · log each channel individually.\n\nDoes the radio still answer when the antenna is disconnected?')},
    postcard:{note:true,title:I('Pocztówka z Hawkins','Hawkins postcard'),body:I('Pozdrowienia z Hawkins! Na odwrocie ktoś dopisał: „Jeśli znów zgaśnie światło, patrz na wschodnią stronę ulicy”.','Greetings from Hawkins! Someone added a line on the back: “If the lights go out again, watch the east side of the street.”')},
    arcade:{title:I('Żeton z salonu gier','Arcade token'),body:I('Mosiężny żeton miejscowego salonu. Ktoś wyrył na nim małą błyskawicę.','A brass token from the local arcade with a small lightning bolt scratched into it.')},
    map:{note:true,title:I('Mapa ścieżek Max','Max’s trail map'),body:I('Skrót z ulicy do szopy zaczyna się przy skrzyżowaniu. Od szopy można obejść mokradło zachodnią ścieżką.\n\n— Max','The shortcut from the street to the shed starts at the junction. From the shed, take the west trail around the marsh.\n\n— Max')},
    photo:{title:I('Zdjęcie nadajnika','Relay photograph'),body:I('Na zdjęciu widać starszą wersję nadajnika. Obok numeru 071 jest ręcznie dopisana litera W.','The picture shows an older relay. Someone wrote a W next to the number 071.')},
    key:{title:I('Zapasowy klucz','Spare key'),body:I('Na przywieszce widnieje „Warsztat”. Ktoś schował klucz daleko od drzwi, które otwiera.','The tag reads “Workshop.” Someone hid the key far from the door it opens.')},
    mixtape:{title:I('Kaseta Max','Max’s mixtape'),body:I('Ręcznie opisana kaseta. Na stronie B widnieje napis „na drogę do domu”.','A handwritten cassette. Side B is labelled “for the way home.”')},
    dispatch:{note:true,title:I('Zapis dyżurnego','Dispatch log'),body:I('Zgłoszenie 071: sześć domów bez światła. Na miejscu stwierdzono zasilanie.\n\nDopisek: wszystkie zegary zatrzymały się na 22:41.','Call 071: six houses without lights. Power was confirmed on site.\n\nAddendum: every clock stopped at 10:41 PM.')}
  };
  const names = {operator:'Operator 181',mike:'Mike',max:'Max',lucas:'Lucas',joyce:'Joyce',will:'Will',eleven:'Nastka / Eleven',hopper:'Hopper'};
  const speech = {
    'operator-181':['operator','Tutaj operator sto osiemdziesiąt jeden. Jeśli słyszysz ten zapis, radio odbiera z wyprzedzeniem. Zanotuj godzinę: dwudziesta druga czterdzieści jeden. I zostaw włączone światło.','This is Operator One Eight One. If you can hear this, the radio is receiving ahead of time. Write down the time: 10:41 PM. And leave the light on.'],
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
    radio:api.shopPoint?api.shopPoint(.45,1.20):[-10.95,22.0],max:[11.65,-5.85],fuseA:[14.65,-1.98],fuseB:[15.1,-5.7],lucas:[9.9,-6.65],power:locations.power,
    joyceShed:[-21.1,-24.4],willNote:[-20.10,-25.32],will:[-15.35,-29.3],
    markerA:[-16.7,-32.8],markerB:[-9.4,-36.75],markerC:[-3.85,-40.6],mike:[12.1,-35.6],recorder:[10.4,-35.65],
    hopperRelay:[-11.17,-29.55],eleven:[1.22,-42.35],relay1:[4.6,-40.65],relay2:[-4.9,-41.0],relay3:[.15,-47.1],
    willSafe:[-1.6,-40.1],joyceEnd:api.shopPoint?api.shopPoint(-1.2,1.85):[-12.6,22.65],finalLetter:api.shopPoint?api.shopPoint(.80,.18):[-10.60,20.98],hopperEnd:api.shopPoint?api.shopPoint(2.17,2.82):[-9.23,23.62],
    frequency:api.shopPoint?api.shopPoint(-1.4,2.30):[-12.8,23.1],postcard:[-9.65,33.05],arcade:[-16.65,4.72],map:[-11,-21.5],photo:[-13.25,-31.2],
    key:[-15.65,-9.68],mixtape:[7.6,-38.9],dispatch:[14.2,-6.85],signalTrace:[12.2,-5.15],stoppedClock:[7.55,-12.1],relayLog:[-8.5,-30.2],silentReceiver:[-5.5,-38.5]
  };
  const entries = {}, actors = new Map();
  const bag = new Set();
  const heard = new Set();
  let step = 0, relayCount = 0, mode = '', panelCleanup = null, lastSpeaker = '', speakingUntil = 0, pendingConversation=null, lastAnimTime=null;

  function safePoint(point,check=pass) {
    if (check(...point)) return point;
    for (const radius of [.45,.9,1.35,1.8,2.25,2.7]) {
      for (let i=0;i<12;i++){
        const angle=i*Math.PI/6;
        const candidate=[point[0]+radius*Math.cos(angle),point[1]+radius*Math.sin(angle)];
        if(check(...candidate))return candidate;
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
  const actorSphere=new T.SphereGeometry(1,14,10);
  function skinRings(rows,segments=40,warp=null,keepRows=false){
    const refined=[];const subdivisions=keepRows?3:2;const interp=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
    for(let i=0;i<rows.length-1;i++){const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(rows.length-1,i+2)];
      for(let k=0;k<subdivisions;k++){let t=k/subdivisions;refined.push([b[0]+(c[0]-b[0])*t,Math.max(.0005,interp(a[1],b[1],c[1],d[1],t)),Math.max(.0005,interp(a[2],b[2],c[2],d[2],t)),interp(a[3]||0,b[3]||0,c[3]||0,d[3]||0,t),interp(a[4]||0,b[4]||0,c[4]||0,d[4]||0,t)])}}
    refined.push(rows.at(-1));if(keepRows)rows.splice(0,rows.length,...refined);else rows=refined;
    const p=[],uv=[],idx=[];
    for(let i=0;i<rows.length;i++){const [y,rx,rz,zc=0,xc=0]=rows[i];for(let k=0;k<=segments;k++){let a=k/segments*Math.PI*2,x=xc+rx*Math.sin(a),z=zc+rz*Math.cos(a);if(warp)z+=warp(x,y,a);p.push(x,y,z);uv.push(k/segments,i/(rows.length-1));if(i&&k){let b=i*(segments+1)+k;idx.push(b-segments-2,b-segments-1,b-1,b-1,b-segments-1,b)}}}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
    const normals=geo.attributes.normal;for(let i=0;i<rows.length;i++){const a=i*(segments+1),b=a+segments,n=new T.Vector3(normals.getX(a)+normals.getX(b),normals.getY(a)+normals.getY(b),normals.getZ(a)+normals.getZ(b)).normalize();normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z)}normals.needsUpdate=true;return geo;
  }

  const styles={
    max:{top:0xc2a44d,accent:0x64879a,eyes:0x59716a,hair:'long',shoes:0x9b8270},
    mike:{top:0x31535c,accent:0x28464e,eyes:0x63513e,hair:'waves',shoes:0x405261},
    lucas:{top:0x934839,accent:0x8e7962,eyes:0x3c2c20,hair:'curls',shoes:0x78694e},
    joyce:{top:0x383b42,accent:0x666263,eyes:0x5d4935,hair:'bob',shoes:0x554539},
    will:{top:0xb99c75,accent:0x8b9b9f,eyes:0x635c51,hair:'bowl',shoes:0x655a4d},
    eleven:{top:0x315779,accent:0xc7b19c,eyes:0x635442,hair:'buzz',shoes:0x80694d},
    hopper:{top:0x89765a,accent:0x78664f,eyes:0x626b55,hair:'short',shoes:0x3c3935}
  };
  const avatarCloth=new Map(),avatarHair=new Map();
  function avatar(key,group){
    const [skin,hair,shirt,pants,scale]=profiles[key],style=styles[key],body=new T.Group();group.add(body);body.scale.setScalar(scale);
    const face=mat(skin,.84),locks=mat(hair,.87),fabric=new T.MeshStandardMaterial({roughness:.91}),denim=new T.MeshStandardMaterial({roughness:.95}),trim=mat(style.accent,.94),shoe=mat(style.shoes,.86),sole=mat(0xb1a79a,.94);
    // Cloth weave with character-specific colors, instead of shiny uniform plastic.
    for(const [index,m] of [fabric,denim].entries()){
      const cacheKey=key+index;
      if(!avatarCloth.has(cacheKey)){
        const cv=document.createElement('canvas');cv.width=cv.height=128;
        const c=cv.getContext('2d');c.fillStyle=new T.Color(index?pants:style.top).getStyle();c.fillRect(0,0,128,128);
        for(let y=0;y<128;y+=3){c.fillStyle='#00000012';c.fillRect(0,y,128,1);}
        if(!index&&['will','joyce'].includes(key)){
          for(let n=0;n<128;n+=16){
            c.fillStyle=key==='will'?'#d7c09d95':'#98a2a33e';c.fillRect(n,0,4,128);c.fillRect(0,n,128,4);
            c.fillStyle=key==='will'?'#566c7b65':'#161c2088';c.fillRect(n+6,0,2,128);c.fillRect(0,n+6,128,2);
          }
        }
        if(!index&&key==='mike')for(let y=6;y<128;y+=17){c.fillStyle='#162d3755';c.fillRect(0,y,128,3);}
        const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;avatarCloth.set(cacheKey,tx);
      }
      m.map=avatarCloth.get(cacheKey);
    }
    const oval=(p,m,x,y,z,rx,ry,rz)=>mesh(actorSphere,m,x,y,z,rx,ry,rz,p);
    const shape=(p,m,rows,segments=28,warp=null)=>mesh(skinRings(rows,segments,warp),m,0,0,0,1,1,1,p);
    // Continuous trouser legs and shaped shoe/sole assemblies.
    const legs=[],arms=[];
    for(const side of [-1,1]){
      const leg=new T.Group();leg.position.set(side*.086,.78,0);body.add(leg);legs.push(leg);
      shape(leg,denim,[[-.405,.058,.065,.008,side*.012],[-.34,.067,.077,.003,side*.008],[-.13,.078,.084,-.006,0],[.01,.083,.086,-.005,0],[.05,.001,.001,0,0]],28);
      const shin=new T.Group();leg.add(shin);shin.position.set(side*.012,-.365,.008);leg.userData.shin=shin;
      shape(shin,denim,[[-.335,.049,.063,0,side*.006],[-.285,.056,.067,0,side*.006],[-.155,.062,.073,.005,side*.003],[.015,.064,.071,0,0],[.045,.055,.062,0,0]],28);
      const ankle=new T.Group();shin.add(ankle);ankle.position.set(0,-.341,0);leg.userData.ankle=ankle;
      oval(ankle,shoe,side*.006,0,.027,.067,.050,.121);oval(ankle,sole,side*.006,-.039,.029,.068,.018,.122);
      for(let k=0;k<3;k++)oval(ankle,mat(0xc9c0b1),side*.006,.031,.050+k*.019,.035,.0035,.004);
    }

    const hipWidth=key==='hopper'?.167:.143;
    shape(body,denim,[[.715,.004,.004],[.74,hipWidth*.9,.100],[.80,hipWidth,.104],[.855,.128,.09],[.86,.004,.004]]);
    const w={max:.91,mike:.93,lucas:1.06,joyce:.94,will:.89,eleven:.89,hopper:1.25}[key],torsoRows=[[.82,.129*w,.089],[.86,.143*w,.094],[.99,.133*w,.092],[1.10,.145*w,.103],[1.19,.166*w,.095],[1.235,.150*w,.080],[1.26,.105,.065],[1.273,.055,.048],[1.274,.003,.003]];
    shape(body,fabric,torsoRows,40);
    // Collars and thin fabric seams instead of raised oval stripes.
    const neck=shape(body,face,[[1.24,.050,.047],[1.28,.046,.043],[1.32,.048,.045],[1.35,.055,.049],[1.37,.045,.040]]);
    for(const side of [-1,1]){
      const arm=new T.Group();arm.position.set(side*.153*w,1.208,0);arm.rotation.z=side*.16;body.add(arm);arms.push(arm);
      shape(arm,fabric,[[-.218,.044,.049,.003,side*.012],[-.17,.050,.052,0,side*.011],[-.07,.057,.060,0,side*.005],[.014,.058,.058],[.052,.035,.041],[.064,.001,.001]]);
      const elbow=new T.Group();elbow.position.set(side*.012,-.19,0);arm.add(elbow);arm.userData.elbow=elbow;
      shape(elbow,fabric,[[-.151,.036,.040,.012],[-.13,.040,.043,.012],[-.06,.044,.048,.008],[.018,.046,.048,.003],[.034,.036,.038]],24);
      shape(elbow,trim,[[-.16,.037,.041,.013],[-.142,.038,.042,.013]],24);
      oval(elbow,face,0,-.196,.017,.033,.047,.022);oval(elbow,face,-side*.024,-.183,.033,.011,.025,.013);
      // Collar flaps are thin triangular surfaces.
      const cv=new T.BufferGeometry();cv.setAttribute('position',new T.Float32BufferAttribute([0,1.253,.062,side*.098,1.235,.077,side*.045,1.168,.103],3));cv.computeVertexNormals();mesh(cv,new T.MeshStandardMaterial({color:style.accent,side:T.DoubleSide,roughness:.94}),0,0,0,1,1,1,body);
    }
    if(['eleven','lucas'].includes(key)){
      const trimRows=[[.84,.101,.098],[1.03,.092,.112],[1.17,.094,.111],[1.25,.056,.084]];
      const shirt=new T.MeshStandardMaterial({color:key==='eleven'?0xceac9f:0x39594a,roughness:.87});
      for(let i=0;i<trimRows.length-1;i++){
        const [y,rx,z]=trimRows[i], [yy,rr,zz]=trimRows[i+1];
        const positions=[-rx,y,z,rx,y,z,-rr,yy,zz,rr,yy,zz];
        const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex([0,1,2,1,3,2]);g.computeVertexNormals();
        mesh(g,shirt,0,0,0,1,1,1,body);
      }
      for(let i=0;i<5;i++){
        const isLucas=key==='lucas';
        box(0,.92+i*.055,.117,.127,.013,.004,
          mat(isLucas?(i%2?0xb88153:0xe5d6b3):0xb58d83),body);
      }
      if(key==='eleven')shape(body,shirt,[[.68,.157,.109],[.73,.143,.105],[.83,.133,.107]],26);
    }
    const buttonColor=mat(0x514132,.72);
    for(let i=0;i<(key==='mike'?2:4);i++)oval(body,buttonColor,0,1.079+i*.042,.110,.004,.004,.003);
    for(const side of [-1,1]){
      if(['hopper','lucas'].includes(key)){
        box(side*.080,1.109,.108,.073,.043,.009,fabric,body);
        box(side*.080,1.133,.113,.075,.011,.008,trim,body);
      }
      if(key==='max'||key==='lucas'){
        const strap=oval(body,mat(key==='max'?0x584632:0x64727e),side*.116,1.131,.089,.013,.087,.009);
        strap.rotation.z=side*.13;
      }
    }
    // A single shaped head: integrated bridge, nose and chin (no separate cheek balls).
    const head=new T.Group();head.position.set(0,1.446,-.004);body.add(head);
    const headRows=[[-.115,.002,.003,.012],[-.104,.038,.045,.010],[-.086,.060,.062,.005],[-.065,.073,.073,.003],[-.040,.083,.079,0],[-.013,.093,.083,0],[.020,.096,.083,-.003],[.050,.092,.084,-.007],[.080,.087,.083,-.011],[.110,.072,.071,-.014],[.133,.043,.046,-.016],[.145,.002,.003,-.017]];
    const gaussian=(x,y,cx,cy,wx,wy)=>Math.exp(-(((x-cx)/wx)**2+((y-cy)/wy)**2));
    const warp=(x,y,a)=>Math.max(0,Math.cos(a))**5*(.018*gaussian(x,y,0,.012,.014,.028)+.013*gaussian(x,y,0,.034,.014,.042)+.009*gaussian(x,y,0,-.006,.023,.013)+.005*gaussian(x,y,0,-.052,.034,.017)+.005*gaussian(Math.abs(x),y,.055,-.005,.028,.027));
    const facial={
      max:{scale:[.94,1.04,1.03],jaw:.87,cheek:1.04,eye:.041,ey:.034,nose:.92,lip:.024},
      mike:{scale:[.92,1.09,1.04],jaw:.87,cheek:.96,eye:.039,ey:.035,nose:1.05,lip:.024},
      lucas:{scale:[1.03,1.01,1.02],jaw:1.06,cheek:1.04,eye:.041,ey:.034,nose:1.08,lip:.027},
      joyce:{scale:[.94,1.05,1.02],jaw:.91,cheek:1.05,eye:.040,ey:.033,nose:1.02,lip:.023},
      will:{scale:[.98,1.01,1.01],jaw:.97,cheek:1.03,eye:.041,ey:.036,nose:.96,lip:.024},
      eleven:{scale:[.95,1.03,1.03],jaw:.89,cheek:1.02,eye:.040,ey:.032,nose:.91,lip:.023},
      hopper:{scale:[1.16,1.08,1.10],jaw:1.15,cheek:1.06,eye:.041,ey:.032,nose:1.14,lip:.027}
    }[key];const faceForm=facial.scale;
    for(const row of headRows){if(row[0]<-.045)row[1]*=facial.jaw;else if(row[0]<.025)row[1]*=facial.cheek}
    const relief=(x,y,a)=>warp(x,y,a)*facial.nose-Math.max(0,Math.cos(a))**10*.005*Math.exp(-(((Math.abs(x)-facial.eye)/.022)**2+((y-facial.ey)/.017)**2));
    const headGeometry=skinRings(headRows,56,relief,true);
    const headVertices=headGeometry.attributes.position,skinColors=[];
    const baseSkin=new T.Color(skin);
    const tint=new T.Color();
    const warmed=new T.Color(key==='lucas'?0x9b624b:0xc07b68);
    const shadow=new T.Color(key==='lucas'?0x715048:0x9d7770);
    for(let i=0;i<headVertices.count;i++){
      const x=headVertices.getX(i),y=headVertices.getY(i),z=headVertices.getZ(i);
      const forward=T.MathUtils.smoothstep(z,.024,.094);
      const warmth=forward*(gaussian(Math.abs(x),y,.060,-.012,.025,.026)*.16+gaussian(x,y,0,.013,.024,.030)*.08);
      const underEye=forward*gaussian(Math.abs(x),y,facial.eye,facial.ey-.011,.023,.012)*.13;
      const beard=key==='hopper'?forward*gaussian(x,y,0,-.079,.077,.028)*.31:0;
      const freckle=key==='max'&&y>-.028&&y<.025&&(Math.sin(x*1340)*Math.cos(y*920)>.83)?.17:0;
      tint.copy(baseSkin).lerp(warmed,warmth).lerp(shadow,underEye+beard+freckle*forward);
      skinColors.push(tint.r,tint.g,tint.b);
    }
    headGeometry.setAttribute('color',new T.Float32BufferAttribute(skinColors,3));
    mesh(headGeometry,new T.MeshStandardMaterial({roughness:.80,vertexColors:true}),0,0,0,1,1,1,head);
    // Place facial details on the actual curved surface rather than a fixed depth.
    function front(x,y){let i=0;while(i<headRows.length-2&&headRows[i+1][0]<y)i++;const a=headRows[i],b=headRows[i+1],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))),rx=a[1]+(b[1]-a[1])*t,rz=a[2]+(b[2]-a[2])*t,zc=a[3]+(b[3]-a[3])*t,angle=Math.asin(Math.max(-.99,Math.min(.99,x/rx)));return zc+rz*Math.cos(angle)+relief(x,y,angle)}
    head.scale.set(...faceForm);
    // Eyes are continuous curved surface patches, with a shaped aperture, iris and lids.
    const eyeWhite=mat(0xc9bbad,.67),iris=mat(style.eyes,.51),pupil=mat(0x201c1a,.50),lipColor=mat(key==='lucas'?0x745044:0x9d6e61,.84);
    const eyelids=[];
    function patch(cx,cy,rx,ry,depth,material,shapeFn=null){
      const vertices=[cx,cy,front(cx,cy)+depth],idx=[];
      for(let k=0;k<=24;k++){const a=k/24*Math.PI*2,ux=Math.cos(a),uy=Math.sin(a),x=cx+rx*ux,y=cy+ry*uy*(shapeFn?shapeFn(ux,uy):1);vertices.push(x,y,front(x,y)+depth);if(k>0)idx.push(0,k,k+1)}
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(geo,material,0,0,0,1,1,1,head)
    }
    function contour(points,r,m){const curve=new T.CatmullRomCurve3(points.map(([x,y,d])=>new T.Vector3(x,y,front(x,y)+d)));return mesh(new T.TubeGeometry(curve,Math.max(3,points.length*2),r,5,false),m,0,0,0,1,1,1,head)}
    for(const side of [-1,1]){
      const ear=oval(head,face,side*.094,-.004,-.006,.015,.026,.013);ear.rotation.z=-side*.14;
      oval(head,mat(skin,.92),side*.097,-.006,.002,.008,.015,.005);
      const x=side*facial.eye,y=facial.ey,rx=key==='lucas'?.0185:.0175,ry=key==='mike'?.0064:key==='hopper'?.0068:.0078;
      const aperture=(u,v)=>.60+.40*(1-Math.abs(u));
      patch(x,y,rx+.0015,ry+.0017,.0025,mat(key==='lucas'?0x4c3128:0x765049,.88),aperture);
      patch(x,y,rx,ry,.0028,eyeWhite,aperture);
      patch(x-.0009,y+.001,.0057,.0062,.0038,iris);patch(x-.0009,y+.001,.0027,.0034,.0046,pupil);patch(x-.003,y+.003,.0011,.0011,.0051,mat(0xd0c8b9,.54));
      const lidPoints=[];for(let k=0;k<=8;k++){const u=-1+2*k/8;lidPoints.push([x+u*rx,y+ry*Math.sqrt(Math.max(0,1-u*u))*(.60+.40*(1-Math.abs(u))),.006])}
      contour(lidPoints,.0016,mat(skin,.86));
      const browY=y+.022,brow=[];for(let k=0;k<7;k++){const u=-1+2*k/6;brow.push([x+u*.021,browY+.003*Math.cos(u*Math.PI/2)+side*u*.001,.0035])}contour(brow,.0018,locks);

      const blink=patch(x,y,rx+.003,ry+.002,.010,face,aperture);blink.visible=false;eyelids.push(blink);
      const nx=side*(key==='lucas'?.011:.009);
      patch(nx,-.008,.0038,.0017,.0015,mat(key==='lucas'?0x604034:0x986c59,.92));
    }
    const mouthY=-.057,lip=facial.lip;
    const mouth=oval(head,mat(key==='lucas'?0x4e302a:0x725049,.92),0,mouthY,front(0,mouthY)+.002,lip,.0025,.0025);
    contour([[-lip,mouthY,.0015],[-lip*.52,mouthY+.002,.003],[0,mouthY+.001,.003], [lip*.52,mouthY+.002,.003],[lip,mouthY,.0015]],.0013,lipColor);
    contour([[-lip*.77,mouthY-.003,.002],[0,mouthY-.006,.0035],[lip*.77,mouthY-.003,.002]],.002,lipColor);

    if(!avatarHair.has(key)){const hairCanvas=document.createElement('canvas');hairCanvas.width=256;hairCanvas.height=256;const hc=hairCanvas.getContext('2d');const base=new T.Color(hair);
    hc.fillStyle=base.getStyle();hc.fillRect(0,0,256,256);for(let i=0;i<280;i++){let x=(i*37.17)%256;hc.strokeStyle=i%3?'rgba(0,0,0,.11)':'rgba(255,230,200,.14)';hc.lineWidth=.5+(i%4)*.24;hc.beginPath();hc.moveTo(x,-15);hc.bezierCurveTo(x+8,68,x-7,145,x+5,270);hc.stroke()}
    const hairTex=new T.CanvasTexture(hairCanvas);hairTex.colorSpace=T.SRGBColorSpace;avatarHair.set(key,new T.MeshStandardMaterial({map:hairTex,roughness:.88}));}
    const hairMat=avatarHair.get(key);
    const hairRows=[[.037,.094,.084,-.014],[.067,.101,.092,-.014],[.103,.092,.084,-.018],[.133,.063,.062,-.019],[.153,.014,.015,-.02],[.156,.001,.001,-.02]];
    const hairSurface=(x,y,a)=>{
      const s=Math.sin(a*9+y*21),c=Math.cos(a*13-y*38),rise=Math.max(0,1-Math.abs(y-.095)/.09);
      return rise*(s+c)*.0019;
    };
    const cap=shape(head,hairMat,style.hair==='buzz'?
      [[.055,.091,.080,-.008],[.079,.089,.085,-.010],[.112,.074,.073,-.015],[.136,.045,.047,-.016],[.149,.003,.003,-.017]]:
      hairRows,36,hairSurface);
    function hairLock(points,radius,material=hairMat){
      const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
      return mesh(new T.TubeGeometry(curve,12,radius,6,false),material,0,0,0,1,1,1,head);
    }
    if(style.hair==='long'||style.hair==='bob'){
      cap.position.y=.006;
      const length=key==='max'?.29:.23;
      for(const side of [-1,1]){
        for(let i=0;i<5;i++){
          const start=.031+i*.010,end=.069+i*.006,z=.043-i*.021;
          hairLock([[side*start,.121-i*.005,.067],[side*(.080+i*.006),.058,z],
            [side*(.092+i*.007),-.025,z+.018],[side*(end+.015),-.12,z+.027],
            [side*end,-length+i*.011,z+.018]],.012+i*.0012);
        }
        hairLock([[side*.052,.075,-.036],[side*.088,.003,-.059],[side*.095,-.09,-.064],[side*.066,-length*.95,-.045]],.026);
      }
      oval(head,hairMat,0,-.053,-.081,.084,.144,.035);
      if(key==='max')for(const side of [-1,1])hairLock([[side*.009,.140,.042],[side*.043,.128,.077],[side*.074,.092,.080],[side*.088,.045,.047]],.017);
    }else if(style.hair==='curls'){
      const capRows=[[.055,.097,.083,-.012],[.080,.101,.091,-.012],[.125,.100,.088,-.013],[.154,.093,.079,-.014],[.167,.070,.059,-.014],[.171,.002,.002,-.014]];
      cap.visible=false;
      shape(head,hairMat,capRows,44,(x,y,a)=>hairSurface(x,y,a)*1.8);
      for(let i=0;i<12;i++){
        const a=i*2.399,r=Math.sqrt((i+.5)/12)*.074;
        oval(head,hairMat,Math.cos(a)*r,.159-.019*(r/.074)**2,Math.sin(a)*r*.84-.013,.012,.008,.013);
      }
    }
    else if(style.hair!=='buzz')for(let k=0;k<9;k++){
      const side=k-4,x=side*.016;
      const frontEdge=style.hair==='bowl'?.052+.014*(side/4)**2:.064+side*.004;
      const frontDepth=.083-Math.abs(side)*.006;
      hairLock([[x-.018,.132,.029],[x-.012,.109,.063],[x,frontEdge+.011,frontDepth],[x+.003,frontEdge,frontDepth-.003]],style.hair==='bowl'?.009:.011);
    }
    if(key==='joyce')for(let i=0;i<9;i++)oval(head,hairMat,(i-4)*.014,.077,.075,.012,.030,.021);

    if(key==='max'){for(const side of [-1,1]){const seam=oval(body,trim,side*.117,1.145,.085,.011,.075,.006);seam.rotation.z=side*.15}}
    if(key==='hopper'){
      oval(body,mat(0xb19452,.47),-.085,1.163,.118,.020,.027,.005);
      oval(body,mat(0x685936),-.085,1.164,.124,.010,.012,.004);
      for(const side of [-1,1]){
        const points=[[side*.001,-.034],[side*.009,-.036],[side*.019,-.041],[side*.032,-.046]];
        contour(points.map(([x,y])=>[x,y,.004]),.0041,locks);
        for(let i=0;i<7;i++){
          const x=side*(.004+i*.004);
          const y=-.034-i*.00165;
          contour([[x,y+.0015,.003],[x+side*.002,y-.0053,.0035]],.0012,locks);
        }
        oval(head,locks,side*.068,-.069,front(side*.068,-.069)+.003,.012,.025,.004);
      }
      box(.031,-.055,.058,.063,.043,.005,mat(0xab4334),arms[0]);
      for(let i=0;i<4;i++)box(.031,-.070+i*.010,.062,.060,.003,.004,mat(0xbfae8d),arms[0]);
      box(.014,-.047,.065,.028,.022,.004,mat(0x364963),arms[0]);
      oval(body,mat(0x3b342a),0,.817,0,.147,.020,.103);
    }
    return {body,arms,legs,head,mouth,eyelids};
  }

  function pickupModel(id,group) {
    const object=items[id];
    if(id==='stoppedClock'){
      const steel=mat(0x555d5b,.7),face=mat(0xc9c4ad,.86),ink=mat(0x252c2c);
      cyl(0,.69,0,.045,1.38,steel,group);box(0,.035,0,.32,.07,.30,steel,group);
      const rim=cyl(0,1.43,0,.28,.085,steel,group);rim.rotation.x=Math.PI/2;
      const dial=cyl(0,1.43,.049,.245,.016,face,group);dial.rotation.x=Math.PI/2;
      for(let i=0;i<12;i++){const a=i*Math.PI/6;const tick=box(Math.sin(a)*.205,1.43+Math.cos(a)*.205,.061,.012,.034,.008,ink,group);tick.rotation.z=-a;}
      for(const [a,l,w] of [[(10+41/60)*Math.PI/6,.115,.019],[41*Math.PI/30,.18,.012]]){const hand=box(Math.sin(a)*l/2,1.43+Math.cos(a)*l/2,.073,w,l,.012,ink,group);hand.rotation.z=-a;}
      return;
    }
    if(id==='relayLog'){const wood=mat(0x62584a),metal=mat(0x535956);box(0,.71,0,.65,.08,.43,wood,group);for(const x of [-.26,.26])for(const z of [-.16,.16])box(x,.35,z,.05,.70,.05,metal,group);}
    const isNote=object?.note||id==='photo';
    const y=id==='willNote'?.77:id==='finalLetter'?.998:id==='relayLog'?.76:.12;
    if(isNote){
      box(0,y,0,.26,.022,.35,mat(0xd0bf97),group).rotation.y=.22;
      for(let i=0;i<4;i++)box(0,y+.012,-.08+i*.043,.17,.003,.007,mat(0x62574a),group);
      return;
    }
    if(id.startsWith('relay')){
      const metal=mat(0x797e77,.58),dark=mat(0x343b3c,.8),grip=mat(0x262b2c,.73);
      box(0,.028,0,.31,.056,.29,metal,group);cyl(0,.33,0,.035,.61,metal,group);
      box(0,.72,0,.30,.27,.21,dark,group);box(0,.72,.112,.274,.245,.023,metal,group);
      for(const x of [-.114,.114])for(const y of [.615,.825]){const screw=cyl(x,y,.129,.010,.009,dark,group);screw.rotation.x=Math.PI/2;}
      const pivot=new T.Group();group.add(pivot);pivot.position.set(-.062,.69,.15);const collar=cyl(0,0,0,.038,.023,dark,pivot);collar.rotation.x=Math.PI/2;
      const lever=box(0,.039,.025,.027,.088,.035,grip,pivot);box(0,.081,.025,.052,.025,.041,grip,pivot);pivot.rotation.z=-.65;group.userData.relayLever=pivot;
      box(.068,.765,.127,.080,.045,.02,dark,group);return box(.068,.765,.143,.055,.025,.014,emissive(0xd08a4d,1.6),group);
    }
    if(id.startsWith('marker')){
      const dark=mat(0x394849,.77),metal=mat(0x91968a,.54);
      box(0,.035,0,.20,.07,.23,dark,group);box(0,.14,0,.15,.19,.16,metal,group);box(0,.14,.088,.13,.16,.022,dark,group);
      for(const x of [-.05,.05])box(x,.09,.105,.018,.05,.01,metal,group);
      cyl(0,.25,0,.050,.045,dark,group);cyl(0,.28,0,.035,.020,emissive(0x6bbdc2,1.3),group);
      for(const x of [-.06,.06])cyl(x,.035,.11,.013,.022,metal,group);
      return;
    }
    if(id.startsWith('fuse')){
      const brass=mat(0xb5a98b,.38),steel=mat(0x9ca5a5,.32),ceramic=mat(0xe4dfcd,.82);
      const shell=new T.MeshStandardMaterial({color:0xb5d2d7,roughness:.13,metalness:.08,transparent:true,opacity:.32,depthWrite:false});
      const fuse=new T.Group();group.add(fuse);fuse.position.y=.105;fuse.rotation.y=id==='fuseA'?.29:-.32;
      // The glass cartridge rests directly on a compact open parts tray.
      box(0,.026,0,.36,.052,.20,mat(0x3c4143),group);
      for(const side of [-1,1])box(side*.17,.052,0,.020,.054,.20,mat(0x515956),group);
      for(const side of [-1,1])box(0,.052,side*.091,.32,.054,.018,mat(0x515956),group);
      const tube=cyl(0,0,0,.036,.204,shell,fuse);tube.rotation.z=Math.PI/2;
      for(const side of [-1,1]){cyl(side*.121,0,0,.041,.045,steel,fuse).rotation.z=Math.PI/2;cyl(side*.095,0,0,.032,.011,ceramic,fuse).rotation.z=Math.PI/2;cyl(side*.143,0,0,.036,.008,brass,fuse).rotation.z=Math.PI/2}
      const filament=cyl(0,0,0,.0025,.196,brass,fuse);filament.rotation.z=Math.PI/2;
      for(let i=0;i<5;i++)box(.079+i*.007,.040,0,.003,.001,.012,mat(0x444846),fuse);
      return;
    }

    if(id==='signalTrace'||id==='silentReceiver'){
      const caseMat=mat(0x414846,.83),metal=mat(0x9b9f91,.55),black=mat(0x252a29,.82);
      box(0,.15,0,.24,.25,.16,caseMat,group);
      box(0,.18,.087,.188,.105,.02,black,group);box(0,.18,.101,.15,.075,.009,emissive(0x8dbb9e,.4),group);
      for(let i=0;i<7;i++)box(-.062+i*.02,.173+(i%3)*.008,.109,.011,.018+(i%3)*.011,.003,mat(0x334a36),group);
      for(let i=0;i<5;i++)box(-.07+i*.035,.105,.087,.019,.027,.016,metal,group);
      for(let i=0;i<4;i++)box(0,.058+i*.009,.084,.104,.003,.008,black,group);
      cyl(-.08,.28,-.03,.017,.035,black,group);cyl(-.08,.41,-.03,.007,.25,metal,group);cyl(-.08,.545,-.03,.012,.02,black,group);
      cyl(.072,.29,.012,.035,.034,black,group);box(.072,.31,.012,.008,.003,.03,metal,group);return;}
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
      box(0,.111,0,.205,.006,.094,mat(0xc78b76),group);box(0,.117,0,.133,.004,.047,mat(0x34383b,.45),group);
      for(const x of [-.053,.053]){cyl(x,.119,0,.024,.009,mat(0xd3c5a5),group);cyl(x,.125,0,.009,.005,mat(0x3c3934),group);for(let i=0;i<6;i++){const a=i*Math.PI/3;box(x+Math.sin(a)*.016,.126,Math.cos(a)*.016,.006,.004,.006,mat(0x514e45),group);}}
      for(const x of [-.105,.105])for(const z of [-.062,.062])cyl(x,.112,z,.007,.004,mat(0x999c93),group);
      return;
    }
    box(0,y,0,.23,.09,.16,mat(0x795b43),group);
    box(0,y+.053,0,.13,.017,.07,mat(0xc8a87a),group);
  }
  const people = {max:'max',lucas:'lucas',joyceShed:'joyce',will:'will',mike:'mike',hopperRelay:'hopper',eleven:'eleven',willSafe:'will',joyceEnd:'joyce',hopperEnd:'hopper'};
  const worldWindows = {max:[1,4],lucas:[3,4],joyceShed:[5,7],will:[7,8],mike:[9,10],hopperRelay:[11,11],eleven:[12,15],willSafe:[15,15],joyceEnd:[16,19],hopperEnd:[16,19]};
  const investigations=[
    {step:5,id:'signalTrace',title:I('Sprawdź zakłócenia przy stacji','Investigate the interference at the station'),reason:I('Zasilanie wróciło, ale odbiornik nadal rejestruje echo.','Power is restored, but the receiver still detects an echo.')},
    {step:5,id:'stoppedClock',title:I('Sprawdź zatrzymany zegar przy skrzyżowaniu','Examine the stopped clock near the junction'),reason:I('Porównaj godzinę awarii z odczytem odbiornika.','Compare the outage time with the receiver reading.')},
    {step:11,id:'relayLog',title:I('Przeszukaj stanowisko starego nadajnika','Search the old transmitter station'),reason:I('Na taśmie jest numer 071. Sprawdź dokumentację przed rozmową z Hopperem.','The tape carries number 071. Check the records before speaking to Hopper.')},
    {step:16,id:'silentReceiver',title:I('Sprawdź, czy echo naprawdę zniknęło','Check whether the echo is truly gone'),reason:I('Will nic nie słyszy. Zrób ostatni pomiar, zanim wrócisz do miasta.','Will hears nothing. Take one last reading before returning to town.')}
  ];
  const currentInvestigation=()=>investigations.find(q=>q.step===step&&!bag.has(q.id));
  const shelfApproach={arcade:[-16.65,3.94],key:[-15.65,-10.46],fuseA:[14.65,-2.76]};
  const walkableNPC=api.npcPass||pass;
  for(const [id,p] of Object.entries(coordinates)){
    const person=people[id];
    const position=safePoint(shelfApproach[id]||(id==='finalLetter'?(api.shopPoint?api.shopPoint(.8,1.12):[-10.60,21.82]):p),person?walkableNPC:pass);
    let actor=person?actors.get(person):null;
    const group=actor?actor.group:propGroup(id==='willNote'||id==='finalLetter'||shelfApproach[id]?p:position);
    const model=person?(actor?actor.model:avatar(person,group)):null;
    if(!actor&&api.floorAt&&id!=='willNote'&&id!=='finalLetter')group.position.y=api.floorAt(position[0],position[1]);
    const indicator=!person&&id!=='radio'&&id!=='power'&&id!=='recorder'?pickupModel(id,group):null;
    if(id==='arcade')group.position.y=.512;else if(id==='key')group.position.y=.49;else if(id==='fuseA')group.position.y=.54;
    const entry=entries[id]={id,position,group,person,model,indicator,homeX:group.position.x,homeZ:group.position.z,homeY:group.position.y};
    if(person){if(!actor){actor={group,model,person,entries:[],route:[],phase:0,blend:0,destination:null,wait:0};actors.set(person,actor)}actor.entries.push(entry);}
  }
  function desiredHome(actor){
    const active=actor.entries.find(e=>step>=worldWindows[e.id][0]&&step<=worldWindows[e.id][1]);
    return active||actor.entries.find(e=>step<worldWindows[e.id][0])||null;
  }
  const pointOf=e=>e.person?[e.group.position.x,e.group.position.z]:e.position;

  function load(saved) {
    pendingConversation=null;lastAnimTime=null;speakingUntil=0;
    for(const entry of Object.values(entries))if(!entry.person)entry.group.position.set(entry.homeX,entry.homeY,entry.homeZ);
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
    for(const actor of actors.values()){const home=desiredHome(actor)||actor.entries.at(-1);actor.group.position.set(home.position[0],api.floorAt?.(...home.position)||0,home.position[1]);actor.group.visible=true;actor.destination=home.id;actor.target=null;actor.route=[];actor.wait=0;actor.blend=0;actor.phase=0;actor.speed=0;}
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
    for(const actor of actors.values()){
      const home=desiredHome(actor),key=home?.id||'rest';
      if(actor.destination!==key){actor.destination=key;actor.route=null;actor.target=home?.position||null;actor.wait=.85;}
      actor.group.visible=true;
    }
    const investigation=currentInvestigation();
    for(const [id,entry] of Object.entries(entries)){
      if(entry.person)continue;
      if(investigations.some(q=>q.id===id))entry.group.visible=investigation?.id===id;
      else if(optional.includes(id))entry.group.visible=!bag.has(id);
      else if(id.startsWith('relay'))entry.group.visible=step>=12;
      else entry.group.visible=goals[step][1].includes(id)&&!bag.has(id);
      if(entry.indicator){const on=Number(id.at(-1))<=relayCount;entry.indicator.material=emissive(on?0x60ce98:0xe0944b,1.6);if(entry.group.userData.relayLever)entry.group.userData.relayLever.userData.target=on?.65:-.65;}
    }
    const count=$('bagCount');if(count)count.textContent=bag.size;else $('bagButton').textContent=tr('EKWIPUNEK','INVENTORY')+' · '+bag.size;
  }

  function advance(){
    step=Math.min(goals.length-1,step+1);
    updateWorld();api.sync();api.save();api.missionCue?.(step,localized(goals[step][0]));
    if(step===7)api.chapter(tr('ROZDZIAŁ DRUGI','CHAPTER TWO'),tr('Druga strona sygnału','The Other Side of the Signal'));
  }
  function activeEntries(){
    if(pendingConversation)return [];
    const investigation=currentInvestigation();if(investigation)return [entries[investigation.id]];
    const active=goals[step][1].filter(id=>!bag.has(id)&&(step!==13||Number(id.at(-1))>relayCount));
    return active.map(id=>entries[id]);
  }
  function nearest(entriesToCheck){
    return entriesToCheck.reduce((best,e)=>{
      const [x,z]=pointOf(e);const d=Math.hypot(camera.position.x-x,camera.position.z-z);
      return !best||d<best.distance?{entry:e,distance:d}:best;
    },null);
  }
  function nav(){
    const active=activeEntries();
    const priority=step===13?active.slice(0,1):active;
    const target=nearest(priority);
    const investigation=currentInvestigation();let name=pendingConversation?tr('Wysłuchaj rozmowy','Listen to the conversation'):investigation?localized(investigation.title):localized(goals[step][0]);
    if([2,8,13].includes(step)){
      const total=goals[step][1].length;
      const done=step===13?relayCount:total-active.length;
      name+=' · '+done+'/'+total;
    }
    return {
      point:target?pointOf(target.entry):null,
      markerHeight:target?.entry.person?target.entry.group.position.y+1.69*(profiles[target.entry.person][4]||1)+.18:(target?.entry.id==='radio'?1.42:target?.entry.id==='power'?1.68:target?.entry.id?.startsWith('fuse')?.27:.65),
      distance:target?.distance??Infinity,
      nearby:nearby(active),
      title:name,
      index:step+1,total:goals.length,kind:target?.entry.person?'talk':target?.entry.id?.startsWith('fuse')?'collect':target?.entry.id?.startsWith('relay')?'signal':'investigate',
      reason:pendingConversation?tr('Nowy trop po zakończeniu rozmowy','New lead after the conversation'):investigation?localized(investigation.reason):localized(leads[step]),
      chapter:step<7?tr('1 / ZAGINIONA CZĘSTOTLIWOŚĆ','1 / THE LOST FREQUENCY'):tr('2 / DRUGA STRONA SYGNAŁU','2 / THE OTHER SIDE OF THE SIGNAL'),
      collected:optional.filter(id=>bag.has(id)).length
    };
  }
  function nearby(active=activeEntries()){
    if(pendingConversation)return null;
    const candidates=[...active,...optional.filter(id=>!bag.has(id)).map(id=>entries[id])];
    const reachable=candidates.filter(entry=>{const [x,z]=pointOf(entry);return Math.hypot(camera.position.x-x,camera.position.z-z)<(optional.includes(entry.id)?1.05:2.1)&&(!api.clearInteraction||api.clearInteraction(camera.position.x,camera.position.z,x,z));});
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
    if(id==='operatorTape'){
      const [person,pl,en]=speech['operator-181'];
      panelBody.append(button(tr('Odtwórz transmisję 181','Play transmission 181'),()=>api.speak(names[person],tr(pl,en),'operator-181')));
    }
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

  function investigate(id){
    if(id==='signalTrace'){scanInterference();return;}
    const questions={
      signalTrace:[I('Co pokazuje pomiar?','What does the reading show?'),I('Echo trwa mimo powrotu prądu.','The echo persists after power returns.'),I('Awaria była jedyną przyczyną.','The outage was the only cause.')],
      stoppedClock:[I('Co łączy zegar i awarię?','What connects the clock and the outage?'),I('Wskazówki zatrzymały się o 22:41.','The hands stopped at 10:41 PM.'),I('Zegar pokazuje bieżącą godzinę.','The clock shows the current time.')],
      relayLog:[I('Co jest niemożliwe w dzienniku?','What is impossible in the log?'),I('Odpowiedź odebrano przed nadaniem.','The reply was received before transmission.'),I('Nadajnik nie miał numeru.','The transmitter had no number.')],
      silentReceiver:[I('Skąd dochodzi ostatni impuls?','Where is the last pulse coming from?'),I('Z kierunku miasta.','From the direction of town.'),I('Z zamkniętej szczeliny.','From the sealed opening.')]
    };
    const q=questions[id];open('investigation',localized(items[id].title));
    panelBody.append(text(localized(items[id].body),'documentText'),text(localized(q[0])));
    const feedback=text('','campaignHint');const choices=[{v:q[1],ok:true},{v:q[2],ok:false}];if(id==='stoppedClock'||id==='silentReceiver')choices.reverse();
    for(const c of choices)panelBody.append(button(localized(c.v),()=>{if(!c.ok){feedback.textContent=tr('Przyjrzyj się odczytowi jeszcze raz.','Examine the reading again.');api.fx('fault');return;}close();add(id,true);api.sync();api.fx('success');api.storyBeat?.(id);api.toast(tr('Trop zapisany w sprawie 071','Clue added to Case 071'));}));
    panelBody.append(feedback);
  }
  function scanInterference(){
    open('scan',tr('Analiza zakłóceń · 071','Interference analysis · 071'));
    panelBody.append(text(tr('Przeszukaj pasmo odbiornika. Utrzymaj stabilny odczyt, aż zapiszesz próbkę.','Sweep the receiver band. Hold a stable reading to capture the sample.')));
    const meter=document.createElement('progress');meter.max=100;meter.value=0;
    const label=text(tr('Sygnał: niestabilny','Signal: unstable'),'campaignHint');
    const dial=document.createElement('input');dial.type='range';dial.min=0;dial.max=100;dial.value=18;dial.setAttribute('aria-label',tr('Częstotliwość odbiornika','Receiver frequency'));
    const record=button(tr('Zapisz próbkę','Capture sample'),()=>{close();add('signalTrace',true);api.sync();api.fx('success');api.storyBeat?.('signalTrace');api.toast(tr('Echo nadal trwa — sprawdź zegar','The echo persists — examine the clock'))});
    record.disabled=true;let frame=0,last=performance.now(),charge=0;
    const tick=(now)=>{const dt=Math.min(.1,(now-last)/1000);last=now;const v=Number(dial.value),center=68+Math.sin(now*.0015)*3,quality=Math.max(0,1-Math.abs(center-v)/19);charge=Math.max(0,Math.min(100,charge+dt*(quality>.78?36:-25)));meter.value=charge;record.disabled=charge<99.5;label.textContent=charge>=99.5?tr('Próbka gotowa','Sample ready'):quality>.78?tr('Sygnał stabilny · trwa zapis','Signal locked · recording'):tr('Sygnał niestabilny · dostrój odbiornik','Signal unstable · tune receiver');frame=requestAnimationFrame(tick)};
    frame=requestAnimationFrame(tick);panelCleanup=()=>cancelAnimationFrame(frame);
    panelBody.append(label,dial,meter,record);
  }
  function tune(){
    open('tune',tr('Radio w warsztacie','Workshop radio'));
    panelBody.append(text(tr('Wybierz kanał z mocnym sygnałem i odbierz transmisję.','Find the channel with a strong signal and receive the transmission.')));
    const meter=document.createElement('progress');meter.max=6;
    const label=text('','campaignProgress');label.setAttribute('role','status');
    const channels=document.createElement('div');channels.className='radioChannels';
    channels.setAttribute('role','group');channels.setAttribute('aria-label',tr('Kanały','Channels'));
    const confirm=button(tr('Odbierz transmisję','Receive transmission'),()=>{api.fx('radio');close();speak('mike-call');pendingConversation={step,wait:.35};});
    const sequence=[11,8,1];
    let sequenceIndex=0;
    function select(channel,listen){
      label.textContent=tr('Kanał ','Channel ')+channel;
      meter.value=Math.max(0,6-Math.abs(7-channel));
      confirm.disabled=channel!==7;
      [...channels.children].forEach((key,i)=>key.setAttribute('aria-pressed',String(i+1===channel)));
      if(!listen)return;
      api.fx('tune',channel);
      if(bag.has('operatorTape'))return;
      sequenceIndex=channel===sequence[sequenceIndex]?sequenceIndex+1:channel===sequence[0]?1:0;
      if(sequenceIndex!==sequence.length)return;
      add('operatorTape',true);
      close();
      speak('operator-181');
      api.toast(tr('Odkryto archiwum 181','Archive 181 discovered'));
    }
    for(let i=1;i<=12;i++)channels.append(button(String(i).padStart(2,'0'),()=>select(i,true)));
    select(2,false);
    panelBody.append(label,channels,meter,confirm);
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
    panelBody.append(text(tr('Przytrzymaj przycisk przez 6 sekund, żeby Nastka zdążyła domknąć szczelinę.','Hold for six seconds so Eleven can seal the opening.')));
    const meter=document.createElement('progress');meter.max=6000;
    const hold=button(tr('Przytrzymaj sygnał','Hold the signal'),()=>{});
    let started=0,frame=0;
    function reset(){
      started=0;cancelAnimationFrame(frame);meter.value=0;
    }
    function tick(now){
      if(!started)return;
      meter.value=now-started;
      if(now-started>=6000){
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
    if(currentInvestigation()?.id===id){investigate(id);return;}
    if(optional.includes(id)){
      add(id,items[id].note);
      if(items[id].note)read(id);
      return;
    }
    if(id==='radio'){tune();return;}
    if(id==='power'||id==='recorder'){puzzle(id);return;}
    if(id==='eleven'&&step===14){stabilize();return;}
    if(entry.person){
      const actor=actors.get(entry.person);if(actor){actor.wait=1.1;actor.route=[];actor.destination=entry.id;}
      if(id==='lucas')add('circuit',true);
      speak(talk[id]);pendingConversation={step,wait:.45};api.focusPerson?.(entry.group.position);api.sync();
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
  // A* on a local navigation grid, with segment checks against the actual map.
  function segment(a,b){const n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.18));for(let i=1;i<=n;i++)if(!walkableNPC(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true}
  function routeTo(origin,target,cell=.65){
    if(segment(origin,target))return [target];
    const heap=[],nodes=new Map(),key=(x,z)=>x+','+z;
    function push(n){let i=heap.length;heap.push(n);while(i){const p=(i-1)>>1;if(heap[p].f<=n.f)break;heap[i]=heap[p];i=p}heap[i]=n}
    function pop(){const a=heap[0],v=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let c=i*2+1;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=v.f)break;heap[i]=heap[c];i=c}heap[i]=v}return a}
    const h=(x,z)=>Math.hypot(origin[0]+x*cell-target[0],origin[1]+z*cell-target[1]);
    const start={x:0,z:0,g:0,f:h(0,0),parent:null};nodes.set('0,0',start);push(start);let end=null;
    for(let i=0;heap.length&&i<11000;i++){
      const n=pop();if(nodes.get(key(n.x,n.z))!==n)continue;const a=[origin[0]+n.x*cell,origin[1]+n.z*cell];
      if(h(n.x,n.z)<cell*1.6&&segment(a,target)){end=n;break}
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
        const x=n.x+dx,z=n.z+dz,k=key(x,z),g=n.g+Math.hypot(dx,dz)*cell,b=[origin[0]+x*cell,origin[1]+z*cell];
        if(nodes.get(k)?.g<=g||!segment(a,b))continue;
        const next={x,z,g,f:g+h(x,z),parent:n};nodes.set(k,next);push(next);
      }
    }
    if(!end)return [];
    const raw=[target];for(let n=end;n.parent;n=n.parent)raw.unshift([origin[0]+n.x*cell,origin[1]+n.z*cell]);
    const result=[];let a=origin;while(raw.length){let i=raw.length-1;while(i>0&&!segment(a,raw[i]))i--;a=raw[i];result.push(a);raw.splice(0,i+1)}return result;
  }
  function restRoute(actor,origin){
    const angle=Math.atan2(origin[0]-camera.position.x,origin[1]-camera.position.z);
    for(const dist of [5.5,3.8,2.2])for(const offset of [0,.8,-.8,1.6,-1.6,Math.PI]){
      const p=[origin[0]+Math.sin(angle+offset)*dist,origin[1]+Math.cos(angle+offset)*dist];if(walkableNPC(...p)){const route=routeTo(origin,p);if(route.length)return route}
    }return [];
  }
  // Distance-driven stance/swing cycle, with two-bone knee and independent ankle.
  function gaitPose(phase,blend,stride){
    const t=((phase%1)+1)%1,stance=.61,u=t<stance?t/stance:(t-stance)/(1-stance);
    const smooth=u*u*(3-2*u),z=(t<stance?stride*(.5-u):stride*(-.5+smooth))*blend;
    const lift=t<stance?0:.095*Math.sin(Math.PI*u)*blend;
    const down=.702-.055*blend+ .009*Math.cos(phase*Math.PI*4)*blend-lift;
    const a=.365,b=.341,d=Math.min(a+b-.0003,Math.max(.15,Math.hypot(down,z)));
    const clamp=v=>Math.max(-1,Math.min(1,v));
    const thigh=Math.atan2(-z,down)-Math.acos(clamp((a*a+d*d-b*b)/(2*a*d)));
    const knee=Math.PI-Math.acos(clamp((a*a+b*b-d*d)/(2*a*b)));
    const toe=t<.12?-.10*(1-t/.12):t>.52&&t<stance?.12*(t-.52)/(stance-.52):t>=stance?.10*Math.sin(Math.PI*u):0;
    return {thigh,knee,ankle:-thigh-knee+toe*blend};
  }
  function animate(time){
    const dt=lastAnimTime===null?0:Math.min(.06,Math.max(0,time-lastAnimTime));lastAnimTime=time;
    if(api.isPlaying&&!api.isPlaying())return;
    if(pendingConversation&&!(api.dialogueBusy?.()??performance.now()<speakingUntil)){
      pendingConversation.wait-=dt;
      if(pendingConversation.wait<=0){const previous=pendingConversation.step;pendingConversation=null;if(step===previous){advance();if(step===goals.length-1){api.fx('finale');api.toast(tr('Sprawa 071 · podsumowanie w ekwipunku','Case 071 · summary in your inventory'))}}}
    }
    for(const id of ['relay1','relay2','relay3']){const lever=entries[id]?.group.userData.relayLever;if(lever)lever.rotation.z+=((lever.userData.target??-.65)-lever.rotation.z)*Math.min(1,dt*12);}
    for(const actor of actors.values()){
      const {group,model,person}=actor;
      const near=Math.abs(camera.position.x-group.position.x)<29&&Math.abs(camera.position.z-group.position.z)<29;
      group.visible=near;
      if(!near)continue;
      const dx=camera.position.x-group.position.x,dz=camera.position.z-group.position.z,d=Math.hypot(dx,dz);
      const talking=person===lastSpeaker&&(api.dialogueBusy?.()??performance.now()<speakingUntil);
      let moving=false;
      if(!talking){actor.wait-=dt;if(actor.wait<=0){
        if(actor.route===null){const origin=[group.position.x,group.position.z];actor.route=actor.target?routeTo(origin,actor.target):restRoute(actor,origin);if(actor.target&&!actor.route.length)actor.route=routeTo(origin,actor.target,.42);}
        const p=actor.route[0];if(p){const vx=p[0]-group.position.x,vz=p[1]-group.position.z,dist=Math.hypot(vx,vz),heading=Math.atan2(vx,vz),angle=Math.atan2(Math.sin(heading-group.rotation.y),Math.cos(heading-group.rotation.y));const final=actor.route.length===1,goalSpeed=Math.min(1.34,final?Math.sqrt(Math.max(.02,dist)*3.2):1.34)*(.34+.66*Math.max(0,Math.cos(angle)));actor.speed=(actor.speed||0)+(goalSpeed-(actor.speed||0))*Math.min(1,dt*5);const move=Math.min(dist,dt*actor.speed);
          if(dist>.008){const a=Math.atan2(vx,vz)-group.rotation.y;group.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*9);const nx=group.position.x+vx/dist*move,nz=group.position.z+vz/dist*move;if(walkableNPC(nx,nz)){group.position.x=nx;group.position.z=nz;actor.phase+=move/(.97*(profiles[person][4]||1));moving=true}else{actor.route=null;actor.wait=.35;}}
          if(actor.route&&dist<=move+.008)actor.route.shift();
          group.position.y+=( (api.floorAt?.(group.position.x,group.position.z)||0)-group.position.y)*Math.min(1,dt*12);
        }
      }}
      if(!moving){actor.speed=(actor.speed||0)*Math.exp(-dt*7);}if(!moving&&d<8){const a=Math.atan2(dx,dz)-group.rotation.y;group.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*4)}
      actor.blend+=((moving?1:0)-actor.blend)*Math.min(1,dt*9);
      const b=actor.blend,p=actor.phase*Math.PI*2,f=time*2.8+group.position.x;
      const accent=person==='hopper'?.74:person==='eleven'?.88:1;
      const settle=Math.min(1,dt*11);
      model.body.rotation.x+=((.025+.042*Math.min(1,actor.speed/1.34))*b-model.body.rotation.x)*settle;
      model.body.position.y=.006*Math.sin(f)*(1-b)+(.009*(1-Math.cos(p*2))-.013)*b;
      model.body.rotation.z=.024*Math.sin(p)*b+.005*Math.sin(f*.56)*(1-b);model.body.rotation.y=.057*Math.sin(p+.15)*b;
      model.head.rotation.x+=( (talking?.025+.045*Math.sin(f*1.6):-.035*b+.018*Math.sin(f*.52))-model.head.rotation.x)*settle;
      model.head.rotation.y=.025*Math.sin(f*.6)*(1-b);
      model.mouth.scale.y=.0025*(talking?1.1+1.5*Math.abs(Math.sin(time*16)):1);
      for(const lid of model.eyelids)lid.visible=((time+group.position.x*.37)%4.8+4.8)%4.8<.12;
      for(const [i,leg] of model.legs.entries()){const q=actor.phase+i*.5,pose=gaitPose(q,b,.47);const settle=Math.min(1,dt*15);leg.rotation.x+=(pose.thigh-leg.rotation.x)*settle;leg.userData.shin.rotation.x+=(pose.knee-leg.userData.shin.rotation.x)*settle;leg.userData.ankle.rotation.x+=(pose.ankle-leg.userData.ankle.rotation.x)*settle;leg.position.y=.78;}
      for(const [i,arm] of model.arms.entries()){
        const q=p+i*Math.PI,gesture=Math.sin(f*1.05+i);
        const desired=accent*.35*Math.cos(q+.13)*b+(talking?-.18-.14*gesture:.018*Math.sin(f+i))*(1-b);
        arm.rotation.x+=(desired-arm.rotation.x)*Math.min(1,dt*9);
        arm.rotation.z+=((i===0?-1:1)*(talking?.22+.05*Math.sin(f):.13)-arm.rotation.z)*Math.min(1,dt*8);
        const elbow=-.18*b-.19*Math.max(0,Math.cos(q))*b+(talking?-.36-.16*Math.sin(f+i):-.045)*(1-b);
        arm.userData.elbow.rotation.x+=(elbow-arm.userData.elbow.rotation.x)*Math.min(1,dt*9);
      }
    }
  }

  function sceneActor(person,x,z){
    const group=propGroup([x,z]);group.visible=false;
    const model=avatar(person,group);
    return {group,model};
  }
  return {load,snapshot,gaitPose,hasItem:id=>bag.has(id),findTape(){if(!bag.has('fieldTape')){add('fieldTape');read('fieldTape');}},legacyStage,nav,actionLabel,interact,inventory,close,animate,sceneActor,
    soundPhase:()=>step<5?1:step<12?2:step<15?3:4,
    repaired:()=>step>=5, anomalyOpen:()=>step>=7&&step<=14, finished:()=>step===goals.length-1,
    optionalPoints:()=>[],
    markers:()=>{const active=activeEntries();return (step===13?active.slice(0,1):active).map(pointOf);}};
};
