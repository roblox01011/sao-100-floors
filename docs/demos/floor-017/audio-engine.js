// Original WebAudio soundscape: echo motif (low tube, water drop, copper pipe), no official OST.
export class WorldAudio{constructor(){this.ctx=null}start(){if(this.ctx)return;this.ctx=new (window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.master.gain.value=.12;this.master.connect(this.ctx.destination);this.motif();setInterval(()=>this.motif(),9000)}
tone(f,t,d,type='sine',g=.5){const o=this.ctx.createOscillator(),gn=this.ctx.createGain();o.type=type;o.frequency.value=f;gn.gain.setValueAtTime(g,this.ctx.currentTime+t);gn.gain.exponentialRampToValueAtTime(.001,this.ctx.currentTime+t+d);o.connect(gn).connect(this.master);o.start(this.ctx.currentTime+t);o.stop(this.ctx.currentTime+t+d)}
motif(){if(!this.ctx)return;this.tone(98,0,2.4,'sine',.7);this.tone(587,.7,.5,'sine',.25);this.tone(392,1.4,1.2,'triangle',.3)}
hit(){if(this.ctx)this.tone(1200,0,.12,'square',.15)}}
