// Original WebAudio soundscape: town murmur / forest wind / warp telegraph. No official OST.
export class Floor35Audio {
  constructor() { this.ctx = null; }
  ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    this.ctx = new AC();
    const master = this.ctx.createGain(); master.gain.value = 0.16; master.connect(this.ctx.destination);
    this.master = master;
    // soft wind noise
    const len = this.ctx.sampleRate * 2, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
    const g = this.ctx.createGain(); g.gain.value = 0.05;
    src.connect(f).connect(g).connect(master); src.start();
  }
  tone(freq, dur = 0.25, type = 'sine', vol = 0.2) {
    this.ensure(); if (!this.ctx) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    o.connect(g).connect(this.master); o.start(); o.stop(this.ctx.currentTime + dur);
  }
  warpTelegraph() { this.tone(180, 0.8, 'triangle', 0.25); setTimeout(() => this.tone(240, 0.8, 'triangle', 0.25), 400); }
  hit() { this.tone(720, 0.12, 'square', 0.12); }
  questDone() { [523, 659, 784].forEach((f, i) => setTimeout(() => this.tone(f, 0.35), i * 140)); }
}
