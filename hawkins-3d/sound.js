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
      loadFootsteps();timer=window.setInterval(schedule,90);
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
  const sampleFallback={};const sampleLast={};let stepSource=null;let stepGain=null;let stepVoice=null;const sampleStats={};
  function loadFootsteps(){
    const assets=window.HAWK_FOOTSTEP_OGG||{};
    for(const [surface,clips] of Object.entries(assets)){
      stepBank[surface]=[];sampleFallback[surface]=clips;
      for(const encoded of clips){try{const bytes=Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0));ctx.decodeAudioData(bytes.buffer).then(buffer=>{const src=buffer.getChannelData(0);let peak=0;for(let i=0;i<src.length;i++)peak=Math.max(peak,Math.abs(src[i]));if(peak<.0001)return;let start=0,end=src.length;const cutoff=peak*.035;while(start<end&&Math.abs(src[start])<cutoff)start++;start=Math.max(0,start-Math.floor(buffer.sampleRate*.009));while(end>start&&Math.abs(src[end-1])<cutoff)end--;end=Math.min(src.length,end+Math.floor(buffer.sampleRate*.028),start+Math.floor(buffer.sampleRate*.52));const out=ctx.createBuffer(1,Math.max(1,end-start),buffer.sampleRate),dst=out.getChannelData(0);const gain=Math.min(4,.73/peak);for(let i=0;i<dst.length;i++){const fade=Math.min(1,i/(buffer.sampleRate*.005), (dst.length-i)/(buffer.sampleRate*.012));dst[i]=src[start+i]*gain*fade}stepBank[surface].push(out);sampleStats[surface]=stepBank[surface].length;}).catch(()=>{})}catch(e){}}
    }
  }
  function footstep(detail,t){
    const surface=typeof detail==='string'?(detail==='forest'?'leaves':'asphalt'):detail?.surface||'asphalt';
    const category={asphalt:'asphalt',concrete:'concrete',wood:'wood',grass:'grass',leaves:'leaves',dirt:'gravel'}[surface]||'concrete';
    const bank=stepBank[category]||[],fallback=sampleFallback[category]||[];
    const total=bank.length||fallback.length;if(!total)return;
    let index=Math.floor(Math.random()*total);if(total>1&&index===sampleLast[category])index=(index+1)%total;sampleLast[category]=index;
    const gain=detail?.running?.90:.77;
    if(bank.length){if(stepSource&&stepGain){try{stepGain.gain.setTargetAtTime(0,t,.013);stepSource.stop(t+.045)}catch(e){}}const source=ctx.createBufferSource(),g=ctx.createGain();source.buffer=bank[index];source.playbackRate.value=1;g.gain.value=gain;source.connect(g);g.connect(fxBus);source.start(t);stepSource=source;stepGain=g;}
    else{if(stepVoice){stepVoice.pause()}const audio=new Audio('data:audio/ogg;base64,'+fallback[index]);audio.volume=Math.min(1,gain*settings.effects*.72);audio.play().catch(()=>{});stepVoice=audio}
  }

  function effect(key,detail){
    if(!ctx||ctx.state!=='running'||muted||settings.effects===0)return;
    const t=ctx.currentTime+.008;
    const oscillator=(type,f,at,d,v,options)=>playOsc(type,f,at,d,v,fxBus,options);
    const hiss=(at,d,v,f,kind)=>noise(at,d,v,f,fxBus,kind);
    if(key==='step'){footstep(detail,t);return;}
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
  let motor=null, motorGain=null, lastMotor=0;
  function engine(speed){
    if(!ctx||ctx.state!=='running')return;
    if(!motor){
      if(speed<=0)return;
      motor=ctx.createOscillator();motor.type='triangle';motorGain=ctx.createGain();
      motorGain.gain.value=0;motor.connect(motorGain);motorGain.connect(fxBus);motor.start();
    }
    const now=ctx.currentTime;
    if(now-lastMotor<.075&&speed>0)return;
    const value=speed<=0?0:Math.min(.075,.023+speed*.003);
    motor.frequency.setTargetAtTime(47+Math.max(0,speed)*5.8,now,.095);
    motorGain.gain.setTargetAtTime(value,now,.12);
    lastMotor=now;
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
  return {unlock,effect,engine,set,context,settings,footstepStatus:()=>({...sampleStats}),voice(active){speaking=active;mix();}};
};
