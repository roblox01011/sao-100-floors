/**
 * SAO 100 Floors — Floor 021 audio engine (WebAudio, all synthesized,
 * original motifs per floors/floor-021/audio.md; no official OST).
 * Boss theme〈閘守巨獺〉: 126 BPM, E minor, phase-layered; music drops out
 * for the final-slam telegraph, full release on interrupt.
 */
export class Floor021Audio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.bossTimer = null;
    this.bossPhase = 0;
    this.muted = false;
  }

  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return true; }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(this.ctx.destination);
      return true;
    } catch { return false; }
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.5;
  }

  _tone(freq, { type = 'sine', dur = 0.25, gain = 0.15, slideTo = null, delay = 0 } = {}) {
    if (!this.ensure()) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.master);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  _noise({ dur = 0.3, gain = 0.12, filterFreq = 1200, type = 'bandpass', delay = 0, q = 0.8 } = {}) {
    if (!this.ensure()) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type; filter.frequency.value = filterFreq; filter.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter).connect(g).connect(this.master);
    src.start(t);
  }

  // ---- SFX ----
  swing() { this._noise({ dur: 0.16, gain: 0.10, filterFreq: 2600, q: 1.6 }); }
  skillGlow() { this._tone(880, { type: 'triangle', dur: 0.22, gain: 0.07, slideTo: 1320 }); }
  hit() { this._noise({ dur: 0.12, gain: 0.16, filterFreq: 700 }); this._tone(160, { type: 'square', dur: 0.1, gain: 0.06, slideTo: 90 }); }
  hurt() { this._tone(220, { type: 'sawtooth', dur: 0.2, gain: 0.09, slideTo: 130 }); }
  block() { this._tone(520, { type: 'square', dur: 0.14, gain: 0.08 }); this._noise({ dur: 0.1, gain: 0.08, filterFreq: 3200 }); }
  shatter() { // polygon shatter
    for (let i = 0; i < 7; i++) this._tone(1400 + Math.random() * 1600, { type: 'triangle', dur: 0.3, gain: 0.05, delay: i * 0.045, slideTo: 700 });
    this._noise({ dur: 0.45, gain: 0.1, filterFreq: 4200 });
  }
  splash(big = false) { this._noise({ dur: big ? 0.9 : 0.4, gain: big ? 0.22 : 0.12, filterFreq: big ? 500 : 900, type: 'lowpass' }); }
  drip() { this._tone(1150 + Math.random() * 250, { type: 'sine', dur: 0.14, gain: 0.045, slideTo: 620 }); }
  chain() { for (let i = 0; i < 5; i++) this._noise({ dur: 0.07, gain: 0.09, filterFreq: 2400 + i * 260, delay: i * 0.13, q: 3 }); }
  gateOpen() { this.chain(); this._tone(72, { type: 'sine', dur: 1.4, gain: 0.14, slideTo: 55 }); this.splash(true); }
  clockTick() { this._tone(1560, { type: 'sine', dur: 0.3, gain: 0.06 }); this.drip(); }
  questDone() { [659.25, 783.99, 987.77].forEach((f, i) => this._tone(f, { type: 'triangle', dur: 0.4, gain: 0.09, delay: i * 0.11 })); }
  telegraphCue(kind) {
    // documented audio tells: 吸氣聲 / 尾巴拍水預備 / 壩體裂聲 / 抽水聲
    if (kind === 'baren_tail_wave') { this._noise({ dur: 0.7, gain: 0.05, filterFreq: 600, type: 'lowpass' }); this._tone(98, { dur: 0.8, gain: 0.1, slideTo: 65 }); }
    else if (kind === 'baren_log_sweep') { this._noise({ dur: 0.5, gain: 0.09, filterFreq: 380, type: 'lowpass' }); }
    else if (kind === 'baren_dive_charge') { this.splash(false); }
    else if (kind === 'baren_dam_breach') { for (let i = 0; i < 4; i++) this._noise({ dur: 0.16, gain: 0.12, filterFreq: 500 + i * 180, delay: i * 0.3 }); }
    else if (kind === 'baren_final_slam') { this._noise({ dur: 1.9, gain: 0.07, filterFreq: 1400, slideTo: undefined }); this._tone(196, { dur: 1.9, gain: 0.06, slideTo: 392 }); }
  }
  switchCue() { this._tone(1046.5, { type: 'triangle', dur: 0.18, gain: 0.09 }); this._tone(1568, { type: 'triangle', dur: 0.24, gain: 0.07, delay: 0.07 }); }
  laFanfare() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this._tone(f, { type: 'triangle', dur: 0.7, gain: 0.11, delay: i * 0.14 })); }

  // ---- Boss BGM〈閘守巨獺〉126 BPM E minor (audio.md §3) ----
  startBossMusic(phase = 1) {
    if (!this.ensure() || this.bossTimer) { this.bossPhase = phase; return; }
    this.bossPhase = phase;
    const beatMs = 60000 / 126;
    let step = 0;
    const bassLine = [82.41, 82.41, 98.0, 82.41, 73.42, 73.42, 87.31, 98.0]; // E2 E2 G2 E2 D2 D2 F2 G2
    const tick = () => {
      if (!this.ctx) return;
      const p = this.bossPhase;
      if (p > 0) {
        // low drum = tail slap on water
        if (step % 2 === 0) this._tone(64, { type: 'sine', dur: 0.32, gain: 0.22, slideTo: 40 });
        if (p >= 2 && step % 2 === 1) this._noise({ dur: 0.06, gain: 0.05, filterFreq: 3600 }); // crab shaker layer
        if (p >= 2 && step % 4 === 2) this._noise({ dur: 0.09, gain: 0.08, filterFreq: 900, q: 4 }); // wood knock (dam repair)
        // string syncopation (saw, quiet)
        this._tone(bassLine[step % 8] * 2, { type: 'sawtooth', dur: 0.2, gain: 0.028 });
        if (p >= 3 && step % 8 === 6) this._tone(659.25, { type: 'triangle', dur: 0.3, gain: 0.05 });
      }
      step++;
      this.bossTimer = setTimeout(tick, beatMs / 2);
    };
    tick();
  }

  setBossPhase(phase) { this.bossPhase = phase; } // 0 = music drops out (final slam telegraph)
  stopBossMusic() { if (this.bossTimer) clearTimeout(this.bossTimer); this.bossTimer = null; this.bossPhase = 0; }
}
