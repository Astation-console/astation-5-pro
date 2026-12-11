import {series,cards,cardMap,bySeries,rarities} from "./catalog.js?v=230";
import {themes,freshSlot,load,save,owned,unique,setCount,xp,level,unlocked,openPack,salvage,craft,tasks} from "./state.js?v=230";
import {roles,roleOf,operations,canPlay,matches,completedCount,masteryCount,recruit,selectHero,evaluate,complete} from "./campaign.js?v=230";
import {strings} from "./locale.js?v=250";
import {Table} from "./visuals.js?v=250";
import {applyArtwork,restoreArtwork,hasCustomArtwork,importPicture,removePicture} from "./artwork.js?v=230";
import {Foley} from "./audio.js?v=250";

const el=id=>document.getElementById(id);
const game=load();
if(new URLSearchParams(location.search).get("art")==="web")game.settings.artwork="web";
applyArtwork(game.settings.artwork);
const slot=()=>game.slots[game.slot];
const lang=()=>game.settings.lang==="pl"?"pl":"en";
const t=(key,values={})=>(strings[key]?.[lang()==="pl"?1:0]??key).replace(/\{(\w+)\}/g,(_,name)=>values[name]??"");
const textSafe=value=>String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const motion=()=>game.settings.motion==="full"||(game.settings.motion==="system"&&!reduced.matches);
const foley=new Foley(()=>game.settings);
const sectionNames=["home","packs","operations","album","codex","profile"];
const validView=name=>[...sectionNames,"missions"].includes(name);
const modal=el("modal");
const inspectModal=el("inspect-modal");
let view=validView(location.hash.slice(1))?location.hash.slice(1):slot().pending?"packs":"home";
let activeOperation=operations.find(op=>!slot().campaign.completed[op.id])?.id??0, activeLane=0, showAllHeroes=false, operationResult=null;
let selected=slot().pending?.set??0, phase=slot().pending?(slot().pending.done?"summary":"reveal"):"library";
let albumSet=0, spread=0, direction="", catalogSet="", rarityFilter="", query="", inspected=null;
let mainTable, inspectionTable, timer=0, notice=0, activeModal=null, draftReset=null, lastStage="", lastCrinkle=0;
let storageOk=true;
let filingQueue=[],filingBusy=false;
const pageSize=9;
const icons={
  home:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',
  operations:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/>',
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
const artVars=card=>{
  const vars=entry=>{
    const x=entry.cols>1?(entry.cell%entry.cols)/(entry.cols-1)*100:50;
    const y=entry.rows>1?Math.floor(entry.cell/entry.cols)/(entry.rows-1)*100:27;
    return {size:entry.cols===1&&entry.rows===1?"cover":`${entry.cols*100}% ${entry.rows*100}%`,pos:`${x}% ${y}%`};
  };
  const current=vars(card),fallback=vars(card.fallback??card);
  const local=card.fallback??card;
  return `--sprite:url('${card.art}');--sprite-size:${current.size};--sprite-pos:${current.pos};--fallback-art:url('${local.art}');--fallback-size:${fallback.size};--fallback-pos:${fallback.pos}`;
};
const artSprite=card=>card.pictureSource?.url?
  `<i class="art-sprite external-art" style="${textSafe(artVars(card))}" aria-hidden="true"><img src="${textSafe(card.art)}" loading="lazy" decoding="async" alt=""></i>`:
  `<i class="art-sprite" style="${textSafe(artVars(card))}" aria-hidden="true"></i>`;
const coverArt=set=>["AV","SV","IS"].includes(set.code)?`art/ref-pack-${set.code}.webp?v=230`:game.settings.artwork==="web"?bySeries[set.id][set.cover].art:`art/cover-${set.code}.webp?v=230`;
const cardArt=(card,missing=false,count=0,index=0,action="inspect")=>`
  <button class="card-preview${missing?" missing":""}" type="button" style="--foil:${rarities[card.rarity].color};--n:${index}" data-rarity="${card.rarity}" data-action="${action}" data-id="${card.id}" aria-label="${textSafe(card.name)} · ${missing?t("missing"):rarities[card.rarity][lang()]}">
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
  el("nav").innerHTML=sectionNames.map(name=>`<a class="nav-btn" href="#${name}"${(name===view||(name==="operations"&&view==="missions"))?' aria-current="page"':""}>${icon(name)}<span>${t(name)}</span></a>`).join("");
  el("top-progress").innerHTML=`${icon("foil")}<span>${slot().foil}</span><span>·</span><span>${t("level",{n:level(slot())})}</span>`;
  el("top-progress").setAttribute("aria-label",`${slot().foil} ${t("foil")} · ${t("level",{n:level(slot())})}`);
  el("settings").innerHTML=icon("settings");
  el("settings").setAttribute("aria-label",t("settings"));
  el("inspect-close").innerHTML=icon("close");
  el("inspect-close").setAttribute("aria-label",t("close"));
  el("fan-note").textContent=t(game.settings.artwork==="web"?"externalDisclaimer":"unofficial");
}

function stageModel(key,card,set){
  if(key===lastStage)return;
  lastStage=key;
  if(motion()){
    const box=el("packs-view").querySelector(".stage-copy");
    for(const animation of box.getAnimations())animation.cancel();
    box.animate([{opacity:0,transform:"translateY(7px)"},{opacity:1,transform:"translateY(0)"}],{duration:280,delay:card?300:0,easing:"cubic-bezier(.22,.75,.24,1)",fill:"backwards"});
  }
  const flat=el("flat-scene");
  flat.hidden=mainTable.valid;
  if(mainTable.valid){
    if(card)mainTable.showCard(card,lang(),motion(),4-(slot().pending?.index??4));
    else if(phase==="summary"&&slot().pending)mainTable.showCollection(slot().pending.picks.map(p=>cardMap[p.id]),lang());
    else mainTable.showPack(set,phase!=="sealed");
  } else {
    flat.innerHTML=card?`<div class="fallback-portrait">${artSprite(card)}</div>`:`<img src="${coverArt(set)}" alt="">`;
    flat.setAttribute("aria-label",t("fallback"));
  }
}

function currentRarityColor(){
  const pack=slot().pending;
  const card=pack&&cardMap[pack.picks[pack.index].id];
  return card?rarities[card.rarity].color:"#f04a50";
}

function renderPacks(){
  const set=series[selected], progress=unique(slot()), setProgress=setCount(slot(),selected);
  const pack=slot().pending;
  const panel=el("packs-view").querySelector(".stage");
  panel.style.setProperty("--series",set.color);
  panel.dataset.phase=phase;
  panel.dataset.rarity=phase==="reveal"&&pack?cardMap[pack.picks[pack.index].id].rarity:"";
  foley.focus(phase!=="library"&&phase!=="summary");
  panel.style.setProperty("--reveal",currentRarityColor());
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
    kicker=`${t("cardOf",{n:pack.index+1})} · ${rarities[currentCard.rarity][lang()]}`;
    title=currentCard.name;
    copy=currentCard[lang()];
    hint=t("newCardHintShort");
    actions=button("next",t(pack.index===4?"results":"next"),{primary:true,glyph:"right"})+button("flip",t("flip"),{glyph:"flip"})+button("skip",t("skip"));
  }else if(phase==="summary" && pack){
    kicker=t("collection");title=t("results");copy=t("placing");
    actions=button("summary",t("results"),{primary:true})+button("finish",t("collect"));
  }else if(pack){
    actions=button("resume",t("resume"),{primary:true});
  }else if(unlocked(slot(),selected)){
    actions=button("selectPack",t("open"),{primary:true,glyph:"packs"})+button("odds",t("odds"));
  }else{
    actions=button("locked",t("remaining",{n:set.unlock-progress}),{disabled:true,glyph:"lock"});
  }
  el("stage-kicker").textContent=kicker;
  const badge=el("card-badge");
  badge.hidden=!currentCard||!pack;
  if(currentCard&&pack){
    badge.textContent=t(pack.picks[pack.index].fresh?"newCard":"extra");
    badge.dataset.fresh=String(pack.picks[pack.index].fresh);
  }
  el("stage-title").textContent=title;
  el("stage-description").textContent=copy;
  el("stage-actions").innerHTML=actions;
  el("stage-side").innerHTML=`<div class="stage-info">
    <span class="eyebrow">${currentCard?t("collected"):t("progress")}</span>
    <b>${currentCard?`${currentCard.id} · ${rarities[currentCard.rarity][lang()]}`:`${setProgress} / ${bySeries[selected].length}`}</b>
    ${currentCard?`<p>${t("owned",{n:owned(slot(),currentCard.id)})}</p>`:
    `${track(setProgress,bySeries[selected].length)}<p>${t("perPack")}</p><p>${t("guarantee")}</p>`}
  </div>`;
  const steps=pack&&phase!=="summary"?`<div class="pack-steps" aria-label="${t("cardOf",{n:pack.index+1})}">${Array.from({length:5},(_,i)=>`<i class="${phase==="reveal"?(i<pack.index?"seen":i===pack.index?"current":""):""}"></i>`).join("")}</div>`:"";
  const switcher=phase==="library"&&!pack?`<div class="pack-switcher"><button class="switch-pack" data-action="series" data-id="${(selected+series.length-1)%series.length}" aria-label="${t("prevPack")}">${icon("left")}</button><b>${selected+1} / ${series.length}</b><button class="switch-pack" data-action="series" data-id="${(selected+1)%series.length}" aria-label="${t("nextPack")}">${icon("right")}</button></div>`:"";
  el("stage-bottom").innerHTML=switcher+steps+(hint?`<span class="stage-hint">${icon("drag")}${hint}</span>`:"");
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
  el("shelf").hidden=phase!=="library";
}

function renderAlbum(){
  const current=slot(), filing=cardMap[filingQueue[0]];
  if(filing){
    albumSet=filing.set;
    spread=Math.floor(bySeries[albumSet].findIndex(c=>c.id===filing.id)/pageSize);
  }
  const pool=bySeries[albumSet], max=Math.ceil(pool.length/pageSize);
  spread=Math.min(spread,max-1);
  const pockets=pool.slice(spread*pageSize,spread*pageSize+pageSize);
  const arranged=pool.filter(c=>current.files[c.id]&&owned(current,c.id)).length;
  const filled=pockets.filter(c=>current.files[c.id]&&owned(current,c.id)).length;
  const page=pockets.map((card,i)=>{
    const count=owned(current,card.id),filed=count&&current.files[card.id];
    const target=filing?.id===card.id;
    return `<div class="album-slot${target?" filing-target":""}" data-pocket-id="${card.id}" style="--pocket:'${String(spread*pageSize+i+1).padStart(2,"0")}'">${cardArt(card,!filed,count,0,target?"placeFiling":"inspect")}
      ${count&&!filed&&!filingQueue.includes(card.id)?`<button class="slot-action" data-action="file" data-id="${card.id}" aria-label="${t("file")} · ${textSafe(card.name)}" title="${t("unfixed")}">+</button>`:""}</div>`;
  }).join("")+Array.from({length:pageSize-pockets.length},()=>`<div class="album-slot empty-pocket" aria-hidden="true"></div>`).join("");
  el("content-view").innerHTML=`<div class="binder-room">
    <div class="binder-heading"><div><span class="eyebrow">${t("collection")}</span><h1>${t("album")}</h1><p>${arranged} / ${pool.length} · ${series[albumSet].name}</p></div><label class="cover-label">${t("albumCover")} <select id="theme">${Object.keys(themes).map(theme=>`<option value="${theme}" ${theme===current.theme?"selected":""}>${t(theme)}</option>`).join("")}</select></label></div>
    <div class="tabs album-tabs">${series.map(set=>`<button class="button" data-action="albumSet" data-id="${set.id}" aria-pressed="${albumSet===set.id}" ${filing?"disabled":""}>${set.name} · ${setCount(current,set.id)}/${bySeries[set.id].length}</button>`).join("")}</div>
    <div class="binder-layout"><div class="binder-info"><span class="eyebrow">${t("collection")}</span><h2>${series[albumSet].name}</h2><span>${arranged}/${pool.length}</span>${track(arranged,pool.length)}<p>${t("albumCopy")}</p><a class="button" href="#packs">${icon("packs")} ${t("packs")}</a></div>
      <div class="binder-main"><div class="binder-page-label"><b>${t("albumPage",{n:spread+1,total:max})}</b><span>${filled}/${pockets.length}</span>${track(filled,pockets.length)}</div>
      <div class="book collector-binder" style="--cover:${themes[current.theme]??themes.wine}"><div class="binder-rings" aria-hidden="true"><i></i><i></i><i></i></div><div class="book-spread ${motion()?direction:""}"><div class="page"><div class="card-grid">${page}</div></div></div></div>
      <div class="pager">${button("prevPage",t("prev"),{disabled:spread===0||!!filing,glyph:"left"})}<span>${spread+1} / ${max}</span>${button("nextPage",t("nextPage"),{disabled:spread===max-1||!!filing,glyph:"right"})}</div></div>
      ${filing?`<aside class="filing-tray"><div class="filing-card" data-id="${filing.id}">${cardArt(filing,false,0,0,"placeFiling")}</div><div class="filing-copy"><b>${t("fileNext",{n:filingQueue.length})}</b><p>${t("fileHint")}</p><div class="controls">${button("placeFiling",t("file"),{id:filing.id,primary:true})}${button("fileAll",t("fileAll"))}</div></div></aside>`:""}
    </div>
  </div>`;
  direction="";
  if(filing&&matchMedia("(max-width:520px)").matches){
    requestAnimationFrame(()=>{
      const target=el("content-view").querySelector(".filing-target");
      if(target&&view==="album")target.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});
    });
  }
}

function heroBadge(card){
  const person=roles[roleOf(card.id)];
  return `<span class="role-badge role-${roleOf(card.id)}">${person[2]} ${person[lang()==="pl"?1:0]}</span>`;
}
const bilingual=value=>value[lang()==="pl"?1:0];
const currentOperation=()=>operations.find(op=>!slot().campaign.completed[op.id])??operations.at(-1);


function renderHome(){
  const data=slot(),done=completedCount(data),op=currentOperation();
  const count=unique(data), ready=tasks.filter(task=>!data.claimed[task.id]&&task.progress(data)>=task.target).length;
  const packs=[0,1,3].map((id,i)=>{
    const set=series[id],open=unlocked(data,id);
    return `<button class="room-pack" style="--cover-art:url('${coverArt(set)}');--pack-color:${set.color};--i:${i}" data-action="roomPack" data-id="${id}" aria-label="${set.name} · ${open?t("free"):t("more",{n:set.unlock})}">
      <span class="room-pack-print"><span class="room-pack-brand">MARVEL</span><span class="room-pack-name">${set.name}</span><small>5 CARDS</small></span><span class="room-pack-label">${open?t("free"):icon("lock")+" "+set.unlock}</span></button>`;
  }).join("");
  el("content-view").innerHTML=`
  <section class="collector-loft">
    <div class="loft-wall-light" aria-hidden="true"></div>
    <div class="loft-title"><span class="loft-eyebrow">CARD EMPIRE / ${t("multiverse")}</span><h1>${t("loftTitle")}</h1><p>${t("loftSubtitle")}</p></div>
    <div class="loft-shortcuts">
      <a href="#missions" class="loft-shortcut" aria-label="${t("missions")}">${icon("missions")}<b>${t("missions")}</b>${ready?`<i>${ready}</i>`:""}</a>
      <a href="#profile" class="loft-shortcut" aria-label="${t("exhibit")}">${icon("foil")}<b>${t("exhibit")}</b></a>
    </div>
    <div class="loft-cabinet">
      <div class="cabinet-sign"><span>CE</span><b>${t("loftPacks")}</b><small>${t("loftFree")}</small></div>
      <div class="cabinet-glass"><div class="cabinet-packs">${packs}</div><i class="cabinet-reflection" aria-hidden="true"></i></div>
      <div class="cabinet-foot"><span>${t("collection")}</span><b>${count} / ${cards.length}</b>${track(count,cards.length)}</div>
    </div>
    <div class="loft-bottom">
      <button class="loft-activity" data-action="openOperation" data-id="${op.id}">${icon("operations")}<span><small>${t("campaign")} · ${done}/8</small><b>${op[lang()]}</b></span><i>›</i></button>
      <a class="button loft-open primary" href="#packs">${icon("packs")} ${t("loftBrowse")}</a>
      <a class="loft-activity loft-album" href="#album">${icon("album")}<span><small>${t("collected")} ${count}/${cards.length}</small><b>${t("album")}</b></span><i>›</i></a>
    </div>
  </section>`;
}

function renderOperations(){
  const railOffset=el("content-view").querySelector(".ops-rail")?.scrollLeft??0;
  const data=slot(), op=operations[activeOperation], team=data.campaign.teams[activeOperation]??[null,null,null];
  const progress=completedCount(data);
  const unlockedOp=canPlay(data,activeOperation);
  const result=evaluate(data,activeOperation);
  const done=data.campaign.completed[activeOperation];
  const mastered=data.campaign.mastered[activeOperation];
  const reward=cardMap[op.reward], lane=op.lanes[activeLane];
  const roster=cards.filter(card=>owned(data,card.id)&&(showAllHeroes||matches(card.id,lane))).sort((a,b)=>Number(matches(b.id,lane))-Number(matches(a.id,lane))||Number(b.set===op.master)-Number(a.set===op.master)||a.name.localeCompare(b.name));
  el("content-view").innerHTML=header(t("campaign"),t("campaignCopy"),`<div class="campaign-stat"><strong>${progress}/8</strong><span>${t("completed")}</span>${track(progress,8)}</div>`)+
    `<div class="ops-rail">${operations.map(item=>`<button class="operation-tab ${data.campaign.completed[item.id]?"complete":""}" data-action="chooseOperation" data-id="${item.id}" aria-pressed="${item.id===activeOperation}"><span>${String(item.id+1).padStart(2,"0")}</span><strong>${item[lang()]}</strong><small>${data.campaign.mastered[item.id]?"★":data.campaign.completed[item.id]?"✓":canPlay(data,item.id)?t("available"):"◈"}</small></button>`).join("")}</div>
    <div class="mission-brief" style="--feature:url('${coverArt(series[cardMap[op.art].set])}');--chapterColor:${series[cardMap[op.art].set].color}">
      <div><span class="eyebrow">${t("chapter",{n:op.id+1})} • ${op.location}</span><h2>${op[lang()]}</h2><p>${bilingual(op.brief)}</p></div>
      <div class="mission-prize"><span>${t("fixedReward")}</span><div class="prize-card">${cardArt(reward)}<div><strong>${reward.name}</strong><small>+${op.foil} ${t("foil")}</small><small>${done?t("claimed"):""}</small></div></div></div>
    </div>
    ${!unlockedOp?`<div class="panel locked-operation">${icon("lock")}<span>${t("unlockOperation")}</span></div>`:`
      ${!data.campaign.recruited?`<div class="starter-bar"><div><strong>${t("starterTeam")}</strong><p>${t("starterCopy")}</p></div>${button("recruit",t("recruit"),{primary:true,glyph:"plus"})}</div>`:""}
      <div class="squad-head"><h2>${t("yourSquad")}</h2><span>${team.filter(Boolean).length}/3</span></div>
      <div class="squad-grid">${op.lanes.map((need,index)=>{
        const hero=cardMap[team[index]],correct=hero&&matches(hero.id,need), role=roles[need.role];
        return `<button class="squad-slot ${hero?correct?"matched":"mismatch":"empty"}" data-action="chooseLane" data-id="${index}" aria-pressed="${index===activeLane}"><span class="lane-task">${need[lang()]}</span><span class="role-badge role-${need.role}">${role[2]} ${role[lang()==="pl"?1:0]}</span>${need.set!==null?`<small class="lane-series">${series[need.set].name}</small>`:""}<div class="lane-portrait">${hero?artSprite(hero):icon("plus")}</div><strong>${hero?hero.name:t("selectHero")}</strong><small class="lane-state">${hero?correct?t("ready"):t("wrongRole"):t("emptySlot")}</small></button>`;
      }).join("")}</div>
      <div class="mission-controls"><div><b>${mastered?"★ ":""}${t("masteryTitle")}</b><p>${t("masteryCopy",{set:series[op.master].name})} · +4 ${t("foil")}</p></div>${button("deploy",done?t("replay"):t("deploy"),{primary:true,disabled:!result?.won||(done&&(mastered||!result.mastery)),glyph:"right"})}</div>
      <div class="squad-head"><h2>${t("chooseRoster")}</h2>${button("toggleRoster",t(showAllHeroes?"showMatching":"showAllHeroes"))}</div>
      <p class="subtle roster-help">${t("rosterHint",{n:activeLane+1})}</p>
      <div class="roster-grid">${roster.length?roster.map(card=>`<button class="roster-card ${team.includes(card.id)?"assigned":""}" data-action="assignHero" data-id="${card.id}" aria-pressed="${team[activeLane]===card.id}"><div class="roster-art">${artSprite(card)}</div><span><strong>${card.name}</strong>${heroBadge(card)}<small>${series[card.set].name}</small></span>${team.includes(card.id)?`<i>${team.indexOf(card.id)+1}</i>`:""}</button>`).join(""):`<div class="panel"><p>${t("noRoster")}</p><a class="button primary" href="#packs">${t("packs")}</a><a class="button" href="#codex">${t("codex")}</a></div>`}</div>
    `}
    <div class="shelf-head"><h2>${t("milestones")}</h2><a class="button" href="#missions">${t("allMilestones")} ${icon("right")}</a></div>`;
  const rail=el("content-view").querySelector(".ops-rail");
  rail.scrollLeft=railOffset;
  const active=rail.querySelector('[aria-pressed="true"]');
  if(active.offsetLeft<rail.scrollLeft)rail.scrollLeft=active.offsetLeft;
  else if(active.offsetLeft+active.offsetWidth>rail.scrollLeft+rail.clientWidth)rail.scrollLeft=active.offsetLeft+active.offsetWidth-rail.clientWidth;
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
  el("app").dataset.view=view;
  el("packs-view").hidden=view!=="packs";
  el("content-view").hidden=view==="packs";
  if(view==="packs"){
    renderPacks();
    mainTable.resize();
  }else{foley.focus(false);({home:renderHome,operations:renderOperations,album:renderAlbum,missions:renderMissions,codex:renderCodex,profile:renderProfile}[view])();}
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
    ${select("artwork",["reference","web"].map(k=>[k,t(k==="reference"?"localArt":"webArt")]))}<p class="subtle">${t("webArtNote")}</p>
    ${range("sfx")}${range("music")}</div>
    <h3 class="section-label">${t("slots")}</h3><div class="settings-slots">${game.slots.map((data,index)=>`<div class="panel slot-row"><div><strong>${t("slot",{n:index+1})}</strong><p class="subtle">${t("unique",{n:unique(data)})} ${index===game.slot?`· ${t("active")}`:""}</p></div>
    <div class="controls">${button("switch",t("switch"),{id:index+1,disabled:index===game.slot})}${button("reset",t("reset"),{id:index+1,disabled:!unique(data)&&!data.opened&&!data.showName&&data.theme==="wine"&&!data.campaign.recruited})}</div></div>`).join("")}</div>
    <p class="subtle">${t(storageOk?"saved":"saveError")}</p>`;
  }else if(activeModal==="reset"){
    title=t("confirm");
    body=`<p>${t("irreversible")}</p><div class="controls" style="margin-top:16px">${button("confirmReset",t("reset"),{primary:true})}${button("settings",t("cancel"))}</div>`;
  }else if(activeModal==="odds"){
    title=t("odds");
    body=`<p class="subtle">${t("oddsCopy")}</p><div class="controls" style="margin-top:15px">${rarities.map(rank=>`<span class="rarity" style="--foil:${rank.color}">${rank[lang()]}</span>`).join(" · ")}</div>`;
  }else if(activeModal==="operation" && operationResult){
    const op=operations[operationResult.id], reward=operationResult.reward&&cardMap[operationResult.reward];
    title=t("operationComplete");
    body=`<div class="mission-result"><div class="mission-emblem">✓</div><h3>${op[lang()]}</h3><p>${t("allObjectives")}</p>
      <div class="resolved-objectives">${operationResult.team.map((id,i)=>`<div class="resolved-objective" style="--i:${i}"><div class="roster-art">${artSprite(cardMap[id])}</div><div><b>${op.lanes[i][lang()]}</b><small>${cardMap[id].name}</small></div><span>✓</span></div>`).join("")}</div>
      ${reward?`<div class="operation-reward">${cardArt(reward)}<div><b>${reward.name}</b><p>${t("rewardCard")}</p></div></div>`:""}
      <p>+${operationResult.foil} ${t("foil")} ${operationResult.mastery?" · ★ "+t("masteryTitle"):""}</p>
      ${button("close",t("continue"),{primary:true})}${op.id<7?button("nextOperation",t("nextOperation"),{id:String(op.id+1),glyph:"right"}):""}</div>`;
  }else if(activeModal==="summary" && current.pending){
    title=t("results");
    body=`<div class="results">${current.pending.picks.map((pick,index)=>{
      const card=cardMap[pick.id];
      return `<div>${cardArt(card,false,0,index)}<small class="subtle">${t(pick.fresh?"newCard":"extra")}</small></div>`;
    }).join("")}</div><div class="controls">${current.pending.picks.some(p=>p.fresh)?button("filePack",t("filePack"),{primary:true,glyph:"album"}):""}${button("finish",t("collect"),{primary:!current.pending.picks.some(p=>p.fresh)})}</div>`;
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
  <p>${card[lang()]}</p><div style="margin-top:8px">${heroBadge(card)}</div><p class="subtle" style="margin-top:10px">${series[card.set].name} · ${count?t("owned",{n:count}):t("missing")}</p>
  <div class="art-credit">
    ${card.pictureSource?.source?`<a href="${textSafe(card.pictureSource.source)}" target="_blank" rel="noopener noreferrer">${t("pictureSource")} · ${textSafe(card.pictureSource.provider)} ↗</a>`:card.pictureSource?.provider==="local"?`<span>${t("customPicture")}</span>`:""}
    <a href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(card.name+" Marvel comic illustration")}" target="_blank" rel="noopener noreferrer">${t("findArt")} ↗</a>
  </div>
  <div class="controls">${button("choosePicture",t("changeArt"),{id:card.id})}${hasCustomArtwork(card.id)?button("removePicture",t("restoreArt"),{id:card.id}):""}</div>
  <input id="art-file" type="file" accept="image/jpeg,image/png,image/webp" hidden>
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
  foley.play("fan");
  showModal("summary");
}

function revealCard(){
  if(!slot().pending)return;
  phase="reveal";
  render();
  foley.play("reveal");
}

function tear(){
  if(phase!=="sealed"||!openPack(slot(),selected))return;
  phase="opening";
  mainTable.preloadCards(slot().pending.picks.map(pick=>cardMap[pick.id]));
  commit();
  foley.play("tear");
  render();
  if(!motion()||!mainTable.valid){revealCard();return;}
  mainTable.reveal();
  timer=setTimeout(()=>{
    foley.play("slide");
    timer=setTimeout(revealCard,1090);
  },640);
}

function changeView(){
  view=validView(location.hash.slice(1))?location.hash.slice(1):"home";
  window.scrollTo(0,0);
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
  albumSet=0;filingQueue=[];filingBusy=false;
  activeOperation=currentOperation().id;activeLane=0;showAllHeroes=false;operationResult=null;
}

let pendingPicture=null;
let filingDrag=null,ignoreFileClickUntil=0;
const actions={
  roomPack:id=>{
    if(!slot().pending){
      selected=Number(id);lastStage="";
      phase=unlocked(slot(),selected)?"sealed":"library";
    }
    location.hash="packs";foley.play("slide");
  },
  filePack:()=>{
    const pack=slot().pending;
    if(!pack?.done)return;
    filingQueue=pack.picks.filter(p=>p.fresh).map(p=>p.id);
    for(const id of filingQueue)slot().files[id]=false;
    slot().pending=null;phase="library";lastStage="";
    commit();dismissModal();location.hash="album";
    if(!filingQueue.length)render();
  },
  placeFiling:id=>{
    if(filingBusy||id!==filingQueue[0])return;
    const target=el("content-view").querySelector(`[data-pocket-id="${id}"]`);
    const source=el("content-view").querySelector(".filing-card .card-preview");
    const saveSlot=slot();
    const place=()=>{
      if(slot()!==saveSlot){filingBusy=false;return;}
      slot().files[id]=true;filingQueue.shift();filingBusy=false;
      commit();foley.play("file");render();
    };
    if(!motion()||!target||!source){place();return;}
    filingBusy=true;
    const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();
    const clone=source.cloneNode(true);clone.classList.add("filing-flight");
    Object.assign(clone.style,{position:"fixed",left:a.left+"px",top:a.top+"px",width:a.width+"px",height:a.height+"px",margin:0,zIndex:30,pointerEvents:"none"});
    document.body.append(clone);
    source.style.opacity="0";
    clone.animate([{transform:"translate(0,0) scale(1)"},{transform:`translate(${b.left-a.left}px,${b.top-a.top}px) scale(${b.width/a.width},${b.height/a.height})`}],{duration:420,easing:"cubic-bezier(.2,.72,.22,1)",fill:"forwards"}).finished.catch(()=>{}).then(()=>{clone.remove();if(filingQueue[0]===id)place();else filingBusy=false;});
  },
  fileAll:()=>{
    if(filingBusy)return;
    for(const id of filingQueue)slot().files[id]=true;
    filingQueue=[];commit();foley.play("file");render();
  },
  choosePicture:id=>{
    pendingPicture=id;
    el("art-file").click();
  },
  removePicture:async id=>{
    try{await removePicture(id);applyArtwork(game.settings.artwork);lastStage="";render();renderInspect(false);foley.play("place");}
    catch{toast(t("pictureError"));}
  },
  openOperation:id=>{
    activeOperation=Number(id);activeLane=0;showAllHeroes=false;
    if(view==="operations"){renderOperations();window.scrollTo(0,0);}
    else location.hash="operations";
  },
  chooseOperation:id=>{activeOperation=Number(id);activeLane=0;showAllHeroes=false;renderOperations();foley.play("select");},
  chooseLane:id=>{activeLane=Number(id);showAllHeroes=false;renderOperations();foley.play("select");},
  toggleRoster:()=>{showAllHeroes=!showAllHeroes;renderOperations();},
  recruit:()=>{if(recruit(slot())){commit();render();foley.play("mission");toast(t("teamRecruited"));}},
  assignHero:id=>{
    if(!selectHero(slot(),activeOperation,activeLane,id))return;
    const team=slot().campaign.teams[activeOperation];
    const next=operations[activeOperation].lanes.findIndex((lane,i)=>!matches(team[i],lane));
    if(next>=0)activeLane=next;
    commit();renderOperations();foley.play("place");
  },
  deploy:()=>{
    const result=complete(slot(),activeOperation);
    if(!result)return;
    operationResult={...result,id:activeOperation,team:slot().campaign.teams[activeOperation]};
    commit();render();foley.play("mission");showModal("operation");
  },
  nextOperation:id=>{dismissModal();actions.openOperation(id);},

  selectPack:()=>{
    if(!unlocked(slot(),selected)||slot().pending)return;
    phase="sealed";
    render();
    window.scrollTo(0,0);
    foley.play("slide");
  },
  series:id=>{
    if(slot().pending)return;
    selected=Number(id);phase="library";render();
    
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
  nextPage:()=>{if(spread+1<Math.ceil(bySeries[albumSet].length/pageSize)){spread++;direction="turn-next";renderAlbum();foley.play("page");}},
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
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,start:event.clientX,startY:event.clientY,time:performance.now(),canTear,moved:false};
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
      table.gestureTear(frac,event.clientX>=drag.start?1:-1);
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
    if(event.type==="pointerup"&&main&&phase==="reveal"&&drag.moved&&!drag.canTear){
      const dx=event.clientX-drag.start,dy=event.clientY-drag.startY;
      const duration=performance.now()-drag.time;
      if(dx<-Math.max(65,container.clientWidth*.19)&&Math.abs(dx)>2*Math.abs(dy)&&duration<450)actions.next();
    }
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
  if(name==="artwork"){
    applyArtwork(game.settings.artwork);lastStage="";
    const url=new URL(location.href);
    url.searchParams.delete("art");
    history.replaceState(history.state,"",url);
  }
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

document.addEventListener("dragstart",event=>{if(event.target.closest(".filing-card"))event.preventDefault();});
document.addEventListener("pointerdown",event=>{
  const tray=event.target.closest(".filing-card");
  if(!tray||!event.isPrimary||event.button!==0||filingBusy)return;
  const card=tray.querySelector(".card-preview"),r=card.getBoundingClientRect();
  filingDrag={id:tray.dataset.id,pointer:event.pointerId,x:event.clientX,y:event.clientY,card,r,ghost:null};
  try{card.setPointerCapture(event.pointerId);}catch{}
});
document.addEventListener("pointermove",event=>{
  const d=filingDrag;if(!d||d.pointer!==event.pointerId)return;
  if(!d.ghost&&Math.hypot(event.clientX-d.x,event.clientY-d.y)>8){
    const ghost=d.card.cloneNode(true);
    ghost.classList.add("filing-flight");
    Object.assign(ghost.style,{position:"fixed",left:d.r.left+"px",top:d.r.top+"px",width:d.r.width+"px",height:d.r.height+"px",zIndex:40,pointerEvents:"none",margin:0});
    document.body.append(ghost);d.ghost=ghost;d.card.style.opacity=".3";
  }
  if(d.ghost){event.preventDefault();d.ghost.style.transform=`translate(${event.clientX-d.x}px,${event.clientY-d.y}px) rotate(-5deg)`;}
},{passive:false});
for(const type of ["pointerup","pointercancel"])document.addEventListener(type,event=>{
  const d=filingDrag;if(!d||event.pointerId!==d.pointer)return;
  filingDrag=null;
  if(!d.ghost)return;
  ignoreFileClickUntil=performance.now()+350;
  d.ghost.remove();d.card.style.opacity="";
  const target=document.elementFromPoint(event.clientX,event.clientY)?.closest("[data-pocket-id]");
  if(type==="pointerup"&&target?.dataset.pocketId===d.id)actions.placeFiling(d.id);
});
el("settings").addEventListener("click",()=>showModal("settings"));
el("inspect-close").addEventListener("click",()=>inspectModal.close());
inspectModal.addEventListener("close",()=>{inspected=null;inspectionTable?.clear();mainTable.suspended=false;});
modal.addEventListener("close",()=>{activeModal=null;});
document.addEventListener("click",event=>{
  const target=event.target.closest("[data-action]");
  if(target?.closest(".filing-card")&&performance.now()<ignoreFileClickUntil)return;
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
  if(target.id==="art-file"&&target.files?.[0]&&pendingPicture){
    const id=pendingPicture;pendingPicture=null;
    importPicture(id,target.files[0]).then(()=>{
      applyArtwork(game.settings.artwork);lastStage="";render();renderInspect(false);toast(t("pictureSaved"));
    }).catch(()=>toast(t("pictureError")));
  }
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
await Promise.allSettled([
  restoreArtwork(),
  document.fonts.load('italic 800 42px "Comic Display"'),
  document.fonts.load('800 42px "Comic Display"')
]);
applyArtwork(game.settings.artwork);
commit();
render();
requestAnimationFrame(()=>{
  el("app").inert=false;
  el("boot").classList.add("out");
  setTimeout(()=>el("boot").hidden=true,360);
});
