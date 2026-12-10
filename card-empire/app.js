import {series,cards,cardMap,bySeries,rarities} from "./catalog.js";
import {themes,freshSlot,load,save,owned,unique,setCount,xp,level,unlocked,openPack,salvage,craft,tasks} from "./state.js";
import {strings} from "./locale.js";
import {Table} from "./visuals.js";
import {Foley} from "./audio.js";

const el=id=>document.getElementById(id);
const game=load();
const slot=()=>game.slots[game.slot];
const lang=()=>game.settings.lang==="pl"?"pl":"en";
const t=(key,values={})=>(strings[key]?.[lang()==="pl"?1:0]??key).replace(/\{(\w+)\}/g,(_,name)=>values[name]??"");
const textSafe=value=>String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const motion=()=>game.settings.motion==="full"||(game.settings.motion==="system"&&!reduced.matches);
const foley=new Foley(()=>game.settings);
const sectionNames=["packs","album","missions","codex","profile"];
const modal=el("modal");
const inspectModal=el("inspect-modal");
let view=sectionNames.includes(location.hash.slice(1))?location.hash.slice(1):"packs";
let selected=slot().pending?.set??0, phase=slot().pending?(slot().pending.done?"summary":"reveal"):"library";
let albumSet=0, spread=0, direction="", catalogSet="", rarityFilter="", query="", inspected=null;
let mainTable, inspectionTable, timer=0, notice=0, activeModal=null, draftReset=null, lastStage="", lastCrinkle=0;
let storageOk=true;
const icons={
  packs:'<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M6 7h12M6 17h12m-6-8 2 3-2 3-2-3z"/>',
  album:'<path d="M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1zm0 0v15"/>',
  missions:'<circle cx="12" cy="8" r="5"/><path d="m8 12-2 8 6-3 6 3-2-8M12 6v4m-2-2h4"/>',
  codex:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h4"/>',
  profile:'<circle cx="12" cy="8" r="4"/><path d="M4 20v-1a8 6 0 0 1 16 0v1z"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m10 3-.8 2.4-2 .9L4.8 5l-2 3.5 2 1.8v2.5L2.8 15l2 3.5 2.5-.8 2 .9.7 2.4h4l.7-2.4 2-.9 2.5.8 2-3.5-2-2.2v-2.5l2-1.8-2-3.5-2.4 1.3-2-.9L14 3z"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>', foil:'<path d="m12 2 4 7 6 3-6 3-4 7-4-7-6-3 6-3z"/>',
  flip:'<path d="M3 11a9 9 0 1 1 2 7m-2-7V5m0 6h6"/>',
  left:'<path d="m14 5-7 7 7 7"/>',right:'<path d="m10 5 7 7-7 7"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
  drag:'<path d="M3 12h18m-14-4-4 4 4 4m10-8 4 4-4 4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
};
const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]??""}</svg>`;
const button=(action,label,{primary=false,disabled=false,id="",glyph="",title=""}={})=>
  `<button type="button" class="button${primary?" primary":""}" data-action="${action}"${id?` data-id="${id}"`:""}${disabled?" disabled":""}${title?` title="${textSafe(title)}"`:""}>${glyph?icon(glyph):""}${textSafe(label)}</button>`;
const track=(n,max)=>`<div class="track" role="progressbar" aria-valuenow="${Math.min(n,max)}" aria-valuemin="0" aria-valuemax="${max}"><span style="width:${Math.min(100,n/max*100)}%"></span></div>`;
const closeButton=()=>`<button class="icon-button close" type="button" data-action="close" aria-label="${t("close")}">${icon("close")}</button>`;
const artSprite=card=>`<i class="art-sprite" style="--sprite:url('${card.art}');--cols:${card.cols*100}%;--rows:${card.rows*100}%;--sx:${(card.cell%card.cols)/(card.cols-1)*100}%;--sy:${card.rows>1?Math.floor(card.cell/card.cols)/(card.rows-1)*100:0}%" aria-hidden="true"></i>`;
const coverArt=set=>`art/cover-${set.code}.webp`;
const cardArt=(card,missing=false,count=0,index=0)=>`
  <button class="card-preview${missing?" missing":""}" type="button" style="--foil:${rarities[card.rarity].color};--n:${index}" data-action="inspect" data-id="${card.id}" aria-label="${textSafe(card.name)} · ${missing?t("missing"):rarities[card.rarity][lang()]}">
    ${missing?"":artSprite(card)}
    ${count>1?`<em>×${count}</em>`:""}<span><small>${card.id} · ${missing?t("missing"):rarities[card.rarity][lang()]}</small><strong>${textSafe(card.name)}</strong></span>
  </button>`;
const header=(title,copy,extra="")=>`<div class="page-head"><div><h1>${title}</h1><p>${copy}</p></div>${extra}</div>`;

function toast(message){
  clearTimeout(notice);
  const target=el("toast");
  target.textContent=message;
  target.hidden=false;
  notice=setTimeout(()=>target.hidden=true,3200);
}
function commit(){
  const was=storageOk;
  storageOk=save(game);
  if(was&&!storageOk)toast(t("saveError"));
}

function renderTop(){
  document.documentElement.lang=lang();
  el("nav").setAttribute("aria-label",lang()==="pl"?"Menu główne":"Main menu");
  el("nav").innerHTML=sectionNames.map(name=>`<a class="nav-btn" href="#${name}"${name===view?' aria-current="page"':""}>${icon(name)}<span>${t(name)}</span></a>`).join("");
  el("top-progress").innerHTML=`${icon("foil")}<span>${slot().foil}</span><span>·</span><span>${t("level",{n:level(slot())})}</span>`;
  el("top-progress").setAttribute("aria-label",`${slot().foil} ${t("foil")} · ${t("level",{n:level(slot())})}`);
  el("settings").innerHTML=icon("settings");
  el("settings").setAttribute("aria-label",t("settings"));
  el("inspect-close").innerHTML=icon("close");
  el("inspect-close").setAttribute("aria-label",t("close"));
  el("fan-note").textContent=t("unofficial");
}

function stageModel(key,card,set){
  if(key===lastStage)return;
  lastStage=key;
  const flat=el("flat-scene");
  flat.hidden=mainTable.valid;
  if(mainTable.valid){
    if(card)mainTable.showCard(card,lang(),motion());
    else mainTable.showPack(set,phase!=="sealed");
  } else {
    flat.innerHTML=card?`<div class="fallback-portrait">${artSprite(card)}</div>`:`<img src="${coverArt(set)}" alt="">`;
    flat.setAttribute("aria-label",t("fallback"));
  }
}

function renderPacks(){
  const set=series[selected], progress=unique(slot()), setProgress=setCount(slot(),selected);
  const pack=slot().pending;
  const panel=el("packs-view").querySelector(".stage");
  panel.style.setProperty("--series",set.color);
  panel.style.setProperty("--series-art",`url("${coverArt(set)}")`);
  let title=set.name, copy=set[lang()], kicker=t("collection"),hint=t("libraryHint"),actions="";
  let currentCard=null;
  if(phase==="sealed"){
    kicker=t("open");
    hint=t("sealHint");
    copy=t("perPack");
    actions=button("tear",t("tear"),{primary:true})+button("flipPack",t("rotatePack"),{glyph:"flip"})+button("cancel",t("cancel"));
  }else if(phase==="opening"){
    kicker=t("open");copy=t("tearing");
    actions=button("skip",t("skip"),{primary:true});
    hint="";
  }else if(phase==="reveal" && pack){
    currentCard=cardMap[pack.picks[pack.index].id];
    kicker=`${t("cardOf",{n:pack.index+1})} · ${t(pack.picks[pack.index].fresh?"newCard":"extra")}`;
    title=currentCard.name;
    copy=currentCard[lang()];
    hint=t("cardHint");
    actions=button("next",t(pack.index===4?"results":"next"),{primary:true,glyph:"right"})+button("flip",t("flip"),{glyph:"flip"})+button("skip",t("skip"));
  }else if(phase==="summary" && pack){
    kicker=t("collection");copy=t("placing");
    actions=button("summary",t("results"),{primary:true})+button("finish",t("collect"));
  }else if(pack){
    actions=button("resume",t("resume"),{primary:true});
  }else if(unlocked(slot(),selected)){
    actions=button("selectPack",t("open"),{primary:true,glyph:"packs"})+button("odds",t("odds"));
  }else{
    actions=button("locked",t("remaining",{n:set.unlock-progress}),{disabled:true,glyph:"lock"});
  }
  el("stage-kicker").textContent=kicker;
  el("stage-title").textContent=title;
  el("stage-description").textContent=copy;
  el("stage-actions").innerHTML=actions;
  el("stage-side").innerHTML=`<div class="stage-info">
    <span class="eyebrow">${currentCard?t("collected"):t("progress")}</span>
    <b>${currentCard?`${currentCard.id} · ${rarities[currentCard.rarity][lang()]}`:`${setProgress} / ${bySeries[selected].length}`}</b>
    ${currentCard?`<p>${t("owned",{n:owned(slot(),currentCard.id)})}</p>`:
    `${track(setProgress,bySeries[selected].length)}<p>${t("perPack")}</p><p>${t("guarantee")}</p>`}
  </div>`;
  el("stage-bottom").innerHTML=hint?`<span class="stage-hint">${icon("drag")}${hint}</span>`:"";
  let key=`${phase}:${selected}:${currentCard?.id??""}:${lang()}`;
  if(phase==="opening")key=lastStage;
  else stageModel(key,currentCard,set);
  el("table").setAttribute("aria-label",hint||title);
  const rail=el("shelf").querySelector(".pack-shelf");
  const x=rail?.scrollLeft??0;
  el("shelf").innerHTML=`<div class="shelf-head"><h2>${t("library")}</h2><p>${t("freeAll")}</p></div><div class="pack-shelf">${series.map(item=>{
    const open=unlocked(slot(),item.id);
    return `<button type="button" class="pack-tile" data-action="series" data-id="${item.id}" aria-pressed="${selected===item.id}" style="--tile:url('${coverArt(item)}')" title="${open?t("free"):t("more",{n:item.unlock})}"><small>${open?`${setCount(slot(),item.id)} / ${bySeries[item.id].length}`:`◇ ${item.unlock}`}</small><strong>${item.name}</strong></button>`;
  }).join("")}</div>`;
  el("shelf").querySelector(".pack-shelf").scrollLeft=x;
}

function renderAlbum(){
  const pool=bySeries[albumSet], max=Math.ceil(pool.length/8), current=slot();
  spread=Math.min(spread,max-1);
  const pockets=pool.slice(spread*8,spread*8+8);
  const page=entries=>`<div class="page"><div class="card-grid">${entries.map(card=>{
    const count=owned(current,card.id);
    const filed=count&&current.files[card.id];
    return `<div class="album-slot">${cardArt(card,!filed,count)}
      ${count&&!filed?`<button class="slot-action" data-action="file" data-id="${card.id}" aria-label="${t("file")} · ${textSafe(card.name)}" title="${t("unfixed")}">+</button>`:""}</div>`;
  }).join("")}</div></div>`;
  el("content-view").innerHTML=header(t("album"),t("albumCopy"),`<label class="cover-label">${t("albumCover")} <select id="theme">${Object.keys(themes).map(theme=>`<option value="${theme}" ${theme===current.theme?"selected":""}>${t(theme)}</option>`).join("")}</select></label>`)
    +`<div class="tabs">${series.map(set=>`<button class="button" data-action="albumSet" data-id="${set.id}" aria-pressed="${albumSet===set.id}">${set.name} · ${setCount(current,set.id)}/${bySeries[set.id].length}</button>`).join("")}</div>
    <div class="book" style="--cover:${themes[current.theme]??themes.wine}"><div class="book-spread ${motion()?direction:""}">${page(pockets.slice(0,4))}${page(pockets.slice(4))}</div></div>
    <div class="pager">${button("prevPage",t("prev"),{disabled:spread===0,glyph:"left"})}<span>${t("spread",{n:spread+1,total:max})}</span>${button("nextPage",t("nextPage"),{disabled:spread===max-1,glyph:"right"})}</div>`;
  direction="";
}

function renderMissions(){
  const panels=entries=>entries.map(task=>{
    const n=task.progress(slot()), done=slot().claimed[task.id];
    return `<article class="panel"><h3>${task[lang()]}</h3><p class="subtle">${lang()==="pl"?task.descPl:task.descEn}</p>${track(n,task.target)}
      <p class="subtle">${Math.min(n,task.target)} / ${task.target} · ${t("reward",{n:task.reward})}</p>
      ${button("claim",done?t("claimed"):t("claim",{n:task.reward}),{id:task.id,disabled:done||n<task.target,primary:!done&&n>=task.target})}</article>`;
  }).join("");
  el("content-view").innerHTML=header(t("missions"),t("missionCopy"))+
    `<h2 class="section-label">${t("milestones")}</h2><div class="panel-grid">${panels(tasks.filter(task=>!task.challenge))}</div>
    <h2 class="section-label">${t("challenges")}</h2><div class="panel-grid">${panels(tasks.filter(task=>task.challenge))}</div>`;
}

function filterCatalog(){
  const normalized=value=>value.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase();
  const term=normalized(query.trim());
  const filtered=cards.filter(card=>{
    return (!catalogSet||String(card.set)===catalogSet)&&(!rarityFilter||String(card.rarity)===rarityFilter)
      &&(!term||normalized(`${card.name} ${card.id} ${card[lang()]}`).includes(term));
  });
  el("catalog-grid").innerHTML=filtered.length?filtered.map(card=>cardArt(card,false,owned(slot(),card.id))).join(""):`<p>${t("none")}</p>`;
}

function renderCodex(){
  el("content-view").innerHTML=header(t("codex"),t("codexCopy"))+
    `<div class="controls"><input id="query" type="search" aria-label="${t("search")}" placeholder="${t("search")}" value="${textSafe(query)}">
    <select id="catalog-series" aria-label="${t("all")}"><option value="">${t("all")}</option>${series.map(set=>`<option value="${set.id}" ${String(set.id)===catalogSet?"selected":""}>${set.name}</option>`).join("")}</select>
    <select id="rarity-filter" aria-label="${t("allRarity")}"><option value="">${t("allRarity")}</option>${rarities.map(rank=>`<option value="${rank.index}" ${String(rank.index)===rarityFilter?"selected":""}>${rank[lang()]}</option>`).join("")}</select></div>
    <div class="gallery" id="catalog-grid"></div>`;
  filterCatalog();
}

function renderProfile(){
  const current=slot(), duplicates=cards.reduce((sum,c)=>sum+Math.max(0,owned(current,c.id)-1),0);
  el("content-view").innerHTML=header(t("profile"),t("profileCopy"))+
    `<div class="panel-grid">
      <div class="panel"><p class="eyebrow">${t("progress")}</p><h2>${t("level",{n:level(current)})}</h2>${track(xp(current)%90,90)}<p class="subtle">${xp(current)%90} / 90 XP</p></div>
      <div class="panel"><p class="eyebrow">${t("collected")}</p><h2>${unique(current)} / ${cards.length}</h2><p class="subtle">${t("opened")}: ${current.opened} · ${t("duplicates")}: ${duplicates}</p></div>
      <div class="panel"><p class="eyebrow">${t("foilExchange")}</p><h2>${current.foil} · ${t("foil")}</h2><p class="subtle">${t("exchangeCopy")}</p>${button("salvageAll",t("salvageAll"),{disabled:!duplicates})}</div>
    </div><div class="shelf-head"><h2>${t("exhibit")}</h2><input id="showcase-name" maxlength="40" aria-label="${t("exhibitName")}" placeholder="${t("exhibitName")}" value="${textSafe(current.showName)}"></div>
    <p class="subtle">${t("exhibitHint")}</p><div class="gallery exhibit">${Array.from({length:6},(_,i)=>{
      const card=cardMap[current.showcase[i]];
      return card?`<div class="album-slot">${cardArt(card)}<button class="slot-action" data-action="exhibit" data-id="${card.id}" aria-label="${t("removeExhibit")}">−</button></div>`:`<div class="album-slot" aria-label="${t("placeEmpty")}"></div>`;
    }).join("")}</div>`;
}

function render(){
  renderTop();
  el("packs-view").hidden=view!=="packs";
  el("content-view").hidden=view==="packs";
  if(view==="packs"){
    renderPacks();
    mainTable.resize();
  }else({album:renderAlbum,missions:renderMissions,codex:renderCodex,profile:renderProfile}[view])();
}

function renderModal(){
  if(!activeModal)return;
  const current=slot();
  let title="",body="";
  if(activeModal==="settings"){
    title=t("settings");
    const select=(name,options)=>`<label>${t(name==="lang"?"language":name)}<select data-setting="${name}">${options.map(([value,label])=>`<option value="${value}" ${game.settings[name]===value?"selected":""}>${label}</option>`).join("")}</select></label>`;
    const range=name=>`<label>${t(name)} <input type="range" min="0" max="1" step=".01" data-setting="${name}" value="${game.settings[name]}"></label>`;
    body=`<div class="fields">
    ${select("lang",[["en","English"],["pl","Polski"]])}
    ${select("quality",["auto","low","medium","high"].map(k=>[k,t(k)]))}
    ${select("motion",["system","full","reduced"].map(k=>[k,t(k)]))}
    ${range("sfx")}${range("music")}</div>
    <h3 class="section-label">${t("slots")}</h3><div class="settings-slots">${game.slots.map((data,index)=>`<div class="panel slot-row"><div><strong>${t("slot",{n:index+1})}</strong><p class="subtle">${t("unique",{n:unique(data)})} ${index===game.slot?`· ${t("active")}`:""}</p></div>
    <div class="controls">${button("switch",t("switch"),{id:index+1,disabled:index===game.slot})}${button("reset",t("reset"),{id:index+1,disabled:!unique(data)&&!data.opened&&!data.showName&&data.theme==="wine"})}</div></div>`).join("")}</div>
    <p class="subtle">${t(storageOk?"saved":"saveError")}</p>`;
  }else if(activeModal==="reset"){
    title=t("confirm");
    body=`<p>${t("irreversible")}</p><div class="controls" style="margin-top:16px">${button("confirmReset",t("reset"),{primary:true})}${button("settings",t("cancel"))}</div>`;
  }else if(activeModal==="odds"){
    title=t("odds");
    body=`<p class="subtle">${t("oddsCopy")}</p><div class="controls" style="margin-top:15px">${rarities.map(rank=>`<span class="rarity" style="--foil:${rank.color}">${rank[lang()]}</span>`).join(" · ")}</div>`;
  }else if(activeModal==="summary" && current.pending){
    title=t("results");
    body=`<div class="results">${current.pending.picks.map((pick,index)=>{
      const card=cardMap[pick.id];
      return `<div>${cardArt(card,false,0,index)}<small class="subtle">${t(pick.fresh?"newCard":"extra")}</small></div>`;
    }).join("")}</div>${button("finish",t("collect"),{primary:true})}`;
  }
  el("modal-content").innerHTML=`<div class="modal-inner">${closeButton()}<h2>${title}</h2>${body}</div>`;
  if(!modal.open)modal.showModal();
}

function showModal(name){
  activeModal=name;
  renderModal();
}
function dismissModal(){
  if(modal.open)modal.close();
}

function renderInspect(keep=false){
  if(!inspected)return;
  const card=inspected, rank=rarities[card.rarity], current=slot(), count=owned(current,card.id);
  if(!inspectionTable){
    inspectionTable=new Table(el("inspect-canvas"),el("inspect-stage"));
    inspectionTable.configure(game.settings.quality,motion());
    bindDrag(el("inspect-stage"),()=>inspectionTable,false);
  }
  el("inspect-content").innerHTML=`<p class="rarity" style="--foil:${rank.color}">${card.id} · ${rank[lang()]}</p><h2>${textSafe(card.name)}</h2>
  <p>${card[lang()]}</p><p class="subtle" style="margin-top:10px">${series[card.set].name} · ${count?t("owned",{n:count}):t("missing")}</p>
  <div class="controls">${button("inspectFlip",t("flip"),{glyph:"flip"})}
  ${count?button("file",t(current.files[card.id]?"unfile":"file"),{id:card.id})+button("exhibit",t(current.showcase.includes(card.id)?"removeExhibit":"addExhibit"),{id:card.id}):""}
  ${count>1?button("salvage",t("salvage"),{id:card.id}):""}
  ${!count?button("craft",t("craft",{n:rank.cost}),{primary:true,id:card.id,disabled:current.foil<rank.cost||!unlocked(current,card.set)}):""}</div>
  ${!count&&!unlocked(current,card.set)?`<p class="subtle" style="margin-top:8px">${t("more",{n:series[card.set].unlock})}</p>`:""}`;
  if(!inspectModal.open)inspectModal.showModal();
  mainTable.suspended=true;
  const flat=el("inspect-flat");
  flat.hidden=inspectionTable.valid;
  if(inspectionTable.valid){
    inspectionTable.resize();
    if(!keep)inspectionTable.showCard(card,lang(),false);
  }else flat.innerHTML=`<div class="fallback-portrait" aria-label="${textSafe(card.name)}">${artSprite(card)}</div>`;
}

function completeOpening(){
  clearTimeout(timer);
  if(!slot().pending)return;
  slot().pending.done=true;
  phase="summary";
  commit();
  render();
  foley.play("place");
  showModal("summary");
}

function revealCard(){
  if(!slot().pending)return;
  phase="reveal";
  render();
  const card=cardMap[slot().pending.picks[slot().pending.index].id];
  foley.play(card.rarity>=4?"rare":"flip");
}

function tear(){
  if(phase!=="sealed"||!openPack(slot(),selected))return;
  phase="opening";
  commit();
  foley.play("tear");
  render();
  if(!motion()||!mainTable.valid){revealCard();return;}
  mainTable.reveal();
  timer=setTimeout(()=>{
    foley.play("slide");
    timer=setTimeout(revealCard,556);
  },580);
}

function changeView(){
  view=sectionNames.includes(location.hash.slice(1))?location.hash.slice(1):"packs";
  const section=el(view==="packs"?"packs-view":"content-view");
  section.classList.remove("view-in");
  render();
  requestAnimationFrame(()=>section.classList.add("view-in"));
}

function resetVisual(){
  clearTimeout(timer);
  lastStage="";
  selected=slot().pending?.set??0;
  phase=slot().pending?(slot().pending.done?"summary":"reveal"):"library";
  spread=0;
  albumSet=0;
}

const actions={
  selectPack:()=>{
    if(!unlocked(slot(),selected)||slot().pending)return;
    phase="sealed";
    render();
    foley.play("slide");
  },
  series:id=>{
    if(slot().pending)return;
    selected=Number(id);phase="library";render();
    const tile=el("shelf").querySelector('[aria-pressed="true"]');
    tile?.focus({preventScroll:true});
  },
  cancel:()=>{phase="library";render();},
  tear,
  skip:completeOpening,
  next:()=>{
    const pack=slot().pending;
    if(!pack||phase!=="reveal")return;
    if(pack.index>=4){completeOpening();return;}
    pack.index++;
    commit();revealCard();
  },
  finish:()=>{
    if(!slot().pending?.done)return;
    slot().pending=null;phase="library";commit();
    dismissModal();render();
  },
  resume:()=>slot().pending?.done?showModal("summary"):revealCard(),
  summary:()=>showModal("summary"),
  odds:()=>showModal("odds"),
  flip:()=>{mainTable.flip();foley.play("flip");},
  flipPack:()=>{mainTable.flip();foley.play("crinkle");},
  inspectFlip:()=>{inspectionTable?.flip();foley.play("flip");},
  settings:()=>showModal("settings"),
  close:dismissModal,
  albumSet:id=>{albumSet=Number(id);spread=0;direction="turn-next";renderAlbum();foley.play("page");},
  prevPage:()=>{if(spread>0){spread--;direction="turn-prev";renderAlbum();foley.play("page");}},
  nextPage:()=>{if(spread+1<Math.ceil(bySeries[albumSet].length/8)){spread++;direction="turn-next";renderAlbum();foley.play("page");}},
  inspect:id=>{inspected=cardMap[id];if(inspected)renderInspect();},
  file:id=>{
    if(!owned(slot(),id))return;
    slot().files[id]=!slot().files[id];commit();render();renderInspect(true);foley.play("place");
  },
  exhibit:id=>{
    if(!owned(slot(),id))return;
    const collection=slot().showcase;
    const index=collection.indexOf(id);
    if(index>=0)collection.splice(index,1);
    else if(collection.length<6)collection.push(id);
    else {toast(t("exhibitFull"));return;}
    commit();render();renderInspect(true);foley.play("place");
  },
  salvage:id=>{
    const amount=salvage(slot(),id);
    if(amount){commit();render();renderInspect(true);toast(t("earned",{n:amount}));foley.play("place");}
  },
  salvageAll:()=>{
    const amount=cards.reduce((sum,card)=>sum+salvage(slot(),card.id,true),0);
    if(amount){commit();render();toast(t("earned",{n:amount}));foley.play("claim");}
  },
  craft:id=>{
    if(craft(slot(),id)){commit();render();renderInspect(true);toast(t("crafted"));foley.play("claim");}
  },
  claim:id=>{
    const task=tasks.find(task=>task.id===id);
    if(!task||slot().claimed[id]||task.progress(slot())<task.target)return;
    slot().claimed[id]=true;slot().foil+=task.reward;commit();render();toast(t("earned",{n:task.reward}));foley.play("claim");
  },
  switch:id=>{
    const index=Number(id)-1;
    if(![0,1,2].includes(index))return;
    game.slot=index;resetVisual();commit();render();renderModal();
  },
  reset:id=>{draftReset=Number(id)-1;showModal("reset");},
  confirmReset:()=>{
    if(![0,1,2].includes(draftReset))return;
    game.slots[draftReset]=freshSlot();
    if(draftReset===game.slot)resetVisual();
    draftReset=null;commit();render();showModal("settings");
  },
};

function bindDrag(container,getTable,main){
  let drag=null;
  container.addEventListener("pointerdown",event=>{
    if(!event.isPrimary || event.button!==0)return;
    const table=getTable();
    if(!table?.valid || (main && phase==="opening"))return;
    const canTear=main&&phase==="sealed"&&table.tearHit(event.clientY);
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,start:event.clientX,canTear,moved:false};
    if(canTear)table.gestureTear(0);
    container.setPointerCapture(event.pointerId);
  });
  container.addEventListener("pointermove",event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const table=getTable();
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(Math.abs(event.clientX-drag.start)>5||Math.abs(dy)>4)drag.moved=true;
    if(drag.canTear){
      const frac=Math.abs(event.clientX-drag.start)/Math.max(75,container.clientWidth*.29);
      table.gestureTear(frac);
      if(frac>.05&&performance.now()-lastCrinkle>63){
        foley.play("crinkle");lastCrinkle=performance.now();
      }
      if(frac>=1){drag=null;tear();return;}
    }else table.drag(dx,dy);
    drag.x=event.clientX;drag.y=event.clientY;
  });
  const end=event=>{
    if(!drag||drag.id!==event.pointerId)return;
    if(drag.canTear)getTable().gestureTear(0);
    if(event.type==="pointerup" && !drag.moved && main){
      if(phase==="reveal")actions.next();
      else if(phase==="library"){
        const pick=getTable().pickPack(event.clientX,event.clientY);
        if(pick==="center")actions.selectPack();
        else if(Number.isInteger(pick))actions.series(pick);
      }
    }
    drag=null;
  };
  container.addEventListener("pointerup",end);
  container.addEventListener("pointercancel",end);
  container.addEventListener("keydown",event=>{
    if(event.key==="ArrowLeft"||event.key==="ArrowRight"){
      getTable()?.drag(event.key==="ArrowLeft"?-43:43,0);event.preventDefault();
    }else if(event.key==="Enter"||event.key===" "){
      event.preventDefault();
      if(!main)actions.inspectFlip();
      else if(phase==="sealed")tear();
      else if(phase==="reveal")actions.next();
      else if(phase==="library")actions.selectPack();
    }
  });
}

function updateSetting(target){
  const name=target.dataset.setting;
  if(!name)return;
  game.settings[name]=target.type==="range"?Number(target.value):target.value;
  commit();
  if(name==="sfx"||name==="music"){
    foley.wake();foley.update();foley.setMenu(true);
    return;
  }
  mainTable.configure(game.settings.quality,motion());
  inspectionTable?.configure(game.settings.quality,motion());
  render();
  renderModal();
}

el("settings").addEventListener("click",()=>showModal("settings"));
el("inspect-close").addEventListener("click",()=>inspectModal.close());
inspectModal.addEventListener("close",()=>{inspected=null;inspectionTable?.clear();mainTable.suspended=false;});
modal.addEventListener("close",()=>{activeModal=null;});
document.addEventListener("click",event=>{
  const target=event.target.closest("[data-action]");
  if(target&&!target.disabled){
    foley.play("tap");
    actions[target.dataset.action]?.(target.dataset.id);
  }else if(event.target.closest("nav a,.brand,#settings"))foley.play("tap");
});
document.addEventListener("input",event=>{
  const target=event.target;
  if(target.id==="query"){query=target.value;filterCatalog();}
  if(target.id==="showcase-name"){slot().showName=target.value;commit();}
  if(target.type==="range")updateSetting(target);
});
document.addEventListener("change",event=>{
  const target=event.target;
  if(target.id==="theme"){slot().theme=target.value;commit();renderAlbum();}
  if(target.id==="catalog-series"){catalogSet=target.value;filterCatalog();}
  if(target.id==="rarity-filter"){rarityFilter=target.value;filterCatalog();}
  if(target.dataset.setting&&target.type!=="range")updateSetting(target);
});
document.addEventListener("pointerdown",()=>{foley.wake();foley.setMenu(true);},{once:true});
document.addEventListener("keydown",()=>{foley.wake();foley.setMenu(true);},{once:true});
document.addEventListener("visibilitychange",()=>{
  foley.setMenu(!document.hidden);
});
window.addEventListener("hashchange",changeView);
reduced.addEventListener?.("change",()=>{
  mainTable.configure(game.settings.quality,motion());
  inspectionTable?.configure(game.settings.quality,motion());
});

mainTable=new Table(el("scene"),el("table"));
mainTable.configure(game.settings.quality,motion());
bindDrag(el("table"),()=>mainTable,true);
for(const event of ["tableunavailable","tableavailable"]){
  el("table").addEventListener(event,()=>{
    lastStage="";
    if(phase==="opening")revealCard();
    else renderPacks();
  });
  el("inspect-stage").addEventListener(event,()=>renderInspect());
}
commit();
render();
requestAnimationFrame(()=>{
  el("app").inert=false;
  el("boot").classList.add("out");
  setTimeout(()=>el("boot").hidden=true,360);
});
