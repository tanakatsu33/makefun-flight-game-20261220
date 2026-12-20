export class FlightAudio {
  constructor(){this.context=null;this.muted=false;}
  start(){
    if(this.context){this.context.resume();return;}
    const c=this.context=new AudioContext();this.master=c.createGain();this.master.gain.value=.14;this.master.connect(c.destination);
    this.engine=c.createOscillator();this.engine.type='sawtooth';this.engine.frequency.value=65;
    this.filter=c.createBiquadFilter();this.filter.type='lowpass';this.filter.frequency.value=350;
    this.engineGain=c.createGain();this.engineGain.gain.value=.25;this.engine.connect(this.filter);this.filter.connect(this.engineGain);this.engineGain.connect(this.master);this.engine.start();
    const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),data=b.getChannelData(0);let seed=123456;
    for(let i=0;i<data.length;i++){seed=(seed*1664525+1013904223)>>>0;data[i]=(seed/4294967296)*2-1;}
    this.wind=c.createBufferSource();this.wind.buffer=b;this.wind.loop=true;
    const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=750;this.windGain=c.createGain();this.windGain.gain.value=.12;this.wind.connect(f);f.connect(this.windGain);this.windGain.connect(this.master);this.wind.start();
  }
  update(s,paused){if(!this.context)return;const t=this.context.currentTime;
    this.master.gain.setTargetAtTime(this.muted||paused?0:.14,t,.1);
    this.engine.frequency.setTargetAtTime(35+s.throttle*70,t,.15);this.engineGain.gain.setTargetAtTime(s.mode==='crash'?0:.15+s.throttle*.2,t,.1);this.windGain.gain.setTargetAtTime(s.speed/400,t,.2);
  }
  chime(win=false){if(!this.context)return;const c=this.context;[0,4,7,win?12:9].forEach((note,i)=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.11;o.type='sine';o.frequency.value=440*2**(note/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.35,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+.65);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+.7);});}
  toggle(){this.muted=!this.muted;}
}
