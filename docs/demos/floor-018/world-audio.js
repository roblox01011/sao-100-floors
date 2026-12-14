// WebAudio original soundscape: rope bells + marsh water【原創合成，無官方 OST】
export function startAudio(){const ctx=new (window.AudioContext||window.webkitAudioContext)();
 const bell=()=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=1800+Math.random()*900;
 g.gain.setValueAtTime(.05,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+1.2);
 o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+1.3);};
 setInterval(()=>{if(Math.random()<.6)bell()},900);return ctx;}
