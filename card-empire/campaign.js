import {cardMap} from "./catalog.js?v=220";

export const roles = {
  tech:["Technology","Technologia","⌘"],
  agility:["Agility","Zwinność","↗"],
  power:["Strength","Siła","◆"],
  mystic:["Energy","Energia","✦"],
};
const roleLists = {
  tech:"AV-01 AV-08 AV-10 AV-14 SV-05 SV-11 SV-14 SV-15 IS-01 IS-02 IS-03 IS-09 IS-12 IS-14 IS-15 SY-12 GG-01 GG-03 GG-09 GG-10 MV-03 MV-04 MV-06 MV-09 MV-12 MV-14 FF-01 FF-08 FF-09",
  mystic:"AV-03 AV-07 AV-13 XM-02 XM-03 XM-04 XM-07 XM-11 XM-12 XM-15 XM-16 IS-04 IS-05 IS-06 IS-07 IS-08 SY-04 SY-11 GG-06 GG-07 GG-08 GG-11 GG-12 GG-13 GG-14 GG-16 MV-02 MV-05 MV-10 MV-11 MV-16 FF-02 FF-03 FF-05 FF-06 FF-07 FF-15 FF-16",
  agility:"AV-05 AV-06 AV-09 AV-11 AV-12 AV-15 AV-17 AV-18 SV-01 SV-02 SV-03 SV-04 SV-06 SV-07 SV-08 SV-09 SV-10 SV-12 SV-13 SV-16 XM-08 XM-10 XM-13 XM-14 IS-10 IS-13 SY-05 SY-06 SY-10 SY-13 SY-14 SY-16 GG-02 GG-15 MV-08 MV-13 MV-15 FF-10 FF-11",
};
const roleMap = Object.fromEntries(Object.entries(roleLists).flatMap(([role,ids])=>ids.split(" ").map(id=>[id,role])));
export const roleOf = id => roleMap[id] || "power";
export const starters = ["AV-01","SV-01","XM-01"];
const lane=(role,en,pl,set=null)=>({role,en,pl,set});

export const operations = [
  {en:"Assemble",pl:"Zbiórka",location:"Manhattan",brief:["A damaged evacuation route cuts off civilians. Assemble a rescue team and reopen the route.","Uszkodzona droga ewakuacyjna odcina cywilów. Zbierz drużynę ratunkową i udrożnij przejście."],art:"AV-01",reward:"AV-02",foil:3,master:0,lanes:[lane("tech","Restore communications","Przywróć komunikację"),lane("agility","Scout the rooftops","Zbadaj dachy"),lane("power","Clear the rubble","Usuń gruz")]},
  {en:"Web of worlds",pl:"Sieć światów",location:"Brooklyn",brief:["A fractured portal connects different dimensions. Stabilize the bridge before it collapses.","Pęknięty portal łączy różne wymiary. Ustabilizuj przejście."],art:"SV-01",reward:"SV-02",foil:4,master:1,lanes:[lane("agility","Cross the web bridge","Przejdź po sieci",1),lane("power","Anchor the bridge","Zakotwicz przejście",0),lane("tech","Calibrate the portal","Skalibruj portal")]},
  {en:"Mutant rescue",pl:"Ratunek mutantów",location:"Westchester",brief:["The X-Mansion’s systems have failed. Secure the students and bring the campus back online.","Systemy rezydencji Xaviera przestały działać. Zabezpiecz uczniów i przywróć zasilanie."],art:"XM-01",reward:"XM-04",foil:5,master:2,lanes:[lane("power","Lift the damaged doors","Unieś uszkodzone wrota",2),lane("agility","Reach the students","Dotrzyj do uczniów"),lane("tech","Repair the security grid","Napraw sieć zabezpieczeń")]},
  {en:"Shattered timeline",pl:"Pęknięta linia czasu",location:"Sanctum",brief:["Temporal echoes distort the Sanctum. Align a source of mutant energy with a stabilizer.","Echa czasowe zniekształcają Sanctum. Zsynchronizuj energię mutantów ze stabilizatorem."],art:"IS-06",reward:"IS-06",foil:6,master:3,lanes:[lane("mystic","Align the energy field","Zestroj pole energii",2),lane("tech","Rebuild the stabilizer","Odbuduj stabilizator"),lane("power","Secure the sanctuary","Zabezpiecz sanktuarium")]},
  {en:"Lethal protector",pl:"Mroczny obrońca",location:"New York",brief:["An alien hive blocks a neighborhood. Use the Sanctum’s magic to isolate the hive and evacuate the streets.","Obca kolonia blokuje dzielnicę. Użyj magii Sanctum, odizoluj kolonię i ewakuuj ulice."],art:"SY-01",reward:"SY-01",foil:7,master:4,lanes:[lane("mystic","Contain the anomaly","Odizoluj anomalię",3),lane("agility","Locate survivors","Odnajdź ocalałych"),lane("power","Hold the perimeter","Utrzymaj osłonę")]},
  {en:"Cosmic distress",pl:"Kosmiczny alarm",location:"Knowhere",brief:["A damaged station drifts away from its docking ring. Recover its systems and guide the crew to safety.","Uszkodzona stacja dryfuje od pierścienia dokującego. Odzyskaj jej systemy i ocal załogę."],art:"GG-03",reward:"GG-03",foil:8,master:5,lanes:[lane("power","Hold the docking ring","Utrzymaj pierścień dokujący",4),lane("tech","Restore life support","Przywróć podtrzymywanie życia"),lane("agility","Guide the crew","Poprowadź załogę")]},
  {en:"Doom protocol",pl:"Protokół Dooma",location:"Latveria",brief:["A cosmic energy reactor is unstable. Coordinate engineering and two independent energy sources.","Kosmiczny reaktor traci stabilność. Skoordynuj technologię i dwa niezależne źródła energii."],art:"MV-04",reward:"MV-04",foil:9,master:6,lanes:[lane("tech","Decode the reactor","Rozkoduj reaktor",5),lane("mystic","Balance the outer field","Zrównoważ pole zewnętrzne"),lane("mystic","Balance the core","Zrównoważ rdzeń")]},
  {en:"Beyond the universe",pl:"Poza wszechświatem",location:"Baxter Building",brief:["The final rift threatens several worlds. Build a team that can close all three anchors simultaneously.","Ostatnia szczelina zagraża kilku światom. Zbierz zespół, który zamknie wszystkie trzy kotwice jednocześnie."],art:"FF-01",reward:"FF-01",foil:12,master:7,lanes:[lane("tech","Decode the final anchor","Rozkoduj ostatnią kotwicę",6),lane("power","Hold the dimensional gate","Utrzymaj bramę wymiarową"),lane("mystic","Seal the rift","Zamknij szczelinę")]},
].map((operation,id)=>({...operation,id}));

// The campaign rewards are deterministic, and every operation can be solved with its visible rules.
export const canPlay=(slot,id)=>Number.isInteger(id)&&id>=0&&id<operations.length&&(id===0||!!slot.campaign.completed[id-1]);
export const matches=(id,lane)=>!!cardMap[id]&&roleOf(id)===lane.role&&(lane.set===null||cardMap[id].set===lane.set);
export const completedCount=slot=>operations.filter(op=>slot.campaign.completed[op.id]).length;
export const masteryCount=slot=>operations.filter(op=>slot.campaign.mastered[op.id]).length;

export function recruit(slot){
  if(slot.campaign.recruited)return false;
  for(const id of starters){
    if(!slot.owned[id]){slot.owned[id]=1;slot.files[id]=true;}
  }
  slot.campaign.recruited=true;
  return true;
}
export function selectHero(slot,id,lane,card){
  if(!canPlay(slot,id)||!Number.isInteger(lane)||lane<0||lane>2||!cardMap[card]||!slot.owned[card])return false;
  const team=[...(slot.campaign.teams[id]??[null,null,null])];
  const old=team.indexOf(card);
  if(old===lane)team[lane]=null;
  else {
    if(old>=0)team[old]=null;
    team[lane]=card;
  }
  slot.campaign.teams[id]=team;
  return true;
}
export function evaluate(slot,id){
  const op=operations[id], team=slot.campaign.teams[id]??[null,null,null];
  if(!op||!canPlay(slot,id)||team.length!==3||new Set(team).size!==3||!team.every(card=>cardMap[card]&&slot.owned[card]))return null;
  const won=team.every((card,lane)=>matches(card,op.lanes[lane]));
  const mastery=won&&team.filter(card=>cardMap[card].set===op.master).length>=2;
  return {won,mastery,team};
}
export function complete(slot,id){
  const result=evaluate(slot,id);
  if(!result?.won)return null;
  const first=!slot.campaign.completed[id], mastery=result.mastery&&!slot.campaign.mastered[id];
  let foil=0, reward=null;
  if(first){
    slot.campaign.completed[id]=true;
    const op=operations[id];
    foil+=op.foil;
    reward=op.reward;
    if(!slot.owned[reward]){slot.owned[reward]=1;slot.files[reward]=true;}
  }
  if(mastery){slot.campaign.mastered[id]=true;foil+=4;}
  slot.foil+=foil;
  return {first,mastery,foil,reward};
}
