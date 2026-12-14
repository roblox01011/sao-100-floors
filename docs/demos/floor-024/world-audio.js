/**
 * Floor 024 soundscape (original, per floors/floor-024/audio.md):
 * motif "pontoon planks and water as the metronome". Town: lakeside folk
 * waltz 84 BPM 3/4 D major (plucked guitar + accordion-ish reeds over water
 * and market bed). Exploration: sparse piano 72 BPM. Boss: pizzicato strings
 * imitating crab legs, 120 BPM D minor, phase 3 to 132 BPM, chain-scrape
 * telegraph synced to the >=0.8 s wind-ups. No official OST.
 */
export class Floor024Audio {
  constructor() {
    this.ctx = null; this.master = null; this.mode = 'town'; this.muted = false;
    this._timer = null; this._step = 0; this._noiseGain = null;
  }
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
    this._startWaterBed();
    this._scheduleLoop();
    return true;
  }
  setMuted(m) { this.muted = m; if (this.master) this.master.gain.value = m ? 0 : 0.5; }
  setMode(mode) { this.mode = mode; this._step = 0; }
  _startWaterBed() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.04 * w) / 1.04; data[i] = last * 3.2; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 520;
    this._noiseGain = ctx.createGain(); this._noiseGain.gain.value = 0.16;
    src.connect(filter).connect(this._noiseGain).connect(this.master);
    src.start();
    // slow swell = waves against pontoon floats
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.05;
    lfo.connect(lfoGain).connect(this._noiseGain.gain); lfo.start();
  }
  _pluck(freq, time, dur = 0.5, type = 'triangle', gain = 0.16) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator(); osc.type = type; osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(gain, time + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(g).connect(this.master);
    osc.start(time); osc.stop(time + dur + 0.05);
  }
  _creak(time) {
    // pontoon plank creak: short downward sine chirp through bandpass
    const ctx = this.ctx;
    const osc = ctx.createOscillator(); osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210 + Math.random() * 60, time);
    osc.frequency.exponentialRampToValueAtTime(120, time + 0.22);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 640; bp.Q.value = 7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0, time);
    g.gain.linearRampToValueAtTime(0.045, time + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.26);
    osc.connect(bp).connect(g).connect(this.master);
    osc.start(time); osc.stop(time + 0.3);
  }
  _scheduleLoop() {
    const tick = () => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime + 0.06;
      const D = [293.66, 369.99, 440, 587.33, 739.99, 880]; // D major
      const Dm = [293.66, 349.23, 440, 587.33, 698.46, 880]; // D minor
      if (this.mode === 'town') {
        // 84 BPM 3/4 waltz: bass on 1, chord plucks on 2-3, creak as percussion
        const beat = this._step % 3, bar = Math.floor(this._step / 3) % 4;
        if (beat === 0) this._pluck(D[bar % 2 === 0 ? 0 : 2] / 2, now, 0.9, 'sine', 0.2);
        else { this._pluck(D[(bar + beat) % D.length], now, 0.55, 'triangle', 0.11); this._pluck(D[(bar + beat + 2) % D.length], now + 0.02, 0.5, 'triangle', 0.07); }
        if (this._step % 6 === 4) this._creak(now);
        this._timer = setTimeout(tick, (60 / 84) * 1000);
      } else if (this.mode === 'field') {
        if (this._step % 2 === 0) this._pluck(D[(this._step * 2) % D.length] * 2, now, 1.4, 'sine', 0.07);
        if (this._step % 8 === 6) this._creak(now);
        this._timer = setTimeout(tick, (60 / 72) * 1000);
      } else { // boss / boss3
        const bpm = this.mode === 'boss3' ? 132 : 120;
        const idx = [0, 0, 2, 0, 3, 2, 1, 2][this._step % 8];
        this._pluck(Dm[idx], now, 0.28, 'square', 0.05); // pizzicato crab-leg taps
        if (this._step % 4 === 0) this._pluck(Dm[0] / 2, now, 0.5, 'sine', 0.22);
        this._timer = setTimeout(tick, (60 / bpm / 2) * 1000);
      }
      this._step++;
    };
    tick();
  }
  /* ---- SFX (ids per audio.md: combat-switch-dash, combat-parry-clang,
         item-crystal-shatter, sys-teleport-gate) ---- */
  swing() { if (this.ensure()) this._noiseBurst(1800, 0.12, 0.10); }
  hit() { if (this.ensure()) { this._pluck(140, this.ctx.currentTime, 0.18, 'square', 0.14); this._noiseBurst(900, 0.08, 0.08); } }
  parry() { if (this.ensure()) this._pluck(2349, this.ctx.currentTime, 0.4, 'square', 0.08); } // combat-parry-clang
  switchDash() { if (this.ensure()) this._noiseBurst(2600, 0.2, 0.09); } // combat-switch-dash
  chainTelegraph() { if (this.ensure()) this._noiseBurst(3400, 0.5, 0.07); } // anchor-chain scrape warning
  shatter() { // item-crystal-shatter / polygon death
    if (!this.ensure()) return;
    const now = this.ctx.currentTime;
    [1568, 2093, 2637, 3136].forEach((f, i) => this._pluck(f, now + i * 0.05, 0.5, 'sine', 0.1));
  }
  teleport() { if (this.ensure()) { const n = this.ctx.currentTime; [523, 784, 1047].forEach((f, i) => this._pluck(f, n + i * 0.09, 0.8, 'sine', 0.12)); } }
  questDone() { if (this.ensure()) { const n = this.ctx.currentTime; [587, 740, 880, 1175].forEach((f, i) => this._pluck(f, n + i * 0.11, 0.7, 'triangle', 0.13)); } }
  _noiseBurst(freq, dur, gain) {
    const ctx = this.ctx, now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = 1.4;
    const g = ctx.createGain(); g.gain.value = gain;
    src.connect(bp).connect(g).connect(this.master);
    src.start(now);
  }
}
export { Floor024Audio as Floor024AudioEngine };
