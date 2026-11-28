/* Hand-built film sets. Dimensions are world units; the floor datum is at the soles. */
const BrickSets = (() => {
  'use strict';
  const active = {};
  const TAU = Math.PI * 2;
  const noise = (a,b=0) => { const n=Math.sin(a*127.1+b*311.7)*43758.5453; return n-Math.floor(n); };
  const steel=0x475159, dark=0x242b30, bronze=0xad7549, ivory=0xf2ddba;
  const slate=0x435762, mint=0x9fefe7, amber=0xffbe63, red=0x973833;

  function create(T,parent,id,bounds) {
    const root=new T.Group(); root.name=id; parent.add(root);
    const materials={},geometries={},textures=[],chunks=[],moving=[],colliders=[],hidden=[];
    const batches=new Map(),dummy=new T.Object3D(),p=new T.Vector3(),v=new T.Vector3(),axis=new T.Vector3(0,1,0);
    let group=root,chunk=null;
    materials.plastic=new T.MeshStandardMaterial({color:0xffffff,roughness:.48,metalness:.10});
    materials.stone=new T.MeshStandardMaterial({color:0xffffff,roughness:.94,flatShading:true});
    materials.metal=new T.MeshStandardMaterial({color:0xffffff,roughness:.33,metalness:.38});
    materials.light=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
    materials.glass=new T.MeshStandardMaterial({color:0x92cdd5,metalness:.28,roughness:.18,opacity:.12,transparent:true,depthWrite:false});
    const unit=new T.BoxGeometry(1,1,1); geometries.box=unit;
    geometries.cyl=new T.CylinderGeometry(1,1,1,14);
    geometries.disc=new T.CylinderGeometry(1,1,1,40);
    geometries.octa=new T.OctahedronGeometry(1);
    geometries.ring=new T.TorusGeometry(1,.095,6,36);
    geometries.skinny=new T.TorusGeometry(1,.028,4,48);
    function loft(name,rows) {
      const pos=[],idx=[];const sides=rows[0].length;
      rows.forEach(row=>row.forEach(point=>pos.push(...point)));
      for(let j=0;j<rows.length-1;j++)for(let i=0;i<sides;i++){const a=j*sides+i,b=j*sides+(i+1)%sides,c=a+sides,d=b+sides;idx.push(a,c,b,c,d,b);}
      for(let i=1;i<sides-1;i++){idx.push(0,i,i+1);const k=(rows.length-1)*sides;idx.push(k,k+i+1,k+i);}
      const geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();geometries[name]=geo;
    }
    // Asymmetric profiles and overhangs give adjoining rock faces continuous strata.
    for(let k=0;k<4;k++){
      const rows=[[-.50,.75],[-.36,1],[.23,.89],[.44,.61],[.50,.36]].map(([y,r],layer)=>
        Array.from({length:7},(_,i)=>{const a=i*TAU/7;const radius=r*(.87+.25*noise(i,k));return [Math.cos(a)*radius+(layer*.024),y+.065*(noise(i+layer,k)-.5),Math.sin(a)*radius];}));
      loft('rock'+k,rows);
    }
    function geometry(key,obj){geometries[key]=obj;}
    function part(shape,x,y,z,w,h,d,color,surface='plastic',rx=0,ry=0,rz=0) {
      let cmap=batches.get(group);if(!cmap)batches.set(group,cmap=new Map());
      const key=shape+' '+surface;
      if(!cmap.has(key))cmap.set(key,{shape,surface,rows:[]});
      dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();
      cmap.get(key).rows.push([dummy.matrix.clone(),color]);
    }
    function box(x,y,z,w,h,d,c,s='plastic',rx=0,ry=0,rz=0){part('box',x,y,z,w,h,d,c,s,rx,ry,rz);}
    function cyl(x,y,z,r,h,c,s='plastic',rx=0,ry=0,rz=0){part('cyl',x,y,z,r,h,r,c,s,rx,ry,rz);}
    function disc(x,y,z,r,h,c,s='metal'){part('disc',x,y,z,r,h,r,c,s);}
    function ring(x,y,z,r,c,s='metal',rx=0,ry=0,rz=0,thin=false){part(thin?'skinny':'ring',x,y,z,r,r,r,c,s,rx,ry,rz);}
    function beam(a,b,r,color,s='metal') {
      v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=v.length();if(!len)return;
      dummy.quaternion.setFromUnitVectors(axis,v.normalize());const {x:rx,y:ry,z:rz}=dummy.rotation;
      cyl((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,color,s,rx,ry,rz);
    }
    function brick(x,y,z,w,h,d,c,studs=true){
      box(x,y,z,w,h,d,c);
      if(!studs)return;
      const nx=Math.max(1,Math.floor(w/.43)),nz=Math.max(1,Math.floor(d/.43));
      for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)cyl(x+w*((i+.5)/nx-.5),y+h*.5+.033,z+d*((j+.5)/nz-.5),.116,.071,c);
    }
    function node(name,where,fn,cover=null) {
      const old=group,oldChunk=chunk,g=new T.Group();g.name=name;g.position.set(...where);old.add(g);group=g;
      if(cover){chunk={g,cover};chunks.push(chunk);}
      fn(g);group=old;chunk=oldChunk;return g;
    }
    function solid(x,z,w,d,top=5,bottom=0){const s={x,z,w,d,top,bottom,active:true};colliders.push(s);return s;}
    function shade(x,z,w,d,y=.203){
      if(!materials.shade){
        const c=document.createElement('canvas');c.width=c.height=96;const ctx=c.getContext('2d'),gradient=ctx.createRadialGradient(48,48,5,48,48,48);
        gradient.addColorStop(0,'rgba(14,13,16,.62)');gradient.addColorStop(.63,'rgba(12,12,18,.28)');gradient.addColorStop(1,'rgba(10,12,18,0)');
        ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96);const tex=new T.CanvasTexture(c);textures.push(tex);
        materials.shade=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});geometries.flat=new T.PlaneGeometry(1,1);
      }
      part('flat',x,y,z,w,d,1,0xffffff,'shade',-Math.PI/2);
    }
    function screen(x,y,z,w,h,theme,ry=0) {
      // Consoles use a hand-drawn readout, pulse traces, dials and calibration ticks.
      if(!materials[theme]){
        const c=document.createElement('canvas');c.width=384;c.height=192;
        const a=c.getContext('2d');a.fillStyle=theme==='medical'?'#10251e':'#0d222f';a.fillRect(0,0,384,192);
        const ink=theme==='medical'?'#a1f38d':theme==='chart'?'#ffcd79':'#86ecec';
        a.strokeStyle='#284047';a.lineWidth=1;
        for(let i=0;i<384;i+=16){a.beginPath();a.moveTo(i,0);a.lineTo(i,192);a.stroke();}
        for(let i=0;i<192;i+=16){a.beginPath();a.moveTo(0,i);a.lineTo(384,i);a.stroke();}
        a.fillStyle=ink;a.font='bold 17px monospace';a.fillText(({medical:'CARDIAC / LEAD II',chart:'PRESSURE / G02',jarvis:'J.A.R.V.I.S.   ONLINE'})[theme],12,26);
        a.strokeStyle=ink;a.lineWidth=3;a.beginPath();
        for(let i=0;i<235;i++){const n=i%59;const d=theme==='medical'?(n===20?-44:n===23?23:n>33&&n<40?-7:0):11*Math.sin(i*.13)+9*Math.cos(i*.045);if(!i)a.moveTo(12,94+d);else a.lineTo(i+12,94+d);}
        a.stroke();
        for(let i=0;i<3;i++){a.beginPath();a.arc(311,92,18+i*10,-Math.PI*.8,Math.PI*.9);a.stroke();}
        a.fillRect(16,153,133,3);a.fillRect(16,164,80,2);
        for(let i=0;i<13;i++)a.fillRect(203+i*12,154,7,7+noise(i)*12);
        const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;textures.push(map);materials[theme]=new T.MeshBasicMaterial({map,toneMapped:false});
      }
      if(!geometries.monitor)geometries.monitor=new T.PlaneGeometry(1,1);
      part('monitor',x,y,z,w,h,1,0xffffff,theme,0,ry);
    }
    function sign(x,y,z,w,title,sub,ink='#ffe3aa',bg='#372e30',ry=0) {
      const c=document.createElement('canvas');c.width=512;c.height=160;const a=c.getContext('2d');
      a.fillStyle=bg;a.fillRect(0,0,512,160);a.strokeStyle=ink;a.globalAlpha=.48;a.lineWidth=3;a.strokeRect(10,10,492,140);a.globalAlpha=1;
      a.fillStyle=ink;a.font='bold 50px sans-serif';a.fillText(title,29,77,452);a.font='500 24px monospace';a.fillText(sub,31,124,452);
      const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;textures.push(map);
      const material=new T.MeshBasicMaterial({map});materials['sign'+textures.length]=material;
      if(!geometries.monitor)geometries.monitor=new T.PlaneGeometry(1,1);
      const mesh=new T.Mesh(geometries.monitor,material);mesh.scale.set(w,w*.3125,1);mesh.position.set(x,y,z);mesh.rotation.y=ry;group.add(mesh);
    }
    function tick(time){for(const anim of moving)anim(time);}
    function mergeStatic(g,surface,entries) {
      const positions=[],normals=[],colors=[],indices=[];
      const normalMatrix=new T.Matrix3(),vertex=new T.Vector3(),normal=new T.Vector3(),color=new T.Color();
      for(const {shape,rows} of entries){
        const geo=geometries[shape],pos=geo.attributes.position,norm=geo.attributes.normal;
        for(const [matrix,hex] of rows){
          const base=positions.length/3;normalMatrix.getNormalMatrix(matrix);color.set(hex);
          for(let i=0;i<pos.count;i++){
            vertex.fromBufferAttribute(pos,i).applyMatrix4(matrix);
            normal.fromBufferAttribute(norm,i).applyNormalMatrix(normalMatrix);
            positions.push(vertex.x,vertex.y,vertex.z);normals.push(normal.x,normal.y,normal.z);colors.push(color.r,color.g,color.b);
          }
          if(geo.index){for(let j=0;j<geo.index.count;j++)indices.push(base+geo.index.getX(j));}
          else for(let j=0;j<pos.count;j++)indices.push(base+j);
        }
      }
      const geo=new T.BufferGeometry();geo.setIndex(indices);
      for(const [name,values] of [['position',positions],['normal',normals],['color',colors]])geo.setAttribute(name,new T.Float32BufferAttribute(values,3));
      const key=surface+' merged';
      if(!materials[key]){materials[key]=materials[surface].clone();materials[key].vertexColors=true;}
      const m=new T.Mesh(geo,materials[key]);m.castShadow=m.receiveShadow=surface!=='light';
      geo.computeBoundingSphere();geometries['part'+m.id]=geo;g.add(m);
    }
    function flush(){
      for(const [g,groups] of batches){
        // Small props and irregular rock chunks are cheaper as one indexed mesh per finish.
        // Floor grids, sky and large populations keep instancing.
        const paint=new Map();
        for(const batch of groups.values()){
          const {shape,surface,rows}=batch;
          if(g!==root&&['stone','metal','light','plastic'].includes(surface)&&rows.length<=60){
            if(!paint.has(surface))paint.set(surface,[]);paint.get(surface).push(batch);continue;
          }
          const mesh=new T.InstancedMesh(geometries[shape],materials[surface],rows.length),color=new T.Color();
          rows.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(c));});
          mesh.castShadow=['metal','plastic','stone'].includes(surface)&&shape!=='flat';mesh.receiveShadow=!materials[surface].isMeshBasicMaterial;
          mesh.computeBoundingSphere();g.add(mesh);
        }
        for(const [surface,entries] of paint)mergeStatic(g,surface,entries);
      }
      batches.clear();
    }
    function inside(x,z,h=0,radius=.30){return colliders.some(s=>s.active&&h+.15<s.top&&h+1.65>s.bottom&&Math.abs(x-s.x)<s.w*.5+radius&&Math.abs(z-s.z)<s.d*.5+radius);}
    function collide(pos,x,z){
      pos.x=Math.max(bounds[0],Math.min(bounds[1],pos.x));pos.z=Math.max(bounds[2],Math.min(bounds[3],pos.z));
      if(inside(pos.x,pos.z,pos.y)){
        if(!inside(x,pos.z,pos.y))pos.x=x;else if(!inside(pos.x,z,pos.y))pos.z=z;else {pos.x=x;pos.z=z;}
      }
    }
    function intersects(a,b,c) {
      let lo=0,hi=1;
      for(let j=0;j<3;j++){
        const key=['x','y','z'][j],d=b[key]-a[key],start=a[key],min=c[j]-c[j+3]/2-.24,max=c[j]+c[j+3]/2+.24;
        if(Math.abs(d)<.00001){if(start<min||start>max)return false;}
        else {const u=(min-start)/d,v=(max-start)/d;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));if(lo>hi)return false;}
      }return hi>.025&&lo<.98;
    }
    function camera(eye,target){
      for(const g of hidden)g.visible=true;hidden.length=0;
      for(const {g,cover} of chunks)if(intersects(target,eye,cover)){g.visible=false;hidden.push(g);}
      return eye;
    }
    function dispose(){
      root.removeFromParent();
      root.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
      for(const o of Object.values(geometries))o.dispose();for(const m of Object.values(materials))m.dispose();for(const t of textures)t.dispose();
      if(active[id]===api)delete active[id];
    }
    const api={T,root,materials,geometry,part,box,brick,cyl,disc,ring,beam,loft,node,solid,shade,screen,sign,moving,flush,colliders,bounds,collide,camera,tick,dispose};
    active[id]=api;return api;
  }
  function feet(S,x,y,z,w,d,c){
    for(const dx of [-1,1])for(const dz of [-1,1])S.box(x+dx*w/2,y/2,z+dz*d/2,.13,y,.14,c,'metal');
  }
  function lamp(S,x,y,z,k=1){
    S.cyl(x,y+.32*k,z,.24*k,.11*k,dark,'metal');S.cyl(x,y+.05*k,z,.165*k,.43*k,0xffc779,'light');
    for(let i=0;i<5;i++){const a=i*TAU/5;S.cyl(x+.206*k*Math.cos(a),y+.055*k,z+.206*k*Math.sin(a),.024*k,.46*k,bronze,'metal');}
    S.cyl(x,y-.19*k,z,.20*k,.065*k,dark,'metal');
  }
  function cable(S,points,sag,r,c){
    for(let j=1;j<points.length;j++){const a=points[j-1],b=points[j];let last=a;
      for(let i=1;i<=6;i++){const t=i/6;const next=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*sag*t*(1-t),a[2]+(b[2]-a[2])*t];S.beam(last,next,r,c);last=next;}
    }
  }
  function crate(S,x,z,y=0,w=1.15){
    S.brick(x,y+.38,z,w,.66,.86,0x92734e,false);for(const dx of [-1,1])S.box(x+dx*w*.34,y+.4,z,.095,.73,.91,0x4e514b,'metal');
    for(const dz of [-1,1]){S.box(x,y+.64,z+dz*.438,w,.10,.055,0xc4a574);S.box(x,y+.16,z+dz*.438,w,.10,.055,0x684f37);}
    S.box(x,y+.47,z+.453,.25,.15,.028,ivory);
  }
  function rockWall(S,x,z,w,d,h,seed,tone=0) {
    S.solid(x,z,w,d,h);const long=w>d?w:d,n=Math.max(2,Math.ceil(long/1.22)),along=w>d;
    // Split long walls: camera cutaways remove just the obstructing strata.
    for(let start=0;start<n;start+=3){
      const count=Math.min(3,n-start),alongCenter=(start+count/2)/n-.5;
      const ox=x+(along?w*alongCenter:0),oz=z+(along?0:d*alongCenter);
      const cw=along?w*count/n:Math.max(1.5,w),cd=along?Math.max(1.4,d):d*count/n;
      S.node('Sandstone ledge',[0,0,0],()=>{
        for(let j=start;j<start+count;j++)for(let layer=0;layer<3;layer++){
          const n0=noise(seed+j,layer),dx=along?(j+.5)/n-.5:0,dz=along?0:(j+.5)/n-.5;
          const a=x+dx*w+(along?0:.21*(n0-.5)),b=z+dz*d+(along?.20*(n0-.5):0);
          const ch=h*[.48,.39,.30][layer],y=h*[.20,.51,.76][layer];
          const width=along?long/n*(.89+.23*n0):w*(.57+.10*n0);
          const depth=along?d*(.63+.09*n0):long/n*(.91+.19*n0);
          const palette=tone?[0x9f7c57,0xca9b67,0xdcb983,0xb79266,0xa88d72]:[0x583e37,0x74513e,0x846146,0x9e7759,0x61504a,0x926d52];
          S.part('rock'+(j+layer)%4,a,y,b,width,ch,depth,palette[Math.floor(noise(j+seed,layer+8)*palette.length)],'stone',0,(along?0:Math.PI/2)+(n0-.5)*.25,0);
        }
      },[ox,h*.5,oz,cw+.5,h,cd+.48]);
    }
  }
  function sky(S,colors) {
    const T=S.T,geo=new T.SphereGeometry(89,36,18);
    const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new T.Color(colors[0])},rim:{value:new T.Color(colors[1])},base:{value:new T.Color(colors[2])},sunColor:{value:new T.Color(colors[3])},sunDir:{value:new T.Vector3(...colors[4]).normalize()}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform vec3 top,rim,base,sunColor,sunDir;void main(){vec3 n=normalize(d);float h=n.y;vec3 col=mix(rim,top,smoothstep(.02,.70,h));col=mix(base,col,smoothstep(-.19,.02,h));float a=max(dot(n,sunDir),0.);col+=sunColor*(.35*pow(a,26.)+.4*pow(a,260.)+.75*smoothstep(.9983,.9991,a));gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
    const m=new T.Mesh(geo,mat);m.renderOrder=-20;m.frustumCulled=false;S.geometry('sky',geo);S.materials.sky=mat;S.root.add(m);
  }
  function cave(T,parent){
    const S=create(T,parent,'cave',[-16.5,16.5,-17.25,10.95]);
    const {box,cyl,part,beam,ring,shade,brick}=S;
    sky(S,[0x86b7d4,0xffd4a2,0xb38969,0xffd981,[-.18,.19,-1]]);
    // Chamber floors overlap at the thresholds. Floor plate colors are local to each room.
    box(0,-.91,-.65,37,2.0,36,0x594a3b,'stone');
    const rooms=[[-11,11,3,11,'ward'],[-11,11,-3.5,3,'mine'],[-11,11,-11,-3.5,'exit'],[-17,-11,4,10,'ward'],[11,17,4,10,'store'],[-16,-11,-2.6,2,'mine'],[11,16,-2.6,2,'pump']];
    for(const [x0,x1,z0,z1,type] of rooms){
      const colors={ward:[0x966f4d,0xa98159,0xb28b65],mine:[0x69584e,0x7d6958,0x746158],exit:[0xae8f6d,0x9b7957,0xb89771],store:[0x80745d,0x9e885e,0x9b805b],pump:[0x52676a,0x6b7470,0x706f62]}[type];
      for(let z=z0;z<z1-.02;z+=1.08)for(let x=x0;x<x1-.02;x+=1.70){const w=Math.min(x1-x,1.7),d=Math.min(z1-z,1.08),i=Math.floor(noise(x,z)*3),c=colors[i];
        box(x+w/2,.15,z+d/2,w-.015,.09,d-.015,c,'stone');
        if(noise(z,x)>.83&&w>.8&&d>.5){for(const dx of [-.22,.22])cyl(x+w*.5+dx,.21,z+d*.5,.093,.055,c);}
      }
    }
    const walls=[
      [-6.6,3.1,9,.85,3.95],[6.6,3.1,9,.85,4.30],[-6.8,-3.6,8.6,1,4.55],[6.8,-3.6,8.6,.94,4.9],
      [-6,-7.2,.8,5.3,3.7],[-8.7,-4.7,5.8,.7,3.6],[-9.55,-10,3.1,.65,3.85],
      [-11.4,10.55,1.1,2.6,4.2],[-11.4,3.25,.95,2.15,4.35],[-11.4,-7.6,1.1,9.3,5.1],
      [11.4,10.85,1.1,2.4,4.7],[11.4,3.1,.95,2.3,4.15],[11.4,-7.55,1.05,9.25,4.9],
      [-14.3,10.6,6.2,.85,4.4],[-14.3,3.87,6.2,.85,3.95],[-17.3,7.2,1.1,6.8,4.75],
      [14.3,10.6,6.2,.85,4.4],[14.3,3.8,6.2,.85,3.95],[17.3,7.2,1.20,6.85,4.75],
      [-14,2.45,5,.8,3.5],[-14,-3.2,5,.8,4.35],[-16.6,-.3,1.1,5.9,4.50],
      [14,2.45,5,.8,3.8],[14,-3.2,5,.84,4.25],[16.7,-.3,.90,5.8,4.45],
      [-7.4,-11.7,9.2,1.25,4.85],[7.25,-11.7,9.65,1.25,5.40],[-7.4,11.7,9,1.1,3.6],[6.2,11.7,12.5,1.1,4.35],
      // A short spur separates the infirmary from the foundry, with openings at both ends.
      [-4.8,7.25,.57,2,2.4],[4.8,5.4,.57,1.20,2.6]
    ];
    walls.forEach(([x,z,w,d,h],i)=>rockWall(S,x,z,w,d,h,i*31));
    // Recessed roof arches and cable gantries mark the mine passages.
    function arch(x,z,span,height){
      S.node('Mine support',[0,0,0],()=>{
        for(const side of [-1,1]){
          const xx=x+side*(span/2+.14);
          box(xx,height*.46,z,.27,height*.92,.37,0x55483b);box(xx,.35,z,.40,.36,.49,0x4b4841,'metal');
          beam([xx,height-.35,z],[x+side*(span/2-.60),height+.04,z],.17,0x806342);
          for(const y of [.65,height-.68]){box(xx,y,z,.30,.13,.395,steel,'metal');cyl(xx,y,z+.216,.050,.037,ivory,'metal',Math.PI/2);}
        }
        box(x,height,z,span+.65,.23,.41,0x855f43);
        cable(S,[[x-span*.46,height-.09,z+.22],[x+span*.41,height-.16,z+.22]],.18,.034,0x292d30);
        lamp(S,x+span*.33,height-.50,z+.19,.81);
      },[x,height/2,z,span+.7,height+.4,.82]);
    }
    for(const [x,z,w,h] of [[0,3.15,4.04,4.1],[0,-3.62,4.2,4.25],[0,-10.92,4.75,4.46],[-13.6,4.2,4.0,3.65],[13.8,4.3,4.5,3.71]])arch(x,z,w,h);
    // The front chamber is a field workshop hollowed out under a sandstone shelf.
    // Gauges, shrouded generators and a drafting lamp frame the sightline to the mine.
    for(const [xx,zz] of [[-4.15,4.18],[6.87,4.02]]){
      S.node('Ribbed gallery ceiling',[xx,0,zz],()=>{
        for(let i=0;i<4;i++)part('rock'+i,i*.91-1.3,4.50+noise(i,xx)*.18,-.24,
          1.08,.66+noise(i,zz)*.36,1.49,0x513e39,'stone',.03,i*.19);
        beam([-1.86,3.80,1.05],[1.83,3.95,.85],.089,steel);
        cable(S,[[-1.71,3.82,1.05],[.40,3.75,.97],[1.68,3.92,.85]],.17,.034,0x353339);
        lamp(S,.40,3.42,.97,.72);
      },[xx,4.0,zz+.12,5.3,1.55,3.2]);
    }
    S.node('Field dynamo',[-3.36,0,4.32],()=>{
      box(0,.33,0,1.64,.26,.92,0x596161);box(.05,.80,-.04,1.35,.79,.68,0x718075);
      for(let i=0;i<8;i++)box(-.47+i*.14,.71,.327,.052,.37,.058,0x34484b,'metal');
      box(-.60,1.46,-.17,.42,.70,.30,0x667c77);cyl(-.60,1.58,.007,.126,.035,ivory,'metal',Math.PI/2);
      box(-.58,1.59,.031,.1,.016,.018,red,'metal',0,0,.4);
      for(const x of [.03,.38]){cyl(x,1.28,0,.103,.24,bronze,'metal');cyl(x,1.42,0,.16,.064,steel);}
      cable(S,[[.03,1.44,0],[-.28,1.34,.24],[-.54,.38,.4],[-1.20,.23,.47]],.12,.038,0x282d31);
      S.sign(.04,2.04,-.29,1.34,'DYNAMO','SERVICE  /  12 V','#e5c594','#384c47');
    },[-3.56,1.19,4.34,2.35,2.60,1.33]);S.solid(-3.36,4.32,1.63,.93,1.35);shade(-3.36,4.32,2.55,1.74);
    S.node('Pinned schematics',[3.49,0,4.09],()=>{
      for(const x of [-.83,.83])box(x,1.23,0,.081,2.05,.11,0x59564c,'metal');
      box(0,2.18,0,1.98,1.10,.13,0x9a7853);box(-.33,2.21,.075,.84,.70,.028,0xc4b8a1,'plastic',0,0,.06);
      box(.48,2.23,.083,.58,.70,.028,0x738e89,'plastic',0,0,-.12);
      ring(-.32,2.30,.104,.20,0x5e6865,'metal',0,0,0,true);ring(-.32,2.30,.107,.138,0x5e6865,'metal',0,0,0,true);
      for(let i=0;i<4;i++){box(-.33,2.0-i*.041,.11,.42-i*.046,.017,.012,0x878274);}
      for(let i=0;i<3;i++)box(.47,2.40-i*.17,.107,.25,.027,.015,0xc8baa3);
      lamp(S,.84,2.83,.16,.55);
    },[3.49,1.65,4.1,2.2,3.23,.73]);S.solid(3.49,4.09,1.98,.20,2.85);
    // Damp marks, dirt, isolated loose studs and stone flakes interrupt the plate seams.
    for(let i=0;i<155;i++){const x=(noise(i,91)-.5)*21.2,z=(noise(i,92)-.5)*20.4;
      if(Math.abs(x)<1.50||noise(i,61)<.43)continue;
      part('rock'+i%4,x,.212,z,.043+.15*noise(i,54),.024+.061*noise(i,83),.051+.14*noise(i,3),
        [0x796c59,0x977953,0xa68b69,0x85684f][i%4],'stone',0,i*.77);}
    for(const [x,z] of [[-1.9,8.72],[-2.75,7.23],[3.68,6.45],[1.69,-1.8]]){
      for(let i=0;i<4;i++){const a=.11*i-.14;box(x+i*.13,.212,z+i*.18,.87-i*.083,.024,.095,0x8f7757,'stone',0,.46+a);}
    }
    // A patched canvas gives the western medical ward an enclosing roof at eye level.
    S.node('Canvas awning',[-14.07,0,7.0],()=>{
      for(let i=0;i<7;i++){const xx=i*.78-2.34;box(xx,3.06+.04*Math.abs(i-3),0,.81,.073,3.86,i%2?0x697669:0x7b8174,'plastic',0,0,(i-3)*.035);}
      for(const x of [-2.70,2.70])for(const z of [-1.94,1.94])cyl(x,1.66,z,.044,3.01,0x65685a,'metal');
      cable(S,[[-2.60,3.25,1.82],[0,3.10,1.84],[2.60,3.25,1.82]],.13,.033,0x4a514b);
    },[-14.07,3.07,7,5.75,.72,4.13]);
    // Staggered planks with metal nail heads, a central trolley line and a crossing.
    for(let z=-10.5;z<5;z+=.71){box(.12,.22,z,2.12,.05,.28,noise(z)>.6?0x685244:0x775f49);for(const x of [-.62,.83]){box(x,.255,z,.092,.09,.72,0x616461,'metal');}}
    // Medical bay, old analog equipment and field cots.
    function bed(x,z){
      S.node('Field cot',[x,0,z],()=>{
        feet(S,0,.52,0,1.10,1.75,dark);box(0,.57,0,1.35,.15,2.15,0x6e7976);
        box(0,.70,0,1.22,.17,2.04,0xc7ad82);box(0,.842,-.63,1.03,.15,.50,0xe9d8b3);
        box(0,.807,.40,1.26,.082,1.01,0x597777);
        for(const dz of [.40,.56])box(0,.853,dz,1.26,.018,.043,0xa8b4a6);
        for(const z of [-1.01,1.01]){for(const dx of [-.63,.63])cyl(dx,.72,z,.044,.5,steel,'metal');beam([-.63,.96,z],[.63,.96,z],.044,steel);}
      },[x,.60,z,1.5,1.2,2.2]);shade(x,z,2.5,3.1);S.solid(x,z,1.3,1.97,.88);
    }
    bed(-3.56,10.14);bed(-15.55,8.27);
    function medConsole(x,z){
      S.node('Yinsen monitor',[x,0,z],()=>{
        brick(0,.31,.04,.92,.36,.69,0x536a68,false);box(0,.77,0,.70,.69,.59,0x98a19a);
        box(0,1.25,0,1.06,.73,.70,0xb9b3a0);box(-.12,1.27,.36,.68,.46,.055,0x373b36);
        S.screen(-.12,1.28,.392,.60,.36,'medical');for(const y of [1.11,1.34])cyl(.36,y,.38,.065,.07,0x4b564e,'metal',Math.PI/2);
        cable(S,[[.42,1.1,.20],[.64,.23,.31],[.89,.22,.37]],.06,.025,dark);
      },[x,.92,z,1.45,1.85,1.0]);shade(x,z,1.8,1.35);S.solid(x,z,.93,.69,1.62);
    }
    medConsole(-2.17,10.00);medConsole(-15.1,5.21);
    S.node('Infirmary backdrop',[-14,0,4.73],()=>{
      box(0,1.70,0,4.25,2.83,.09,0x737465);for(let i=0;i<14;i++)box(-1.98+i*.30,1.70,.065,.053,2.79,.064,0x929081);
      S.sign(-.46,2.24,.14,2.0,'INFIRMARY','FIELD STATION  /  04');
      feet(S,.07,1,.39,3.1,.71,steel);box(.07,1.04,.39,3.48,.17,.92,0xa69c80);
      for(let i=0;i<4;i++){cyl(.42+i*.32,1.29,.33,.11,.33,[0xabbfba,0x956d40,ivory,0x6d9292][i]);cyl(.42+i*.32,1.50,.33,.066,.11,steel);}
    },[-14,1.55,4.8,4.55,3.15,1.25]);
    S.solid(-14,4.99,3.45,.85,1.13);
    // Arc furnace: dark mouth, orange firebrick lining, vent louvers and exhaust flue.
    S.node('Crucible',[8.45,0,4.13],()=>{
      box(.12,.59,0,2.12,.75,1.13,0x454743);box(.12,1.36,0,2.07,1.21,.96,0x5d5143);
      box(.06,1.27,.51,1.55,.77,.075,0x372c29);box(.06,1.15,.56,1.22,.40,.035,0xff8b31,'light');
      for(let i=0;i<7;i++){box(-.60+i*.21,1.16,.59,.05,.39,.055,dark,'metal');}
      box(.12,2.06,-.06,2.26,.22,1.03,0x514b3f);cyl(.52,2.82,-.18,.32,1.44,0x686052,'metal');
      for(const y of [2.28,3.13])cyl(.52,y,-.18,.36,.14,bronze,'metal');
      S.sign(-1.79,1.98,.1,1.22,'FOUNDRY','CRUCIBLE  01');
      lamp(S,-.87,2.59,.41,.8);
    },[8.21,1.75,4.3,3.90,3.65,1.2]);S.solid(8.45,4.18,2.2,1.10,2.2);
    S.bench=S.node('Mark I assembly bench',[7,0,7],()=>{
      feet(S,0,1.0,0,1.78,.99,dark);box(0,.41,0,2.0,.09,1.20,0x4d514a);box(0,1.04,0,2.24,.18,1.42,0x826348);
      box(-.31,1.15,.13,.72,.018,.49,0xa7ae98);
      for(let i=0;i<5;i++)box(-.49,1.162,-.04+.078*i,.27,.008,.019,0x556168);
      box(.57,1.22,-.15,.34,.16,.29,steel);for(const x of [.43,.71])box(x,1.32,-.15,.074,.11,.3,0x777c71,'metal');
      beam([.27,1.18,.32],[.50,1.18,.52],.034,bronze);cyl(-.78,1.23,-.37,.095,.16,dark);
    });S.solid(7,7,2.2,1.36,1.1);shade(7,7,3.55,2.63);
    // Supply depot and a pump vault are separate chambers to either side of the forge.
    for(const [x,z] of [[14.25,5.03],[14.55,9.48],[-13.65,-2.20]]){
      S.node('Parts shelving',[x,0,z],()=>{
        for(const dx of [-1.29,1.29])for(const dz of [-.42,.42])box(dx,1.35,dz,.095,2.44,.095,steel,'metal');
        for(let i=0;i<3;i++){box(0,.37+i*.75,0,2.72,.13,.91,0x666354);for(let j=0;j<3;j++){
          box(-.85+j*.85,.64+i*.75,.01,.67,.37,.61,[0x93754f,0x5f776c,0xa19370][(i+j)%3]);box(-.85+j*.85,.65+i*.75,.33,.22,.095,.015,ivory);
        }}
      },[x,1.34,z,2.86,2.68,1.12]);S.solid(x,z,2.72,.91,2.61);shade(x,z,3.82,1.83);
    }
    for(const [x,z] of [[15.82,8.08],[12.7,9.45],[-9.8,5.4],[-15.4,1.4],[10.15,-8.9]]){crate(S,x,z,.18);shade(x,z,1.98,1.58);S.solid(x,z,1.12,.83,.92);}
    S.node('Cooling pump',[15.33,0,-1.76],()=>{
      brick(0,.39,0,2.0,.36,1.3,steel,false);cyl(.02,1.05,.02,.56,1.30,0x617e76,'metal',0,0,Math.PI/2);
      for(const x of [-.54,-.26,.02,.30,.58])cyl(x,1.05,.02,.59,.072,0x909b89,'metal',0,0,Math.PI/2);
      beam([-.80,.83,.1],[-.80,2.35,.1],.16,bronze);beam([-.80,2.35,.1],[.86,2.35,.1],.16,bronze);
      ring(-.80,1.76,.30,.34,red,'metal');for(let i=0;i<3;i++){const a=i*TAU/3;beam([-.80,1.76,.30],[-.80+.32*Math.cos(a),1.76+.32*Math.sin(a),.30],.034,red);}
      S.screen(.44,1.80,.164,.62,.35,'chart');
    },[15.33,1.35,-1.66,2.23,2.75,1.55]);S.solid(15.33,-1.76,2.01,1.30,2.47);
    for(const [x,z] of [[-8.71,6.54],[-8.86,-1.54],[9.84,-.9],[-3.45,-8.75]]){
      S.node('Service lamp',[x,0,z],()=>{
        cyl(0,1.41,0,.075,2.48,dark);beam([0,2.62,0],[.50,2.62,0],.06,bronze);lamp(S,.43,2.25,0,.86);
      },[x+.2,1.55,z,.94,3.1,.64]);
    }
    for(const [x,z] of [[-.8,5.2],[-.86,-.35],[.6,-8.2],[13.8,5.8],[-14,6.9]])shade(x,z,4.35,3.25);
    // Desert exit: the rail peters out between weathered ridges and a stranded survey truck.
    box(0,.05,-20,49,.26,19,0xe5bb7f,'stone');
    for(let i=0;i<30;i++){const x=(noise(i,22)-.5)*74,z=-25-noise(i,24)*21;
      part('rock'+i%4,x,1.10,z,3.6+noise(i)*6,3.0+noise(i,31)*6.2,2.6+noise(i,21)*3.4,[0xbc8f68,0xd3ac7e,0xb49378,0xc48b5d][i%4],'stone',0,i*.77);}
    for(const side of [-1,1])for(let i=0;i<5;i++)part('rock'+i%4,side*(4.6+i*1.1),.40,-13.4-i*.78,.75+i*.21,1.0+i*.27,.81+i*.27,0xbe9568,'stone',0,i*.8);
    for(let i=0;i<35;i++){const x=(noise(i,2)-.5)*20,z=-13.5-noise(i,7)*8;box(x,.202,z,.31+noise(i)*1.56,.018,.026,0xc89e67,'stone',0,noise(i,3)*.3);}
    lamp(S,2.07,2.91,-10.89);
    S.flush();return S;
  }
  function water(S,storm=false){
    const T=S.T;
    const geo=new T.PlaneGeometry(144,110);geo.rotateX(-Math.PI/2);
    const mat=new T.ShaderMaterial({uniforms:{t:{value:0},near:{value:new T.Color(storm?0x284a54:0x287e87)},far:{value:new T.Color(storm?0x638292:0xb6b7ae)},foam:{value:new T.Color(storm?0xc8d4c8:0xf5d6ac)}},vertexShader:'varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',fragmentShader:`varying vec3 wp;uniform vec3 near,far,foam;uniform float t;void main(){vec2 p=wp.xz;float f=smoothstep(16.,92.,length(p));float w=sin(p.y*3.9+sin(p.x*.22+t*.18)*2.+sin(p.x*.73))*.5+.5;float g=sin(p.y*6.2-p.x*.45+sin(p.x*.21)*3.-t*.55)*.5+.5;float b=smoothstep(.88,.99,w)*smoothstep(.61,.87,g);vec3 c=mix(near,far,f);c+=vec3(.045)*sin(p.y*.34+p.x*.045);c=mix(c,foam,b*(.26+.43*pow(max(0.,1.-abs(p.x+13.)*.045),2.))*(1.-f*.8));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
    const m=new T.Mesh(geo,mat);m.position.set(0,-2.8,-35);S.root.add(m);S.geometry('ocean',geo);S.materials.ocean=mat;S.moving.push(time=>{mat.uniforms.t.value=time;});
  }
  function car(S,x,z,paint,kind){
    const {box,cyl,beam,part}=S;
    const hood='car'+kind,canopy='canopy'+kind;
    function outline(w,front,back,cut,y){
      return [[w*.70,y,front],[w,y,front-cut],[w,y,back+cut],[w*.65,y,back],[-w*.65,y,back],[-w,y,back+cut],[-w,y,front-cut],[-w*.70,y,front]];
    }
    // Reverse outline winding to match the other outward-facing lofts.
    const row=(w,front,back,cut,y)=>outline(w,front,back,cut,y).reverse();
    S.loft(hood,[row(.83,1.78,-1.68,.23,.33),row(1.07,1.99,-1.90,.19,.55),row(1.03,1.92,-1.84,.28,.83),row(.87,1.70,-1.67,.36,.98)]);
    S.loft(canopy,[row(.80,.72,-1.14,.19,.92),row(.66,kind?-.03:.12,-.81,.17,1.47)]);
    S.node(kind?'Grand touring coupe':'Vintage roadster',[x,0,z],g=>{
      g.rotation.y=kind?.27:-.29;
      box(0,.40,0,1.86,.19,3.50,dark);part(hood,0,0,0,1,1,1,paint,'metal');
      if(kind){part(canopy,0,0,0,1,1,1,0x314e5b,'metal');box(0,1.49,-.44,1.19,.076,.83,paint,'metal');}
      else{
        box(0,1.09,.40,1.48,.50,.06,0x71979e,'metal',-.38);beam([-.76,.93,.52],[-.71,1.36,.33],.044,ivory);beam([.76,.93,.52],[.71,1.36,.33],.044,ivory);beam([-.71,1.36,.33],[.71,1.36,.33],.042,ivory);
        for(const side of [-1,1]){box(side*.42,1.02,-.40,.54,.25,.57,0x7e5037);box(side*.42,1.17,-.70,.55,.43,.15,0x81553a,'plastic',-.18);}
      }
      for(const side of [-1,1])for(const axle of [-1.23,1.18]){
        cyl(side*.978,.53,axle,.434,.23,0x21272a,'plastic',0,0,Math.PI/2);
        cyl(side*1.109,.53,axle,.274,.047,0xa6ada7,'metal',0,0,Math.PI/2);
        cyl(side*1.138,.53,axle,.13,.057,0x3a4448,'metal',0,0,Math.PI/2);
      }
      box(0,.60,1.947,1.40,.24,.09,0x333e43,'metal');for(let i=0;i<10;i++)box(-.58+i*.13,.60,2.002,.055,.17,.035,0x94988f,'metal');
      for(const side of [-1,1]){
        cyl(side*.76,.81,1.81,.181,.13,ivory,'light',Math.PI/2);
        box(side*.75,.70,-1.825,.32,.13,.09,red,'metal');
        box(side*.96,.95,-.02,.06,.055,.24,0xaea999,'metal');
      }
      for(let i=0;i<5;i++)box(-.38+i*.19,.989,1.13,.074,.022,.45,0x555a59,'metal');
    },[x,.87,z,3.58,1.83,4.83]);
    S.shade(x,z,3.58,5.35,.128);S.solid(x,z,2.74,4.24,1.5);
  }
  function arm(S,x,z,flip=1){
    let upper,fore;
    S.node('Manipulator',[x,0,z],()=>{
      S.disc(0,.26,0,.67,.34,dark);S.disc(0,.47,0,.54,.15,bronze);S.cyl(0,.78,0,.36,.51,slate,'metal');
      upper=S.node('Shoulder',[0,1.02,0],()=>{
        const e=[.41*flip,.99,0];S.beam([0,0,0],e,.16,0xe7b353);S.beam([.22*flip,.04,0],[.59*flip,.91,0],.065,steel);
        for(const dx of [-.13,.13])S.cyl(dx*.22,0,dx,.27,.14,slate,'metal',Math.PI/2);
        fore=S.node('Forearm',e,()=>{
          S.cyl(0,0,0,.247,.43,steel,'metal',Math.PI/2);
          S.beam([0,0,0],[-.91*flip,.46,0],.13,0xf5b954);
          S.beam([-.04*flip,-.13,0],[-.85*flip,.28,0],.064,steel);
          S.cyl(-.89*flip,.37,0,.145,.32,slate,'metal',Math.PI/2);
          S.beam([-.89*flip,.32,-.09],[-1.05*flip,.05,-.09],.047,dark);
          S.beam([-.89*flip,.32,.09],[-1.05*flip,.05,.09],.047,dark);
        });
      });
    },[x,1.47,z,2.82,3.16,1.58]);
    S.shade(x,z,2.21,1.88,.127);S.solid(x,z,1.06,1.02,1.25);
    return t=>{upper.rotation.z=flip*(-.17+.13*Math.sin(t));fore.rotation.z=flip*(.19+.17*Math.sin(t+1.24));};
  }
  function malibu(T,parent) {
    const S=create(T,parent,'workshop',[-17.45,17.45,-12.45,12.55]),{box,part,beam,cyl,ring,disc,shade}=S;
    sky(S,[0x5885ad,0xf7bd91,0xb9a49c,0xffd68b,[-.22,.115,-1]]);water(S);
    // Curved white shell, stepped balconies and ribbon windows on the coastal bluff.
    const {Shape,ExtrudeGeometry}=T;
    const arc=new Shape();arc.moveTo(-20,-4);arc.bezierCurveTo(-16,3,-2,4,8,1.7);arc.bezierCurveTo(15,.4,21,-1.4,22,-4);arc.lineTo(22,-5.15);arc.bezierCurveTo(17,-3,12,-1.7,7,-.68);arc.bezierCurveTo(-3,1.65,-13,.92,-19,-5.18);arc.closePath();
    const fascia=new ExtrudeGeometry(arc,{depth:.47,bevelEnabled:true,bevelSize:.095,bevelThickness:.065,bevelSegments:2,curveSegments:18});fascia.rotateX(-Math.PI/2);S.geometry('balcony',fascia);
    part('balcony',0,5.55,-12.55,1,1,1,0xe3dace);part('balcony',0,5.45,-12.59,1,.28,1.015,0x6b7270,'metal');
    // Fine mullions follow the glazing rather than sealing off the horizon.
    for(let i=0;i<=14;i++){
      const x=-18+i*2.57,z=-12.98-.018*(x*x)*.24;box(x,2.66,z,.095,5.22,.19,0x485d64,'metal');
      if(i<14){box(x+1.275,2.63,z,2.48,5.10,.055,0xffffff,'glass');box(x+1.275,.43,z+.09,2.49,.043,.035,0x718a91,'metal');}
    }
    box(0,5.36,-13.27,37,.21,.27,0xb9ada0);box(0,.34,-13.26,37,.48,.44,0xbab4a8);
    for(let i=0;i<19;i++){
      const x=-22.2+i*2.48,z=-21.5+Math.sin(i*.63)*3.83;
      part('rock'+i%4,x,-2.26,z,2.39+noise(i)*1.3,2.18+noise(21,i)*2.43,3.15,[0x967962,0x9c8b77,0x9e8872,0xb59879][i%4],'stone',0,i*.72);
    }
    for(let i=0;i<13;i++){const x=-51+i*4.9;part('rock'+i%4,x,-1.75,-48-noise(i,43)*8,4.8+noise(i,54)*2.3,2.05+noise(i,26)*5.5,4.7,0xb09b91,'stone',0,i);}
    // Distant cliff house: cantilevered terraces, shaded glass and concrete spandrels.
    for(let i=0;i<3;i++){const x=-19.3-i*.88,y=2.45+i*1.62,z=-20.0+i*.71;
      box(x,y,z,8.82-i, .28,4.25,0xe5d7bb);box(x,y+.72,z-.23,7.23-i,1.2,3.26,0x5e7679,'metal');
      for(let j=0;j<6;j++)box(x-3.2+j*1.14,y+.72,z+1.42,.077,1.22,.12,0xaaa99e);
    }
    // Offshore headland retreats toward the horizon; the negative space below each
    // overhang separates the house from the beach and the weathered tide-line.
    for(let i=0;i<9;i++){const a=i/8,xx=-21.6-a*12.7,zz=-19.4-a*10.5;
      part('rock'+i%4,xx,-1.83+a*.66,zz,3.1,3.31+a*2.4,3.3,0x9a8774,'stone',0,-.92+i*.19);
      part('rock'+(i+1)%4,xx, .12+a*1.30,zz,2.91,.68,2.80,0x7c8b76,'stone',0,-.78);}
    for(let i=0;i<21;i++){const x=-43+i*3.7+noise(i,14)*.72,z=-34-noise(i,16)*13;
      if(i%3!==1)box(x,-2.68,z,.7+noise(i)*3.6,.025,.074,0xa9c8c2,'plastic',0,(noise(i,5)-.5)*.15);}
    // A suspended elliptical light is assembled from brushed metal and warm diffuser strips.
    S.node('Workshop pendant',[1.08,4.85,-7.0],()=>{
      for(let i=0;i<32;i++){const a=i*TAU/32,b=(i+1)*TAU/32;
        const f=(n,y)=>[Math.cos(n)*2.85,y,Math.sin(n)*1.08];
        beam(f(a,0),f(b,0),.095,steel);beam(f(a,-.064),f(b,-.064),.050,0xffe0ac,'light');}
      for(const x of [-2.24,2.24])beam([x,.05,.58],[x,1.39,.58],.031,0x5b6767);
    },[1.08,5.21,-7.0,5.98,1.68,2.44]);
    // Shallow-inset polished floor: warm grey slabs and a graphite vehicle lane.
    box(0,-.21,0,37.2,.53,28.0,0x303c40);
    for(let zi=0;zi<14;zi++)for(let xi=0;xi<19;xi++){const x=-18+xi*2,z=-13+zi*2,garage=x< -10,deck=x>11;
      const pal=garage?[0x4c5151,0x545451,0x535553]:deck?[0xb59978,0xb49d7f,0xc0a887]:[0x96958c,0x9e9c92,0xa5a296,0x918f88];
      box(x,.085,z,1.985,.054,1.985,pal[Math.floor(noise(xi,zi)*pal.length)]);
      if((xi===3||xi===15)&&zi%2===0){for(const s of [-1,1])cyl(x+s*.32,.134,z,.083,.042,0xa49f8e,'metal');}
    }
    for(const x of [-11.10,11.15]){
      box(x,.118,0,.21,.015,25.5,0x475358,'metal');box(x-.15,.12,0,.042,.02,25.5,0xd5b274,'metal');
      for(let i=0;i<47;i++)box(x,.134,-12.3+i*.53,.153,.021,.08,0x253035,'metal');
    }
    // Outside garage sits under a sloping roof, with two low sports cars and an inspection pit.
    box(-17.95,2.17,-.15,.41,4.25,26,0xb5ab9d);
    S.node('Garage canopy',[0,0,0],()=>{box(-14.53,3.94,-.76,6.78,.33,13.8,0xbeb3a1);box(-14.53,3.75,-.76,6.77,.09,13.82,0x636765);},[-14.53,3.86,-.76,6.95,.80,14]);
    for(const z of [-5.35, .05,5.27]){box(-17.28,2.0,z,.32,3.69,.37,0x5f6665);box(-14.99,3.72,z,4.92,.075,.115,ivory,'light');}
    for(const z of [-3.85,2.94]){box(-14.42,.126,z,5.45,.027,.045,0xd6c3a2);box(-14.42,.126,z+4.46,5.45,.027,.045,0xd6c3a2);}
    car(S,-15.43,-1.55,0x9d2825,0);car(S,-15.69,5.44,0xe0c492,1);
    // Monumental two-storey side staircase, with floating steps and a glazed rail.
    for(let i=0;i<13;i++){const y=.32+i*.33,z=-11.78+i*.52;
      box(15.28,y,z,3.10,.20,.78,0xe0cdb6);box(15.28,y-.135,z,2.04,.085,.65,0x777775);
    }
    beam([16.78,.85,-11.95],[16.78,5.06,-5.46],.068,0xbdc0b9);
    box(15.12,4.60,-4.6,4.95,.35,2.75,0xd9c7ae);S.solid(15.25,-8.95,3.28,6.25,4.6);
    // Instrument pit, inscribed concentric calibration tracks and movable assembly arms.
    disc(7,.169,-6,2.22,.11,0x4a5658);disc(7,.236,-6,1.90,.095,0x738383);disc(7,.284,-6,1.59,.03,0x3c4e53);
    for(const [r,col] of [[2.08,bronze],[1.81,mint],[1.34,0x7b908c]])ring(7,.307,-6,r,col,col===mint?'light':'metal',Math.PI/2,0,0,true);
    for(let i=0;i<40;i++){const a=i*TAU/40;box(7+Math.cos(a)*2.14,.235,-6+Math.sin(a)*2.14,.06,.035,i%5===0?.24:.12,i%5===0?amber:0x7e918e,'plastic',0,-a,0);}
    const motions=[arm(S,9.62,-7.14,-1),arm(S,5.12,-8.15,1)];
    S.poseRigs=(amount=0,assemble=false)=>{motions.forEach((f,i)=>f((assemble?amount*5:amount*.22)+i*1.84));};
    S.moving.push(t=>S.poseRigs(t));
    // Tool cabinet at the garage end, pegboard, drawers and socket set.
    S.node('Equipment cabinet',[-8.8,0,-10.41],()=>{
      box(0,.73,0,4.42,1.12,1.05,0x813e34);
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        box(-1.41+i*1.39,.43+j*.32,.559,1.33,.28,.056,0x9d493a);box(-1.41+i*1.39,.51+j*.32,.601,.52,.039,.071,0xc5c2aa,'metal');}
      box(0,1.32,0,4.54,.13,1.10,0xaeb0a0);box(0,1.99,-.39,4.23,1.20,.11,0x455354);
      for(let i=0;i<11;i++){const x=-1.87+i*.37,y=1.85+(i%3)*.08;box(x,y,-.23,.046,.37,.064,0xadada1,'metal');ring(x,y+.215,-.218,.082,0xc9bd9f,'metal');}
      S.screen(.86,2.01,-.275,.98,.58,'jarvis');
    },[-8.8,1.35,-10.46,4.7,2.8,1.4]);S.solid(-8.8,-10.41,4.4,1.06,2.72);shade(-8.8,-10.35,5.3,2,.128);
    S.sign(-2.80,4.37,-13.10,4.4,'STARK INDUSTRIES','MALIBU   /   DESIGN STUDIO','#ebd8b7','#30474a');
    // Holographic core: rotating wire rings and a faceted model on the terrace.
    S.node('Hologram console',[12.60,0,.35],()=>{
      disc(0,.28,0,.88,.30,dark);cyl(0,.70,0,.45,.76,0x708784,'metal');disc(0,1.11,0,.74,.13,steel);
      const rotor=S.node('Hologram',[0,1.95,0],()=>{
        part('octa',0,0,0,.29,.38,.29,mint,'light');ring(0,0,0,.56,0x68cbd5,'light',.78,0,.23,true);ring(0,0,0,.43,0x99eadb,'light',-.21,.2,0,true);
      });S.moving.push(t=>{rotor.rotation.y=t*.55;rotor.position.y=1.94+Math.sin(t*1.5)*.045;});
    },[12.60,1.26,.35,1.85,2.6,1.85]);S.solid(12.60,.35,1.42,1.42,1.18);
    // Terraced outdoor planters, brick foliage in consistent minifigure scale.
    for(const [x,z] of [[12.41,-10.4],[16.2,2.9],[-16.1,-9.6]]){
      S.node('Coastal planter',[x,0,z],()=>{box(0,.47,0,1.98,.75,.97,0xd4c1a8);box(0,.86,0,1.79,.06,.78,0x5d5142);
        for(let i=0;i<11;i++){const xx=(noise(i,x)-.5)*1.34,zz=(noise(i,z)-.5)*.51,h=.45+noise(i)*.53;part('octa',xx,.92+h*.28,zz,.17,h,.16,[0x68795d,0x799276,0x557769][i%3],'stone',zz,i,xx*.7);}
      },[x,1.05,z,2.21,2.02,1.37]);S.solid(x,z,1.98,.97,1.32);
    }
    S.flush();return S;
  }
  function offsite(T,parent,id) {
    if(id!=='expo'&&id!=='roxxon')throw new Error('Unknown mission set: '+id);
    const S=create(T,parent,id,[-10.9,10.9,-9.4,10.6]),{box,cyl,disc,ring,beam,part}=S,expo=id==='expo';
    sky(S,expo?[0x121939,0x646580,0x2c3856,0xb9cdea,[.63,.42,-1]]:[0x354c59,0x9caaa5,0x556d73,0xcbd1c4,[.16,.22,-1]]);
    if(!expo)water(S,true);
    box(0,-.29,0,23.4,.77,22.4,expo?0x49566a:0x655f54);
    for(let j=0;j<11;j++)for(let i=0;i<12;i++){
      const x=-11+2*i,z=-10+2*j,p=expo?[0x6b7788,0x717a87,0x586778]:[0x778285,0x68777b,0x758080];box(x,.11,z,1.975,.059,1.975,p[Math.floor(noise(i,j)*3)],'metal');
      if(!expo&&(i+j)%4===0){for(const dx of [-.73,.73])for(const dz of [-.73,.73])cyl(x+dx,.153,z+dz,.05,.035,0xa1a798,'metal');}
    }
    if(expo) {
      // Concentric light bands mark the pavilion stage. Steel petals curve overhead.
      for(const r of [3.4,5.6,8.4])ring(0,.149,-.84,r,r===5.6?0xf5c77c:0x8ab1cd,'light',Math.PI/2,0,0,true);
      for(const side of [-1,1])for(let i=0;i<5;i++){
        const z=-9.8+i*3.5,x=side*10.55;
        S.node('Pavilion arch',[0,0,0],()=>{
          const points=[[x,.14,z],[x+side*.70,2.93,z],[x+side*.46,5.25,z],[x-side*1.35,6.78,z],[x-side*3.68,7.04,z]];
          for(let k=1;k<points.length;k++){beam(points[k-1],points[k],.18,0x919eaa);beam(points[k-1].map((e,a)=>a===2?e+.19:e),points[k].map((e,a)=>a===2?e+.19:e),.048,0xf7d18c,'light');}
          disc(x,.27,z,.53,.25,0x495972);cyl(x,1.13,z,.46,.14,0x7b94ae,'metal');
        },[x-side*1.36,3.54,z,5.73,7.2,.83]);S.solid(x,z,1.0,1.0,5.45);
      }
      // Silhouettes of Manhattan with window grids, clouds of visitors beyond the balustrade.
      for(let i=0;i<52;i++){const x=-48+i*1.9,z=-24-noise(i,1)*21,w=1+noise(i,5)*2.1,h=3+noise(i,7)*13;
        box(x,h*.5-1,z,w,h,1.5,noise(i)>.5?0x38425a:0x48516c);
        for(let dy=1;dy<h;dy+=1.08)for(let dx=0;dx<2;dx++)if(noise(dy+i,dx)>.38)box(x-w*.23+dx*w*.46,dy-1,z+.758,w*.17,.22,.026,noise(i,dx)>.5?0xffd099:0x94b8d6,'light');
      }
      S.node('Unisphere',[0,0,-14.2],()=>{
        disc(0,.35,0,4.70,.67,0x556578);disc(0,.76,0,3.9,.15,0xb2a58d);
        const globe=S.node('Globe',[0,4.2,0],()=>{for(let i=0;i<6;i++)ring(0,0,0,2.80,0xe4c687,'metal',0,i*Math.PI/6,0,true);
          for(let i=-2;i<=2;i++)ring(0,i*.82,0,Math.sqrt(2.80**2-(i*.82)**2),0x96b4bf,'metal',Math.PI/2,0,0,true);
          for(let i=0;i<25;i++){const a=noise(i,14)*TAU,b=(noise(i,13)-.5)*2.4;part('octa',2.74*Math.cos(b)*Math.cos(a),2.74*Math.sin(b),2.74*Math.cos(b)*Math.sin(a),.37+.18*noise(i),.27,.39,0xa5afa1,'metal',0,a,b);}
        });S.moving.push(t=>{globe.rotation.y=t*.07;globe.rotation.z=-.26;});
      });S.sign(-6.68,3.33,-10.8,4.1,'STARK EXPO','TOMORROW   /   PAVILION','#ffdda3','#283c5a');
      for(const x of [-7.9,-5.55,5.55,7.9]){box(x,1.1,-10.25,.64,2,.56,0x33475d);box(x,2.71,-10.25,1.62,1.87,.20,0xb39b74);box(x,2.71,-10.12,1.43,1.68,.07,0x495b8a);ring(x,2.73,-10.052,.45,amber,'light',0,0,0,true);}
    }else{
      // Rusted caissons, yellow gantries, tanker cranes, flare stacks and rain crossing the deck.
      for(const side of [-1,1])for(let i=0;i<5;i++){
        const z=-9.65+i*4.9,x=side*11.12;
        cyl(x,.80,z,.082,1.34,0xd8a147,'metal');if(i<4){for(const y of [.89,1.41])beam([x,y,z],[x,y,z+4.90],.055,0xd8a147);}
        if(i%2===0)cyl(x,-1.24,z,.56,3.25,0x674d3e,'metal');
      }
      for(let i=0;i<35;i++){const x=-10.8+i*.63;box(x,.15,-9.95,.32,.026,.42,i%2===0?0xe2a347:dark,'metal');}
      for(let i=0;i<3;i++){
        const x=-7.32+i*6.68,z=-14.4-(i%2)*2.1;
        cyl(x,2.79,z,2.30,5.1,[0xb27d55,0x9ea29a,0x978d7b][i],'metal');for(const y of [.68,2.11,3.91,5.20])cyl(x,y,z,2.34,.13,steel,'metal');
        disc(x,5.45,z,2.26,.15,0x667270);box(x,2.84,z+2.32,1.45,1.06,.06,0xa6533c);box(x,2.84,z+2.37,.90,.16,.045,ivory);
        beam([x+1.15,5.52,z],[x+1.15,6.21,z],.17,bronze);
      }
      S.sign(-6.63,3.01,-10.6,3.40,'ROXXON','OFFSHORE   /   DECK 03','#f7cf8b','#3f4c4a');
      for(const side of [-1,1]){
        const x=side*10.55,z=-9.41;for(const dx of [-.65,.65])for(const dz of [-.64,.64]){
          beam([x+dx,.16,z+dz],[x+dx*1.2,7.15,z+dz*.65],.12,0xd39c49);
          for(let k=0;k<4;k++)beam([x+dx,k*1.62+.41,z+dz],[x-dx,(k+1)*1.62+.41,z+dz],.058,0xc39455);
        }
        beam([x,6.7,z],[x-side*5.53,8.44,z-2.4],.21,0xdbac59);beam([x,7.34,z],[x-side*5.53,8.44,z-2.4],.11,steel);
        beam([x-side*4.96,8.21,z-2.2],[x-side*4.96,4.89,z-2.2],.027,steel);
      }
      // Working perimeter manifold, pipe elbows and deck fixtures leave the evacuation route open.
      for(const side of [-1,1])for(let i=0;i<3;i++){
        const x=side*(9.35+i*.42),a=-7.12,b=3.2+i*.73,col=[0xa77c50,0x588080,0xbb9a63][i];
        beam([x,.57,a],[x,.57,b],.13,col);beam([x,.57,a],[x,1.67,a],.13,col);
        for(let j=0;j<5;j++)cyl(x,.57,a+j*(b-a)/4,.17,.105,steel,'metal',Math.PI/2);
      }
      for(const [x,z] of [[-9.15,-3.71],[9.17,5.33],[-9.21,6.02]]){
        cyl(x,.87,z,.42,1.37,0x9c673e,'metal');for(const y of [.35,.85,1.43])cyl(x,y,z,.435,.086,steel,'metal');
        S.solid(x,z,.86,.86,1.55);S.shade(x,z,1.78,1.58,.15);
      }
      for(const side of [-1,1]){box(side*5.30,.153,8.94,5.7,.021,.092,0xe7bd61);box(side*8.22,.153,7.75,.095,.021,2.39,0xe7bd61);}
      const rain=S.node('Rain',[0,0,0],()=>{for(let i=0;i<170;i++){const x=(noise(i,23)-.5)*27,y=1+noise(i,5)*12,z=(noise(i,45)-.5)*24;beam([x,y,z],[x+.09,y-.38,z],.009,0x9eb9ba,'light');}});
      S.moving.push(t=>{rain.position.y=-((t*4.5)%1.42);rain.position.x=(t*.7)%.34;});
    }
    S.flush();return S;
  }
  const current=area=>area==='cave'?active.cave:active.roxxon||active.expo||active.workshop;
  return {cave,malibu,offsite,current};
})();
