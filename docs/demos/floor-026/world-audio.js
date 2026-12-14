// Original WebAudio soundscape: oath bell motif + hill wind (audio.md 78BPM town); no official OST.
export class WorldAudio {
  constructor() { this.ctx = null; this.enabled = false; }
  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    this.ctx = new C(); this.enabled = true;
    const master = this.ctx.createGain(); master.gain.value = 0.12; master.connect(this.ctx.destination);
    this.master = master;
    // soft major-pad motif (original): C5 E5 G5 B5 slow arpeggio
    const notes = [392.0, 392.0, 523.25, 392.0]; // bell strikes
    let i = 0;
    this.timer = setInterval(() => {
      if (!this.enabled) return;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sine'; o.frequency.value = notes[i++ % notes.length];
      g.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.5, this.ctx.currentTime + 0.4);
      g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 2.4);
      o.connect(g); g.connect(master); o.start(); o.stop(this.ctx.currentTime + 2.5);
    }, 1600);
    // filtered noise = stream / petal wind
    const len = this.ctx.sampleRate * 2, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0); for (let j = 0; j < len; j++) d[j] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.6;
    const g2 = this.ctx.createGain(); g2.gain.value = 0.05;
    src.connect(f); f.connect(g2); g2.connect(master); src.start();
  }
  blip(freq = 880, dur = 0.12) {
    if (!this.ctx || !this.enabled) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.6, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + dur);
    o.connect(g); g.connect(this.master); o.start(); o.stop(this.ctx.currentTime + dur);
  }
  toggle() { this.enabled = !this.enabled; if (this.enabled) this.start(); return this.enabled; }
}
