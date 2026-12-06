'use strict';

window.createHawkinsSound = function createHawkinsSound() {
  const AudioEngine=window.AudioContext||window.webkitAudioContext;
  let ctx, musicBus, fxBus, master, noiseBuffer, timer;const stepBank={};let stepVariant=0;
  let phase=0, step=0, next=0, speaking=false, muted=false, quiet=false;
  const settings={music:.66,effects:.72};
  try{
    const saved=JSON.parse(localStorage.getItem('hawk-mix')||'{}');
    for(const key of Object.keys(settings)){
      if(Number.isFinite(saved[key]))settings[key]=Math.max(0,Math.min(1,saved[key]));
    }
  }catch(error){}

  const keys=[
    {roots:[45,41,48,43],notes:[69,72,76,74,71,67,64,67],pace:.51},
    {roots:[45,45,41,43],notes:[64,67,69,72,69,67,64,62],pace:.49},
    {roots:[42,45,40,43],notes:[66,69,64,62,69,66,61,64],pace:.44},
    {roots:[42,43,40,41],notes:[66,67,73,71,64,65,68,61],pace:.36},
    {roots:[45,41,48,43],notes:[69,76,77,72,76,74,71,67],pace:.59}
  ];
  const hz=midi=>440*Math.pow(2,(midi-69)/12);

  function mix(){
    if(!ctx)return;
    const at=ctx.currentTime;
    master.gain.setTargetAtTime(muted||document.hidden?0:.78,at,.075);
    musicBus.gain.setTargetAtTime(settings.music*(speaking?.35:quiet?.56:.95),at,.23);
    fxBus.gain.setTargetAtTime(settings.effects*(speaking?.66:1),at,.12);
  }
  function unlock(){
    if(!AudioEngine)return;
    if(!ctx){
      try{ctx=new AudioEngine();}catch(error){return;}
      master=ctx.createGain();musicBus=ctx.createGain();fxBus=ctx.createGain();
      master.gain.value=0;
      musicBus.connect(master);fxBus.connect(master);master.connect(ctx.destination);
      noiseBuffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*1.1),ctx.sampleRate);
      const data=noiseBuffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      buildFootsteps();timer=window.setInterval(schedule,90);
      window.addEventListener('pagehide',()=>{
        clearInterval(timer);timer=null;
        if(ctx.state==='running')ctx.suspend().catch(()=>{});
      });
      window.addEventListener('pageshow',()=>{
        if(!timer)timer=window.setInterval(schedule,90);
      });
      document.addEventListener('visibilitychange',mix);
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    mix();
  }
  function playOsc(type,frequency,at,length,volume,destination,options={}){
    const oscillator=ctx.createOscillator(), envelope=ctx.createGain();
    oscillator.type=type;
    oscillator.frequency.setValueAtTime(frequency,at);
    if(options.end)oscillator.frequency.exponentialRampToValueAtTime(options.end,at+length*.8);
    const attack=Math.min(length*.5,options.attack??.014);
    envelope.gain.setValueAtTime(.0001,at);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.00015,volume),at+attack);
    envelope.gain.exponentialRampToValueAtTime(.0001,at+length);
    oscillator.connect(envelope);envelope.connect(destination);
    oscillator.start(at);oscillator.stop(at+length+.025);
  }
  function noise(at,length,volume,frequency,destination,kind='bandpass'){
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),envelope=ctx.createGain();
    source.buffer=noiseBuffer;filter.type=kind;filter.frequency.value=frequency;
    envelope.gain.setValueAtTime(.0001,at);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.00015,volume),at+.014);
    envelope.gain.exponentialRampToValueAtTime(.0001,at+length);
    source.connect(filter);filter.connect(envelope);envelope.connect(destination);
    source.start(at,Math.random()*.15);source.stop(at+length);
  }
  function schedule(){
    if(ctx.state!=='running'||document.hidden||muted||settings.music===0){next=0;return;}
    const now=ctx.currentTime;
    if(next<now)next=now+.045;
    const cue=keys[phase];
    while(next<now+.24){
      const local=step%8, chord=Math.floor(step/8)%4, root=cue.roots[chord];
      if(local===0){
        playOsc('sine',hz(root-12),next,cue.pace*8.6,.12,musicBus,{attack:.48});
        playOsc('triangle',hz(root),next+.06,cue.pace*8.2,.045,musicBus,{attack:.9});
        playOsc('sine',hz(root+7),next+.14,cue.pace*8.1,.052,musicBus,{attack:1.04});
      }
      if([0,2,5,7].includes(local)||(phase===3&&local%2===0)){
        const note=cue.notes[(local+chord*2)%cue.notes.length];
        playOsc('sine',hz(note),next,cue.pace*2.35,.043,musicBus,{attack:.052});
        playOsc('sine',hz(note),next+.18,cue.pace*1.9,.012,musicBus,{attack:.07});
      }
      if((phase===2||phase===3)&&local%2===0){
        noise(next,.21,.057,170+phase*18,musicBus,'lowpass');
        playOsc('sine',phase===3?73:63,next,.17,.046,musicBus,{end:34});
      }
      next+=cue.pace;step++;
    }
  }
  function buildFootsteps(){
    const specs={
      asphalt:{dur:.20,body:103,hit:.72,grain:.25,scrape:.22,ring:0},
      concrete:{dur:.18,body:144,hit:.79,grain:.14,scrape:.12,ring:.07},
      wood:{dur:.29,body:92,hit:.80,grain:.11,scrape:.10,ring:.52},
      dirt:{dur:.23,body:73,hit:.55,grain:.39,scrape:.26,ring:0},
      grass:{dur:.26,body:66,hit:.38,grain:.42,scrape:.51,ring:0},
      leaves:{dur:.33,body:80,hit:.38,grain:.67,scrape:.38,ring:0}
    };
    for(const [key,p] of Object.entries(specs)){
      stepBank[key]=[];
      for(let variant=0;variant<7;variant++){
        const dur=p.dur*(.87+Math.random()*.22),sr=ctx.sampleRate,b=ctx.createBuffer(1,Math.ceil(sr*dur),sr),a=b.getChannelData(0);
        let low=0,mid=0,prev=0;const body=p.body*(.84+Math.random()*.28),bursts=Array.from({length:7},()=>[.014+Math.random()*dur*.66,.005+Math.random()*.014,.15+Math.random()*.7]);
        for(let i=0;i<a.length;i++){
          const t=i/sr,n=Math.random()*2-1;low+=(n-low)*.042;mid+=(n-mid)*.23;const hi=n-mid,band=mid-low;
          const heel=Math.exp(-t*40)*Math.min(1,t*520),toe=t>.055?Math.exp(-(t-.055)*28)*Math.min(1,(t-.055)*180):0;
          let grit=0;for(const [start,len,amp] of bursts){let d=t-start;if(d>=0&&d<len)grit+=Math.sin(Math.PI*d/len)*amp}
          const thump=Math.sin(2*Math.PI*(body*t-50*t*t))*Math.exp(-t*42)*Math.min(1,t*250);
          const woodRing=p.ring*(Math.sin(2*Math.PI*body*2.6*t)+.4*Math.sin(2*Math.PI*body*4.1*t))*Math.exp(-t*17)*.21;
          const scrape=(band*.66+hi*.32)*Math.exp(-Math.abs(t-.075)*17)*p.scrape;
          let value=thump*.40*p.hit+(low*.8+band*.52)*(heel+toe*.52)*p.hit+grit*(hi*.58+band*.66)*p.grain+scrape+woodRing;
          a[i]=Math.max(-.95,Math.min(.95,value*.72))*Math.min(1,(dur-t)*35);
        }
        stepBank[key].push(b);
      }
    }
  }
  function effect(key,detail){
    if(!ctx||ctx.state!=='running'||muted||settings.effects===0)return;
    const t=ctx.currentTime+.008;
    const oscillator=(type,f,at,d,v,options)=>playOsc(type,f,at,d,v,fxBus,options);
    const hiss=(at,d,v,f,kind)=>noise(at,d,v,f,fxBus,kind);
    if(key==='step'){
      const surface=typeof detail==='string'?(detail==='forest'?'leaves':'asphalt'):detail?.surface||'asphalt';
      const bank=stepBank[surface]||stepBank.asphalt;if(!bank?.length)return;
      const source=ctx.createBufferSource(),g=ctx.createGain();source.buffer=bank[(stepVariant++ + Math.floor(Math.random()*3))%bank.length];source.playbackRate.value=.94+Math.random()*.13+(detail?.running?.07:0);g.gain.value=(detail?.running?.88:.67)*(.87+Math.random()*.23);source.connect(g);g.connect(fxBus);source.start(t);return;
    }

    if(key==='radio'){
      hiss(t,.19,.20,1380);
      [420,550,480].forEach((value,i)=>oscillator('sine',value,t+.12+i*.115,.088,.093));
      return;
    }
    if(key==='tune'){
      oscillator('sine',220+detail*27,t,.09,.13);
      hiss(t,.065,.09,1750);
      return;
    }
    if(key==='playback'){
      const f=[360,540,705][detail];
      oscillator('triangle',f,t,.19,.12);hiss(t,.13,.115,1500);
      return;
    }
    if(key==='note'){
      hiss(t,.15,.13,1740);hiss(t+.08,.11,.08,2230);return;
    }
    if(key==='pickup'||key==='success'||key==='finale'){
      const melody=key==='pickup'?[66,73]:key==='success'?[62,69,74]:[57,64,69,76];
      melody.forEach((value,i)=>oscillator('sine',hz(value),t+i*.088,key==='finale'?.58:.25,.15,{attack:.031}));
      if(key!=='pickup')oscillator('triangle',hz(45),t,.39,.066,{attack:.06});
      return;
    }
    if(key==='relay'){
      oscillator('triangle',132,t,.27,.11,{end:240});hiss(t,.083,.15,1130);return;
    }
    if(key==='fault'){
      oscillator('triangle',118,t,.26,.115,{end:82});hiss(t,.09,.082,860);return;
    }
    if(key==='portal'){
      oscillator('triangle',106,t,.87,.13,{attack:.08,end:39});hiss(t,.57,.19,315,'lowpass');return;
    }
    if(key==='switch'||key==='ui'){
      hiss(t,.049,key==='switch'?.11:.056,2000);
      oscillator('triangle',key==='switch'?270:390,t,.055,.068,{end:180});
    }
  }
  function set(key,value){
    if(!Object.hasOwn(settings,key))return;
    if(!Number.isFinite(value))return;
    settings[key]=Math.max(0,Math.min(1,value));
    try{localStorage.setItem('hawk-mix',JSON.stringify(settings));}catch(error){}
    mix();
  }
  function context(values){
    const changed=phase!==values.phase;
    phase=values.phase;muted=values.muted;quiet=values.quiet;
    if(changed)step=0;
    mix();
  }
  return {unlock,effect,set,context,settings,voice(active){speaking=active;mix();}};
};
