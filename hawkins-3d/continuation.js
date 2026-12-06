'use strict';

window.createHawkinsContinuation = function createHawkinsContinuation(api) {
  const {T, $, tr, scene, camera, suv, districts}=api;
  const plans=[
    ['Odbierz zgłoszenie Joyce','Answer Joyce’s call',[-8.35,22.7],'Rozdziały 3–5 · Wschodnie Hawkins','Chapters 3–5 · East Hawkins'],
    ['Wsiądź do samochodu Hoppera','Get into Hopper’s car',[31,-19.35],'Joyce zgłosiła awarię przepompowni.','Joyce reported a failure at the pumping station.'],
    ['Jedź do mostu','Drive to the bridge',[79,-18],'Joystick: gaz w górę, hamulec i cofanie w dół.','Stick up to accelerate, down to brake and reverse.'],
    ['Sprawdź panel przy moście','Check the bridge controller',[84.55,-9.6],'Otwórz przejazd na wschodni brzeg.','Open the crossing to the east bank.'],
    ['Przynieś zapasowy bezpiecznik','Find a spare fuse',[81.3,-24.3],'Magazyn służb znajduje się po drugiej stronie ulicy.','The service depot is across the road.'],
    ['Włóż bezpiecznik w panelu','Fit the fuse in the controller',[84.55,-9.6],'Zasilanie podniesie szlaban mostu.','Power will lift the bridge barrier.'],
    ['Jedź przez most do pompowni','Drive across to the pumping station',[120,-18],'Wróć do samochodu i przejedź przez most.','Return to the car and cross the bridge.'],
    ['Ustal, skąd płynie woda','Trace the reversed flow',[133,-15.15],'Sprawdź przepompownię od strony drogi.','Inspect the pumping station from the road.'],
    ['Odetnij trzy obwody pomp','Isolate the three pump circuits',[126,-10.25],'Masz 25 sekund od pierwszego przełączenia.','You have 25 seconds after the first switch.'],
    ['Podejdź do wejścia przekaźników','Reach the relay access point',[145,-14.5],'Nastka zbada źródło sygnału.','Eleven will investigate the signal source.'],
    ['Wycisz odbiorniki jako Nastka','Silence the receivers as Eleven',[154,-26.35],'Brzegi najpierw, odbiornik środkowy na końcu.','Outer receivers first, center receiver last.'],
    ['Wróć do wyjścia przed alarmem','Reach the exit before the alarm',[175,-10.25],'Sygnał ucichł. Biegnij do syreny.','The signal is down. Run to the siren.'],
    ['Otwórz drogę od strony syreny','Open the road by the siren',[175,-10.25],'Przejmujesz Hoppera przy wyjściu.','You take over as Hopper at the exit.'],
    ['Odwieź Nastkę do punktu służb','Drive Eleven back to the service point',[63,-18],'Wsiądź do auta i wróć przez most.','Get into the car and return over the bridge.'],
    ['Spotkaj się z Alexem','Meet Alex',[63,-12.1],'Radio zarejestrowało ostatnią transmisję.','The radio logged a final transmission.'],
    ['Wschodnie Hawkins zabezpieczone','East Hawkins secured',[63,-12.1],'Możesz dalej zwiedzać mapę i jeździć autem.','You can continue exploring and driving.']
  ];
  const puzzles={
    8:[['p1',126,-10.25],['p2',132,-10.25],['p3',138,-10.25]],
    10:[['s1',154,-26.35],['s3',170,-26.35],['s2',162,-26.35]]
  };
  let step=0, driving=false, throttle=0, steering=0, timeLeft=0;
  let activated=new Set();
  const carPosition=suv.position;
  const cameraTarget=new T.Vector3(), lookTarget=new T.Vector3();
  const initialCar=[31,-19.35,Math.PI/2];

  function character(){return step===10||step===11?'Nastka':step>0?'Hopper':'Alex';}
  function chapterName(){
    if(step<=6)return tr('3 / DROGA PRZEZ RZEKĘ','3 / ACROSS THE RIVER');
    if(step<=10)return tr('4 / PRZEPOMPOWNIA 071','4 / STATION 071');
    return tr('5 / OSTATNI SYGNAŁ','5 / THE LAST SIGNAL');
  }
  function carPose(x,z,angle){
    carPosition.set(x,.07,z);suv.rotation.set(0,angle,0);throttle=0;steering=0;
  }
  function reset(saved,ready){
    step=ready?Math.max(0,Math.min(plans.length-1,Number(saved?.step)|0)):0;
    activated=new Set((Array.isArray(saved?.activated)?saved.activated:[]).filter(id=>['bridge','p1','p2','p3','s1','s2','s3','gate'].includes(id)));
    if(step===8){activated.delete('p1');activated.delete('p2');activated.delete('p3');}
    driving=false;timeLeft=step===11?32:0;
    const c=saved?.car;
    carPose(...(ready&&Array.isArray(c)&&c.length===3&&c.every(Number.isFinite)?c:initialCar));
    suv.visible=ready;districts.barrierState(step>=6);
    api.vehicleMode(false);
  }
  function snapshot(){return {step,car:[carPosition.x,carPosition.z,suv.rotation.y],activated:[...activated]};}
  function mark(id){activated.add(id);}
  function puzzleTarget(){
    const remaining=puzzles[step]?.find(([id])=>!activated.has(id));
    return remaining?[remaining[1],remaining[2]]:null;
  }
  function carDoor(){
    const angle=suv.rotation.y;
    const rightX=Math.cos(angle),rightZ=-Math.sin(angle);
    const left=[carPosition.x-rightX*1.68,carPosition.z-rightZ*1.68];
    const right=[carPosition.x+rightX*1.68,carPosition.z+rightZ*1.68];
    return api.pass(...left)?left:right;
  }
  function getPoint(){
    if([1,2,6,13].includes(step)&&!driving)return carDoor();
    return puzzleTarget()||plans[step][2];
  }
  function nav(){
    const p=plans[step],point=getPoint();
    const [x,z]=driving?[carPosition.x,carPosition.z]:[camera.position.x,camera.position.z];
    const distance=Math.hypot(point[0]-x,point[1]-z);
    const carNearby=Math.hypot(carPosition.x-x,carPosition.z-z)<3.15;
    const nearby=driving?Math.abs(throttle)<.75?{id:'exit'}:null:
      [1,2,6,13,15].includes(step)&&carNearby?{id:'enter'}:
      step!==15&&![1,2,6,13].includes(step)&&distance<2.1&&api.clearInteraction(x,z,...point)?{id:'target'}:null;
    let title=tr(p[0],p[1]),reason=tr(p[3],p[4]);
    if(step===8||step===10){
      const count=puzzles[step].filter(([id])=>activated.has(id)).length;
      title+=' · '+count+'/3';
    }
    if(timeLeft>0)reason=Math.ceil(timeLeft)+' s · '+reason;
    return {point:step===15?null:point,distance:step===15?Infinity:distance,nearby,title,reason,chapter:chapterName(),
      index:step+1,total:plans.length,collected:8,kind:driving?'drive':'investigate',markerHeight:1.75};
  }
  function actionLabel(entry){
    if(entry.id==='enter')return tr('Wsiądź','Enter vehicle');
    if(entry.id==='exit')return tr('Wysiądź','Exit vehicle');
    return tr(plans[step][0],plans[step][1]);
  }
  function moveTo(x,z,heading){
    api.moveTo(x,z,heading);
  }
  function progress(next){
    const was=chapterName();
    step=next;
    districts.barrierState(step>=6);
    api.sync();api.save();
    if(was!==chapterName())api.chapter(chapterName(),tr(plans[step][0],plans[step][1]));
    api.fx(next===15?'finale':'success');
  }
  function exit(force=false){
    if(!driving)return;
    const door=carDoor();
    if(!api.pass(...door)&&!force){
      api.toast(tr('Zatrzymaj auto przy wolnym poboczu','Stop next to a clear shoulder'));return;
    }
    driving=false;api.vehicleMode(false);throttle=0;
    moveTo(...door,Math.PI+suv.rotation.y);
    api.save();
  }
  function enter(){
    driving=true;throttle=0;api.vehicleMode(true);api.fx('switch');
    if(step===1)progress(2);
    api.sync();
  }
  function sceneBeat(key){
    const views={
      dispatch:[[30,2.7,-13.1],[38,2.1,-15],[31,.9,-18]],
      bridge:[[79,4,-10],[90,2.8,-12],[90,1.2,-17.5]],
      pump:[[122,4.2,-17],[129,2.4,-20],[132,1.45,-24.12]],
      switch:[[147,3.2,-19],[156,2.5,-21],[162,1.4,-28]],
      sensors:[[157,2.9,-22],[167,2.6,-22],[162,2,-29]],
      escape:[[166,3,-22],[175,2.7,-16],[175,1.3,-11.7]],
      return:[[69,2.9,-10],[54,2.6,-11],[63,1.3,-16]]
    };
    api.cinema(key,chapterName(),views[key],key==='switch'?['sensors',views.sensors]:null);
  }
  function interact(){
    const n=nav(), action=n.nearby;
    if(!action)return;
    if(action.id==='enter'){enter();return;}
    if(action.id==='exit'){exit();return;}
    switch(step){
      case 0:
        moveTo(29.35,-15.1,-1.7);progress(1);sceneBeat('dispatch');return;
      case 3:progress(4);sceneBeat('bridge');return;
      case 4:progress(5);api.toast(tr('Zapasowy bezpiecznik zabrany','Spare fuse collected'));return;
      case 5:mark('bridge');progress(6);api.fx('relay');return;
      case 7:progress(8);sceneBeat('pump');return;
      case 8:
      case 10:{
        if(step===10)districts.scan(camera.position.x,camera.position.z);
        const [id]=puzzles[step].find(([key])=>!activated.has(key));
        mark(id);api.fx('relay');
        if(step===8&&!timeLeft)timeLeft=25;
        if(!puzzleTarget()){
          timeLeft=step===10?32:0;
          progress(step+1);
          if(step===11)sceneBeat('escape');
        }else{api.sync();api.save();}
        return;
      }
      case 9:
        moveTo(150,-23,Math.PI);
        progress(10);sceneBeat('switch');return;
      case 11:
        timeLeft=0;progress(12);api.toast(tr('Nastka jest na powierzchni','Eleven is back on the surface'));return;
      case 12:
        mark('gate');carPose(120,-18,-Math.PI/2);progress(13);return;
      case 14:
        progress(15);sceneBeat('return');return;
    }
  }
  function vehicleClear(x,z,angle){
    const fx=Math.sin(angle),fz=Math.cos(angle);
    for(const n of [-1.42,0,1.42]){
      const px=x+fx*n,pz=z+fz*n;
      if(!api.vehicleClear(px,pz,1.09))return false;
    }
    return true;
  }
  function drive(dt,xInput,zInput,braking){
    if(!driving)return;
    const desired=braking?0:zInput<-.08?-zInput*14:zInput>.08?-zInput*4.3:0;
    throttle+=(desired-throttle)*(1-Math.exp(-dt*(braking?12:desired?2.45:3.4)));
    steering+=(xInput-steering)*(1-Math.exp(-dt*7));
    const yaw=suv.rotation.y-steering*dt*1.56*Math.min(1,Math.abs(throttle)/4.3)*Math.sign(throttle);
    const dx=Math.sin(yaw)*throttle*dt,dz=Math.cos(yaw)*throttle*dt;
    if(vehicleClear(carPosition.x+dx,carPosition.z+dz,yaw)){
      carPosition.x+=dx;carPosition.z+=dz;suv.rotation.y=yaw;
    }else{
      if(Math.abs(throttle)>3)api.fx('fault');
      throttle*=.22;
    }
    suv.rotation.z+=((-steering*Math.min(.09,Math.abs(throttle)*.006))-suv.rotation.z)*Math.min(1,dt*5);
    for(const wheel of suv.userData.wheels||[])wheel.rotateY(throttle*dt/.38);
    const angle=suv.rotation.y,fx=Math.sin(angle),fz=Math.cos(angle);
    cameraTarget.set(carPosition.x-fx*6.6,3.55,carPosition.z-fz*6.6);
    camera.position.lerp(cameraTarget,1-Math.exp(-dt*7));
    lookTarget.set(carPosition.x+fx*3.4,1.2,carPosition.z+fz*3.4);
    camera.lookAt(lookTarget);
    api.drivingHud(Math.abs(throttle),angle);
    if([2,6,13].includes(step)&&Math.hypot(carPosition.x-plans[step][2][0],carPosition.z-plans[step][2][1])<4.2){
      if(step===2){
        carPose(79.4,-18,Math.PI/2);exit(true);progress(3);
      }else if(step===6){
        carPose(120,-18,Math.PI/2);exit(true);progress(7);
      }else{
        carPose(63,-18,-Math.PI/2);exit(true);progress(14);
      }
    }
  }
  function animate(dt,time,canAct){
    districts.animate(dt,time,step,activated);
    if(!canAct||!timeLeft)return;
    timeLeft=Math.max(0,timeLeft-dt);
    if(timeLeft>0)return;
    if(step===8){
      for(const [id] of puzzles[8])activated.delete(id);
      api.toast(tr('Układ wrócił do trybu awaryjnego · spróbuj ponownie','Emergency mode reset · try again'));
    }else if(step===11){
      moveTo(162,-25.1,Math.PI);
      timeLeft=32;
      api.toast(tr('Kolejna próba · biegnij do wyjścia','Try again · run to the exit'));
    }
    api.sync();api.save();
  }
  function ability(){
    if(character()!=='Nastka')return false;
    districts.scan(camera.position.x,camera.position.z);
    api.fx('radio');
    api.toast(step===10?tr('Wyczuwasz następny odbiornik','You sense the next receiver'):tr('Droga do syreny jest wolna','The route to the siren is clear'));
    return true;
  }
  return {reset,snapshot,nav,actionLabel,interact,drive,animate,ability,character,
    driving:()=>driving,heading:()=>Math.PI+suv.rotation.y,
    mapPosition:()=>driving?[carPosition.x,carPosition.z]:[camera.position.x,camera.position.z],
    savePosition:()=>driving?carDoor():[camera.position.x,camera.position.z],
    step:()=>step};
};
