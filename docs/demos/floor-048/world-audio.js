/**
* Floor 048 original WebAudio soundscapeper floors/floor-048/audio.md:
* town theme《琳達斯的水車》84 BPM 6/8 D major, waterwheel creak + hammer/loom
* rhythm layers mixed by district & water schedule; boss《水閘騎士》132 BPM D minor.
* No official OST. AI-assisted.
*/
export class WorldAudio {
constructor() { this.ctx = null; this.mode = 'town'; this.district = 'balanced'; this.period = 'morning'; this.step = 0; this.nextT = 0;}
ensure() {
if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return;}
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return;
this.ctx = new AC();
this.master = this.ctx.createGain(); this.master.gain.value = 0.5; this.master.connect(this.ctx.destination);
// canal water bed: filtered noise
const len = this.ctx.sampleRate * 2, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
const d = buf.getChannelData(0); let last = 0;
for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2;}
this.noiseBuf = buf;
const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
this.waterGain = this.ctx.createGain(); this.waterGain.gain.value = 0.16;
src.connect(lp).connect(this.waterGain).connect(this.master); src.start();
this.nextT = this.ctx.currentTime + 0.1;
this.timer = setInterval(() => this._schedule(), 90);
}
setMode(mode) { this.mode = mode;}
setDistrict(district, period) { this.district = district; this.period = period;}
_tone(freq, t0, dur, type = 'sine', gain = 0.12) {
const o = this.ctx.createOscillator(), g = this.ctx.createGain();
o.type = type; o.frequency.value = freq;
g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
o.connect(g).connect(this.master); o.start(t0); o.stop(t0 + dur + 0.05);
}
_noise(t0, dur, freq, gain, q = 1) {
const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf;
s.playbackRate.value = 0.7 + Math.random() * 0.6;
const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
const g = this.ctx.createGain();
g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
s.connect(f).connect(g).connect(this.master); s.start(t0, Math.random()); s.stop(t0 + dur + 0.05);
}
_schedule() {
if (!this.ctx) return;
const boss = this.mode === 'boss';
const bpm = boss? 132: this.mode === 'field'? 72: 84;
const spb = 60 / bpm / 2; // eighth notes, 6/8 town feel
while (this.nextT < this.ctx.currentTime + 0.28) {
const t0 = this.nextT, s = this.step % 12;
// D-major town motif (original) / D-minor boss drive
const town = [293.66, 0, 369.99, 440, 0, 369.99, 329.63, 0, 293.66, 246.94, 0, 220];
const bossLine = [146.83, 146.83, 174.61, 146.83, 220, 146.83, 146.83, 196, 174.61, 146.83, 130.81, 146.83];
const note = (boss? bossLine: town)[s];
if (note) this._tone(note, t0, boss? 0.22: 0.7, boss? 'sawtooth': 'triangle', boss? 0.05: 0.07);
if (!boss && s % 6 === 0) this._tone(146.83, t0, 1.4, 'sine', 0.06); // cello-ish root
// rhythm layers: south hammer / north loom, weighted by water schedule
const southW = this.period === 'noon'? 1: this.period === 'dusk'? 0.6: 0.35;
const northW = this.period === 'morning'? 1: this.period === 'dusk'? 0.6: 0.35;
if (s % 3 === 0) this._noise(t0, 0.09, 2400, 0.10 * southW * (this.district === 'north'? 0.4: 1), 6); // anvil strike
if (s % 2 === 1) this._noise(t0, 0.06, 900, 0.05 * northW * (this.district === 'south'? 0.4: 1), 2); // loom shuttle
if (s === 0) this._noise(t0, 0.5, 380, 0.05, 3); // waterwheel creak swell
if (boss && s % 6 === 0) this._tone(73.42, t0, 0.5, 'sine', 0.16); // wheel pulse
this.step++; this.nextT += spb;
}
}
bell() { if (this.ctx) { const t0 = this.ctx.currentTime; this._tone(587.33, t0, 1.6, 'sine', 0.14); this._tone(880, t0, 1.1, 'sine', 0.05);}} // gate bell = water-change warning
chime(ok = true) { if (this.ctx) { const t0 = this.ctx.currentTime; this._tone(ok? 880: 220, t0, 0.35, 'sine', 0.1); if (ok) this._tone(1318.5, t0 + 0.09, 0.4, 'sine', 0.08);}}
hit() { if (this.ctx) this._noise(this.ctx.currentTime, 0.12, 1600, 0.16, 4);}
shatter() { if (this.ctx) { const t0 = this.ctx.currentTime; for (let i = 0; i < 6; i++) this._tone(1200 + Math.random() * 1600, t0 + i * 0.03, 0.3, 'triangle', 0.06);}}
splash() { if (this.ctx) this._noise(this.ctx.currentTime, 0.4, 700, 0.18, 1);}
}
