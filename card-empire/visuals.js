import * as T from "./vendor/three.module.min.js";
import {series,bySeries,rarities,cardMap} from "./catalog.js?v=230";

const images = new Map();
const textures = new Map();
const clamp = (n,min,max)=>Math.max(min,Math.min(max,n));
const lerp = (a,b,t)=>a+(b-a)*t;
const ease = t=>1-Math.pow(1-t,3);
const smooth = t=>t*t*(3-2*t);
const tau = Math.PI*2;
const width = 2.45;
const height = 3.78;
const seam = .881;
const cardW = 2.02;
const cardH = 2.87;
const cardRadius = .105;

function canvas(w,h){
  const element=document.createElement("canvas");
  element.width=w;
  element.height=h;
  return element.getContext("2d");
}

function texture(ctx){
  const tex=new T.CanvasTexture(ctx.canvas);
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

function portrait(url){
  if (!images.has(url)) {
    const img = new Image();
    if(/^https?:\/\//.test(url))img.crossOrigin="anonymous";
    const promise = new Promise(resolve=>{
      img.onload=()=>resolve(img);
      img.onerror=()=>resolve(null);
      img.src=url;
    });
    images.set(url,promise);
  }
  return images.get(url);
}

async function loadCardArt(card){
  const img=await portrait(card.art);
  if(img)return {img,card};
  const local=card.fallback??card;
  return {img:await portrait(local.art),card:local};
}

function picture(ctx,img,x,y,w,h,top=.44,card){
  if (!img) return;
  const cw=img.width/(card?.cols??1), ch=img.height/(card?.rows??1);
  const sx=card?(card.cell%card.cols)*cw:0,sy=card?Math.floor(card.cell/card.cols)*ch:0;
  const scale=Math.max(w/cw,h/ch);
  const dw=cw*scale, dh=ch*scale;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x,y,w,h);
  ctx.clip();
  ctx.drawImage(img,sx+1,sy+1,cw-2,ch-2,x+(w-dw)/2,y+(h-dh)*top,dw,dh);
  ctx.restore();
}

function shaded(ctx, height, from, to, start=0, end=1){
  const gradient=ctx.createLinearGradient(0,height*start,0,height*end);
  gradient.addColorStop(0,from);
  gradient.addColorStop(1,to);
  ctx.fillStyle=gradient;
}

function label(ctx,text,x,y,font,color="#f7dec5",max=435){
  ctx.fillStyle=color;
  ctx.font=font;
  ctx.fillText(text,x,y,max);
}

function lettering(ctx,text,maxWidth, font){
  ctx.font=font;
  const lines=[""];
  for (const word of text.split(" ")){
    const index=lines.length-1;
    const candidate=lines[index] ? lines[index]+" "+word : word;
    if (lines[index] && ctx.measureText(candidate).width>maxWidth) lines.push(word);
    else lines[index]=candidate;
  }
  return lines;
}

function diamond(ctx,x,y,r){
  ctx.beginPath();
  ctx.moveTo(x,y-r);
  ctx.lineTo(x+r*.75,y);
  ctx.lineTo(x,y+r);
  ctx.lineTo(x-r*.75,y);
  ctx.closePath();
  ctx.stroke();
}

function ornament(ctx,x,y,r,color){
  ctx.save();
  ctx.strokeStyle=color;
  ctx.lineWidth=1.5;
  for (const f of [.8,1,1.22]) diamond(ctx,x,y,r*f);
  ctx.beginPath();
  ctx.arc(x,y,r*.88,0,tau);
  ctx.stroke();
  ctx.restore();
}

function printPack(set,back=false){
  const ctx=canvas(640,1000),w=640,h=1000;
  const tex=texture(ctx);
  const reference=["AV","SV","IS"].includes(set.code);
  const castIds={XM:["XM-01","XM-02","XM-03"],SY:["SY-01","SY-02","SY-04"],GG:["GG-01","GG-03","GG-04"],MV:["MV-04","MV-01","MV-05"],FF:["FF-01","FF-02","FF-04"]};
  const cast=(castIds[set.code]??[bySeries[set.id][set.cover].id]).map(id=>cardMap[id]);
  function paint(images=[]){
    ctx.clearRect(0,0,w,h);
    const print=ctx.createLinearGradient(0,80,640,920);
    if(set.code==="AV"){print.addColorStop(0,"#f7f0d9");print.addColorStop(.55,"#d4d9d3");print.addColorStop(1,"#a3a2a1");}
    else {print.addColorStop(0,"#e5e9f5");print.addColorStop(.25,set.color);print.addColorStop(.66,"#152538");print.addColorStop(1,"#090e19");}
    ctx.fillStyle=print;ctx.fillRect(0,0,w,h);
    if(!back){
      if(reference){
        picture(ctx,images[0]?.img,0,248,640,554,.36);
      }else{
        dots(ctx,0,250,w,500,"#ffffff35",12,1.6);
        ctx.save();ctx.strokeStyle="#ffffff30";ctx.lineWidth=3;for(let i=0;i<18;i++){let a=i*Math.PI/9;ctx.beginPath();ctx.moveTo(320+90*Math.cos(a),500+90*Math.sin(a));ctx.lineTo(320+420*Math.cos(a),500+420*Math.sin(a));ctx.stroke();}ctx.restore();
        const panels=[{x:0,w:260,tilt:62},{x:192,w:285,tilt:35},{x:421,w:219,tilt:-40}];
        images.forEach((entry,i)=>{
          const pane=panels[i]??panels[1],left=pane.x,right=pane.x+pane.w;
          ctx.save();ctx.beginPath();ctx.moveTo(left-pane.tilt,210);ctx.lineTo(right-pane.tilt,210);ctx.lineTo(right,805);ctx.lineTo(left,805);ctx.closePath();ctx.clip();
          picture(ctx,entry?.img,left-55,207,pane.w+100,600,.30,entry?.card);
          ctx.restore();
          ctx.strokeStyle="#f7e4b65b";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(left-pane.tilt,210);ctx.lineTo(left,804);ctx.stroke();
        });
      }
      const wash=ctx.createLinearGradient(0,200,0,850);
      wash.addColorStop(0,"#151b2d18");wash.addColorStop(.17,"#00000000");wash.addColorStop(.72,"#00000000");wash.addColorStop(1,"#101726cc");ctx.fillStyle=wash;ctx.fillRect(0,200,w,700);
    }
    // Silver heat-sealed foil at both ends.
    for(const y of [0,916]){
      const seal=ctx.createLinearGradient(0,y,0,y+84);
      for(const [at,color] of [[0,"#5b5e64"],[.09,"#e4ded1"],[.21,"#9b9ba1"],[.36,"#fff8e5"],[.54,"#c4c5cb"],[.76,"#f5f0dd"],[.91,"#777a80"],[1,"#e1d7c6"]])seal.addColorStop(at,color);
      ctx.fillStyle=seal;ctx.fillRect(0,y,w,84);
      for(let x=2;x<w;x+=8){ctx.fillStyle="#33333a76";ctx.fillRect(x,y+3,2,77);ctx.fillStyle="#ffffff7b";ctx.fillRect(x+2,y+3,2,77);}
      for(let k=0;k<22;k++){
        const x=(k*47)%640;ctx.strokeStyle=k%2?"#ffffff84":"#32343c64";ctx.lineWidth=k%3+1;
        ctx.beginPath();ctx.moveTo(x,y+((k*17)%75));ctx.quadraticCurveTo(x+13,y+((k*37)%80),x+25,y+((k*23)%77));ctx.stroke();
      }
    }
    const edge=ctx.createLinearGradient(0,0,w,0);
    for(const [at,color] of [[0,"#35374088"],[.025,"#ffffffa0"],[.065,"#ffffff00"],[.94,"#fffff000"],[.978,"#f4f3e995"],[1,"#43434da0"]])edge.addColorStop(at,color);
    ctx.fillStyle=edge;ctx.fillRect(0,83,w,833);
    ctx.textAlign="center";
    ctx.fillStyle="#cf2534";ctx.fillRect(102,111,436,103);
    ctx.strokeStyle="#f8ddca";ctx.lineWidth=4;ctx.strokeRect(102,111,436,103);
    label(ctx,"MARVEL",320,188,"900 90px system-ui","#fff",408);
    // Clear fan-game label keeps the original package concept distinct.
    ctx.fillStyle=set.code==="AV"?"#ece9e0":"#142339";ctx.fillRect(101,214,438,35);
    label(ctx,"CARD EMPIRE • FAN COLLECTION",320,239,"900 17px system-ui",set.code==="AV"?"#1b2431":"#f7f8fb",415);
    if(back){
      ornament(ctx,320,430,142,"#e5e5e8");
      label(ctx,"CE",320,479,"italic 900 112px system-ui","#ffffff");
      label(ctx,set.name.toUpperCase(),320,615,"900 40px system-ui","#fff",540);
      label(ctx,"FAN TRADING CARDS",320,676,"900 22px system-ui","#efedf4");
      for(let x=232;x<408;x+=5){ctx.fillStyle="#e5e7ed";ctx.fillRect(x,745,(x%3)+1,54);}
      label(ctx,set.code+"  •  5 CARDS",320,863,"800 20px system-ui","#efedf4");
    }else{
      ctx.save();
      ctx.beginPath();ctx.moveTo(0,793);ctx.lineTo(640,728);ctx.lineTo(640,903);ctx.lineTo(0,903);ctx.closePath();ctx.clip();
      const banner=ctx.createLinearGradient(0,748,w,900);
      banner.addColorStop(0,"#142638");banner.addColorStop(.5,set.color);banner.addColorStop(1,"#0b1321");
      ctx.fillStyle=banner;ctx.fillRect(0,727,w,185);
      ctx.restore();
      ctx.strokeStyle="#ddbba0";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,793);ctx.lineTo(640,728);ctx.stroke();
      let font='800 62px "Comic Display"',lines=lettering(ctx,set.name.toUpperCase(),560,font);
      if(lines.length>2){font='800 53px "Comic Display"';lines=lettering(ctx,set.name.toUpperCase(),565,font);}
      const base=lines.length>1?824:812;
      lines.forEach((line,i)=>label(ctx,line,320,base-(lines.length-1-i)*48,font,"#fff",570));
      label(ctx,"BOOSTER PACK",320,860,"900 27px system-ui","#fff",550);
      label(ctx,"5 CARDS  •  "+set.code,320,889,"800 16px system-ui","#e5e7ed");
    }
    tex.needsUpdate=true;
  }
  paint();
  if(!back){
    if(reference)portrait(`art/ref-pack-${set.code}.webp?v=230`).then(img=>paint([{img}]));
    else {const loaded=cast.map(()=>null);cast.forEach((card,i)=>loadCardArt(card).then(entry=>{loaded[i]=entry;paint(loaded);}));}
  }
  return tex;
}

function dots(ctx,x,y,w,h,color,spacing=8,radius=1){
  ctx.save();
  ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  ctx.fillStyle=color;
  for(let yy=y+spacing/2;yy<y+h;yy+=spacing){
    for(let xx=x+spacing/2;xx<x+w;xx+=spacing){
      ctx.beginPath();ctx.arc(xx,yy,radius,0,Math.PI*2);ctx.fill();
    }
  }
  ctx.restore();
}

function printBack(){
  const ctx=canvas(512,728),w=512,h=728;
  ctx.fillStyle="#f6e7c2";ctx.fillRect(0,0,w,h);
  ctx.fillStyle="#152944";ctx.fillRect(12,12,w-24,h-24);
  const shade=ctx.createRadialGradient(256,355,20,256,355,370);
  shade.addColorStop(0,"#426eaa");shade.addColorStop(.6,"#26558a");shade.addColorStop(1,"#12243d");
  ctx.fillStyle=shade;ctx.fillRect(28,28,w-56,h-56);
  ctx.save();
  ctx.beginPath();ctx.rect(28,28,w-56,h-56);ctx.clip();
  for(let i=0;i<28;i++){
    const a=i*Math.PI*2/28;
    ctx.fillStyle=i%2?"#0d22342b":"#d7eafb26";
    ctx.beginPath();ctx.moveTo(256,354);
    ctx.lineTo(256+800*Math.cos(a),354+800*Math.sin(a));
    ctx.lineTo(256+800*Math.cos(a+.085),354+800*Math.sin(a+.085));ctx.closePath();ctx.fill();
  }
  dots(ctx,28,28,w-56,h-56,"#13283b4a",10,1.4);
  ctx.restore();
  ctx.strokeStyle="#ffebba";ctx.lineWidth=3;ctx.strokeRect(28,28,w-56,h-56);
  ctx.strokeStyle="#13253b";ctx.lineWidth=4;ctx.strokeRect(9,9,w-18,h-18);
  ctx.save();ctx.translate(256,352);ctx.transform(1,0,-.17,1,0,0);
  ctx.fillStyle="#13283d";ctx.fillRect(-116,-101,232,202);
  ctx.fillStyle="#d62c40";ctx.fillRect(-110,-99,220,184);
  ctx.strokeStyle="#ffedbd";ctx.lineWidth=4;ctx.strokeRect(-110,-99,220,184);
  ctx.textAlign="center";
  label(ctx,"CE",0,40,'italic 800 142px "Comic Display"',"#fff9e7");
  ctx.restore();
  ctx.textAlign="center";
  label(ctx,"CARD EMPIRE",256,592,'italic 800 53px "Comic Display"',"#ffedba",440);
  label(ctx,"MULTIVERSE COLLECTION",256,640,'800 23px "Comic Display"',"#fff",430);
  return texture(ctx);
}

function printFace(card,lang){
  const key=card.id+lang+card.art;
  if(textures.has(key))return textures.get(key);
  const ctx=canvas(512,728),w=512,h=728;
  const rank=rarities[card.rarity],set=series[card.set],tex=texture(ctx);
  const premium=card.rarity>=4,full=card.rarity>=6;
  function paint(img,artCard=card){
    ctx.clearRect(0,0,w,h);
    const foil=ctx.createLinearGradient(0,0,w,h);
    foil.addColorStop(0,rank.color);foil.addColorStop(.23,"#fff4d4");foil.addColorStop(.45,rank.color);foil.addColorStop(.62,premium?"#f5dca6":"#e7ebdd");foil.addColorStop(.83,rank.color);foil.addColorStop(1,"#b1a591");
    ctx.fillStyle=foil;ctx.fillRect(0,0,w,h);
    ctx.fillStyle="#10273b";ctx.fillRect(11,11,w-22,h-22);
    ctx.fillStyle=set.color;ctx.fillRect(18,18,w-36,h-36);
    if(img)picture(ctx,img,18,18,w-36,h-36,.18,artCard);
    else {
      const shade=ctx.createRadialGradient(256,310,20,256,310,370);
      shade.addColorStop(0,set.color);shade.addColorStop(1,"#15283e");ctx.fillStyle=shade;ctx.fillRect(18,18,w-36,h-36);
      dots(ctx,18,18,w-36,h-36,"#ffffff25",11,1.8);
      ctx.strokeStyle="#ffffff35";ctx.lineWidth=2;ctx.beginPath();ctx.arc(256,315,132,0,tau);ctx.stroke();
      ctx.textAlign="center";label(ctx,"CE",256,349,'italic 800 95px "Comic Display"',"#fff0ca",220);ctx.textAlign="left";
    }
    // Art extends almost to the edge. Warm metallic strokes frame the print.
    ctx.save();ctx.strokeStyle=premium?"#ffdd94":"#e6e8e0";ctx.lineWidth=2.5;
    ctx.strokeRect(19,19,w-38,h-38);
    if(premium){
      ctx.strokeStyle="#ffecae";ctx.lineWidth=4;
      for(const [x,y,sx,sy] of [[24,24,1,1],[w-24,24,-1,1],[24,h-24,1,-1],[w-24,h-24,-1,-1]]){
        ctx.beginPath();ctx.moveTo(x+sx*52,y);ctx.lineTo(x,y);ctx.lineTo(x,y+sy*52);ctx.stroke();
        ctx.strokeStyle="#e7c778";ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x+sx*58,y+sy*8);ctx.lineTo(x+sx*8,y+sy*8);ctx.lineTo(x+sx*8,y+sy*58);ctx.stroke();ctx.strokeStyle="#ffeaae";ctx.lineWidth=4;
      }
    }
    ctx.restore();
    // Collector number and edition flag form a small printed masthead.
    const head=ctx.createLinearGradient(0,20,w,80);
    head.addColorStop(0,"#11283eea");head.addColorStop(.76,"#1e334bdc");head.addColorStop(1,"#14293fbb");
    ctx.fillStyle=head;ctx.beginPath();ctx.moveTo(19,19);ctx.lineTo(w-19,19);ctx.lineTo(w-19,61);ctx.lineTo(19,72);ctx.closePath();ctx.fill();
    ctx.fillStyle=rank.color;ctx.fillRect(19,19,6,52);
    ctx.textAlign="left";label(ctx,set.name.toUpperCase(),33,48,'800 24px "Comic Display"',"#fff0cd",341);
    ctx.textAlign="right";label(ctx,card.id,481,47,'800 23px "Comic Display"',"#fff0cd",100);
    // Hero art stays unobstructed until the angled bottom caption.
    const fade=ctx.createLinearGradient(0,460,0,700);
    fade.addColorStop(0,"#0d213600");fade.addColorStop(.48,"#11253b91");fade.addColorStop(1,"#10243dea");
    ctx.fillStyle=fade;ctx.fillRect(19,460,w-38,250);
    const plate=ctx.createLinearGradient(0,560,w,705);
    plate.addColorStop(0,"#142e47");plate.addColorStop(.6,premium?set.color:"#234359");plate.addColorStop(1,"#14273e");
    ctx.beginPath();ctx.moveTo(19,588);ctx.lineTo(w-19,535);ctx.lineTo(w-19,709);ctx.lineTo(19,709);ctx.closePath();ctx.fillStyle=plate;ctx.fill();
    ctx.strokeStyle=premium?"#f8d587":"#d8ddd5";ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(19,588);ctx.lineTo(w-19,535);ctx.stroke();
    const title=card.name.toUpperCase();
    let titleFont='italic 800 53px "Comic Display"';
    let lines=lettering(ctx,title,442,titleFont);
    if(lines.length>1){titleFont='italic 800 41px "Comic Display"';lines=lettering(ctx,title,442,titleFont);}
    ctx.textAlign="left";
    const titleY=lines.length>1?643:642;
    if(lines.length>1){
      ctx.fillStyle="#142b40e6";ctx.fillRect(24,563,w-48,84);
    }
    lines.slice(0,2).forEach((line,i)=>label(ctx,line,33,titleY-(Math.min(2,lines.length)-1-i)*38,titleFont,"#fff7dc",445));
    const rarity=rank[lang].toUpperCase();
    ctx.fillStyle=rank.color;ctx.beginPath();ctx.moveTo(25,657);ctx.lineTo(258,657);ctx.lineTo(244,693);ctx.lineTo(25,693);ctx.closePath();ctx.fill();
    label(ctx,rarity,36,683,'800 23px "Comic Display"',"#13293e",198);
    ctx.textAlign="right";
    if(full)label(ctx,"FULL PRINT",478,681,'800 18px "Comic Display"',"#ffedb3",146);
    else for(let i=0;i<Math.min(5,card.rarity+1);i++){
      ctx.strokeStyle="#ffe7a5";ctx.lineWidth=2.4;diamond(ctx,475-i*21,675,7);
    }
    ctx.textAlign="left";
    ctx.strokeStyle=premium?"#eecb83":"#b1c7ca";ctx.lineWidth=2;ctx.strokeRect(19,19,w-38,h-38);
    tex.needsUpdate=true;
  }
  paint(null);loadCardArt(card).then(({img,card:source})=>paint(img,source));textures.set(key,tex);
  if(textures.size>18){
    const oldest=textures.keys().next().value;
    const value=textures.get(oldest);textures.delete(oldest);value.dispose();
  }
  return tex;
}

function rounded(w,h,r){
  const shape=new T.Shape();
  const x=-w/2,y=-h/2;
  shape.moveTo(x+r,y);
  shape.lineTo(x+w-r,y);
  shape.quadraticCurveTo(x+w,y,x+w,y+r);
  shape.lineTo(x+w,y+h-r);
  shape.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  shape.lineTo(x+r,y+h);
  shape.quadraticCurveTo(x,y+h,x,y+h-r);
  shape.lineTo(x,y+r);
  shape.quadraticCurveTo(x,y,x+r,y);
  return shape;
}

const cardShape=rounded(cardW,cardH,cardRadius);
const faceGeometry=new T.ShapeGeometry(cardShape,16);
const facePositions=faceGeometry.getAttribute("position");
for(let i=0;i<facePositions.count;i++){
  faceGeometry.getAttribute("uv").setXY(i,facePositions.getX(i)/cardW+.5,facePositions.getY(i)/cardH+.5);
}
const edgeGeometry=new T.ExtrudeGeometry(cardShape,{depth:.021,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.009,bevelThickness:.008,curveSegments:16});
edgeGeometry.translate(0,0,-.0105);
let backTexture;
function cardMesh(card,lang){
  backTexture??=printBack();
  const mesh=new T.Group();
  const rank=card?rarities[card.rarity]:rarities[0];
  const edge=new T.Mesh(edgeGeometry,new T.MeshStandardMaterial({color:rank.color,roughness:.48,metalness:.23}));
  const front=new T.Mesh(faceGeometry,new T.MeshPhysicalMaterial({color:"#ffffff",map:card?printFace(card,lang):backTexture,metalness:.04,roughness:.47,clearcoat:.27,clearcoatRoughness:.25,envMapIntensity:.78}));
  front.position.z=.0195;
  const back=new T.Mesh(faceGeometry,new T.MeshStandardMaterial({map:backTexture,roughness:.7,metalness:.06}));
  back.position.z=-.0195;
  back.rotation.y=Math.PI;
  mesh.add(edge,front,back);
  if(card && card.rarity>=2){
    const holo=new T.Mesh(faceGeometry,new T.ShaderMaterial({
      uniforms:{power:{value:card.rarity>=5?.42:.18}},
      vertexShader:`
        varying vec2 vUV;
        varying vec3 vNormalView;
        varying vec3 vView;
        void main(){
          vUV=uv;
          vec4 view=modelViewMatrix*vec4(position,1.0);
          vNormalView=normalize(normalMatrix*normal);
          vView=normalize(-view.xyz);
          gl_Position=projectionMatrix*view;
        }`,
      fragmentShader:`
        varying vec2 vUV;
        varying vec3 vNormalView;
        varying vec3 vView;
        uniform float power;
        void main(){
          vec3 n=normalize(vNormalView);
          float angle=dot(n,normalize(vec3(.48,.57,1.0)));
          float bands=vUV.x*1.35+vUV.y*.75+angle*5.5;
          vec3 spectral=.54+.42*cos(6.283*(bands+vec3(.0,.31,.63)));
          float sweep=pow(max(0.0,cos((vUV.x+vUV.y*.7+angle*3.1)*4.0)),13.0);
          float fine=pow(max(0.0,cos((vUV.x*53.0-vUV.y*68.0+angle*36.0))),22.0);
          float frame=1.0-smoothstep(.045,.15,min(min(vUV.x,1.0-vUV.x),min(vUV.y,1.0-vUV.y)));
          float a=(sweep*.59+fine*.13+frame*.32)*power*(.35+.65*abs(dot(n,vView)));
          gl_FragColor=vec4(mix(spectral,vec3(1.,.96,.81),sweep*.55),a);
        }`,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending
    }));
    holo.position.z=.022;
    holo.renderOrder=5;
    mesh.add(holo);
  }
  return mesh;
}

const segments=64,rows=30;
function wrapperPoint(x,t,back,tear){
  const edge=Math.pow(Math.abs(x*2),7);
  const end=Math.pow(Math.sin(Math.PI*t),.48);
  const crimp=Math.max(0,1-Math.min(t,1-t)/.075);
  const ripple=(Math.sin(x*190)*.012+Math.sin(x*335)*.004)*crimp;
  const fold=(Math.sin(x*29+t*6)*.026+Math.sin(x*62-t*11)*.013)*(0.24+edge*.76)*end;
  const thickness=(back?-.105:.145)*end*(1-edge);
  const lip=Math.max(0,1-Math.abs(t-seam)/.145);
  const side=back?-1:1;
  return [
    x*width*(.975+.031*end)+Math.sin(t*12+x*5)*.015*edge,
    (t-.5)*height+Math.sin(x*90)*.007*crimp,
    thickness+fold+ripple+side*(.003+.15*lip*lip*tear*(1-edge))
  ];
}

function wrapperSurface(top,back,material){
  const geometry=new T.BufferGeometry();
  const coords=new Float32Array((segments+1)*(rows+1)*3);
  const uv=new Float32Array((segments+1)*(rows+1)*2);
  const index=[];
  for(let row=0;row<rows;row++){
    for(let col=0;col<segments;col++){
      const i=row*(segments+1)+col;
      if(back)index.push(i,i+segments+1,i+1,i+1,i+segments+1,i+segments+2);
      else index.push(i,i+1,i+segments+1,i+1,i+segments+2,i+segments+1);
    }
  }
  geometry.setIndex(index);
  geometry.setAttribute("position",new T.BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute("uv",new T.BufferAttribute(uv,2));
  function update(tear,bend,direction=1){
    for(let row=0;row<=rows;row++){
      const s=row/rows;
      for(let col=0;col<=segments;col++){
        const u=col/segments, x=u-.5;
        const path=direction>0?u:1-u;
        const fracture=clamp((tear-path)*11,0,1);
        const jagged=(Math.sin(x*57)*.004+Math.cos(x*107)*.003+Math.sin(x*233)*.0012);
        const cut=seam+jagged*fracture;
        const t=top?lerp(cut,1,s):cut*s;
        const [px,py,pz]=wrapperPoint(x,t,back,tear*fracture);
        const i=row*(segments+1)+col;
        const lift=top ? fracture*bend : 0;
        const curl=lift*(1-s*.60);
        coords[i*3]=px-direction*curl*.21;
        coords[i*3+1]=py+curl*(.18+.25*(1-path));
        coords[i*3+2]=pz+curl*.31+(top?lift*Math.sin(s*Math.PI)*.09:0);
        uv[i*2]=back?1-u:u;
        uv[i*2+1]=t;
      }
    }
    geometry.attributes.position.needsUpdate=true;
    geometry.attributes.uv.needsUpdate=true;
    geometry.computeVertexNormals();
  }
  update(0,0);
  const mesh=new T.Mesh(geometry,material);
  mesh.frustumCulled=false;
  return {mesh,update};
}

function packMesh(set){
  const root=new T.Group(),body=new T.Group(),strip=new T.Group();
  const material=[false,true].map(back=>new T.MeshPhysicalMaterial({
    map:printPack(set,back),roughness:.29,metalness:.34,
    clearcoat:.23,clearcoatRoughness:.23,side:T.DoubleSide,envMapIntensity:1.08,
    color:"#ffffff",polygonOffset:back,polygonOffsetFactor:back?1:0,polygonOffsetUnits:back?1:0
  }));
  const lower=[wrapperSurface(false,false,material[0]),wrapperSurface(false,true,material[1])];
  const upper=[wrapperSurface(true,false,material[0]),wrapperSurface(true,true,material[1])];
  body.add(...lower.map(s=>s.mesh));strip.add(...upper.map(s=>s.mesh));
  root.add(body,strip);
  return {root,body,strip,lower,upper,materials:material};
}

function studioTexture(){
  const ctx=canvas(384,192);
  ctx.fillStyle="#566075";ctx.fillRect(0,0,384,192);
  for(const [x,y,rx,ry,c] of [[64,42,65,32,"#fbf3e7"],[194,65,34,86,"#f6fafc"],[310,36,58,48,"#cee5ff"],[14,128,47,38,"#7688a5"]]){
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
    const soft=ctx.createRadialGradient(0,0,.2,0,0,1);
    soft.addColorStop(0,c);soft.addColorStop(.5,c);soft.addColorStop(1,"#7c859500");
    ctx.fillStyle=soft;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  const tex=texture(ctx);tex.mapping=T.EquirectangularReflectionMapping;return tex;
}

function disposeGroup(group,disposeMaps=false){
  group.traverse(object=>{
    if(!object.isMesh)return;
    if(object.geometry!==faceGeometry && object.geometry!==edgeGeometry)object.geometry.dispose();
    if(disposeMaps)object.material.map?.dispose();
    object.material.dispose();
  });
}

function softShadow(){
  const ctx=canvas(128,128);
  const g=ctx.createRadialGradient(64,64,3,64,64,64);
  g.addColorStop(0,"#070408c4");g.addColorStop(.45,"#07040876");g.addColorStop(1,"#07040800");
  ctx.fillStyle=g;
  ctx.fillRect(0,0,128,128);
  return new T.Mesh(new T.PlaneGeometry(3.8,1.15),new T.MeshBasicMaterial({map:texture(ctx),transparent:true,opacity:.65,depthWrite:false}));
}

export class Table {
  constructor(canvas,container){
    this.canvas=canvas;
    this.container=container;
    this.rotation={x:0,y:0};
    this.goal={x:0,y:0};
    this.mode="empty";
    this.motion=true;
    this.quality="auto";
    this.tear=0;
    this.valid=false;
    try {
      this.renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
    } catch { return; }
    this.renderer.outputColorSpace=T.SRGBColorSpace;
    this.renderer.toneMapping=T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure=1.24;
    this.scene=new T.Scene();
    this.environment=studioTexture();
    this.scene.environment=this.environment;
    this.camera=new T.PerspectiveCamera(36,1,.1,60);
    this.camera.position.set(0,.15,9);
    const key=new T.DirectionalLight("#fff3e3",2.35);
    key.position.set(-5,7,7);
    const rim=new T.DirectionalLight("#c6e6ff",1.9);
    rim.position.set(4,1,-5);
    this.scene.add(key,rim,new T.HemisphereLight("#ebf1ff","#34425e",1.2));
    this.anchor=new T.Group();
    this.scene.add(this.anchor);
    this.shadow=softShadow();
    this.shadow.position.set(0,-2.16,-.37);
    this.shadow.rotation.x=-.57;
    this.scene.add(this.shadow);
    this.valid=true;
    this.resizer=new ResizeObserver(()=>this.resize());
    this.resizer.observe(container);
    this.resize();
    this.redraw=this.redraw.bind(this);
    canvas.addEventListener("webglcontextlost",event=>{
      event.preventDefault();
      this.paused=true;this.valid=false;
      this.container.dispatchEvent(new Event("tableunavailable"));
    });
    canvas.addEventListener("webglcontextrestored",()=>{
      this.valid=true;this.paused=false;
      this.container.dispatchEvent(new Event("tableavailable"));
      requestAnimationFrame(this.redraw);
    });
    requestAnimationFrame(this.redraw);
  }
  configure(quality,motion){
    this.quality=quality;this.motion=motion;
    if(this.valid)this.resize();
  }
  resize(){
    const w=this.container.clientWidth,h=this.container.clientHeight;
    if(!w||!h||!this.renderer)return;
    const cap={low:1,medium:1.25,high:2,auto:matchMedia("(pointer:coarse)").matches?1.38:1.7}[this.quality]??1.3;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,cap));
    this.renderer.setSize(w,h,false);
    this.camera.aspect=w/h;
    this.camera.updateProjectionMatrix();
  }
  reset(){
    this.rotation={x:0,y:0};
    this.goal={x:0,y:0};
    this.anchor.rotation.set(0,0,0);
    this.anchor.position.set(0,0,0);
    this.tear=0;
    this.tearDirection=1;
    this.guideLast=null;this.guideTear=-1;
    this.lastTear=-1;
    this.sequence=null;
    this.enter=performance.now();
  }
  clear(){
    if(!this.anchor)return;
    if(this.pack){
      disposeGroup(this.pack.root);
      this.pack.materials.forEach(m=>m.map.dispose());
      this.anchor.remove(this.pack.root);
      this.pack=null;
    }
    for(const neighbor of this.neighbors??[]){
      disposeGroup(neighbor.root);
      neighbor.materials.forEach(material=>material.map.dispose());
      this.scene.remove(neighbor.root);
    }
    this.neighbors=[];
    if(this.card){
      disposeGroup(this.card);
      this.anchor.remove(this.card);
      this.card=null;
    }
    if(this.outgoing){
      disposeGroup(this.outgoing);this.anchor.remove(this.outgoing);this.outgoing=null;
    }
    if(this.stack){
      disposeGroup(this.stack);
      this.anchor.remove(this.stack);
      this.stack=null;
    }
    this.reset();
  }
  showPack(set,library=false){
    if(!this.valid)return;
    this.clear();
    this.mode=library?"library":"pack";
    this.pack=packMesh(set);
    this.anchor.add(this.pack.root);
    if(library){
      for(const sign of [-1,1]){
        const index=(set.id+sign+series.length)%series.length;
        const neighbor=packMesh(series[index]);
        neighbor.root.scale.setScalar(.52);
        neighbor.root.rotation.set(.02,-sign*.29,sign*.15);
        neighbor.root.position.set(sign*2.03,-.39,-1.7);
        neighbor.root.userData.index=index;
        neighbor.materials.forEach(material=>{material.color.set("#9d8888");});
        this.neighbors.push(neighbor);
        this.scene.add(neighbor.root);
      }
    }
    this.rotation.y=library?-.45:0;
    this.goal.y=library?-.20:0;
  }
  preloadCards(picks){for(const card of picks)loadCardArt(card);}
  showCard(card,lang,animate=false,remaining=0){
    if(!this.valid)return;
    let previous=null;
    if(this.mode==="card" && this.card && animate && this.motion){
      previous=this.card;
      previous.rotation.x=this.rotation.x;
      previous.rotation.y=this.rotation.y;
      this.anchor.remove(previous);
      this.card=null;
    }
    this.clear();
    this.mode="card";
    this.card=cardMesh(card,lang);
    this.anchor.add(this.card);
    if(remaining>0){
      this.stack=new T.Group();
      for(let i=remaining-1;i>=0;i--){
        const hidden=cardMesh();
        hidden.position.set(.053*(i+1),-.034*(i+1),-.064*(i+1));
        hidden.rotation.y=Math.PI;
        this.stack.add(hidden);
      }
      this.anchor.add(this.stack);
    }
    if(previous){
      this.outgoing=previous;this.anchor.add(previous);
    }
    if(animate&&this.motion){
      this.card.rotation.y=-Math.PI;
      this.card.position.set(previous?.18:0,0,0);
      this.sequence={start:performance.now(),length:720,type:"flip",fromPrevious:!!previous};
    }
  }
  showCollection(picks,lang){
    if(!this.valid)return;
    this.clear();this.mode="collection";this.stack=new T.Group();
    picks.forEach((card,i)=>{
      const piece=cardMesh(card,lang);
      piece.position.set(0,0,.045*i);
      piece.userData.fanIndex=i;
      this.stack.add(piece);
    });
    this.anchor.add(this.stack);
    this.sequence={start:performance.now(),length:670,type:"fan"};
  }
  reveal(){
    if(!this.valid||!this.pack)return;
    this.stack=new T.Group();
    for(let i=0;i<5;i++){
      const card=cardMesh();
      card.position.set(.024*i,-.022*i,.046*i);
      card.rotation.y=Math.PI;
      this.stack.add(card);
    }
    this.anchor.add(this.stack);
    this.stack.position.set(0,-.55,-.04);
    this.mode="reveal";
    this.goal.x=0;this.goal.y=0;
    this.tear=1;
    this.sequence={start:performance.now(),length:1730,type:"open"};
  }
  drag(dx,dy){
    this.goal.y=clamp(this.goal.y+dx*.012,-tau*50,tau*50);
    this.goal.x=clamp(this.goal.x+dy*.01,-Math.PI,Math.PI);
  }
  flip(){this.goal.y+=Math.PI;}
  gestureTear(value,direction=1){this.tear=clamp(value,0,1);this.tearDirection=direction;if(value>0){this.goal.x=0;this.goal.y=0;}}
  pickPack(clientX,clientY){
    if(this.mode!=="library"||!this.valid)return null;
    const rect=this.container.getBoundingClientRect();
    const ray=new T.Raycaster();
    ray.setFromCamera(new T.Vector2((clientX-rect.left)/rect.width*2-1,1-(clientY-rect.top)/rect.height*2),this.camera);
    const candidates=[this.pack.root,...this.neighbors.map(item=>item.root).filter(root=>root.visible)];
    const hit=ray.intersectObjects(candidates,true)[0];
    if(!hit)return null;
    let group=hit.object;
    while(group.parent&&!candidates.includes(group))group=group.parent;
    return group===this.pack.root?"center":group.userData.index;
  }
  tearHit(clientY){
    const rect=this.container.getBoundingClientRect();
    const above=(clientY-rect.top)/rect.height;
    return Math.abs(above-(this.seamY??.23))<.115;
  }
  updateGuide(){
    if(this.mode!=="pack"||!this.pack)return;
    this.anchor.updateMatrixWorld(true);
    const y=(seam-.5)*height;
    this.guideVectors??=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
    const [center,left,right]=this.guideVectors;
    this.pack.root.localToWorld(center.set(0,y,.12)).project(this.camera);
    this.pack.root.localToWorld(left.set(-width*.46,y,.06)).project(this.camera);
    this.pack.root.localToWorld(right.set(width*.46,y,.06)).project(this.camera);
    const x1=(Math.min(left.x,right.x)+1)*.5;
    const x2=(Math.max(left.x,right.x)+1)*.5;
    this.seamY=clamp((1-center.y)*.5,.05,.75);
    const guide=this.container.querySelector(".tear-guide");
    const positions=[this.seamY,clamp(x1,0,.95),clamp(x2-x1,.08,1)];
    if(guide&&(!this.guideLast||positions.some((value,i)=>Math.abs(value-this.guideLast[i])>.003))){
      this.guideLast=positions;
      ["--tear-y","--tear-x","--tear-w"].forEach((name,i)=>guide.style.setProperty(name,`${positions[i]*100}%`));
    }
    if(guide&&this.guideTear!==this.tear){
      this.guideTear=this.tear;
      guide.style.setProperty("--tear-progress",`${this.tear*100}%`);
      guide.dataset.direction=this.tearDirection===1?"left":"right";
    }
  }
  redraw(now){
    if(this.paused)return;
    requestAnimationFrame(this.redraw);
    if(this.suspended||document.hidden||!this.container.offsetWidth||!this.container.offsetHeight||this.mode==="empty")return;
    if(this.quality==="auto"){
      if(this.last && now-this.last<100){this.frames=(this.frames??0)+1;this.elapsed=(this.elapsed??0)+now-this.last;}
      if(this.frames>=100 && !this.adjusted){
        if(this.elapsed/this.frames>23){
          this.adjusted=true;
          this.renderer.setPixelRatio(Math.max(1,this.renderer.getPixelRatio()*.78));
          this.renderer.setSize(this.container.clientWidth,this.container.clientHeight,false);
        }
        this.frames=0;this.elapsed=0;
      }
    }
    this.last=now;
    const scale=this.camera.aspect<.8 ? Math.max(.69,this.camera.aspect/.8) : 1;
    const packMode=this.mode==="pack"||this.mode==="library"||this.mode==="reveal";
    const library=this.mode==="library";
    for(const [index,neighbor] of (this.neighbors??[]).entries()){
      const sign=index===0?-1:1;
      neighbor.root.visible=this.camera.aspect>.72;
      neighbor.root.position.x=sign*Math.min(2.23,this.camera.aspect*1.93);
      if(this.motion)neighbor.root.position.y=-.43+Math.sin(now*.0014+sign)*.047;
    }
    const float = this.motion ? Math.sin(now*.0018)*(this.mode==="card"?.035:.055) : 0;
    const entry=this.motion?ease(clamp((now-this.enter)/390,0,1)):1;
    this.anchor.position.y=float-(1-entry)*.19;
    this.anchor.scale.setScalar(scale*(packMode?1.04:this.mode==="collection"?.84:1.66)*(.89+entry*.11));
    this.camera.position.z=lerp(this.camera.position.z,this.mode==="reveal"?9.75:this.mode==="collection"?10.1:8.95,.075);
    this.rotation.x=lerp(this.rotation.x,this.goal.x,.2);
    this.rotation.y=lerp(this.rotation.y,this.goal.y,.2);
    const drift=this.motion?Math.sin(now*.0014)*(library?.105:.024):0;
    this.anchor.rotation.set(this.rotation.x,this.rotation.y+drift,library?-.073:Math.sin(this.rotation.y)*-.04);
    this.shadow.visible=true;
    if(this.pack && Math.abs(this.tear-this.lastTear)>.008){
      this.lastTear=this.tear;
      for(const s of this.pack.lower)s.update(this.tear,0,this.tearDirection);
      for(const s of this.pack.upper)s.update(this.tear,this.tear,this.tearDirection);
    }
    if(this.sequence?.type==="open" && this.pack && this.stack){
      const t=clamp((now-this.sequence.start)/this.sequence.length,0,1);
      const sign=this.tearDirection;
      const rip=ease(clamp(t*3.05,0,1));
      const exit=smooth(clamp((t-.15)*1.95,0,1));
      const lower=smooth(clamp((t-.43)*1.9,0,1));
      this.pack.strip.position.set(-sign*rip*2.5,rip*1.21,rip*.44);
      this.pack.strip.rotation.set(-rip*.95,-sign*rip*.48,sign*rip*1.25);
      this.pack.body.position.set(lower*.46,-lower*4.05,-lower*.46);
      this.pack.body.rotation.set(lower*.29,lower*.62,lower*.25);
      this.stack.position.set(0,lerp(-.55,1.30,exit)-lower*1.27,lerp(-.04,.65,exit)-lower*.55);
      this.stack.rotation.set(-.12*exit*(1-lower),exit*.12*(1-lower),-exit*.11*(1-lower));
      const spread=smooth(clamp((t-.63)*3.0,0,1));
      this.stack.children.forEach((piece,i)=>{
        piece.position.x=.024*i+(i-2)*.12*spread;
        piece.position.y=-.022*i+Math.sin(i*Math.PI/4)*.10*spread;
        piece.rotation.z=(i-2)*.045*spread;
      });
    }
    if(this.sequence?.type==="flip" && this.card){
      const t=clamp((now-this.sequence.start)/this.sequence.length,0,1);
      const hadPrevious=this.sequence.fromPrevious;
      const delay=hadPrevious?.21:.04;
      const q=smooth(clamp((t-delay)/(1-delay),0,1));
      this.card.rotation.y=-(1-q)*Math.PI;
      this.card.rotation.z=(1-q)*-.045;
      this.card.position.set((1-q)*(hadPrevious?.28:0),Math.sin(q*Math.PI)*.11,Math.sin(q*Math.PI)*.31);
      if(this.outgoing){
        const exit=ease(clamp(t/.52,0,1));
        this.outgoing.position.set(-exit*3.65,exit*.18,exit*.43);
        this.outgoing.rotation.z=exit*.24;
        if(exit===1){disposeGroup(this.outgoing);this.anchor.remove(this.outgoing);this.outgoing=null;}
      }
      if(t===1)this.sequence=null;
    }
    if(this.sequence?.type==="fan" && this.stack){
      const t=this.motion?ease(clamp((now-this.sequence.start)/this.sequence.length,0,1)):1;
      this.stack.children.forEach((piece,i)=>{
        const j=i-2;
        piece.position.set(j*.89*t,-Math.abs(j)*.13*t,i*.065);
        piece.rotation.z=-j*.18*t;
        piece.scale.setScalar(.87);
      });
      if(t===1)this.sequence=null;
    }
    this.renderer.render(this.scene,this.camera);
    this.updateGuide();
  }
}
