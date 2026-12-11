import * as T from "./vendor/three.module.min.js";
import {series,bySeries,rarities} from "./catalog.js";

const images = new Map();
const textures = new Map();
const clamp = (n,min,max)=>Math.max(min,Math.min(max,n));
const lerp = (a,b,t)=>a+(b-a)*t;
const ease = t=>1-Math.pow(1-t,3);
const smooth = t=>t*t*(3-2*t);
const tau = Math.PI*2;
const width = 2.45;
const height = 3.78;
const seam = .855;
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
    const promise = new Promise(resolve=>{
      img.onload=()=>resolve(img);
      img.onerror=()=>resolve(null);
      img.src=url;
    });
    images.set(url,promise);
  }
  return images.get(url);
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
  const ctx=canvas(512,800), w=512,h=800;
  const tex=texture(ctx);
  function paint(img){
    ctx.clearRect(0,0,w,h);
    ctx.textAlign="center";
    ctx.fillStyle=set.color;
    ctx.fillRect(0,0,w,h);
    if (!back) picture(ctx,img,0,85,w,604,.38,bySeries[set.id][set.cover]);
    shaded(ctx,h,"#0c1420b0","#0c142030",.07,.42);
    ctx.fillRect(0,0,w,h*.48);
    const grad=ctx.createLinearGradient(0,240,0,740);
    grad.addColorStop(0,"#0c142000");grad.addColorStop(.67,"#111929b0");grad.addColorStop(1,"#111827");
    ctx.fillStyle=grad;
    ctx.fillRect(0,240,w,560);
    const edge=ctx.createLinearGradient(0,0,w,0);
    for(const [at,color] of [[0,"#0009"],[.07,"#fff2"],[.17,"#0000"],[.55,"#fff0"],[.9,"#fff2"],[1,"#0009"]])edge.addColorStop(at,color);
    ctx.fillStyle=edge;
    ctx.fillRect(0,0,w,h);
    for(const y of [0,744]){
      ctx.fillStyle=set.color;
      ctx.fillRect(0,y,w,56);
      shaded(ctx,56,"#f6c88b55","#0b050780");
      ctx.fillRect(0,y,w,56);
      for(let x=3;x<w;x+=7) {
        ctx.fillStyle=x%3?"#ffdbb633":"#160b1677";
        ctx.fillRect(x,y+3,1,48);
      }
    }
    ctx.lineWidth=2;
    ctx.strokeStyle="#ebf3ffaf";
    ctx.strokeRect(21,62,w-42,h-124);
    ctx.strokeStyle="#eaf2ff55";
    ctx.strokeRect(29,70,w-58,h-140);
    ctx.fillStyle="#eaf2ff85";
    for(let x=32;x<480;x+=12)ctx.fillRect(x,116,7,1);
    ctx.fillStyle="#c7283c";
    ctx.fillRect(30,75,452,42);
    label(ctx,"CARD EMPIRE  /  MULTIVERSE",256,102,"900 20px system-ui","#f9faff");
    if (back) {
      ornament(ctx,256,320,111,"#e9b27b");
      label(ctx,"CE",252,350,"94px Georgia");
      label(ctx,"CARD EMPIRE",256,493,"34px Georgia");
      label(ctx,set.name,256,550,"700 24px system-ui");
      for(let x=165;x<347;x+=5){
        ctx.fillStyle="#eed0a6";
        ctx.fillRect(x,589,(x%3)+1,49);
      }
      label(ctx,set.code+"  /  5 CARDS",256,680,"700 15px system-ui");
    } else {
      label(ctx,"M A R V E L   •   F A N   S E R I E S",256,553,"700 13px system-ui","#f9d3a9");
      const lines=lettering(ctx,set.name,422,"italic 900 53px system-ui");
      lines.forEach((line,i)=>label(ctx,line,256,626-(lines.length-1-i)*48,"italic 900 53px system-ui","#ffffff"));
      label(ctx,"5  T R A D I N G  C A R D S",256,672,"700 15px system-ui","#dfe9fa");
      label(ctx,set.code+"  •  CARD EMPIRE",256,712,"700 12px system-ui");
    }
    tex.needsUpdate=true;
  }
  paint(null);
  if (!back) portrait(bySeries[set.id][set.cover].art).then(paint);
  return tex;
}

function printBack(){
  const ctx=canvas(424,602);
  ctx.fillStyle="#101725";
  ctx.fillRect(0,0,424,602);
  for (let x=22;x<402;x+=17) {
    for(let y=22;y<585;y+=17){
      ctx.strokeStyle="#82a2db32";
      diamond(ctx,x,y,9);
    }
  }
  ctx.strokeStyle="#e8effa";
  ctx.lineWidth=2.5;
  ctx.strokeRect(14,14,396,574);
  ctx.lineWidth=1;
  ctx.strokeRect(21,21,382,560);
  ctx.fillStyle="#b9243b";
  ctx.beginPath();
  ctx.arc(212,294,91,0,tau);
  ctx.fill();
  ornament(ctx,212,294,95,"#ffffff");
  ctx.textAlign="center";
  label(ctx,"CE",209,325,"italic 900 82px system-ui");
  label(ctx,"C A R D   E M P I R E",212,460,"700 16px system-ui");
  label(ctx,"C O L L E C T O R ’ S   E D I T I O N",212,80,"600 11px system-ui");
  return texture(ctx);
}

function printFace(card,lang){
  const key=card.id+lang;
  if (textures.has(key)) return textures.get(key);
  const ctx=canvas(424,602), w=424,h=602;
  const rank=rarities[card.rarity], set=series[card.set];
  const tex=texture(ctx);
  function paint(img){
    ctx.fillStyle="#121827";
    ctx.fillRect(0,0,w,h);
    const full=card.rarity===7;
    const frame=[22,16,13,9][card.slot%4];
    picture(ctx,img,full?0:frame,full?0:40,full?w:w-frame*2,full?h:446,.36,card);
    let g=ctx.createLinearGradient(0,306,0,590);
    g.addColorStop(0,"#09111d00");
    g.addColorStop(.8,"#0d1422ef");
    g.addColorStop(1,"#0f1522");
    ctx.fillStyle=g;
    ctx.fillRect(0,306,w,296);
    ctx.strokeStyle=rank.color;
    ctx.lineWidth=full?3:2;
    ctx.strokeRect(9,9,w-18,h-18);
    ctx.strokeStyle=rank.color+"74";
    if(card.rarity>=2)ctx.strokeRect(15,15,w-30,h-30);
    ctx.fillStyle="#101827df";
    ctx.fillRect(17,17,w-34,34);
    ctx.textAlign="left";
    label(ctx,set.name.toUpperCase(),27,39,"700 13px system-ui",rank.color,285);
    ctx.textAlign="right";
    label(ctx,card.id,397,39,"700 14px system-ui",rank.color);
    ctx.textAlign="left";
    const lines=lettering(ctx,card.name,366,"900 31px system-ui");
    lines.forEach((line,i)=>label(ctx,line,26,487-(lines.length-1-i)*32,"900 31px system-ui","#ffffff",372));
    ctx.strokeStyle=rank.color+"80";
    ctx.beginPath();
    ctx.moveTo(26,506);
    ctx.lineTo(397,506);
    ctx.stroke();
    label(ctx,rank[lang].toUpperCase(),26,531,"700 13px system-ui",rank.color);
    const lore=lettering(ctx,card[lang],367,"15px system-ui");
    lore.slice(0,2).forEach((line,i)=>label(ctx,line,26,552+i*17,"15px system-ui","#dce8f6",371));
    ctx.textAlign="right";
    for(let i=0;i<Math.min(5,card.rarity+1);i++){
      ctx.strokeStyle=rank.color;
      diamond(ctx,396-i*11,527,3.8);
    }
    tex.needsUpdate=true;
  }
  paint(null);
  portrait(card.art).then(paint);
  textures.set(key,tex);
  if(textures.size>14){
    const oldest=textures.keys().next().value;
    const value=textures.get(oldest);
    textures.delete(oldest);
    value.dispose();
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
const faceGeometry=new T.ShapeGeometry(cardShape,8);
const facePositions=faceGeometry.getAttribute("position");
for(let i=0;i<facePositions.count;i++){
  faceGeometry.getAttribute("uv").setXY(i,facePositions.getX(i)/cardW+.5,facePositions.getY(i)/cardH+.5);
}
const edgeGeometry=new T.ExtrudeGeometry(cardShape,{depth:.027,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.014,bevelThickness:.012,curveSegments:8});
edgeGeometry.translate(0,0,-.0135);
let backTexture;
function cardMesh(card,lang){
  backTexture??=printBack();
  const mesh=new T.Group();
  const rank=card?rarities[card.rarity]:rarities[0];
  const edge=new T.Mesh(edgeGeometry,new T.MeshStandardMaterial({color:rank.color,roughness:.62,metalness:.18}));
  const front=new T.Mesh(faceGeometry,new T.MeshStandardMaterial({color:"#ffffff",map:card?printFace(card,lang):backTexture,metalness:.07,roughness:.59}));
  front.position.z=.026;
  const back=new T.Mesh(faceGeometry,new T.MeshStandardMaterial({map:backTexture,roughness:.7,metalness:.06}));
  back.position.z=-.026;
  back.rotation.y=Math.PI;
  mesh.add(edge,front,back);
  if(card && card.rarity>=2){
    const holo=new T.Mesh(faceGeometry,new T.ShaderMaterial({
      uniforms:{power:{value:card.rarity>=5?.57:.28}},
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
    holo.position.z=.029;
    holo.renderOrder=5;
    mesh.add(holo);
  }
  return mesh;
}

const segments=36,rows=21;
function wrapperPoint(x,t,back,tear){
  const seamWave=(Math.sin(x*34)*.006+Math.cos(x*83)*.003);
  const belly=Math.max(0,Math.sin(t*Math.PI))**.63;
  const lip=Math.max(0,(t-.82)/.18);
  const corrugation=Math.sin(x*103)*.018*(t<.071||t>.925?1:0);
  const folds=(Math.sin(x*27+t*6)*.025+Math.sin(x*67+t*15)*.01)*(.26+Math.abs(x*2)**3);
  const thickness=(back?-.1:.145)*belly*(1-Math.abs(x*2)**4);
  return [
    x*width*(.97+.026*Math.cos(t*tau)),
    (t-.5)*height+seamWave*(.29+lip),
    thickness+folds+corrugation+(back?-.016:.016)+(back?-1:1)*lip*tear*.25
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
      index.push(i,i+1,i+segments+1,i+1,i+segments+2,i+segments+1);
    }
  }
  geometry.setIndex(index);
  geometry.setAttribute("position",new T.BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute("uv",new T.BufferAttribute(uv,2));
  function update(tear,bend){
    for(let row=0;row<=rows;row++){
      const s=row/rows;
      for(let col=0;col<=segments;col++){
        const u=col/segments, x=u-.5;
        const t=top?lerp(seam,1,s):seam*s;
        const [px,py,pz]=wrapperPoint(x,t,back,tear);
        const q=clamp((tear-u)*6.5,0,1);
        const i=row*(segments+1)+col;
        const lift=top ? q*(1-s*.45) : 0;
        coords[i*3]=px-bend*lift*.37;
        coords[i*3+1]=py+bend*lift*(.29+(1-u)*.13);
        coords[i*3+2]=pz+bend*lift*.44;
        uv[i*2]=back?1-u:u;
        uv[i*2+1]=t;
      }
    }
    geometry.attributes.position.needsUpdate=true;
    geometry.computeVertexNormals();
  }
  update(0,0);
  const mesh=new T.Mesh(geometry,material);
  mesh.frustumCulled=false;
  return {mesh,update};
}

function packMesh(set){
  const root=new T.Group(), body=new T.Group(), strip=new T.Group();
  const material=[false,true].map(back=>new T.MeshStandardMaterial({
    map:printPack(set,back), roughness:.37, metalness:.26, side:T.DoubleSide, envMapIntensity:1.04,
    color:"#ffffff",polygonOffset:back,polygonOffsetFactor:back?1:0,polygonOffsetUnits:back?1:0
  }));
  const lower=[wrapperSurface(false,false,material[0]),wrapperSurface(false,true,material[1])];
  const upper=[wrapperSurface(true,false,material[0]),wrapperSurface(true,true,material[1])];
  body.add(...lower.map(s=>s.mesh));
  strip.add(...upper.map(s=>s.mesh));
  root.add(body,strip);
  return {root,body,strip,lower,upper,materials:material};
}

function studioTexture(){
  const ctx=canvas(256,128);
  ctx.fillStyle="#77717a";ctx.fillRect(0,0,256,128);
  const panels=[[38,30,44,12,"#fff1da"],[128,43,24,64,"#f9dfd4"],[203,27,40,36,"#dae3ff"],[7,75,31,37,"#c8af97"]];
  for(const [x,y,w,h,c] of panels){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
  const tex=texture(ctx);
  tex.mapping=T.EquirectangularReflectionMapping;
  return tex;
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
    this.renderer.toneMappingExposure=1.19;
    this.scene=new T.Scene();
    this.environment=studioTexture();
    this.scene.environment=this.environment;
    this.camera=new T.PerspectiveCamera(36,1,.1,60);
    this.camera.position.set(0,.15,9);
    const key=new T.DirectionalLight("#ffe6cd",2.0);
    key.position.set(-5,7,7);
    const rim=new T.DirectionalLight("#efc7e9",1.3);
    rim.position.set(4,1,-5);
    this.scene.add(key,rim,new T.HemisphereLight("#fef0db","#643f52",1.0));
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
  showCard(card,lang,animate=false){
    if(!this.valid)return;
    this.clear();
    this.mode="card";
    this.card=cardMesh(card,lang);
    this.anchor.add(this.card);
    if(animate&&this.motion)this.sequence={start:performance.now(),length:690,type:"flip"};
  }
  reveal(){
    if(!this.valid||!this.pack)return;
    this.stack=new T.Group();
    for(let i=0;i<4;i++){
      const card=cardMesh();
      card.position.set(.03*i,-.028*i,.035*i);
      card.rotation.y=Math.PI;
      this.stack.add(card);
    }
    this.anchor.add(this.stack);
    this.mode="reveal";
    this.goal.x=0;this.goal.y=0;
    this.tear=1;
    this.sequence={start:performance.now(),length:1140,type:"open"};
  }
  drag(dx,dy){
    this.goal.y=clamp(this.goal.y+dx*.012,-tau*50,tau*50);
    this.goal.x=clamp(this.goal.x+dy*.01,-Math.PI,Math.PI);
  }
  flip(){this.goal.y+=Math.PI;}
  gestureTear(value){this.tear=clamp(value,0,1);if(value>0){this.goal.x=0;this.goal.y=0;}}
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
    return above>.03 && above<.38;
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
    const packMode=this.mode!=="card";
    const library=this.mode==="library";
    for(const [index,neighbor] of (this.neighbors??[]).entries()){
      const sign=index===0?-1:1;
      neighbor.root.visible=this.camera.aspect>.72;
      neighbor.root.position.x=sign*Math.min(2.23,this.camera.aspect*1.93);
      if(this.motion)neighbor.root.position.y=-.43+Math.sin(now*.0014+sign)*.047;
    }
    const float = this.motion ? Math.sin(now*.0018)*.075 : 0;
    const entry=this.motion?ease(clamp((now-this.enter)/390,0,1)):1;
    this.anchor.position.y=float-(1-entry)*.19;
    this.anchor.scale.setScalar(scale*(packMode?.96:1.15)*(.89+entry*.11));
    this.camera.position.z=lerp(this.camera.position.z,this.mode==="reveal"?8.5:8.95,.075);
    this.rotation.x=lerp(this.rotation.x,this.goal.x,.2);
    this.rotation.y=lerp(this.rotation.y,this.goal.y,.2);
    const drift=this.motion?Math.sin(now*.0014)*(library?.105:.024):0;
    this.anchor.rotation.set(this.rotation.x,this.rotation.y+drift,library?-.073:Math.sin(this.rotation.y)*-.04);
    this.shadow.visible=true;
    if(this.pack && Math.abs(this.tear-this.lastTear)>.008){
      this.lastTear=this.tear;
      for(const s of this.pack.lower)s.update(this.tear,0);
      for(const s of this.pack.upper)s.update(this.tear,this.tear);
    }
    if(this.sequence?.type==="open" && this.pack && this.stack){
      const t=clamp((now-this.sequence.start)/this.sequence.length,0,1);
      const rip=ease(clamp(t*2.35,0,1));
      const exit=smooth(clamp((t-.18)*1.48,0,1));
      const lower=smooth(clamp((t-.39)*1.66,0,1));
      this.pack.strip.position.set(-rip*2.1,rip*1.48,rip*.24);
      this.pack.strip.rotation.set(-rip*.96,-rip*.35,rip*.95);
      this.pack.body.position.set(lower*.48,-lower*3.05,-lower*.28);
      this.pack.body.rotation.set(lower*.26,lower*.5,lower*.24);
      this.stack.position.set(0,lerp(-.52,1.18,exit)-lower*.88,lerp(-.01,.86,exit));
      this.stack.rotation.set(-.12*exit,exit*.16,-exit*.13);
    }
    if(this.sequence?.type==="flip" && this.card){
      const t=clamp((now-this.sequence.start)/this.sequence.length,0,1);
      const q=ease(t);
      this.card.rotation.y=(1-q)*-Math.PI;
      this.card.rotation.z=(1-q)*.15;
      this.card.position.set((1-q)*-.63,Math.sin(t*Math.PI)*.17,Math.sin(t*Math.PI)*.6);
      if(t===1)this.sequence=null;
    }
    this.renderer.render(this.scene,this.camera);
  }
}
