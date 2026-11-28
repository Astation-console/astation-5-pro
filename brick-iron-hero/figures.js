// Articulated, rigid minifigures. Positive Z is forward and the origin is at the soles.
function buildMinifigureFactory(T, renderer) {
  window.BRICK_ARMOR_BUILD = '200';
  const M = window.BrickMolds;
  if (!M) throw new Error('Brak modeli figurek');
  const buffer = Uint8Array.from(atob(M.data), char => char.charCodeAt(0));
  const packed = new DataView(buffer.buffer);
  const palette = M.palette.map(hex => new T.Color('#' + hex));
  const molds = new Map(), solids = new Map(), shapes = new Map(), outfits = new Map(), faces = new Map();
  const coarse = matchMedia('(pointer:coarse)').matches;
  const quality = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const inlay = new T.MeshStandardMaterial({vertexColors:true,roughness:.37,metalness:.11});
  const TAU = Math.PI * 2;
  const specs = {
    tony:   {skin:'#dfaa7f',body:'#282c34',sleeve:'#3c4149',pants:'#29303a',edge:'#78818a',trim:'#d3ab7a'},
    pepper: {skin:'#eabc98',body:'#28495a',sleeve:'#375768',pants:'#354352',edge:'#87a6ae',trim:'#cbaa79'},
    yinsen: {skin:'#c7956d',body:'#9c987b',sleeve:'#aa9f80',pants:'#635c4c',edge:'#dad0ab',trim:'#797264'},
    mark1:  {skin:'#dfaa7f',body:'#827f76',sleeve:'#969286',pants:'#88867d',edge:'#b4ab93',trim:'#715f48'},
    mark2:  {skin:'#dfaa7f',body:'#aab8c5',sleeve:'#b9c7cf',pants:'#9eaebb',edge:'#dde9ef',trim:'#506b80'},
    mark3:  {skin:'#dfaa7f',body:'#a5242e',sleeve:'#a72a31',pants:'#a52632',edge:'#f1c567',trim:'#62232d'},
    war:    {skin:'#965d42',body:'#3b4856',sleeve:'#465460',pants:'#434f5c',edge:'#a5b4bd',trim:'#25303b'}
  };
  const armorIds = ['mark1','mark2','mark3','war'];
  function plastic(color, metalness=0) {
    const key = color + metalness;
    if (!solids.has(key)) solids.set(key,new T.MeshStandardMaterial({color,metalness,roughness:metalness ? .31 : .39,envMapIntensity:.8}));
    return solids.get(key);
  }
  function joint(parent,name,x=0,y=0,z=0) {
    const g = new T.Group(); g.name=name; g.position.set(x,y,z); parent.add(g); return g;
  }
  function mesh(parent,geometry,material,x=0,y=0,z=0) {
    const m = new T.Mesh(geometry,material); m.position.set(x,y,z);
    m.castShadow=m.receiveShadow=true; parent.add(m); return m;
  }
  function cached(key,build) {
    if (!shapes.has(key)) shapes.set(key,build()); return shapes.get(key);
  }
  function mold(parent,name,x=0,y=0,z=0) {
    if (!molds.has(name)) {
      let [at,count,tris]=M.meshes[name];
      const pos=new Float32Array(count*3),normal=new Int8Array(count*3),color=new Uint8Array(count*3);
      for(let i=0;i<count;i++,at+=10){
        for(let j=0;j<3;j++){pos[i*3+j]=packed.getInt16(at+j*2,true)/8192;normal[i*3+j]=packed.getInt8(at+6+j);}
        const c=palette[packed.getUint8(at+9)];
        color.set([Math.round(c.r*255),Math.round(c.g*255),Math.round(c.b*255)],i*3);
      }
      const index=new Uint16Array(tris);
      for(let i=0;i<tris;i++)index[i]=packed.getUint16(at+2*i,true);
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.BufferAttribute(pos,3));
      g.setAttribute('normal',new T.BufferAttribute(normal,3,true));
      g.setAttribute('color',new T.BufferAttribute(color,3,true));g.setIndex(new T.BufferAttribute(index,1));
      molds.set(name,g);
    }
    return mesh(parent,molds.get(name),inlay,x,y,z);
  }
  // Output two closed material groups and an optional separate back print. Partial
  // angular shells are used around the pilot's face, so opening the visor exposes skin.
  function loft(key,rows,power=.35,print='',cut=-1,n=coarse?28:40) {
    return cached('profile'+key,()=>{
      const pos=[],uv=[],sets=[[],[],[]];
      for(let j=0;j<rows.length;j++){
        const [y,w,d,x=0,z=0]=rows[j];
        for(let i=0;i<=n;i++){
          const a=(i/n-.5)*TAU, s=Math.sin(a),c=Math.cos(a);
          const xx=Math.sign(s)*Math.pow(Math.abs(s),power),zz=Math.sign(c)*Math.pow(Math.abs(c),power);
          pos.push(x+w*xx,y,z+d*zz);uv.push(((c<0?-1:1)*xx+1)/2,(y-rows[0][0])/(rows.at(-1)[0]-rows[0][0]));
          if(!j||i===n)continue;
          const angle=Math.abs(a+Math.PI/n), k=(j-1)*(n+1)+i,t=k+n+1;
          if(cut>=0&&angle<cut)continue;
          const face=print&&angle<1.29?1:print==='both'&&angle>Math.PI-1.29?2:0;
          sets[face].push(k,k+1,t,k+1,t+1,t);
        }
      }
      for(const j of [0,rows.length-1]){
        const center=pos.length/3,[y,,,x=0,z=0]=rows[j];pos.push(x,y,z);uv.push(.5,.5);
        for(let i=0;i<n;i++){
          if(cut>=0&&Math.abs(((i+.5)/n-.5)*TAU)<cut)continue;
          const k=j*(n+1)+i;
          sets[0].push(...(j?[center,k,k+1]:[center,k+1,k]));
        }
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.setIndex(sets.flat());let start=0;sets.forEach((s,i)=>{if(s.length)g.addGroup(start,s.length,i);start+=s.length;});
      g.computeVertexNormals();const norm=g.attributes.normal;
      for(let j=0;j<rows.length;j++){const a=j*(n+1),b=a+n,nn=new T.Vector3(norm.getX(a)+norm.getX(b),norm.getY(a)+norm.getY(b),norm.getZ(a)+norm.getZ(b)).normalize();norm.setXYZ(a,nn.x,nn.y,nn.z);norm.setXYZ(b,nn.x,nn.y,nn.z);}
      return g;
    });
  }
  function circle(parent,name,x,y,z,r,depth,material,axis='y') {
    const g=cached('cyl'+r+','+depth,()=>new T.CylinderGeometry(r,r,depth,24));
    const m=mesh(parent,g,material,x,y,z);m.name=name;
    if(axis==='x')m.rotation.z=Math.PI/2;if(axis==='z')m.rotation.x=Math.PI/2;return m;
  }
  function inkContext(q) {
    function line(points,col,width=2,fill=false){q.beginPath();points.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));if(fill){q.closePath();q.fillStyle=col;q.fill();}else{q.strokeStyle=col;q.lineWidth=width;q.stroke();}}
    function dot(x,y,w,h,c){q.beginPath();q.ellipse(x,y,w,h,0,0,TAU);q.fillStyle=c;q.fill();}
    function text(s,x,y,size,c){q.font='800 '+size+'px sans-serif';q.textAlign='center';q.fillStyle=c;q.fillText(s,x,y);}
    q.lineJoin='round';q.lineCap='round';return {line,dot,text};
  }
  function canvasTexture(canvas) {
    const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=quality;
    return texture;
  }
  function makePrint(id,where) {
    const key=id+where;
    if(outfits.has(key))return outfits.get(key);
    const s=specs[id],armored=armorIds.includes(id),c=document.createElement('canvas');c.width=c.height=where==='front'||where==='back'?256:128;
    const q=c.getContext('2d');q.scale(c.width/100,c.height/100);
    const {line,dot,text}=inkContext(q),sh='#242a32',leg=where==='leg',back=where==='back';
    q.fillStyle=leg?s.pants:where==='arm'?s.sleeve:s.body;q.fillRect(0,0,100,100);
    function pair(points,col,width=2,fill=false){line(points,col,width,fill);line(points.map(([x,y])=>[100-x,y]),col,width,fill);}
    function panel(points,fill,edge=sh){line(points,fill,0,true);line([...points,points[0]],edge,1.7);}
    if(!armored && !leg && where!=='arm'){
      if(back){
        if(id==='tony'){
          panel([[12,9],[33,15],[67,15],[88,9],[83,24],[17,24]],'#373e47');
          pair([[10,21],[17,64],[10,86]],s.edge,1.2);line([[35,16],[64,16]],s.edge,1);text('STARK',50,49,10,'#a3afb6');text('RACING',50,58,6,'#c67854');
        }else{pair([[8,9],[29,15],[42,16]],s.edge,1.3);pair([[20,24],[26,56],[20,94]],s.edge,1.1);line([[47,16],[49,82]],s.trim,1.1);}
      }else if(id==='tony'){
        panel([[26,0],[74,0],[62,51],[60,98],[36,98],[34,54]],'#4c525b');
        pair([[21,3],[30,1],[39,23],[32,28],[39,40],[35,96],[25,96],[28,49],[14,27]],'#242932',1,true);
        pair([[24,1],[36,26],[30,32],[37,40],[33,93]],'#89929a',1.3);pair([[6,56],[21,52],[24,57],[8,63]],'#68727b',1.5);
        for(const [r,k] of [[10,'#1e2934'],[8,'#a6bac0'],[6.3,'#528492'],[4.8,'#e7ffff']])dot(50,34,r,r,k);
        line([[66,46],[86,42]],'#9b7970',1.8);line([[9,85],[25,81]],'#565c65',1.7);
      }else if(id==='pepper'){
        panel([[29,0],[71,0],[51,53]],'#e3ddd4');
        pair([[33,0],[23,5],[19,19],[32,22],[24,28],[45,58],[50,61]],'#557488',1,true);
        pair([[27,6],[21,18],[32,22],[25,28],[45,56]],'#98acb7',1.1);
        line([[48,58],[48,96]],'#182f42',1.4);[65,79].forEach(y=>dot(51,y,2,2,s.trim));pair([[10,74],[28,70]],s.edge,2);
        line([[69,30],[82,29]],s.trim,1.8);
      }else{
        panel([[28,0],[72,0],[51,27]],'#615e50');pair([[27,0],[45,7],[49,24],[32,13],[26,18],[19,5]],'#c7b996',1,true);
        line([[49,25],[49,100]],'#706c59',1.7);
        for(let y=33;y<97;y+=15)dot(52,y,1.45,1.5,'#565745');
        pair([[9,36],[35,36],[34,57],[22,61],[10,56],[9,36]],'#736f5d',1.6);pair([[9,36],[22,42],[35,36]],'#736f5d',1.4);
        line([[68,37],[68,28]],'#5a6570',1.4);line([[72,37],[73,30]],'#9b4934',1.3);
      }
    }else if(!armored){
      if(leg){line([[15,9],[20,23],[36,25]],s.edge,2);line([[17,26],[15,69]],s.trim,1.3);line([[10,78],[86,78]],'#1e2833',2);line([[10,83],[78,83]],s.edge,1.5);}
      else{line([[15,13],[50,18],[86,14]],s.edge,1.1);line([[14,83],[50,87],[86,83]],s.edge,1.9);if(id==='tony'){line([[60,24],[76,20],[76,38],[61,42]],'#8c5145',1,true);}}
    }else if(leg||where==='arm'){
      pair([[10,8],[32,10],[38,18]],s.edge,2);
      pair([[8,19],[16,27],[19,52],[29,62]],s.trim,3);line([[19,75],[34,67],[65,67],[83,75]],s.edge,2);
      for(let y of [82,89])line([[12,y],[31,y+2],[68,y+2],[87,y]],s.trim,2.4);
      if(where==='arm'&&id==='war')text('FF',50,45,16,'#bdc9ce');
    }else if(back){
      pair([[5,9],[16,24],[31,28],[42,17]],s.edge,2);pair([[5,43],[18,48],[28,75],[39,79]],s.trim,3);
      for(let y of [43,50,57,64])line([[37,y],[63,y]],s.edge,2);
      line([[15,88],[36,82],[65,82],[89,88]],s.trim,3);
    }else{
      const heavy=id==='mark1';pair([[7,19],[27,15],[39,28],[34,41],[17,44]],s.edge,2.1);pair([[6,37],[18,45],[30,48],[34,57],[15,60],[7,55]],s.trim,2,true);
      for(let k=0;k<3;k++){const y=53+k*12;panel([[19+k,y],[36,y+3],[50,y+7],[64,y+3],[81-k,y],[77-k,y+8],[53,y+14],[47,y+14],[23+k,y+8]],k%2?s.body:s.sleeve,s.trim);}
      if(heavy){for(let yy of [21,40,63,86])pair([[6,yy],[9,yy+1]],'#e3c399',2);line([[17,51],[26,47],[22,55]],'#d5b48c',1.5);}
      else if(id==='mark2'){text('02',75,44,8,'#395367');line([[9,51],[17,53],[24,53]],'#a9533c',1.7);}
      else if(id==='war')text('004',23,47,7,'#e2ded0');
    }
    const map=canvasTexture(c),m=new T.MeshStandardMaterial({map,roughness:armored?.34:.43,metalness:armored?.14:.015});
    outfits.set(key,m);return m;
  }
  const moods=['neutral','smile','concern','surprise','focus','smug','anger','sad'];
  const aliases={happy:'smile',amused:'smile',worried:'concern',alert:'surprise',shock:'surprise',determined:'focus',angry:'anger',think:'focus',talk:'neutral',react:'surprise'};
  function faceAtlas(id,skin) {
    const key=id+skin;if(faces.has(key))return faces.get(key);
    const c=document.createElement('canvas');c.width=1024;c.height=768;const q=c.getContext('2d');
    for(let e=0;e<8;e++)for(let b=0;b<8;b++){
      q.save();q.translate(b*128,e*96);q.scale(1.28,.96);
      const {line,dot}=inkContext(q);q.fillStyle=skin;q.fillRect(0,0,100,100);
      const mouth=b%4,blink=b>=4,pep=id==='pepper',doc=id==='yinsen',tony=id==='tony',brown=tony?'#47342e':doc?'#524842':pep?'#754833':'#563729';
      const brows=[[0,0],[-2,0],[-5,4],[-7,-6],[3,-2],[-6,1],[5,-4],[-3,4]][e];
      for(let s of [-1,1]){
        const x=50+s*19, y=45+(e===2||e===7?1:0);
        const inner=27+brows[0]+(s>0&&e===5?5:0),outer=28+brows[1];
        line([[x-s*8,inner],[x+s*2,outer-3],[x+s*9,outer-1]],brown,pep?3:4.1);
        if(blink)line([[x-5,y],[x,y+1],[x+5,y]],'#31282a',2.5);
        else{dot(x,y,4.9,e===3?8.0:6.7,'#292629');dot(x-1.0,y-2.3,1.65,2.0,'#fff6dd');}
        if(pep){line([[x+s*1,y-5],[x+s*6,y-6],[x+s*8,y-9]],'#5d3a36',1.7);dot(x+s*6,59,6,1.4,'#d5957a');}
        if(doc){line([[x-s*7,56],[x,57],[x+s*5,55]],'#a97756',1.5);line([[x+s*6,64],[x+s*9,70]],'#a97756',1.6);}
      }
      if(tony){
        line([[26,62],[29,70],[38,78],[40,89],[45,94],[55,94],[63,88],[65,77],[73,70],[75,62],[72,76],[64,85],[62,93],[53,97],[43,95],[37,90],[35,82],[28,77]],'#48362f',1,true);
        line([[31,67],[38,61],[45,60],[49,63],[52,62],[58,60],[65,63],[70,67],[62,66],[54,65],[49,67],[44,65],[38,65]],brown,1,true);
      }
      if(doc){line([[37,60],[44,58],[50,60],[56,58],[63,60],[58,63],[51,62],[44,63]],'#615349',1,true);}
      const y=pep?69:72;
      if(mouth){const width=[0,6.6,9.7,7.6][mouth],height=[0,2.1,3.9,6.7][mouth];dot(50,y,width,height,'#543034');if(mouth>1)line([[50-width*.60,y-height*.55],[50+width*.60,y-height*.55]],'#f2daca',1.6);}
      else {
        const rise=e===1?-4:e===5?-3:e===7?3:e===2?2:0;
        line([[40,y+rise],[46,y+1],[54,y+1],[60,y+(e===5?-4:rise)]],pep?'#a6504f':'#754e42',pep?2.8:2.3);
      }
      q.restore();
    }
    const texture=canvasTexture(c);texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;texture.repeat.set(.125,.125);
    faces.set(key,texture);return texture;
  }
  function actorFace(root,head,id,skin,underHelmet=false){
    const map=faceAtlas(id,skin).clone();map.needsUpdate=true;const m=new T.MeshStandardMaterial({map,roughness:.43});
    const rows=[[-.241,.202,.209],[-.224,.263,.251],[-.184,.314,.283],[-.135,.331,.303],[.12,.331,.303],[.18,.321,.295],[.223,.29,.269],[.250,.228,.221]];
    const skinMat=plastic(skin);
    const shell=mesh(head,loft('humanHead',rows,.98,'front'),[skinMat,m]);
    if(underHelmet)shell.scale.set(.89,.94,.91);
    let previous=-1;
    return (mood='neutral',openness=0,blink=0)=>{
      const e=Math.max(0,moods.indexOf(aliases[mood]||mood)),b=Math.min(3,Math.max(0,Math.ceil((Number(openness)||0)*3-.10)))+(blink>.52?4:0);
      if(b+e*8!==previous){previous=b+e*8;map.offset.set(b*.125,1-(e+1)*.125);}
    };
  }
  const handShape=cached('clip',()=>{
    const s=new T.Shape(),a=-Math.PI*.245,b=Math.PI*1.245;
    s.absarc(0,0,.134,a,b,false);s.absarc(0,0,.069,b,a,true);s.closePath();
    const g=new T.ExtrudeGeometry(s,{depth:.112,bevelEnabled:true,steps:1,bevelSegments:2,bevelSize:.010,bevelThickness:.012,curveSegments:12});
    g.translate(0,0,-.056);return g;
  });
  const torsoRows=[[0,.412,.23],[.019,.447,.255],[.05,.45,.27],[.285,.422,.253],[.65,.365,.236],[.718,.346,.225],[.755,.307,.203]];
  const legRows=[[-.855,.19,.256,0,.061],[-.836,.208,.273,0,.059],[-.713,.208,.273,0,.059],[-.668,.207,.256,0,.045],[-.645,.206,.214,0,.002],[-.42,.205,.214],[-.183,.204,.239,0,-.012],[-.078,.194,.229,0,-.013],[-.041,.163,.191]];
  function engine(leg,id) {
    const j=joint(leg,'Exhaust',0,-.842,.01);
    const colors=id==='war'?[0xff9a62,0xfff3cf]:id==='mark2'?[0x95bcff,0xf3ffff]:[0x67d8ff,0xf4ffff];
    for(let i=0;i<2;i++){const g=cached('exhaust'+i,()=>new T.ConeGeometry(i?.063:.11,i?.28:.57,12));const f=mesh(j,g,new T.MeshBasicMaterial({color:colors[i],transparent:true,opacity:i?.94:.64,depthWrite:false}),0,i?-.14:-.28,0);f.castShadow=f.receiveShadow=false;f.rotation.z=Math.PI;}
    j.visible=false;return j;
  }
  function figureVariant(id='tony'){
    if(!specs[id])id='tony';
    const s=specs[id],armor=armorIds.includes(id),heavy=id==='mark1',war=id==='war';
    const root=new T.Group();root.name=id;
    const torso=joint(root,'Torso',0,.97),head=joint(root,'Head',0,2.035);
    const metal=armor?.19:0,body=plastic(s.body,metal),pants=plastic(s.pants,metal),trim=plastic(s.trim,metal),sleeve=plastic(s.sleeve,metal);
    const wearer=war?'rhodes':armor?'tony':id;
    const setExpression=actorFace(root,head,wearer,s.skin,armor);setExpression();
    mesh(torso,loft('body',torsoRows,.28,'both'),[body,makePrint(id,'front'),makePrint(id,'back')]);
    circle(root,'Neck',0,1.762,0,.139,.117,armor?trim:plastic(s.skin));
    const hips=joint(root,'Hips',0,.872);
    mesh(hips,loft('hips',[[0,.42,.231],[.016,.447,.253],[.079,.447,.253],[.093,.423,.236]],.29),pants);
    const arms=[],legs=[],wrists=[],grips=[],jets=[];let visor=null;
    for(const sign of [-1,1])circle(hips,'Hip axle',sign*.227,-.053,0,.140,.338,pants,'x');
    if(!armor){
      mold(head,id+'_hair');if(id==='yinsen')mold(head,'yinsen_glasses');
    }else{
      const width=heavy?.418:war?.400:.374;
      const rows=[[-.263,width*.64,.243],[-.219,width*.88,.292],[-.085,width*.97,.324],[.096,width,.345],[.282,width*.98,.345],[.385,width*.91,.32],[.425,width*.81,.288]];
      const outer=loft('helmet'+id,rows,heavy?.42:.59,'',1.10);
      mesh(head,outer,body);
      const lining=mesh(head,loft('lining'+id,rows,heavy?.42:.59),trim,0,0,-.105);
      lining.scale.set(.936,.97,.72);
      // The inner rim is visible from the face opening when the visor swings up.
      const innerMat=plastic(s.trim,.11).clone();innerMat.side=T.BackSide;
      const liner=mesh(head,outer,innerMat);liner.scale.setScalar(.993);liner.castShadow=false;
      if(heavy)head.scale.set(1.035,1.02,1.025);
      mesh(head,loft('dome'+id,[[.423,width*.81,.286],[.46,width*.72,.257],[.497,width*.54,.19],[.514,width*.32,.12],[.517,.029,.029]],.66),body);
      if(heavy){mold(head,id+'_mask');}
      else{
        visor=joint(head,'Visor',0,.282,-.043);
        mold(visor,id+'_mask',0,-.282,.043);
      }
      for(const sign of [-1,1]){
        circle(head,'Hinge',sign*width,.092,-.042,heavy?.115:.096,.048,trim,'x');
        circle(head,'Hinge cap',sign*(width+.027),.092,-.042,heavy?.077:.065,.017,plastic(s.edge,.18),'x');
      }
      mold(torso,id+'_back');mold(torso,id+'_chest');
      const r=heavy?.102:war?.080:.093;
      circle(torso,'Reactor rim',0,.466,.264,r,.033,trim,'z');
      const lightColor=war?0xffb892:heavy?0xffe9bc:0xbef6ff;
      const glow=new T.MeshStandardMaterial({color:lightColor,emissive:lightColor,emissiveIntensity:.59,roughness:.24});
      circle(torso,'Arc reactor',0,.466,.283,r*.73,.010,glow,'z');
    }
    for(const sign of [-1,1]){
      const arm=joint(root,'Shoulder '+sign,sign*.395,1.62);
      const radius=heavy?1.13:war?1.08:1;
      const armRows=[[-.55,.111,.124,.160,.048],[-.532,.134,.140,.158,.047],[-.402,.142,.153,.135,.032],[-.305,.138,.148,.116,.007],[-.23,.150,.158,.094,-.012],[-.095,.158,.166,.06,-.020],[.035,.137,.146,.025,-.017],[.084,.081,.089,.003,-.017]].map(([y,w,d,x,z])=>[y,w*radius,d*radius,x*sign,z]);
      mesh(arm,loft('arm'+sign+radius,armRows,.82,'front'),[sleeve,makePrint(id,'arm')]);
      if(heavy||war)mesh(arm,loft('pauldron'+sign+id,[[-.175,.17,.185,.054*sign,-.018],[-.147,.188,.192,.063*sign,-.014],[-.014,.165,.17,.04*sign,-.014],[.084,.096,.103,0,-.008]],.54),plastic(s.edge,.16));
      if(armor)mold(arm,id+'_arm'+sign);
      const wrist=joint(arm,'Wrist',sign*.16,-.572,.048);
      circle(wrist,'Wrist pin',0,0,0,.084,.083,armor?trim:plastic(s.skin));
      const hand=mesh(wrist,handShape,armor?body:plastic(s.skin),0,-.116,.023);
      hand.name='C grip';const grip=joint(hand,'Grip');wrists.push(wrist);grips.push(grip);arms.push(arm);
      const leg=joint(root,'Hip '+sign,sign*.227,.855);
      mesh(leg,loft('leg',legRows,.245,'front'),[pants,makePrint(id,'leg')]);
      // Recessed circular anti-studs identify the rear even in a wide gameplay shot.
      const bore=cached('bore',()=>new T.RingGeometry(.057,.081,20));
      for(const y of [-.303,-.575]){const ring=mesh(leg,bore,trim,0,y,-.221);ring.rotation.y=Math.PI;ring.castShadow=false;}
      if(armor){
        mold(leg,id+'_shin');
        if(!heavy){circle(leg,'Nozzle',0,-.841,0,.084,.021,trim);jets.push(engine(leg,id));}
      }
      legs.push(leg);
    }
    root.userData={id,head,torso,hips,arms,legs,wrists,handSockets:grips,grips,jets,visor,setExpression,sole:{heelZ:-.21,toeZ:.32,soleY:-.855}};
    return root;
  }
  const factory=armor=>figureVariant(armor?'mark3':'tony');
  factory.variant=figureVariant;
  return factory;
}
