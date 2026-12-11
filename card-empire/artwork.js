import {cards,cardMap} from "./catalog.js?v=230";
import {webArtwork} from "./web-artwork.js?v=230";

const base=new Map(cards.map(c=>[c.id,{art:c.art,cell:c.cell,cols:c.cols,rows:c.rows}]));
const custom=new Map();
let dbPromise;
function database(){
  if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
    const request=indexedDB.open("card-empire-artwork",1);
    request.onupgradeneeded=()=>request.result.createObjectStore("pictures");
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
  return dbPromise;
}
export async function restoreArtwork(){
  try{
    const db=await database();
    await new Promise((resolve,reject)=>{
      const tx=db.transaction("pictures","readonly");
      const request=tx.objectStore("pictures").openCursor();
      request.onsuccess=()=>{
        const cursor=request.result;
        if(!cursor)return;
        if(cardMap[cursor.key]&&typeof cursor.value==="string")custom.set(cursor.key,cursor.value);
        cursor.continue();
      };
      tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
    });
  }catch{/* Images supplied by the game still work if local image storage is unavailable. */}
}
export function applyArtwork(mode){
  for(const card of cards){
    const original=base.get(card.id);
    const chosen=custom.get(card.id);
    const external=mode==="web"?webArtwork[card.id]:null;
    card.fallback=original;
    Object.assign(card,original);
    card.pictureSource=null;
    if(chosen){
      Object.assign(card,{art:chosen,cell:0,cols:1,rows:1,pictureSource:{provider:"local"}});
    }else if(external){
      Object.assign(card,{art:external.url,cell:0,cols:1,rows:1,pictureSource:external});
    }
  }
}

export function hasCustomArtwork(id){return custom.has(id);}
function imageFromFile(file){
  return new Promise((resolve,reject)=>{
    if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>20*1024*1024){
      reject(new Error("Unsupported picture"));return;
    }
    const url=URL.createObjectURL(file),image=new Image();
    image.onload=()=>{
      try{
        const max=800,scale=Math.min(1,max/Math.max(image.width,image.height));
        const canvas=document.createElement("canvas");
        canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
        const ctx=canvas.getContext("2d");ctx.drawImage(image,0,0,canvas.width,canvas.height);
        resolve(canvas.toDataURL("image/webp",.88));
      }catch(error){reject(error);}
      finally{URL.revokeObjectURL(url);}
    };
    image.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("Invalid image"));};
    image.src=url;
  });
}
export async function importPicture(id,file){
  if(!cardMap[id])return false;
  const image=await imageFromFile(file);
  const db=await database();
  await new Promise((resolve,reject)=>{
    const tx=db.transaction("pictures","readwrite");
    tx.objectStore("pictures").put(image,id);
    tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
  });
  custom.set(id,image);return true;
}
export async function removePicture(id){
  const db=await database();
  await new Promise((resolve,reject)=>{
    const tx=db.transaction("pictures","readwrite");tx.objectStore("pictures").delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
  });
  custom.delete(id);
}
