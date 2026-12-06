'use strict';

window.buildHawkinsDistricts = function buildHawkinsDistricts(api) {
  const {T,scene,box,cyl,mesh,mat,emissive,roundedBox,beamBetween,block,house,tree,asphalt,pavement,wood,roof,geos}=api;
  const steel=mat(0x465b61,.71), concrete=mat(0x6a7775), cream=mat(0xb9ac91);
  const roadPaint=mat(0xad9d74), rust=mat(0x805242), dark=mat(0x242f33);
  function group(x,z){
    const object=new T.Group();object.position.set(x,0,z);scene.add(object);return object;
  }
  function board(text,x,y,z,w,h,parent=scene){
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=192;
    const c=canvas.getContext('2d');c.fillStyle='#203737';c.fillRect(0,0,768,192);
    c.strokeStyle='#c9ac78';c.lineWidth=8;c.strokeRect(13,13,742,166);
    c.fillStyle='#f0deb5';c.textAlign='center';c.textBaseline='middle';c.font='bold 56px Arial';
    c.fillText(text,384,100,688);
    const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
    box(x,y,z-.035,w+.08,h+.07,.08,steel,parent);
    mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:texture,roughness:.82,emissive:0x605343,emissiveIntensity:.23}),x,y,z+.016,1,1,1,parent);
  }
  const lightPool=document.createElement('canvas');
  lightPool.width=lightPool.height=48;
  const poolCtx=lightPool.getContext('2d');
  const poolGlow=poolCtx.createRadialGradient(24,24,1,24,24,24);
  poolGlow.addColorStop(0,'rgba(239,185,115,.30)');poolGlow.addColorStop(1,'rgba(239,185,115,0)');
  poolCtx.fillStyle=poolGlow;poolCtx.fillRect(0,0,48,48);
  const poolTexture=new T.CanvasTexture(lightPool);poolTexture.colorSpace=T.SRGBColorSpace;
  const poolMaterial=new T.MeshBasicMaterial({map:poolTexture,transparent:true,opacity:.58,depthWrite:false});
  const poolPlane=new T.PlaneGeometry(1,1);
  function lamp(x,z,color=0xecc693){
    const g=group(x,z);
    cyl(0,2.1,0,.068,4.2,steel,g);
    box(.47,4.21,0,.96,.095,.12,steel,g);
    box(.88,4.13,0,.31,.073,.22,emissive(color,.72),g);
    const pool=mesh(poolPlane,poolMaterial,.8,.060,0,4.7,2.8,1,g);pool.rotation.x=-Math.PI/2;
    block(x,z,.29,.29);
  }
  function industrial(x,z,w,d,label,color){
    const g=group(x,z), wall=mat(color,.86);
    box(0,.09,0,w+.30,.18,d+.25,concrete,g);
    box(0,1.78,0,w,3.38,d,wall,g);
    box(0,3.52,0,w+.38,.21,d+.40,roof,g);
    for(let i=0;i<Math.floor(w-1);i++){
      const left=-w/2+.63+i;
      box(left,1.76,d/2+.02,.045,3.08,.044,steel,g);
      if(Math.abs(left)>1.9){
        box(left,2.17,d/2+.061,.69,.76,.10,dark,g);
        box(left,2.19,d/2+.12,.54,.58,.026,emissive(0xd0a575,.27),g);
        box(left,2.19,d/2+.143,.027,.58,.026,steel,g);
      }
    }
    box(0,1.24,d/2+.057,2.16,2.28,.13,dark,g);
    box(0,1.20,d/2+.132,1.85,2.11,.031,steel,g);
    for(let i=0;i<12;i++)box(0,.26+i*.158,d/2+.151,1.80,.019,.016,concrete,g);
    board(label,0,2.95,d/2+.12,Math.min(w-1,4.3),.40,g);
    block(x,z,w+.14,d+.22);
    return g;
  }
  function switchBox(x,z,color=0xf5a65b){
    const g=group(x,z);
    box(0,.076,0,.86,.15,.57,concrete,g);
    box(0,.76,0,.093,1.5,.095,steel,g);
    roundedBox(0,1.21,.047,.52,.45,.28,.036,steel,g);
    box(0,1.21,.205,.44,.36,.025,rust,g);
    const signal=box(-.13,1.30,.229,.106,.066,.029,emissive(color,.55),g);
    const handle=new T.Group();g.add(handle);handle.position.set(.09,1.17,.23);
    box(0,0,.034,.061,.16,.055,dark,handle);box(0,.07,.057,.091,.045,.080,cream,handle);
    block(x,z,.57,.45);
    return {g,signal,handle};
  }

  // Three connected districts beyond the east junction.
  const soil=new T.MeshStandardMaterial({color:0x424e40,roughness:1});
  box(115,-.26,-18,155,.44,113,soil);
  box(110.8,.025,-18,153.4,.055,8.0,asphalt);
  for(let x=34;x<=182;x+=4.5)box(x,.056,-18,2.12,.012,.09,roadPaint);
  for(const z of [-22.25,-13.75])box(111,.023,z,147,.047,.74,pavement);
  for(const x of [44,66,79,119,135,150,168])lamp(x,-13.0);

  // Rework the original street's visual links to the east.
  for(const [x,z] of [[-5.3,-22.1],[5.3,-13.9],[5.3,18.05],[-5.3,20.2]]){
    box(x,.09,z,1.18,.18,.80,concrete);
    for(let i=0;i<3;i++)box(x+(i-1)*.36,.127,z,.04,.018,.73,roadPaint);
  }
  for(const [x,z] of [[34,-12.1],[72,-12.2],[132,-12.0],[159,-12.9]]){
    const s=group(x,z);
    for(const side of [-1,1])box(side*.64,.79,0,.096,1.58,.096,steel,s);
    board(x===34?'EAST HAWKINS':x===72?'RIVER CROSSING':x===132?'PUMP STATION':'FOREST ARRAY',0,1.43,.04,1.92,.47,s);
    block(x,z,1.45,.14);
  }
  for(const [x,z,c] of [[48,-7.2,0x697568],[63,-6.8,0x847667],[51,-30,0x6d7476],[72,-31,0x787561]])house(x,z,c,z<-18?0:Math.PI);
  industrial(82,-32,9,5.6,'COUNTY SERVICE',0x6f6a58);
  industrial(132,-30,14,9,'HAWKINS WATER WORKS',0x62726a);
  industrial(163,-33,11,7,'RELAY CONTROL',0x6f735e);
  industrial(149,1,9,6.8,'MAINTENANCE',0x777566);
  for(const [x,z] of [[46,-43],[60,-40],[72,-40],[51,4],[68,6],[82,1],[112,-39],[124,-39],[145,-43],[158,-45],[178,-38],[182,-28],[175,-7],[180,9],[157,14],[134,13],[117,7]]){
    tree(x,z,5+(x%5)*.54);
  }

  const waterMat=new T.MeshStandardMaterial({color:0x264853,roughness:.32,metalness:.18,transparent:true,opacity:.91});
  const river=box(98,.021,-18,15,.082,110,waterMat);
  for(const x of [90,106]){
    box(x,.065,-18,1,.19,108,concrete);
    block(x,-44,.53,40);block(x,7,.53,42);
  }
  box(98,.092,-18,19.5,.185,8.0,asphalt);
  for(const z of [-22,-14]){
    box(98,.58,z,19.4,.11,.14,steel);
    box(98,.23,z,19.4,.14,.23,concrete);
    block(98,z,19.2,.26);
    for(let i=0;i<9;i++)box(89+i*2.23,.52,z,.084,.90,.09,steel);
  }
  for(const [x,z] of [[87,-12],[92,-11],[109,-12],[116,-11],[122,-10],[128,-10],[136,-10],[153,-9],[163,-9],[173,-9]]){
    box(x,.074,z,1.15,.084,.65,concrete);
  }
  const gate=group(89.5,-18);
  for(const z of [-3.6,3.6]){
    box(0,1.1,z,.23,2.2,.24,steel,gate);
    block(89.5,-18+z,.27,.25);
  }
  const gateArm=new T.Group();gate.add(gateArm);
  gateArm.position.set(0,1.34,-3.47);
  for(let i=0;i<9;i++)box(0,0,i*.77+.40,.19,.15,.77,i%2?cream:rust,gateArm);
  let barrier=null;
  function barrierState(open){
    if(open&&barrier) {api.removeBlock(barrier);barrier=null;}
    if(!open&&!barrier)barrier=api.makeBlock(89.5,-18,.32,7.3);
  }

  // Pump machinery and protected walkway.
  const pump=group(132,-24.12);pump.name='pump-platform';
  for(const x of [-4,0,4]){
    box(x,.13,0,1.56,.26,1.76,concrete,pump);
    box(x,.31,0,1.35,.17,1.42,dark,pump);
    cyl(x,.85,0,.53,.98,steel,pump);
    cyl(x,1.32,0,.60,.123,rust,pump);
    cyl(x,1.45,0,.39,.18,steel,pump);
    for(const dx of [-.50,.50])for(const z of [-.53,.53])cyl(x+dx,.284,z,.039,.096,cream,pump);
    beamBetween([x,.72,-.34],[x,.72,-1.23],.141,rust,pump);
    beamBetween([x,.72,-1.23],[x,1.12,-1.23],.14,rust,pump);
    block(132+x,-24.12,1.57,1.76);
  }
  beamBetween([-5.3,1.12,-1.23],[5.3,1.12,-1.23],.16,rust,pump);
  for(const x of [-5.1,-2,2,5.1]){
    box(x,.046,-1.18,.27,.092,.29,concrete,pump);box(x,.58,-1.18,.092,1.06,.08,steel,pump);
  }
  const rotor=group(132,-23.53);
  rotor.position.y=1.03;
  beamBetween([0,.66,.48],[0,1.03,.62],.082,steel,pump);
  const shaft=mesh(new T.TorusGeometry(.24,.029,6,20),cream,0,0,0,1,1,1,rotor);
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5;
    const blade=box(.12*Math.cos(a),.12*Math.sin(a),.01,.22,.043,.071,steel,rotor);blade.rotation.z=a;
  }
  const basin=box(133,.055,-4,17.6,.09,9.7,waterMat.clone());
  for(const x of [124,142]){
    box(x,.39,-4,.22,.78,10.2,concrete);
    block(x,-4,.27,10.2);
  }
  box(133,.39,.96,18.3,.78,.26,concrete);block(133,.96,18.3,.26);
  box(0,2.31,-.92,.17,3.72,.17,steel,pump);
  box(0,4.14,-.92,.36,.13,.30,dark,pump);
  const alarm=box(0,4.26,-.92,.22,.16,.17,emissive(0xe74431,1.16),pump);
  alarm.name='mounted-alarm';
  const nodes={bridge:switchBox(84.5,-10.9),p1:switchBox(126,-11.4),p2:switchBox(132,-11.4),p3:switchBox(138,-11.4),
    s1:switchBox(154,-27.5,0x79d4ec),s2:switchBox(162,-27.5,0x79d4ec),s3:switchBox(170,-27.5,0x79d4ec),gate:switchBox(175,-11.7)};
  const columns=[];
  for(const [index,x] of [154,162,170].entries()){
    const post=group(x,-30.3);
    box(0,.06,0,1.16,.12,1.16,concrete,post);
    cyl(0,1.67,0,.077,3.23,steel,post);
    for(let j=0;j<3;j++)box(0,2.59+j*.22,0,1.08-j*.22,.043,.052,steel,post);
    const light=mesh(geos.sphere,emissive(0x8addf4,.7),0,3.32,0,.13,.12,.13,post);
    columns.push(light);
    block(x,-30.3,.5,.5);
  }
  const fuse=group(81.3,-24.3);
  box(0,.15,0,.68,.30,.48,steel,fuse);
  box(0,.33,0,.62,.06,.43,concrete,fuse);
  const cartridge=cyl(0,.415,0,.063,.33,cream,fuse);cartridge.rotation.z=Math.PI/2;
  for(const x of [-.137,.137])cyl(x,.415,0,.070,.062,rust,fuse).rotation.z=Math.PI/2;
  const archive=group(164,-8.7);
  box(0,.1,0,.98,.2,.77,concrete,archive);
  roundedBox(0,.73,0,.76,1.08,.46,.03,steel,archive);
  box(0,.75,-.24,.66,.91,.034,dark,archive);
  box(0,.76,-.266,.52,.70,.019,mat(0x5c6358),archive);
  box(.18,.79,-.289,.043,.15,.035,cream,archive);
  box(0,1.04,-.287,.27,.11,.015,rust,archive);
  const archiveLight=box(0,1.04,-.30,.07,.032,.02,emissive(0xd0a361,.05),archive);
  block(164,-8.7,.78,.5);
  const pulse=new T.Mesh(new T.RingGeometry(.93,1,44),new T.MeshBasicMaterial({color:0x84e8ff,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));
  pulse.rotation.x=-Math.PI/2;pulse.visible=false;scene.add(pulse);
  let pulseAge=3;
  function scan(x,z){pulse.position.set(x,.16,z);pulseAge=0;pulse.visible=true;}
  function animate(dt,time,step,activated,archiveAvailable){
    archiveLight.material.emissiveIntensity=archiveAvailable?.3+.36*Math.sin(time*2.7)**2:.045;
    fuse.visible=step===4;
    pulseAge+=dt;
    pulse.visible=pulseAge<1.6;
    if(pulse.visible){
      pulse.scale.setScalar(1+12*pulseAge);
      pulse.material.opacity=(1-pulseAge/1.6)*.64;
    }
    const open=step>=6;
    gateArm.rotation.x+=((open?-1.42:0)-gateArm.rotation.x)*Math.min(1,dt*3);
    rotor.rotation.z+=dt*(step<8?5.8:step<10?2.55:.35);
    const high=step>=7&&step<13;
    basin.position.y+=((high?.24:.055)-basin.position.y)*Math.min(1,dt*.7);
    river.material.opacity=.88+Math.sin(time*.78)*.024;
    alarm.material.emissiveIntensity=high?.75+.65*Math.sin(time*5)**2:.14;
    for(const [id,n] of Object.entries(nodes)){
      const on=activated.has(id);
      n.handle.rotation.x+=((on?-.65:.32)-n.handle.rotation.x)*Math.min(1,dt*10);
      n.signal.material.emissive.setHex(on?0x72d29a:0xe49355);
      n.signal.material.emissiveIntensity=.61+(on?.10:.17*Math.sin(time*6));
    }
    for(const [index,lamp] of columns.entries())lamp.material.emissiveIntensity=step<13?.62+.43*Math.sin(time*2.9+index*1.6)**2:.16;
  }
  return {animate,barrierState,scan,dynamic:[gateArm,rotor,alarm,basin,fuse,archiveLight,...Object.values(nodes).map(node=>node.g),...columns]};
};
