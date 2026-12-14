// WebAudio original: hammer tide + quench steam【原創合成】
export function startAudio(){const ctx=new (window.AudioContext||window.webkitAudioContext)();
 const strike=()=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';
 o.frequency.value=900+Math.random()*600;g.gain.setValueAtTime(.06,ctx.currentTime);
 g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.35);
 o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.4);};
 setInterval(()=>{if(Math.random()<.8)strike()},420);return ctx;}
