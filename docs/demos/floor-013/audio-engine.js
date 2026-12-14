/**
 * Floor 013 original WebAudio soundscape (no official OST / no audio files).
 * Spec: floors/floor-013/audio.md — town〈水道邊的窯火〉92 BPM D major,
 * field vent-rotation variation + near-silence in the silent period,
 * boss〈熔渣射手〉132 BPM D minor, two-note warning motif, music dropout
 * before the final blast. AI-assisted, curator @roblox01011.
 */
export class Floor013Audio {
  constructor() { this.ctx = null; this.master = null; this.enabled = true; this.mode = 'town'; this.timer = null; this.step = 0; }
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return true; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = this.enabled ? 0.5 : 0;
      this.master.connect(this.ctx.destination);
      this._ambience(); this._scheduler();
      return true;
    } catch { return false; }
  }
  setEnabled(on) { this.enabled = on; if (this.master) this.master.gain.value = on ? 0.5 : 0; }
  setMode(mode) { this.mode = mode; } // town | field | silent | boss | dropout
  _noiseBuffer() {
    const c = this.ctx, b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  _ambience() { // wind + cooling-channel water + distant vent hiss (filtered noise)
    const c = this.ctx, src = c.createBufferSource(); src.buffer = this._noiseBuffer(); src.loop = true;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
    const g = c.createGain(); g.gain.value = 0.05;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.07;
    const lfoG = c.createGain(); lfoG.gain.value = 160;
    lfo.connect(lfoG).connect(lp.frequency);
    src.connect(lp).connect(g).connect(this.master); src.start(); lfo.start();
    this.ambGain = g;
  }
  _tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slideTo = null) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + when;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  }
  _scheduler() { // lightweight step sequencer; silent/dropout = near silence
    const tick = () => {
      if (!this.ctx) return;
      const boss = this.mode === 'boss';
      const bpm = boss ? 132 : 92, spb = 60 / bpm / 2; // eighth notes
      if (this.mode !== 'silent' && this.mode !== 'dropout') {
        const s = this.step % 16;
        if (boss) { // D minor driving: D F A / warning-ish pulse
          const bass = [73.4, 73.4, 87.3, 73.4, 98, 73.4, 87.3, 110][s % 8];
          if (s % 2 === 0) this._tone(bass, spb * 1.6, 'triangle', 0.16);
          if (s % 4 === 2) this._tone(146.8, spb, 'sawtooth', 0.035);
        } else { // D major fingerstyle-ish pluck + hand drum
          const notes = [293.7, 370, 440, 587.3, 440, 370, 329.6, 293.7];
          if (s % 2 === 0) this._tone(notes[(s / 2) % 8], spb * 2.2, 'triangle', this.mode === 'field' ? 0.05 : 0.09);
          if (s % 8 === 4) this._tone(196, 0.18, 'sine', 0.10); // hand drum
        }
      }
      if (this.ambGain) this.ambGain.gain.value = this.mode === 'silent' ? 0.012 : this.mode === 'dropout' ? 0.004 : 0.05;
      this.step++;
      this.timer = setTimeout(tick, spb * 1000);
    };
    tick();
  }
  // SFX
  slash() { this._tone(880, 0.14, 'sawtooth', 0.05, 0, 220); }
  hit() { this._tone(140, 0.12, 'square', 0.10, 0, 70); }
  hurt() { this._tone(220, 0.2, 'sawtooth', 0.09, 0, 110); }
  quest() { [587.3, 739.99, 880].forEach((f, i) => this._tone(f, 0.35, 'sine', 0.10, i * 0.11)); }
  coin() { this._tone(1318, 0.12, 'sine', 0.08); this._tone(1760, 0.2, 'sine', 0.07, 0.07); }
  vent() { this._tone(180, 0.7, 'sine', 0.05, 0, 420); }
  gate() { this._tone(90, 0.6, 'triangle', 0.14, 0, 60); this._tone(523, 0.3, 'sine', 0.05, 0.25); }
  warning() { this._tone(466.2, 0.16, 'square', 0.07); this._tone(466.2, 0.22, 'square', 0.07, 0.2); } // two-note motif
  inhale() { this._tone(110, 1.6, 'sine', 0.09, 0, 330); }
  blast() { this._tone(65, 1.1, 'sawtooth', 0.20, 0, 32); this._tone(392, 0.5, 'square', 0.06, 0, 98); }
  threeNotes() { [392, 587.3, 493.9].forEach((f, i) => this._tone(f, 0.4, 'sine', 0.07, i * 0.28)); } // F012 echo
}
