export class Foley {
  constructor(settings){
    this.settings=settings;
    this.active=false;
  }
  wake(){
    if(!this.ctx){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return false;
      this.ctx=new Audio();
      this.master=this.ctx.createDynamicsCompressor();
      this.master.threshold.value=-16;
      this.master.ratio.value=3;
      this.master.connect(this.ctx.destination);
      this.fxBus=this.ctx.createGain();
      this.fxBus.connect(this.master);
      this.musicBus=this.ctx.createGain();
      this.musicBus.connect(this.master);
      this.buffer=this.ctx.createBuffer(1,this.ctx.sampleRate,this.ctx.sampleRate);
      const data=this.buffer.getChannelData(0);
      let last=0;
      for(let i=0;i<data.length;i++){
        last=.18*last+(Math.random()*2-1)*.82;
        data[i]=last;
      }
      this.update();
    }
    if(this.ctx.state==="suspended")this.ctx.resume().catch(()=>{});
    return true;
  }
  update(){
    if(!this.ctx)return;
    const {sfx,music}=this.settings();
    const at=this.ctx.currentTime;
    this.fxBus.gain.setTargetAtTime(sfx,at,.025);
    this.musicBus.gain.setTargetAtTime(this.active?music:0,at,.16);
  }
  noise(at,duration,frequency,volume,q=.8){
    const s=this.ctx.createBufferSource(), filter=this.ctx.createBiquadFilter(),g=this.ctx.createGain();
    s.buffer=this.buffer;
    filter.type="bandpass";filter.frequency.value=frequency;filter.Q.value=q;
    g.gain.setValueAtTime(.0001,at);
    g.gain.exponentialRampToValueAtTime(volume,at+Math.min(.014,duration*.3));
    g.gain.exponentialRampToValueAtTime(.0001,at+duration);
    s.connect(filter).connect(g).connect(this.fxBus);
    s.start(at,Math.random()*.38,duration);
  }
  note(at,frequency,duration,volume,kind="sine",bus=this.fxBus,end=frequency){
    const osc=this.ctx.createOscillator(),gain=this.ctx.createGain();
    osc.type=kind;osc.frequency.value=frequency;
    osc.frequency.exponentialRampToValueAtTime(end,at+duration);
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(volume,at+Math.min(.028,duration*.3));
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    osc.connect(gain).connect(bus);
    osc.start(at);osc.stop(at+duration+.01);
  }
  play(type){
    if(!this.settings().sfx||!this.wake())return;
    const t=this.ctx.currentTime+.005;
    if(type==="tear"){
      for(let i=0;i<17;i++)this.noise(t+i*.022,.062,1250+(i*1747)%3930,.09+(i%3)*.035,1.2);
      this.noise(t+.20,.25,610,.16,.55);
    }else if(type==="crinkle"){
      this.noise(t,.05,3440,.11,1.3);
      this.noise(t+.016,.065,1660,.062);
    }else if(type==="slide"||type==="page"){
      this.noise(t,type==="page"?.36:.21,780,.14,.5);
      this.noise(t+.055,.16,2020,.083,1.15);
      this.noise(t+.145,.09,430,.1);
    }else if(type==="flip"){
      this.noise(t,.23,1750,.10);
      this.noise(t+.19,.10,620,.1);
    }else if(type==="place"){
      this.note(t,142,.15,.09,"sine",this.fxBus,65);
      this.noise(t,.095,950,.095);
    }else if(type==="rare"||type==="claim"){
      [392,493.88,587.33,783.99].forEach((n,i)=>{
        this.note(t+i*.065,n,.58-i*.06,.047,"sine");
        this.note(t+i*.065,n*2,.24,.012,"sine");
      });
      this.noise(t,.18,3500,.025,1.9);
    }else {
      this.note(t,445,.073,.035,"sine",this.fxBus,290);
      this.noise(t,.046,2150,.04,1.2);
    }
  }
  setMenu(active){
    this.active=active;
    this.update();
    if(active && this.settings().music && this.ctx && !this.timer){
      this.tick=0;
      this.beat=this.ctx.currentTime+.05;
      this.timer=setInterval(()=>this.writeMusic(),170);
      this.writeMusic();
    }
  }
  writeMusic(){
    if(!this.ctx||this.ctx.state!=="running"||!this.active||!this.settings().music||document.hidden){
      clearInterval(this.timer);
      this.timer=null;
      return;
    }
    if(this.beat<this.ctx.currentTime)this.beat=this.ctx.currentTime+.06;
    const chords=[[130.81,164.81,196,246.94],[110,130.81,164.81,220],[87.31,130.81,174.61,220],[98,146.83,196,246.94]];
    while(this.beat<this.ctx.currentTime+.4){
      const chord=chords[Math.floor(this.tick/8)%4];
      const step=this.tick%8;
      if(step===0){
        this.note(this.beat,chord[0]/2,3.7,.08,"sine",this.musicBus);
        this.note(this.beat,chord[1],3.5,.034,"sine",this.musicBus);
      }
      const n=chord[[0,2,1,3,1,2,0,3][step]]*(step%3===0?2:1);
      this.note(this.beat,n,1.46,step%2?.033:.057,"sine",this.musicBus);
      this.note(this.beat+.019,n*2,1,.012,"sine",this.musicBus);
      this.beat+=.57;this.tick++;
    }
  }
}
