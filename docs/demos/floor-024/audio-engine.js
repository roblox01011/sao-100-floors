/**
 * Floor 024 audio engine entry (boss hall). Shares the world soundscape
 * implementation; boss mode adds pizzicato crab-leg strings at 120 BPM
 * (132 BPM in phase 3) and the anchor-chain telegraph scrape, per
 * floors/floor-024/audio.md. Original WebAudio synthesis, no official OST.
 */
import { Floor024Audio } from './world-audio.js';

export class Floor024BossAudio extends Floor024Audio {
  startBoss() { if (this.ensure()) this.setMode('boss'); }
  setPhase(phase) { this.setMode(phase >= 3 ? 'boss3' : 'boss'); }
  cleared() { this.setMode('town'); this.questDone(); } // bgm-boss-cleared
}
export { Floor024Audio };
