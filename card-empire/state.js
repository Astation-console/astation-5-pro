import { completedCount, masteryCount } from "./campaign.js?v=230";
import { cards, cardMap, series, bySeries, rarities, legacyIds } from "./catalog.js?v=230";

const key = "card-empire-collector-v2";
export const themes = {wine:"#4a2d32",navy:"#1d394a",forest:"#254238",cognac:"#66452c"};
export const freshSlot = () => ({owned:{},files:{},opened:0,crafted:0,salvaged:0,foil:0,claimed:{},showcase:[],showName:"",theme:"wine",pending:null,campaign:{recruited:false,completed:{},mastered:{},teams:{}}});
const defaults = {lang:"en",quality:"auto",sfx:.78,music:.38,motion:"system",artwork:"reference"};
export const owned = (slot,id) => slot.owned[id] || 0;
export const unique = slot => cards.reduce((sum,c)=>sum+Number(owned(slot,c.id)>0),0);
export const setCount = (slot,id) => bySeries[id].filter(c=>owned(slot,c.id)).length;
export const xp = slot => unique(slot)*12 + slot.opened*3 + slot.crafted*5 + completedCount(slot)*30 + masteryCount(slot)*15;
export const level = slot => 1 + Math.floor(xp(slot)/90);
export const unlocked = (slot,set) => unique(slot)>=series[set].unlock;

export function load(){
  const initial = {slot:0,slots:[freshSlot(),freshSlot(),freshSlot()],settings:{...defaults}};
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.slots?.length===3) return {slot:[0,1,2].includes(saved.slot)?saved.slot:0,slots:saved.slots.map(slot=>({...freshSlot(),...slot,campaign:{...freshSlot().campaign,...slot.campaign}})),settings:{...defaults,...saved.settings}};
    const old = JSON.parse(localStorage.getItem("marvel-card-empire-03"));
    if (old?.owned){
      const slot = initial.slots[0];
      legacyIds.forEach((id,index)=>{
        const copies = old.owned[index];
        if (Number.isSafeInteger(copies) && copies>0) {slot.owned[id]=copies;slot.files[id]=true;}
      });
      slot.opened = Number.isSafeInteger(old.opened) ? Math.max(0,old.opened) : 0;
      initial.settings.sfx = old.sound===false ? 0 : defaults.sfx;
    }
  } catch { /* use a clean in-memory profile if storage is unavailable */ }
  return initial;
}

export function save(game){
  try { localStorage.setItem(key,JSON.stringify(game)); return true; }
  catch { return false; }
}

function roll(pool, min, max, excluded, random){
  const options = pool.filter(card=>card.rarity>=min && card.rarity<=max && !excluded.has(card.id));
  const candidates = options.length ? options : pool.filter(card=>!excluded.has(card.id));
  const total = candidates.reduce((sum,card)=>sum+rarities[card.rarity].weight,0);
  let sample = random()*total;
  return candidates.find(card=>(sample-=rarities[card.rarity].weight)<0) ?? candidates.at(-1);
}

export function openPack(slot,set,random=Math.random){
  if (slot.pending || !series[set] || !unlocked(slot,set)) return null;
  const pool = bySeries[set];
  const excluded = new Set();
  const picks = [[0,2],[0,2],[1,4],[0,7],[2,7]].map(([min,max])=>{
    const card = roll(pool,min,max,excluded,random);
    excluded.add(card.id);
    return {id:card.id,fresh:!owned(slot,card.id)};
  });
  for (const {id,fresh} of picks) {
    slot.owned[id] = owned(slot,id)+1;
    if (fresh) slot.files[id] = true;
  }
  slot.opened++;
  slot.pending = {set,picks,index:0,done:false};
  return slot.pending;
}

export function salvage(slot,id,all=false){
  if (!cardMap[id]) return 0;
  const count = Math.max(0, owned(slot,id)-1);
  const amount = all ? count : Math.min(count,1);
  if (!amount) return 0;
  slot.owned[id]-=amount;
  slot.salvaged+=amount;
  const earned = amount * Math.max(1,Math.floor(rarities[cardMap[id].rarity].cost/3));
  slot.foil+=earned;
  return earned;
}

export function craft(slot,id){
  const card = cardMap[id];
  if (!card || owned(slot,id) || !unlocked(slot,card.set)) return false;
  const cost = rarities[card.rarity].cost;
  if (slot.foil<cost) return false;
  slot.foil-=cost;
  slot.owned[id]=1;
  slot.files[id]=true;
  slot.crafted++;
  return true;
}

export const tasks = [
  ["first","First rip","Pierwsze rozdarcie","Open your first pack.","Otwórz pierwszą paczkę.",1,2,s=>s.opened],
  ["stack","On the table","Na stole","Open 8 packs.","Otwórz 8 paczek.",8,5,s=>s.opened],
  ["archive","The archive grows","Rosnące archiwum","Collect 25 different cards.","Zbierz 25 różnych kart.",25,9,unique],
  ["recycle","Second life","Drugie życie","Salvage 10 duplicate cards.","Przetwórz 10 duplikatów.",10,6,s=>s.salvaged],
  ["trade","The missing piece","Brakujący element","Craft a missing card.","Wymień folię na brakującą kartę.",1,4,s=>s.crafted],
  ["curator","Curator’s eye","Oko kuratora","Display 3 cards in your exhibit.","Umieść 3 karty na swojej wystawie.",3,5,s=>s.showcase.length],
  ["ultra","Showpiece","Karta pokazowa","Collect a Secret Rare or Full Art.","Zdobądź kartę Secret Rare lub Full Art.",1,8,s=>cards.filter(c=>c.rarity>=6 && owned(s,c.id)).length],
  ["master","Master collector","Mistrz kolekcjonowania","Collect 100 different cards.","Zbierz 100 różnych kart.",100,20,unique],
].map(([id,en,pl,descEn,descPl,target,reward,progress])=>({id,en,pl,descEn,descPl,target,reward,progress}));
for (const set of series){
  tasks.push({id:set.code,en:set.name,pl:set.name,descEn:"Complete this series.",descPl:"Skompletuj tę serię.",target:bySeries[set.id].length,reward:12,progress:s=>setCount(s,set.id),challenge:true});
}
