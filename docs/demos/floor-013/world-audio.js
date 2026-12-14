/**
 * Floor 013 world-audio mapping: geothermal cycle / zone -> audio-engine
 * mode (audio.md: rotation = vent-order drum pulse, silent = near silence,
 * town = 〈水道邊的窯火〉). AI-assisted, curator @roblox01011.
 */
import { Floor013Audio } from './audio-engine.js';

export class Floor013WorldAudio {
  constructor() { this.engine = new Floor013Audio(); this.lastVent = -1; }
  start() { this.engine.ensure(); }
  setEnabled(on) { this.engine.setEnabled(on); }
  update({ phaseId, zone, ventIndex }) {
    if (phaseId === 'silent') this.engine.setMode('silent');
    else if (zone === 'ashkiln' || zone === 'sieve' || zone === 'station') this.engine.setMode('town');
    else this.engine.setMode('field');
    if (phaseId === 'rotation' && ventIndex !== this.lastVent) {
      this.lastVent = ventIndex; this.engine.vent();
    }
  }
  sfx(name) { if (this.engine[name]) this.engine[name](); }
}
