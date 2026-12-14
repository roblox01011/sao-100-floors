/**
 * SAO 100 Floors — Floor 021 town/field soundscape (WebAudio, synthesized).
 * Town theme〈橋洞下的晚飯〉: 78 BPM, 3/4, G major (memorial-wall passage in
 * E minor), water-clock drips as rhythm — per floors/floor-021/audio.md §1-2.
 * Phase variations: fill = bright waterwheel rhythm, release = flowing
 * water pushes the melody, ebb = sparse plucks, still = near silence.
 */
import { Floor021Audio } from './audio-engine.js';

export class Floor021WorldAudio extends Floor021Audio {
  constructor() {
    super();
    this.townTimer = null;
    this.phaseId = 'fill';
    this.nearWall = false;
    this.flowNode = null;
  }

  setPhase(phaseId) { this.phaseId = phaseId; }
  setNearWall(v) { this.nearWall = v; }

  _pluck(freq, gain = 0.07, dur = 0.9) {
    this._tone(freq, { type: 'triangle', dur, gain });
    this._tone(freq * 2, { type: 'sine', dur: dur * 0.5, gain: gain * 0.35 });
  }

  startTownMusic() {
    if (!this.ensure() || this.townTimer) return;
    const beatMs = 60000 / 78; // 78 BPM, 3/4
    // G major hearth motif (original); E minor variant near the memorial wall
    const gMajor = [392.0, 493.88, 587.33, 493.88, 440.0, 392.0, 329.63, 392.0, 293.66, 392.0, 440.0, 493.88];
    const eMinor = [329.63, 392.0, 493.88, 392.0, 369.99, 329.63, 246.94, 329.63, 293.66, 329.63, 369.99, 392.0];
    let step = 0;
    const tick = () => {
      if (!this.ctx) return;
      const phase = this.phaseId;
      const melody = this.nearWall ? eMinor : gMajor;
      const density = phase === 'still' ? 0.18 : phase === 'ebb' ? 0.45 : 0.9;
      if (Math.random() < density) this._pluck(melody[step % melody.length], phase === 'still' ? 0.035 : 0.065);
      if (step % 3 === 0) this._pluck((this.nearWall ? 164.81 : 196.0), 0.05, 1.6); // bass root each bar
      if (phase === 'fill' && step % 3 === 1) this._noise({ dur: 0.08, gain: 0.03, filterFreq: 1000, q: 3 }); // waterwheel
      if (phase === 'release') this._noise({ dur: 0.5, gain: 0.028, filterFreq: 700, type: 'lowpass' }); // flowing channel
      if (step % 12 === 0) this.clockTick(); // water-clock tick marks the loop point
      else if (Math.random() < 0.35) this.drip();
      step++;
      this.townTimer = setTimeout(tick, beatMs);
    };
    tick();
  }

  stopTownMusic() {
    if (this.townTimer) clearTimeout(this.townTimer);
    this.townTimer = null;
  }
}
