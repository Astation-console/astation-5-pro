export class Foley {
  constructor(settings){
    this.settings=settings;
    this.active=false;
    this.opening=false;
  }
  wake(){
    if(!this.ctx){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return false;
      this.ctx=new Audio();
      this.master=this.ctx.createDynamicsCompressor();
      this.master.threshold.value=-17;
      this.master.ratio.value=3;
      this.master.connect(this.ctx.destination);
      this.fxBus=this.ctx.createGain();
      this.fxBus.connect(this.master);
      this.musicBus=this.ctx.createGain();
      this.musicBus.connect(this.master);
      this.musicRoom=this.ctx.createConvolver();
      const impulse=this.ctx.createBuffer(2,Math.floor(this.ctx.sampleRate*1.35),this.ctx.sampleRate);
      for(let channel=0;channel<2;channel++){
        const data=impulse.getChannelData(channel);
        for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,3.3)*.21;
      }
      this.musicRoom.buffer=impulse;
      this.roomGain=this.ctx.createGain();
      this.roomGain.gain.value=.34;
      this.musicRoom.connect(this.roomGain).connect(this.musicBus);
      this.scoreBus=this.ctx.createGain();
      this.scoreBus.connect(this.musicBus);
      this.scoreBus.connect(this.musicRoom);
      this.buffer=this.ctx.createBuffer(1,this.ctx.sampleRate,this.ctx.sampleRate);
      const data=this.buffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      this.update();
      fetch("sfx/tabletop.mp3?v=220").then(response=>{
        if(!response.ok)throw new Error("Audio unavailable");
        return response.arrayBuffer();
      }).then(bytes=>this.ctx.decodeAudioData(bytes)).then(buffer=>{this.tabletop=buffer;}).catch(()=>{});
    }
    if(this.ctx.state==="suspended"||this.ctx.state==="interrupted"){
      this.ctx.resume().then(()=>{if(this.active)this.setMenu(true);}).catch(()=>{});
    }
    return true;
  }
  update(){
    if(!this.ctx)return;
    const {sfx,music}=this.settings();
    const at=this.ctx.currentTime;
    this.fxBus.gain.setTargetAtTime(sfx,at,.025);
    this.musicBus.gain.setTargetAtTime(this.active?music*(this.opening?.35:1):0,at,.19);
  }
  focus(active){
    this.opening=active;
    this.update();
  }
  noise(at,duration,frequency,volume,q=.8,ending=frequency,bus=this.fxBus){
    const s=this.ctx.createBufferSource(), filter=this.ctx.createBiquadFilter(),g=this.ctx.createGain();
    s.buffer=this.buffer;
    filter.type="bandpass";filter.frequency.value=frequency;filter.Q.value=q;
    filter.frequency.exponentialRampToValueAtTime(ending,at+duration);
    g.gain.setValueAtTime(.0001,at);
    g.gain.exponentialRampToValueAtTime(volume,at+Math.min(.008,duration*.2));
    g.gain.exponentialRampToValueAtTime(.0001,at+duration);
    s.connect(filter).connect(g).connect(bus);
    s.start(at,Math.random()*.4,duration);
  }
  note(at,frequency,duration,volume,kind="sine",bus=this.fxBus,end=frequency,attack=.02){
    const osc=this.ctx.createOscillator(),gain=this.ctx.createGain();
    osc.type=kind;osc.frequency.value=frequency;
    osc.frequency.exponentialRampToValueAtTime(end,at+duration);
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(volume,at+Math.min(attack,duration*.3));
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    osc.connect(gain).connect(bus);
    osc.start(at);osc.stop(at+duration+.01);
  }
  playback(type,time){
    const names=["tear","crinkle","slide","flip","place","fan"];
    const name=type==="reveal"?"flip":type==="page"?"slide":type;
    const index=names.indexOf(name);
    if(!this.tabletop||index<0)return false;
    const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();
    source.buffer=this.tabletop;
    gain.gain.value=type==="crinkle"?.34:.70;
    source.connect(gain).connect(this.fxBus);
    source.start(time,index,.86);
    return true;
  }
  play(type){
    if(!this.settings().sfx||!this.wake())return;
    const t=this.ctx.currentTime+.008;
    if(type==="file"){
      if(!this.playback("place",t)){this.noise(t,.105,1450,.13,.85,480);this.note(t+.045,132,.11,.097,"sine",this.fxBus,74,.006);}
      this.note(t+.11,659.25,.24,.033,"sine",this.fxBus,659.25,.015);
      this.note(t+.17,880,.29,.024,"sine",this.fxBus,880,.02);
      return;
    }
    if(this.playback(type,t))return;
    if(type==="tear"){
      this.noise(t,.10,950,.22,.65,2800);
      for(let i=0;i<23;i++){
        const delay=i*.018+(i%3)*.004;
        this.noise(t+delay,.035+(i%4)*.009,1700+(i*1351)%5500,.08+(i%4)*.019,1.4,650+(i*801)%3600);
      }
      this.noise(t+.145,.30,4100,.17,.52,950);
      this.note(t+.21,155,.11,.055,"triangle",this.fxBus,82,.004);
      this.noise(t+.40,.11,510,.16,.65,190);
    }else if(type==="crinkle"){
      this.noise(t,.047,6600,.07,1.5,1800);
      this.noise(t+.015,.07,1250,.10,.8,620);
    }else if(type==="slide"||type==="page"){
      this.noise(t,type==="page"?.42:.23,630,.16,.58,330);
      this.noise(t+.032,.17,4050,.11,1.05,1250);
      this.noise(t+.14,.11,1050,.1,.8,490);
      this.note(t+.16,134,.09,.034,"triangle",this.fxBus,75,.004);
    }else if(type==="flip"||type==="reveal"){
      this.noise(t,.22,2200,.09,.65,505);
      this.noise(t+.19,.11,800,.12,.9,380);
      this.note(t+.21,118,.14,.065,"sine",this.fxBus,56,.003);
      if(type==="reveal")this.note(t+.25,593,.14,.024,"sine",this.fxBus,480,.008);
    }else if(type==="place"){
      this.note(t,166,.13,.13,"sine",this.fxBus,65,.004);
      this.noise(t,.075,1320,.14,1.25,420);
      this.noise(t+.025,.10,340,.09,.7,180);
    }else if(type==="mission"){
      this.note(t,92,.50,.13,"sine",this.fxBus,43,.008);
      this.noise(t,.25,950,.07,.8,320);
      const melody=[196,293.66,392,493.88,587.33];
      melody.forEach((n,i)=>{
        const at=t+.075+i*.115;
        this.note(at,n,.58,.08,"triangle",this.fxBus,n,.045);
        this.note(at,n*2,.38,.036,"sine");
      });
      [196,246.94,293.66].forEach(n=>this.note(t+.54,n,1.20,.045,"triangle",this.fxBus,n,.1));
    }else if(type==="claim"){
      [330,440,587.33].forEach((n,i)=>this.note(t+i*.065,n,.34,.048,"sine"));
      this.noise(t,.11,4200,.027,1.9);
    }else if(type==="select"){
      this.noise(t,.05,2750,.06,1.2,1100);
      this.note(t,240,.11,.04,"triangle",this.fxBus,420,.007);
    }else{
      this.note(t,612,.072,.043,"sine",this.fxBus,300,.004);
      this.noise(t,.035,2850,.05,1.0,1020);
      this.note(t+.012,126,.054,.03,"sine",this.fxBus,72,.004);
    }
  }
  setMenu(active){
    this.active=active;
    this.update();
    if(!active||!this.settings().music){
      clearInterval(this.timer);this.timer=null;return;
    }
    if(this.ctx?.state==="running"&&!this.timer){
      this.tick=0;
      this.beat=this.ctx.currentTime+.05;
      this.timer=setInterval(()=>this.writeMusic(),130);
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
    // Original eight-bar electronic/orchestral theme. No soundtrack samples.
    const chords=[
      [110,130.81,164.81,220],[87.31,130.81,174.61,220],
      [130.81,164.81,196,261.63],[98,146.83,196,246.94],
      [110,130.81,164.81,220],[73.42,110,146.83,174.61],
      [87.31,130.81,174.61,220],[82.41,123.47,164.81,207.65]
    ];
    while(this.beat<this.ctx.currentTime+.35){
      const chord=chords[Math.floor(this.tick/8)%chords.length];
      const step=this.tick%8, bar=Math.floor(this.tick/8)%chords.length;
      const bus=this.scoreBus;
      if(step===0){
        this.note(this.beat,chord[0]/2,2.64,.10,"sine",bus,chord[0]/2,.09);
        chord.slice(0,3).forEach(n=>{
          this.note(this.beat,n,2.65,.028,"triangle",bus,n,.20);
          this.note(this.beat,n*.998,2.7,.019,"sine",bus,n*.998,.17);
        });
      }
      if(step===0||step===4){
        this.note(this.beat,step===0?82:108,.19,.065,"sine",bus,36,.006);
        this.noise(this.beat,.085,step===0?190:480,.025,.7,95,bus);
      }
      if(step%2===1)this.noise(this.beat,.052,6900,.014,2,3500,bus);
      const pitch=chord[[0,2,1,3,0,2,1,3][step]]*2;
      this.note(this.beat,pitch,.68,step%2?.013:.023,"triangle",bus,pitch,.025);
      if([0,3,6].includes(step)&&bar>=2){
        const melody=chord[[2,0,3,1][(Math.floor(step/3)+bar)%4]]*2;
        this.note(this.beat,melody,1.02,.027,"sine",bus,melody,.13);
        this.note(this.beat,melody*1.001,1.08,.013,"triangle",bus,melody,.16);
      }
      this.beat+=.335;this.tick++;
    }
  }
}
