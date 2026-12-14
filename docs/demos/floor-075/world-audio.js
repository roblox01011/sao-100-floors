// Original WebAudio soundscape [original]: synthesized motifs, no official OST.
export class WorldAudio{
  constructor(F){this.F=F;this.ctx=null;this.on=false;}
  start(){ if(this.ctx)return; try{this.ctx=new (window.AudioContext||window.webkitAudioContext)();}catch{return;}
    this.master=this.ctx.createGain(); this.master.gain.value=.16; this.master.connect(this.ctx.destination); this.on=true; this.loop(); }
  tone(f,t0,dur,type='sine',vol=.5){ if(!this.ctx)return; const o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type=type;o.frequency.value=f; g.gain.setValueAtTime(0,t0); g.gain.linearRampToValueAtTime(vol,t0+.04);
    g.gain.exponentialRampToValueAtTime(.001,t0+dur); o.connect(g); g.connect(this.master); o.start(t0); o.stop(t0+dur+.05); }
  loop(){ if(!this.on)return; const t=this.ctx.currentTime+.1, base=this.F.audioBase||392;
    this.F.audioMotif.forEach((m,i)=>{ this.tone(base*Math.pow(2,m/12),t+i*.42,1.4,'triangle',.32);
      if(this.F.echo) this.tone(base*Math.pow(2,m/12),t+i*.42+.4,1.1,'sine',.16); });
    this.timer=setTimeout(()=>this.loop(),this.F.audioMotif.length*420+2600); }
  chime(ok=true){ if(!this.ctx)return; const t=this.ctx.currentTime; this.tone(ok?880:220,t,.5,'sine',.4); if(ok)this.tone(1318,t+.12,.6,'sine',.3); }
  hit(){ if(!this.ctx)return; this.tone(140,this.ctx.currentTime,.16,'square',.25); }
}
