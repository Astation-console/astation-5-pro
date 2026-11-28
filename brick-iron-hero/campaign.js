/* Authored campaign for the existing Brick Iron Hero world.
   A mission ID is a checkpoint; the contents of an open puzzle survive a reload. */
(() => {
'use strict';
const names = {tony:'Tony',yinsen:'Yinsen',pepper:'Pepper',mark1:'Mark I',mark2:'Mark II',mark3:'Mark III',war:'War Machine'};
const chapters = {
  cell:'I · Serce z odzysku',escape:'II · Ostatni wagon',home:'III · Powrót do Malibu',silver:'IV · Srebrny prototyp',
  red:'V · Czerwone skrzydła',fair:'VI · Noc na Expo',signal:'VII · Fałszywa komenda',sea:'VIII · Sztorm na platformie',dawn:'IX · Ostatnia zmiana'
};
const stages = [];
function step(id,chapter,area,title,brief,hero,kind,points,options={}) {
  stages.push({id,chapter,area,title,brief,hero,kind,points,...options});
}
const C='cave', H='workshop', E='expo', R='roxxon';
step('doctor','cell',C,'Człowiek przy lampie','Odszukaj Yinsena w bocznej izbie.','tony','talk',[[-13.9,7.2]],{scene:'caveIntro', text:'YINSEN — Jeśli lampka na twojej piersi zgaśnie, mamy problem. Jeśli zgaśnie moja, wystarczy wymienić żarówkę.',unlocks:['yinsen']});
step('crank','cell',C,'Iskra na próbę','Podejdź do ręcznej prądnicy przy łóżku.','yinsen','mix',[[-4.5,9]],{board:'reactor'});
step('coil','cell',C,'Miedź z odzysku','Przenieś cewkę z magazynu na stół montażowy.','tony','carry',[[13.6,6.7],[7.2,8.5]],{prop:'coil'});
step('heart','cell',C,'Pierwszy reaktor','Połącz zasilanie reaktora przy stole.','tony','wire',[[6.6,7.8]],{board:'heart'});
step('stock','cell',C,'Spis bez spisu','Sprawdź skrzynie opisane wskazówką Yinsena.','yinsen','search',[[9.4,9.7],[-8.6,8.5],[13.8,5.8]],{clue:'Szukamy stali na osłony. Skrzynia z dwoma równoległymi paskami przeszła próbę udaru.',marks:['●','Ⅱ','▴'],correct:1,loot:'stalowe osłony'});
step('chassis','cell',C,'Szyty na miarę','Dopasuj elementy Mark I przy stole.','tony','fit',[[7.2,7.7]],{board:'chassis',unlocks:['mark1']});
step('bulkhead','escape',C,'Przejście techniczne','Podsuń ciężki wózek pod styki bramy.','mark1','push',[[-6.2,5.6],[-2.0,5.6]],{scene:'caveArmor',startHero:'mark1',unlockGate:'power'});
step('pump','escape',C,'Korytarz pod wodą','Przywróć obieg wody przy pompach we wschodniej komorze.','tony','mix',[[13.5,-.9]],{board:'pump',unlockGate:'exit'});
step('rescue','escape',C,'Światło dzienne','Odprowadź technika z bocznicy przez bramę na pustynię.','mark1','escort',[[-12.9,-.1],[0,-5],[0,-14.5]],{gold:'Jaskinia otwarta',outro:'caveExit'});
step('pepper','home',H,'Serwis po godzinach','Spotkaj Pepper przy samochodzie w garażu.','tony','talk',[[-13.8,4]],{scene:'malibuArrival',spawn:[0,7],startHero:'tony',text:'PEPPER — Zakładam, że faktura za zniszczoną koszulę też pójdzie na badania i rozwój?',unlocks:['pepper']});
step('permission','home',H,'Podwójny podpis','Zaloguj Pepper przy terminalu JARVIS-a.','pepper','memory',[[-6.8,1.1]],{board:'access'});
step('diagnosis','home',H,'Zimny start','Zamknij obwód diagnostyczny platformy.','tony','wire',[[6.3,-4.8]],{board:'servo'});
step('silverShell','silver',H,'Na własnych nogach','Złóż ramę srebrnego prototypu.','tony','fit',[[7.1,-5.2]],{board:'silver',unlocks:['mark2']});
step('balance','silver',H,'Pierwsze oderwanie','Utrzymaj stabilny zawis w dwóch punktach pomiarowych.','mark2','hover',[[-6.2,4],[3.1,1.5]],{scene:'mk2First',startHero:'mark2'});
step('icing','silver',H,'Granica zasięgu','Zbadaj warunki nad tarasem oceanicznym w zawisie.','mark2','hover',[[12.7,-8.4]]);
step('descent','silver',H,'Awaria na podejściu','Wyląduj na żółtym lądowisku i wyłącz lot.','mark2','land',[[7,-3.3]],{scene:'mk2Ice'});
step('insulator','silver',H,'Warstwa izolacji','Przynieś z garażu kasetę z powłoką odladzającą.','tony','carry',[[-13.1,4.9],[7,-4.4]],{prop:'case',startHero:'tony'});
step('heaters','red',H,'Próba obciążenia','Ustaw pobór mocy grzałek i stabilizatorów.','tony','mix',[[-7,.9]],{board:'ice'});
step('redShell','red',H,'Czerwień i złoto','Zamontuj nowy pancerz na platformie.','tony','fit',[[7,-5.3]],{board:'red',unlocks:['mark3']});
step('calibrate','red',H,'Próba polowa','Naładuj z odległości dwie odbiorcze tarcze repulsora.','mark3','aim',[[-4.3,4.3],[5.2,.8]],{scene:'mk3Assembly',startHero:'mark3',outro:'mk3Test',gold:'Pierwszy lot Mark III'});
step('expoLights','fair',E,'Gdy gasną reflektory','Przywróć światła ewakuacyjne przy pulpicie sceny.','pepper','wire',[[-6,-4]],{scene:'expoBlackout',spawn:[0,6.7],startHero:'pepper',board:'expo'});
step('audience','fair',E,'Droga do wyjścia','Zbierz obsługę spod trybuny i przeprowadź ją do strefy zbiórki.','pepper','escort',[[-7.3,4],[.3,.8],[6.7,5.5]]);
step('broadcast','fair',E,'Nie ten nadajnik','Ustal, który nadajnik podszywa się pod system pokazowy.','tony','search',[[-6.4,-4.8],[.8,-4.8],[6.5,-4.8]],{clue:'Prawdziwy sygnał ma parzyste impulsy. Wskaż antenę wysyłającą nieparzyste pakiety.',marks:['Ⅱ','Ⅲ','Ⅳ'],correct:1,loot:'adres fałszywego nadajnika'});
step('decoder','signal',E,'Odpowiedź na zakłócenia','Odtwórz kod pomiędzy fałszywymi komendami.','tony','memory',[[1.2,-4]],{board:'decoder',unlocks:['war']});
step('gantry','signal',E,'Zablokowana kładka','Dociśnij podporę do punktu montażowego.','war','push',[[-6.0,2.2],[-1.1,2.2]],{scene:'rhodeyArrival',startHero:'war'});
step('swarm','signal',E,'Pusty korytarz powietrzny','Wyślij impulsy do aktywnych przekaźników, aby zawrócić drony.','war','aim',[[5.7,-3.4],[-4.8,-2],[3.5,3.8]],{gold:'Światła nad Expo'});
step('sos','sea',R,'Po drugiej stronie radia','Odczytaj wezwanie załogi na mostku platformy.','pepper','memory',[[-6,-4.8]],{scene:'offshoreStorm',spawn:[0,6.9],startHero:'pepper',board:'sos'});
step('coolant','sea',R,'Sól w wymienniku','Zrównoważ temperaturę i przepływ chłodziwa.','tony','mix',[[-6.6,3.2]],{board:'coolant'});
step('light','sea',R,'Martwy sektor','Przynieś akumulator z kontenera do latarni lądowiska.','war','carry',[[6.3,4.8],[5.7,-4.8]],{prop:'cell'});
step('beacon','sea',R,'Linia brzegowa','Uruchom światła naprowadzające przed lądowaniem.','pepper','wire',[[6.1,-3.8]],{board:'beacon'});
step('crane','dawn',R,'Ciężar na haku','Zasuń przeciwwagę, żeby opuścić pomost.','war','push',[[3.2,1.3],[7.2,1.3]]);
step('spotter','dawn',R,'Oko w chmurach','Odszukaj załogę z powietrza w dwóch sektorach.','mark3','hover',[[-6.3,-4.5],[6.1,3.1]]);
step('nightShift','dawn',R,'Ostatnia zmiana','Doprowadź mechaników po odsłoniętym pomoście na lądowisko.','pepper','escort',[[-6.6,5.1],[-1,-1],[6.4,-4.4]],{outro:'cleanSlate',gold:'Wszyscy na pokładzie'});
const archives = {
 cave:{id:'ledger',at:[-4.4,-8.6],prop:'book',title:'Notatnik Yinsena',hero:'yinsen',text:'Na odwrocie listy części widnieją imiona ludzi, którym Yinsen pomógł wydostać się z kopalni.'},
 workshop:{id:'prototype',at:[11.2,6],prop:'coil',title:'Pierwszy serwomotor',hero:'tony',text:'DUM-E zachował swój pierwszy serwomotor. Na obudowie widnieje podpis Pepper: „Nie wyrzucać”.'},
 expo:{id:'pass',at:[-7.8,6.8],prop:'book',title:'Identyfikator technika',hero:'pepper',text:'Wpis w dzienniku potwierdza, że technik przerwał pokaz jeszcze przed alarmem.'},
 roxxon:{id:'radio',at:[5,-5.6],prop:'case',title:'Czarna skrzynka',hero:'war',text:'Z odzyskanej taśmy słychać, jak załoga prowadzi sąsiedni statek przez mgłę.'}
};
const boards = {
 heart:{name:'Mostek reaktora',info:'Połącz niebieskie wejście z prawym stykiem. Obracaj segmenty ścieżki.',layout:0},
 servo:{name:'Magistrala serwomechanizmów',info:'Odbuduj ścieżkę od złącza zasilania do złącza testowego.',layout:1},
 expo:{name:'Awaryjny obwód trybun',info:'Przeprowadź energię przez podłogę sceny do lamp awaryjnych.',layout:2},
 beacon:{name:'Linia lamp naprowadzających',info:'Połącz baterię zapasową z prawą szyną sygnalizacyjną.',layout:3},
 reactor:{name:'Prądnica ręczna',info:'Żarówka potrzebuje 7 jednostek mocy. Strzałka ciepła musi wskazać 5.',axes:['Obroty','Obciążenie'],target:[7,5],matrix:[[2,1],[1,1]],answer:[2,3]},
 pump:{name:'Zawór obejściowy',info:'Jednocześnie osiągnij 8 jednostek przepływu i 7 jednostek ciśnienia.',axes:['Pompa','Obejście'],target:[8,7],matrix:[[2,1],[1,2]],answer:[3,2]},
 ice:{name:'Obwód odladzania',info:'Dopasuj zasilanie do obu odczytów: 7 jednostek mocy i 8 jednostek ciepła.',axes:['Stabilizator','Grzałka'],target:[7,8],matrix:[[2,1],[1,2]],answer:[2,3]},
 coolant:{name:'Pompy obiegowe',info:'Utrzymaj obieg na poziomie 9 i chłodzenie na poziomie 6.',axes:['Obieg główny','Chłodnica'],target:[9,6],matrix:[[2,1],[1,1]],answer:[3,3]},
 chassis:{name:'Płyta piersiowa Mark I',parts:['Lewy zawias','Obejma reaktora','Osłona barku'],target:[1,3,2]},
 silver:{name:'Montaż Mark II',parts:['Dysza stopy','Tuleja siłownika','Kołnierz szyjny'],target:[2,1,3]},
 red:{name:'Montaż Mark III',parts:['Soczewka dłoni','Osłona dyszy','Pierścień wizjera'],target:[3,2,1]},
 access:{name:'Klucz dostępu Pepper',info:'Zapamiętaj kolejność podświetlonych znaków. Potem powtórz ją na terminalu.',sequence:[0,2,1,3]},
 decoder:{name:'Dekoder telemetrii',info:'Odbierz wzorzec z nadajnika i powtórz pięć sygnałów.',sequence:[2,0,3,1,2]},
 sos:{name:'Radio na mostku',info:'Powtórz pakiet wywoławczy załogi. Symbole odpowiadają czterem kanałom.',sequence:[3,1,0,1,2]}
};
const symbols=['●','▲','■','◆'];
const paths=[[3,0,1,4,5],[3,4,1,2,5],[3,6,7,4,5],[3,0,1,2,5]];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const rotateMask=(mask,n)=>((mask<<n)|(mask>>(4-n)))&15;
function direction(a,b) {return b-a===-3?1:b-a===1?2:b-a===3?4:8}
function wireData(layout) {
 const path=paths[layout], masks=[3,6,9,10,5,12,6,3,9];
 path.forEach((p,i)=>{masks[p]=(i?direction(p,path[i-1]):8)|(i<path.length-1?direction(p,path[i+1]):2)});
 return masks;
}
function connectivity(masks) {
 let power=new Set(); if(!(masks[3]&8))return power;
 let queue=[3];power.add(3);
 for(let i=0;i<queue.length;i++){
  const n=queue[i],cx=n%3,cy=Math.floor(n/3);
  [[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]].forEach(([dx,dy,dir,back])=>{
   const x=cx+dx,y=cy+dy,k=y*3+x;
   if(x>=0&&x<3&&y>=0&&y<3&&(masks[n]&dir)&&(masks[k]&back)&&!power.has(k)){power.add(k);queue.push(k)}
  });
 }
 return power;
}
function migrated(meta,legacy) {
 let id='doctor', area=meta.last;
 if(meta.workshopDone||legacy?.stage===3)id='expoLights';
 else if(legacy?.stage===2||legacy?.built)id='calibrate';
 else if(meta.prototypeTested)id='insulator';
 else if(meta.prototypeBuilt)id='balance';
 else if(meta.diagnostics)id='silverShell';
 else if(meta.caveDone||legacy&&area!=='cave')id=legacy?.stage===1?'diagnosis':'pepper';
 else if(meta.cave?.stage>=2)id='rescue';
 else if(meta.cave?.stage===1)id=meta.cave.switches?.includes('power')?'pump':'bulkhead';
 else if(meta.cave?.parts?.length)id=meta.cave.parts.length>=6?'chassis':'stock';
 return {version:2,id,phase:0,started:false,completed:[],archives:[],puzzle:null,outro:null,done:false};
}

function createHeroCampaign(B) {
 const {T,player,scene,meta}=B;
 let data=null,world=null,beacon=null,token=null,optional=null,prop=null,escorts=[],objects=[],materials=[];
 let area='',live=false,cinematic=false,modal=false,clock=0,hold=0,keyLatch=false,feedback='',archiveFocus=false;
 let memoryTimer=0,memoryPulse=-1,listener=null,menuIndex=0,swatch=[],charge=0;
 const distance=(point)=>Math.hypot(player.position.x-point[0],player.position.z-point[1]);
 const mission=()=>data&&!data.done?stages.find(s=>s.id===data.id):null;
 const index=()=>data?.done?stages.length:Math.max(0,stages.findIndex(s=>s.id===data?.id));
 const enabled=()=>live&&!!data&&!data.done&&!B.free?.();
 const write=()=>{if(data){meta.journey=data;B.save?.()}};
 const current=()=>B.current?.()||'tony';
 const point=(m)=>m.points[Math.min(data.phase,m.points.length-1)];
 const ui=document.createElement('section');
 ui.id='heroMissionBoard';ui.className='hero-board';ui.hidden=true;ui.role='dialog';ui.tabIndex=-1;ui.setAttribute('aria-modal','true');ui.setAttribute('aria-labelledby','heroBoardTitle');document.body.append(ui);
 const style=document.createElement('style');style.textContent=`
 .hero-board[hidden]{display:none!important}.hero-board{position:fixed;inset:0;z-index:15;display:grid;place-items:center;background:#071019bb;color:#e7edf0;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));font:500 15px/1.35 system-ui;touch-action:manipulation}
 .hero-console{position:relative;box-sizing:border-box;background:linear-gradient(145deg,#223442,#101b26 72%);border:1px solid #7295a5;border-top:4px solid #ffbd53;box-shadow:0 18px 70px #0009;border-radius:12px;width:min(95vw,440px);max-height:100%;overflow-y:auto;padding:18px 20px;overscroll-behavior:contain;color:#eef7fa}
 .hero-console h2{font-size:clamp(18px,3.6vw,27px);margin:0 32px 4px 0;line-height:1.12}.hero-console p{margin:8px 0;color:#cfdee4}.hero-console button{touch-action:manipulation;color:#e9faff;background:#294655;border:1px solid #648997;border-radius:7px;min-height:42px;min-width:42px;box-shadow:none;font:700 16px system-ui;padding:5px 9px}.hero-console button:focus-visible,.hero-console button.h-selected{outline:2px solid #ffc164;outline-offset:1px;color:white}.hero-console .h-close{position:absolute;right:10px;top:8px;min-height:34px;min-width:34px}.hero-console .h-feedback{min-height:1.2em;color:#ffce72;font-size:13px}.hero-console .h-submit{width:100%;background:#edc176;color:#14202a;border:0;margin-top:2px}
 .h-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;width:154px;margin:auto}.hero-console .h-wire{padding:0;aspect-ratio:1;position:relative;background:#152634;min-height:0}.h-pipe{position:absolute;background:#7b959b}.h-powered .h-pipe{background:#67eed2;box-shadow:0 0 6px #47dfc0}.h-pipe.h-core{width:18%;height:18%;inset:41%;border-radius:50%}.h-n{height:50%;width:13%;top:0;left:44%}.h-e{height:13%;width:50%;top:44%;right:0}.h-s{height:50%;width:13%;bottom:0;left:44%}.h-w{height:13%;width:50%;top:44%;left:0}.h-wire[data-index="3"]:after,.h-wire[data-index="5"]:after{position:absolute;top:25%;font:900 17px system-ui;color:#6aead4;content:'➜'}.h-wire[data-index="3"]:after{right:108%}.h-wire[data-index="5"]:after{left:108%}
 .h-row{display:flex;align-items:center;gap:8px;margin:8px 0}.h-row strong{flex:1;font-size:14px}.h-readouts{display:flex;gap:8px;margin:9px 0}.h-readouts span{flex:1;text-align:center;padding:8px 4px;background:#0c1c28;border-radius:5px;font-size:13px}.h-readouts b{display:block;font:700 22px monospace;color:#98e3e3}.h-signals{display:flex;justify-content:center;gap:5px;margin:12px 0}.h-signals button{flex:1}.hero-console button.h-pulse{background:#ffce72;color:#13212b;transform:scale(1.06)}.h-fit{font:700 25px system-ui;color:#74e4d5;min-width:40px;text-align:center}.h-reference{color:#ffcf85;font-size:19px}.h-memo{text-align:center;font:600 22px monospace;letter-spacing:.12em;min-height:26px}.hero-console button:disabled{opacity:.5}.hero-console .h-small{font-size:12px}.h-again{width:100%}
 @media(max-height:470px) and (orientation:landscape){.hero-console{padding:8px 14px;width:min(74vw,460px)}.hero-console h2{font-size:18px}.hero-console p,.h-row,.h-readouts{margin:4px 0}.h-grid{width:105px}.hero-console .h-wire{min-width:0}.hero-console .h-feedback{font-size:12px}.hero-console button{min-height:33px}}
 `;document.head.append(style);
 const saveTemp=()=>{if(enabled())write()};
 const fmt=(n)=>['↑','→','↓','←'][n&3];
 const el=(tag,cls,txt)=>{let o=document.createElement(tag);if(cls)o.className=cls;if(txt!==undefined)o.textContent=txt;return o};
 function button(label,fn,cls='',aria=''){
  let b=el('button',cls,label);b.type='button';if(aria)b.setAttribute('aria-label',aria);
  b.onclick=e=>{e.stopPropagation();fn()};return b;
 }
 function gesture(name){B.gesture?.(name)}
 function initPuzzle(m) {
  if(data.puzzle?.id!==m.id){
   const n=m.kind==='wire'?9:m.kind==='fit'?3:2;
   data.puzzle={id:m.id,values:Array.from({length:n},(_,i)=>m.kind==='wire'?(1+i%3):0),input:[],seen:false};
   write();
  }
  return data.puzzle;
 }
 function closeBoard(){
  modal=false;clearTimeout(memoryTimer);memoryPulse=-1;feedback='';ui.hidden=true;ui.replaceChildren();
  document.activeElement?.blur?.();B.release?.();
 }
 function playback() {
  const m=mission();if(!modal||!m||m.kind!=='memory')return;
  const sequence=boards[m.board].sequence,p=data.puzzle;p.seen=false;p.input=[];feedback='Obserwuj sygnał…';memoryPulse=-1;renderBoard();
  let i=0;const next=()=>{if(!modal||mission()?.id!==m.id)return;if(i>=sequence.length){memoryPulse=-1;p.seen=true;feedback='Twoja kolej.';write();renderBoard();return}
   memoryPulse=sequence[i++];renderBoard();memoryTimer=setTimeout(()=>{memoryPulse=-1;renderBoard();memoryTimer=setTimeout(next,175)},530)};
  clearTimeout(memoryTimer);memoryTimer=setTimeout(next,340);
 }
 function modify(i,amount) {
  const m=mission(),p=data.puzzle;
  if(m.kind==='mix')p.values[i]=clamp(p.values[i]+amount,0,4);
  else p.values[i]=(p.values[i]+amount+4)%4;
  feedback='';B.sfx?.('click');gesture(m.kind==='fit'?'build':'terminal');saveTemp();renderBoard();
 }
 function submit() {
  const m=mission(),b=boards[m.board],v=data.puzzle.values;
  let valid=false;
  if(m.kind==='wire'){
   const masks=wireData(b.layout).map((s,i)=>rotateMask(s,v[i])),net=connectivity(masks);
   valid=net.has(5)&&!!(masks[5]&2);
  }else if(m.kind==='mix'){valid=b.target.every((t,i)=>v[0]*b.matrix[i][0]+v[1]*b.matrix[i][1]===t)}
  else if(m.kind==='fit')valid=b.target.every((a,i)=>a===v[i]);
  if(valid){closeBoard();finishStep();return}
  feedback=m.kind==='wire'?'Brak połączenia. Zasilana część obwodu świeci na zielono.':m.kind==='mix'?'Oba odczyty muszą zgadzać się jednocześnie.':'Wyrównaj znaczniki części ze strzałką na gnieździe.';
  B.sfx?.('metal');renderBoard();
 }
 function renderBoard() {
  if(!modal)return;
  const m=mission(),b=boards[m.board],p=data.puzzle,v=p.values;
  const panel=el('div','hero-console'),h=el('h2','',b.name);h.id='heroBoardTitle';panel.append(h,button('×',closeBoard,'h-close','Zamknij urządzenie'));
  panel.append(el('p','',b.info||'Dopasuj wypust każdej części do strzałki na gnieździe.'));
  if(m.kind==='wire'){
   const grid=el('div','h-grid'),masks=wireData(b.layout).map((s,i)=>rotateMask(s,v[i])),powered=connectivity(masks);
   masks.forEach((mask,i)=>{
    let cell=button('',()=>modify(i,1),'h-wire'+(powered.has(i)?' h-powered':''),'Obróć segment '+(i+1));cell.dataset.index=i;
    cell.append(el('i','h-pipe h-core'));['n','e','s','w'].forEach((s,j)=>{if(mask&(1<<j))cell.append(el('i','h-pipe h-'+s))});grid.append(cell);
   });panel.append(grid);
  }else if(m.kind==='mix'){
   const read=el('div','h-readouts');
   b.target.forEach((t,i)=>{let s=el('span','',['Odczyt A','Odczyt B'][i]),value=v[0]*b.matrix[i][0]+v[1]*b.matrix[i][1];s.append(el('b','',value+' / '+t));read.append(s)});panel.append(read);
   b.axes.forEach((a,i)=>{const row=el('div','h-row'),minus=button('−',()=>modify(i,-1),'','Zmniejsz '+a),plus=button('+',()=>modify(i,1),'','Zwiększ '+a);
    row.append(el('strong','',a),minus,el('span','h-fit',v[i]),plus);panel.append(row)});
  }else if(m.kind==='fit'){
   b.parts.forEach((a,i)=>{let row=el('div','h-row');row.append(el('strong','',a),el('span','h-reference','Gniazdo '+fmt(b.target[i])),button('↻ '+fmt(v[i]),()=>modify(i,1),'','Obróć: '+a));panel.append(row)});
  }else if(m.kind==='memory'){
   const row=el('div','h-signals');
   symbols.forEach((s,i)=>{const key=button(s,()=>{
    if(!p.seen)return;const n=p.input.length;
    if(b.sequence[n]!==i){p.input=[];feedback='Inna kolejność. Możesz odtworzyć sygnał ponownie.';B.sfx?.('metal')}
    else{p.input.push(i);feedback='';B.sfx?.('click')}
    if(p.input.length===b.sequence.length){closeBoard();finishStep();return}
    write();renderBoard();
   },memoryPulse===i?'h-pulse':'','Kanał '+(i+1));key.disabled=!p.seen;row.append(key)});
   const memo=el('div','h-memo',b.sequence.map((v,i)=>p.input[i]===undefined?'·':symbols[p.input[i]]).join(' '));panel.append(row,memo,button('Odtwórz sygnał',playback,'h-again'));
  }
  const msg=el('p','h-feedback',feedback||' ');msg.setAttribute('aria-live','polite');panel.append(msg);
  if(m.kind!=='memory')panel.append(button(m.kind==='fit'?'Zatrzaśnij mocowania':m.kind==='wire'?'Sprawdź obwód':'Zatwierdź nastawy',submit,'h-submit'));
  ui.replaceChildren(panel);
  const choices=[...ui.querySelectorAll('button:not(:disabled)')];menuIndex=clamp(menuIndex,0,Math.max(0,choices.length-1));if(keyLatch)choices[menuIndex]?.classList.add('h-selected');
 }
 function openBoard(m){
  B.release?.();modal=true;menuIndex=1;keyLatch=false;feedback='';initPuzzle(m);ui.hidden=false;renderBoard();ui.focus({preventScroll:true});
  if(m.kind==='memory'&&!data.puzzle.seen)playback();
 }
 function input(code){
  if(!modal)return false;const choices=[...ui.querySelectorAll('button:not(:disabled)')];if(!choices.length)return true;
  if(['Escape','Backspace','KeyB','B'].includes(code)){closeBoard();return true}
  if(['Enter','Space','KeyE','A'].includes(code)){choices[menuIndex]?.click();return true}
  const m=mission(),grid=m?.kind==='wire'&&menuIndex>=1&&menuIndex<=9,dirs={ArrowLeft:-1,ArrowRight:1,ArrowUp:grid?-3:-1,ArrowDown:grid?3:1};
  if(code in dirs){keyLatch=true;menuIndex=(menuIndex+dirs[code]+choices.length)%choices.length;renderBoard()}
  return true;
 }
 listener=e=>{if(!modal)return;if(['Tab','ShiftLeft','ShiftRight'].includes(e.code))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)input(e.code)};
 window.addEventListener('keydown',listener,true);

 // Mission objects are short-lived; common unit geometries and palette are shared.
 const geom={box:new T.BoxGeometry(),stud:new T.CylinderGeometry(1,1,1,12),ring:new T.TorusGeometry(1,.065,6,36),cone:new T.ConeGeometry(1,1,4),sphere:new T.SphereGeometry(1,12,8)};
 const pal=new Map(),flat=new Map(),speakers=new Map();
 function material(color,light=false){
  const cache=light?flat:pal;if(!cache.has(color)){let m=light?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.38,metalness:.12});cache.set(color,m);materials.push(m)}return cache.get(color);
 }
 function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
 function part(parent,key,x,y,z,w,h,d,color,light=false){let mesh=new T.Mesh(geom[key],material(color,light));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.castShadow=!light;mesh.receiveShadow=!light;parent.add(mesh);return mesh}
 function box(g,x,y,z,w,h,d,c,l=false){return part(g,'box',x,y,z,w,h,d,c,l)}
 function stud(g,x,y,z,r,h,c){return part(g,'stud',x,y,z,r,h,r,c)}
 const yellow=0xffc257,cyan=0x72e2e9,petrol=0x264752,silver=0xaeb9b5;
 function marker(g,style=0){
  const m=group(g),ring=part(m,'ring',0,.22,0,.62,.62,.62,style?0xffbd60:cyan,true);ring.rotation.x=Math.PI/2;
  for(let i=0;i<4;i++){const a=i*Math.PI*.5;let dash=box(m,Math.sin(a)*.78,.22,Math.cos(a)*.78,.075,.035,.22,style?0xffbd60:cyan,true);dash.rotation.y=a}
  return m;
 }
 function cargoMesh(g,id){
  const p=group(g);
  if(id==='coil'){
   for(let j=0;j<5;j++){const winding=part(p,'ring',0,j*.047-.07,0,.145,.145,.145,0xc17b48);winding.rotation.x=Math.PI/2}
   for(const y of [-.10,.15])stud(p,0,y,0,.19,.045,petrol);
  } else if(id==='book'){
   box(p,0,0,0,.38,.08,.32,0x835537);box(p,0,.054,0,.34,.03,.28,0xe9cf9a);box(p,0,.08,0,.38,.023,.31,0x965b39);box(p,-.13,.098,0,.03,.015,.28,0xe4ae54);
  }else{
   box(p,0,0,0,.34,.28,.21,id==='cell'?0xdbc66e:0xb96134);box(p,0,.1,.115,.32,.035,.02,petrol);box(p,.08,.03,.118,.075,.075,.025,cyan,true);
   for(const x of [-.11,.11])box(p,x,.19,0,.045,.14,.055,petrol);box(p,0,.25,0,.24,.045,.055,petrol);
  }
  const handle=stud(p,0,0,-.18,.042,.21,petrol);handle.rotation.x=Math.PI/2;return p;
 }
 function speaker(g,id){
  if(!B.figure?.variant)return worker(g,id);
  if(!speakers.has(id))speakers.set(id,B.figure.variant(id));
  const rig=speakers.get(id);g.add(rig);rig.visible=true;return rig;
 }
 function worker(g,who='tech'){
  const person=group(g),coat=who==='pepper'?0x294c69:who==='yinsen'?0xaca694:0xf5ab36,skin=who==='yinsen'?0xb78055:0xe2a570;
  const hips=box(person,0,.63,0,.48,.16,.33,0x2b3645);hips.name='belt';
  let legs=[];for(let s of [-1,1]){let leg=group(person,s*.14,.61,0);box(leg,0,-.24,0,.24,.46,.27,0x374656);box(leg,0,-.46,.045,.24,.12,.35,0x293743);legs.push(leg)}
  const torso=box(person,0,.97,0,.54,.57,.34,coat);box(torso,0,0,.52,.1,.85,.05,0x384553);
  for(const s of [-1,1]){const arm=group(person,s*.34,1.15,0);arm.rotation.z=s*.12;box(arm,0,-.13,0,.17,.38,.22,coat);stud(arm,0,-.36,0,.082,.14,skin)}
  const head=stud(person,0,1.48,0,.219,.40,skin);head.name='head';
  for(const s of [-1,1])box(person,s*.085,1.52,.198,.042,.044,.022,0x292629);box(person,.003,1.40,.218,.087,.018,.009,0x985f47);
  stud(person,0,1.70,0,.22,.08,who==='tech'?yellow:0x554131);
  if(who==='tech'){stud(person,0,1.75,0,.248,.12,yellow);box(person,0,1.692,.158,.48,.057,.20,yellow);for(const s of [-1,1])box(person,s*.12,.99,.179,.044,.41,.019,0xffdd81)}
  else if(who==='yinsen'){for(const s of [-1,1])box(person,s*.087,1.52,.211,.142,.078,.011,0x6e6661);box(person,0,1.52,.214,.042,.022,.012,0x574a44)}
  person.userData.walkLegs=legs;return person;
 }
 function buildPush(p,m) {
  const g=group(p);const rail=group(p),a=m.points[0],b=m.points[1],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  rail.position.set((a[0]+b[0])/2,.13,(a[1]+b[1])/2);rail.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);
  for(const x of [-.36,.36])box(rail,x,0,0,.07,.06,length+.8,silver);
  for(let i=0;i<length*2;i++)box(rail,0,-.018,i*.5-length/2,.95,.07,.11,0x5d554d);
  const hull=m.area==='cave'?0xa6784e:m.area==='expo'?0xc3973f:0x69918e;
  box(g,0,.57,0,.84,.73,.72,hull);box(g,0,.22,0,1.07,.12,.88,petrol);
  for(const s of [-1,1]){box(g,s*.37,.65,.36,.072,.68,.034,silver);for(const z of [-.27,.27]){const w=stud(g,s*.44,.21,z,.15,.12,0x384351);w.rotation.z=Math.PI/2}}
  for(const x of [-.25,.25])for(const z of [-.19,.19])stud(g,x,.98,z,.1,.077,hull);return g;
 }
 function makeGoal(g,m,pt,i){
  const o=group(g,pt[0],0,pt[1]);if(m.kind==='search'){
   box(o,0,.45,0,.78,.56,.64,0x8d6a49);box(o,0,.74,0,.82,.14,.68,0xb99361);
   const ch=m.marks[i];const n=ch==='Ⅱ'?2:ch==='Ⅲ'?3:ch==='Ⅳ'?4:1;
   for(let j=0;j<n;j++){const x=(j-(n-1)/2)*.135;if(ch==='●'){let d=stud(o,0,.42,.329,.112,.025,yellow);d.rotation.x=Math.PI/2}else if(ch==='▴'){const d=part(o,'cone',0,.44,.335,.12,.21,.035,yellow);d.rotation.y=.78}else box(o,x,.44,.335,.055,.27,.025,yellow)}
  }else if(m.kind==='aim'){
   stud(o,0,.30,0,.22,.53,petrol);const d=stud(o,0,1.05,0,.36,.20,petrol);d.rotation.x=Math.PI/2;
   const ring=part(o,'ring',0,1.05,.12,.305,.305,.305,cyan,true);ring.rotation.x=0;box(o,0,1.05,.14,.12,.12,.05,yellow,true);
  }else if(m.kind==='hover'){
   let mast=stud(o,0,.55,0,.067,.9,petrol);mast.name='mast';stud(o,0,.12,0,.27,.14,silver);part(o,'sphere',0,1.09,0,.1,.1,.1,cyan,true);
   const halo=part(o,'ring',0,2.75,0,.75,.75,.75,cyan,true);halo.rotation.x=Math.PI/2;
  }
  return o;
 }
 function clearProps(){
  world?.removeFromParent();prop?.removeFromParent();world=null;beacon=token=optional=prop=null;escorts=[];objects=[];hold=0;archiveFocus=false;charge=0;
 }
 function attachCargo(m){
  if(prop||m.kind!=='carry'||data.phase!==1)return;
  const figure=player.children.find(x=>x.visible&&x.userData?.grips?.[1]),socket=figure?.userData?.grips?.[1];
  if(!socket)return;prop=cargoMesh(socket,m.prop);prop.position.set(0,0,.17);
 }
 function rebuild(){
  clearProps();const m=mission();if(!m||!enabled())return;
  world=group(scene);world.name='Mission · '+m.id;beacon=marker(world);
  if(['hover','search','aim'].includes(m.kind))objects=m.points.map((pt,i)=>makeGoal(world,m,pt,i));
  if(m.kind==='carry'&&data.phase===0){token=cargoMesh(world,m.prop);token.scale.setScalar(1.65);let p=m.points[0];token.position.set(p[0],.48,p[1])}
  if(m.kind==='talk'){token=speaker(world,m.area==='workshop'?'pepper':'yinsen');let p=m.points[0];token.position.set(p[0],.1,p[1]);token.rotation.y=.65}
  if(m.kind==='push'){token=buildPush(world,m);const p=data.object||m.points[0];token.position.set(p[0],.09,p[1])}
  if(m.kind==='escort'){for(let i=0;i<(m.area==='cave'?1:2);i++){let npc=worker(world);let p=data.followers?.[i]||[m.points[0][0]+i*.55,m.points[0][1]-i*.62];npc.position.set(p[0],.10,p[1]);npc.userData.route=(data.routes?.[i]||[]).map(p=>p.slice());escorts.push(npc)}}
  const a=archives[m.area];
  if(!data.archives.includes(a.id)){optional=group(world,a.at[0],0,a.at[1]);const disk=marker(optional,1);disk.scale.setScalar(.65);const p=cargoMesh(optional,a.prop);p.position.y=.43;p.scale.setScalar(1.45)}
  attachCargo(m);updateObjects(0);
 }
 function checkpointFollowers(){
  if(!escorts.length)return;
  data.followers=escorts.map(o=>[o.position.x,o.position.z]);
  data.routes=escorts.map(o=>(o.userData.route||[]).map(p=>p.slice()));
 }
 function updateObjects(dt) {
  const m=mission();if(!m||!world)return;world.visible=enabled()&&!cinematic;
  if(!world.visible)return;
  if(m.kind==='carry')attachCargo(m);
  if(m.kind==='talk'&&token?.userData?.head){
   const d=distance(m.points[0]),facing=Math.atan2(player.position.x-token.position.x,player.position.z-token.position.z);
   const turn=Math.atan2(Math.sin(facing-token.rotation.y),Math.cos(facing-token.rotation.y));
   token.userData.head.rotation.y=clamp(turn,-.62,.62)*clamp((7-d)/4,0,1);
   token.userData.head.rotation.x=-.045*Math.cos(clock*.9);
  }
  let target=point(m);
  if(m.kind==='search'){
   let i=0;for(let j=1;j<m.points.length;j++)if(distance(m.points[j])<distance(m.points[i]))i=j;target=m.points[i];
   objects.forEach((o,j)=>o.visible=!data.checked?.includes(j));
  }
  if(m.kind==='push'&&data.phase===0)target=data.object||m.points[0];
  if(m.kind==='aim'||m.kind==='hover')objects.forEach((o,j)=>o.visible=j===data.phase);
  if(beacon){beacon.position.set(target[0],Math.sin(clock*2)*.025,target[1]);beacon.rotation.y=clock*.36}
  if(optional)optional.rotation.y=clock*.36;
  const a=archives[m.area];archiveFocus=!!optional&&distance(a.at)<1.4&&(distance(target)>1.45||distance(a.at)<distance(target));
  if(modal||cinematic)return;
  if(m.kind==='escort'&&data.phase>0){
   let lead=player.position;
   for(let i=0;i<escorts.length;i++){
    const o=escorts[i],route=o.userData.route,tail=route.length?route[route.length-1]:[o.position.x,o.position.z];
    const leadDistance=Math.hypot(lead.x-o.position.x,lead.z-o.position.z);
    if(leadDistance<6.5&&Math.hypot(lead.x-tail[0],lead.z-tail[1])>.26&&route.length<80)route.push([lead.x,lead.z]);
    if(leadDistance>.85&&leadDistance<6.5&&route.length){
     const target=route[0],dx=target[0]-o.position.x,dz=target[1]-o.position.z,d=Math.hypot(dx,dz);
     const motion=Math.min(d,dt*4.1);
     if(d>.001){o.position.x+=dx/d*motion;o.position.z+=dz/d*motion;o.rotation.y=Math.atan2(dx,dz)}
     if(d-motion<.045)route.shift();
     o.userData.walkLegs.forEach((l,k)=>l.rotation.x=Math.sin(clock*9+k*Math.PI)*.36);
    } else o.userData.walkLegs.forEach(l=>l.rotation.x=0);
    lead=o.position;
   }
   if(distance(target)<1.20&&escorts.every(o=>Math.hypot(o.position.x-target[0],o.position.z-target[1])<2.65))phaseDone();
  }else if(m.kind==='hover'){
   const stable=current()===m.hero&&B.flying?.()&&player.position.y>=1.60&&distance(target)<1.28;
   hold=clamp(hold+(stable?dt:-dt*2),0,1.45);if(hold>=1.45){phaseDone();return}
  }else if(m.kind==='land'&&current()===m.hero&&distance(target)<1.5&&!B.flying?.()&&player.position.y<.23)finishStep();
  else if(m.kind==='push'&&data.phase===1&&token&&current()===m.hero){
   const a=m.points[0],b=m.points[1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/len,uz=(b[1]-a[1])/len;
   const px=player.position.x-a[0],pz=player.position.z-a[1],along=px*ux+pz*uz,side=Math.abs(px*uz-pz*ux);
   const prev=(token.position.x-a[0])*ux+(token.position.z-a[1])*uz;
   if(side<1.05&&along>prev-1.30&&along<prev+.60&&player.position.y<.4){
    const next=clamp(Math.min(prev+dt*3.45,along+.78),prev,len);token.position.set(a[0]+next*ux,.09,a[1]+next*uz);data.object=[token.position.x,token.position.z];
    if(next>=len-.14){finishStep();return}
   }
  }
 }

 function applyMilestones() {
  const n=index(),passed=id=>n>stages.findIndex(s=>s.id===id);
  const flags={caveDone:passed('rescue'),diagnostics:passed('diagnosis'),prototypeBuilt:passed('silverShell'),prototypeTested:passed('descent'),mark3Built:passed('redShell'),workshopDone:passed('calibrate')};
  B.onEvent?.('legacy',flags);
  if(mission()?.area==='cave'){if(passed('bulkhead'))B.onEvent?.('gate','power');if(passed('pump'))B.onEvent?.('gate','exit')}
  for(const [id,hero] of [['doctor','yinsen'],['chassis','mark1'],['pepper','pepper'],['silverShell','mark2'],['redShell','mark3'],['decoder','war']])if(passed(id)&&!meta.unlocked?.includes(hero))B.unlock?.(hero);
 }
 function locate(m){
  const changed=area!==m.area;area=m.area;
  if(changed){B.onEvent?.('location',area);if(data.arrival&&m.spawn){player.position.set(m.spawn[0],0,m.spawn[1]);player.rotation.y=Math.PI}}
  if(data.arrival){data.arrival=false;write()}
 }
 function showScene(id,done){
  if(!id){done();return}cinematic=true;if(world)world.visible=false;B.release?.();
  let once=false;const expected=data;
  const end=()=>{if(once||expected!==data)return;once=true;cinematic=false;done()};
  if(B.cinema)B.cinema(id,end);else end();
 }
 function enter(){
  const m=mission();if(!m||!enabled())return;
  locate(m);applyMilestones();
  if(data.completed.includes(m.id)&&!data.outro){nextStage();return}
  if(!data.started){data.started=true;if(m.startHero&&current()!==m.startHero)B.select?.(m.startHero,true);data.entry=m.scene||null;write()}
  rebuild();
  if(data.outro){const next=()=>{data.outro=null;nextStage()};showScene(data.outro,next)}
  else if(data.entry)showScene(data.entry,()=>{data.entry=null;write();if(world)world.visible=true;B.onEvent?.('refresh')});
  else B.onEvent?.('refresh');
 }
 function nextStage(){
  const n=index()+1,m=mission();if(n>=stages.length){
   data.done=true;data.id='epilogue';data.phase=0;data.puzzle=null;write();clearProps();
   B.onEvent?.('location','workshop');area='workshop';player.position.set(0,0,6.6);B.select?.('tony',true);
   B.notice?.('Kampania ukończona · wszyscy członkowie załogi uratowani. Swobodna gra jest dostępna.');B.onEvent?.('refresh');return;
  }
  const next=stages[n],travel=m.area!==next.area;
  Object.assign(data,{id:next.id,phase:0,started:false,puzzle:null,entry:null,outro:null,object:null,followers:null,routes:null,checked:[],arrival:travel});write();enter();
 }
 function finishStep(){
  const m=mission();if(!m||cinematic||data.completed.includes(m.id))return;
  data.completed.push(m.id);if(m.outro)data.outro=m.outro;
  if(m.unlockGate)B.onEvent?.('gate',m.unlockGate);
  // Reward and checkpoint share meta's existing save object. A resumed outro
  // cannot issue the same collectible a second time.
  if(m.unlocks)for(const hero of m.unlocks)B.unlock?.(hero);
  if(m.gold)B.onEvent?.('reward',{id:m.id,kind:'gold',name:m.gold});
  B.award?.(m.kind==='talk'?35:m.gold?420:110);B.sfx?.('success');write();
  if(m.text)B.notice?.(m.text);
  if(m.outro)showScene(m.outro,()=>{data.outro=null;nextStage()});else nextStage();
 }
 function phaseDone(){
  const m=mission();hold=0;if(!m)return;
  if(data.phase>=m.points.length-1){finishStep();return}
  checkpointFollowers();data.phase++;B.sfx?.('success');write();rebuild();B.onEvent?.('refresh');
 }
 function canAim(m,p) {
  const d=distance(p);if(d>6.8||d<1.1)return false;
  const x=p[0]-player.position.x,z=p[1]-player.position.z,yaw=player.rotation.y;
  return (Math.sin(yaw)*x+Math.cos(yaw)*z)/d>.72;
 }
 function action() {
  if(!enabled()||cinematic)return false;if(modal)return true;
  const m=mission();if(!m)return false;const p=point(m),a=archives[m.area];
  if(archiveFocus){
   if(current()!==a.hero){if(meta.unlocked?.includes(a.hero)){B.select?.(a.hero,true);B.notice?.('Archiwum · '+names[a.hero])}else B.notice?.('Ten przedmiot rozpozna '+names[a.hero]+'.');return true}
   data.archives.push(a.id);optional.removeFromParent();optional=null;archiveFocus=false;gesture('pickup');B.award?.(180);write();B.sfx?.('success');B.notice?.(a.title+' · '+a.text);return true;
  }
  const closest=m.kind==='search'?m.points.reduce((best,v,i)=>distance(v)<distance(m.points[best])?i:best,0):0;
  const near=m.kind==='search'?distance(m.points[closest])<1.75:m.kind==='aim'?distance(p)<7:m.kind==='push'?distance(data.object||m.points[0])<2:distance(p)<2;
  if(!near)return false;
  if(current()!==m.hero){
   if(!meta.unlocked?.includes(m.hero)){B.notice?.('Potrzebna postać: '+names[m.hero]);return true}
   B.select?.(m.hero,true);B.notice?.(names[m.hero]+' · '+m.title);return true;
  }
  if(boards[m.board]){gesture(m.kind==='fit'?'build':'terminal');openBoard(m);return true}
  if(m.kind==='search'){
   if(closest!==m.correct){data.checked=data.checked||[];if(!data.checked.includes(closest))data.checked.push(closest);write();B.sfx?.('click');gesture('react');B.notice?.(m.marks[closest]+' · To inny znak. '+m.clue);return true}
   gesture('pickup');B.notice?.('Znaleziono: '+m.loot);finishStep();return true;
  }
  if(m.kind==='carry'){gesture(data.phase?'build':'pickup');phaseDone();return true}
  if(m.kind==='talk'){gesture('react');finishStep();return true}
  if(m.kind==='escort'){if(data.phase===0){gesture('react');phaseDone()}else B.notice?.('Załoga musi dojść w pobliże znacznika. Poczekaj na nią.');return true}
  if(m.kind==='push'){if(!data.phase){data.object=[...m.points[0]];data.phase=1;write();rebuild()}gesture('ability');B.notice?.('Idź za wózkiem wzdłuż prowadnicy do znacznika.');return true}
  if(m.kind==='aim'){
   if(!canAim(m,p)){B.notice?.('Ustaw się przodem do tarczy w odległości od 1 do 6 metrów.');return true}
   gesture('ability');B.sfx?.('power');firePulse(m,p);phaseDone();return true;
  }
  if(m.kind==='land'){B.notice?.('Wyłącz lot nad lądowiskiem.');return true}
  if(m.kind==='hover'){B.notice?.('Włącz LOT i zawiśnij nad nadajnikiem.');return true}
  return false;
 }
 const pulses=[];
 function firePulse(m,p){
  const start=player.position.clone();start.y+=1.15;const end=new T.Vector3(p[0],1.05,p[1]),g=new T.Group();scene.add(g);g.position.copy(start);
  const color=m.hero==='war'?0xffbb73:0xa4f5ff;
  const bolt=part(g,'sphere',0,0,0,.14,.14,.30,color,true);bolt.name='relay-pulse';g.lookAt(end);pulses.push({g,start,end,t:0});
 }
 function update(dt) {
  clock+=dt;
  for(let i=pulses.length-1;i>=0;i--){const v=pulses[i];v.t+=dt*3.4;v.g.position.lerpVectors(v.start,v.end,Math.min(1,v.t));if(v.t>=1){v.g.removeFromParent();pulses.splice(i,1)}}
  if(world)world.visible=enabled()&&!cinematic;if(!enabled()||cinematic)return;
  updateObjects(dt);
 }
 function hud(){
  if(!enabled())return;const m=mission();if(!m)return;
  const obj=document.getElementById('objective'),chapter=document.querySelector('#obj small'),bar=document.getElementById('progressFill');
  if(chapter)chapter.textContent=chapters[m.chapter];
  if(bar)bar.style.width=((index()+data.phase/m.points.length)/stages.length*100)+'%';
  if(!obj)return;
  const p=point(m),a=archives[m.area];let desc=m.brief;
  if(m.kind==='carry'&&data.phase)desc='Zanieś ładunek do oznaczonego stanowiska.';
  if(m.kind==='push'&&data.phase)desc='Idź za wózkiem wzdłuż szyn.';
  if(m.kind==='escort'&&data.phase)desc='Prowadź zespół do znacznika. Jeśli zostanie z tyłu, wróć po niego.';
  if(m.kind==='search')desc=m.clue;
  if(m.kind==='aim')desc='Spójrz w stronę aktywnej tarczy z odległości 1–6 m i naciśnij AKCJĘ.';
  if(m.kind==='hover'&&hold>0)desc='Stabilny zawis '+Math.round(hold/1.45*100)+'%';
  let near=distance(p)<1.9;
  if(m.kind==='search')near=m.points.some(pt=>distance(pt)<1.9);
  if(current()!==m.hero)desc=(near?'AKCJA · przełącz na ':'Potrzebna postać · ')+names[m.hero]+'. '+desc;
  if(archiveFocus){obj.textContent='Archiwum · '+a.title+' · '+names[a.hero]+' · AKCJA';return}
  const q=(m.points.length>1&&['escort','hover','aim'].includes(m.kind))?' '+(data.phase+1)+'/'+m.points.length:'';
  const d=distance(p),bearing=Math.atan2(p[0]-player.position.x,player.position.z-p[1]);
  const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(bearing/(Math.PI/4))+8)%8];
  obj.textContent=m.title+q+' · '+desc+(d>2.2&&m.kind!=='search'?' '+arrow+' '+Math.round(d)+' m':'');
 }
 function status(){const m=mission();return {id:data?.id||null,title:m?.title||'Kampania ukończona',chapter:m?chapters[m.chapter]:'Epilog',percent:Math.round(index()/stages.length*100),phase:data?.phase||0,total:stages.length,location:m?.area||'workshop',archives:data?.archives?.length||0}}
 function start(legacy=null) {
  if(B.free?.()){if(world)world.visible=false;return}
  if(live&&cinematic)return;
  if(!meta.journey||meta.journey.version!==2){data=migrated(meta,legacy);meta.journey=data}else data=meta.journey;
  if(data.done){live=true;clearProps();return}
  if(!stages.some(s=>s.id===data.id))return;
  data.archives=data.archives||[];data.completed=data.completed||[];live=true;
  if(!data.started&&!data.completed.length&&data.id!=='doctor'){
   const m=mission();data.arrival=true;
   if(!m.startHero&&current()!==m.hero&&meta.unlocked?.includes(m.hero))B.select?.(m.hero,true);
  }
  write();enter();
 }
 function reset(){
  closeBoard();clearProps();cinematic=false;live=false;area='';
  data=migrated({},null);data.arrival=true;meta.journey=data;write();
 }
 function suspend(){
  checkpointFollowers();if(data)write();clearProps();live=false;area='';cinematic=false;closeBoard();
 }
 return {start,reset,suspend,enabled,blocked:()=>modal,input,update,action,hud,status,location:()=>mission()?.area||'workshop',
  checkpoint:()=>{checkpointFollowers();write()},dispose:()=>{suspend();window.removeEventListener('keydown',listener,true);ui.remove();style.remove();Object.values(geom).forEach(g=>g.dispose());materials.forEach(m=>m.dispose());speakers.clear();for(const p of pulses)p.g.removeFromParent()}};
}
window.createHeroCampaign=createHeroCampaign;
})();
