// Floor 26 playable demo logic (original floor; canon has no Floor 26 town/boss) (world + boss modes).
// Save: localStorage sao_player_id (shared login) + sao_f026_save {flags, quest, col}.
import * as THREE from 'three';
import { FLOOR, SKILL, BOSS, NPCS, MONSTERS, QUEST } from './world-data.js';
import { buildWorld, buildBossArena, makeFigure, makeButterfly } from './world-assets.js';
import { WorldEngine } from './world-engine.js';
import { WorldAudio } from './world-audio.js';
import { loadSharedGlb } from '../floor-015/shared-rig-loader.js'; // wraps floor-001 glb-rig-loader, zero duplicate binaries

const $ = (id) => document.getElementById(id);
const lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'zh';
const T = (zh, en) => (lang === 'en' ? en : zh);

export function loadSave() {
  try { return JSON.parse(localStorage.getItem('sao_f026_save')) || {}; } catch { return {}; }
}
export function storeSave(s) { try { localStorage.setItem('sao_f026_save', JSON.stringify(s)); } catch {} }

export class Game {
  constructor(mode) {
    this.mode = mode; // 'world' | 'boss'
    this.engine = new WorldEngine($('world-canvas'));
    this.audio = new WorldAudio();
    this.save = Object.assign({ flags: {}, quest: 'available', col: 0 }, loadSave());
    this.playerId = localStorage.getItem('sao_player_id') || 'KIRITO';
    this.hp = FLOOR.hpMax[40]; this.hpMax = this.hp; this.level = 40;
    this.keys = {}; this.yaw = Math.PI; this.pitch = 0.32; this.overview = false;
    this.pos = new THREE.Vector3(0, 0, 14);
    this.cooldownUntil = 0; this.switchUntil = 0; this.companionAtkAt = 0;
    this.monsters = []; this.npcObjs = []; this.talkIdx = {};
    this.questState = this.save.quest || 'available';
    this.build();
    this.bindInput();
    this.hud();
    this.say(T('誓鐘鎮：敲鐘之前，先核對名冊、情報與退路。WASD 移動、拖曳視角、E 對話/互動、J 劍技《核對斬》、Q Switch、V 俯瞰。找艾爾莎接《名冊牆上的空位》。',
               'Oathbell Town: verify roster, intel and retreat route before the bell. WASD, drag, E talk, J skill, Q Switch, V overview.'));
    this.loop = this.loop.bind(this); this.last = performance.now();
    requestAnimationFrame(this.loop);
    setInterval(() => { const f = $('fps'); if (f) f.textContent = this.engine.fps + ' FPS'; }, 500);
  }

  build() {
    const s = this.engine.scene;
    if (this.mode === 'world') {
      const w = buildWorld(s); this.pollen = w.pollen; this.whiteStone = w.whiteStone;
      // player: try shared GLB (zero duplicate binary), fallback procedural figure
      this.player = makeFigure(0x3a4a6a); this.player.position.copy(this.pos); s.add(this.player);
      loadSharedGlb('player_swordsman.glb', { targetHeight: 1.72, role: 'player' })
        .then((m) => { if (m) { m.position.copy(this.pos); s.remove(this.player); this.player = m; s.add(m); } })
        .catch(() => {});
      NPCS.forEach((n) => {
        const o = makeFigure(n.color); o.position.set(n.pos[0], 0, n.pos[2]); s.add(o);
        this.npcObjs.push({ data: n, obj: o });
      });
      // Seren companion follows during escort
      const spots = [[-6, 44], [7, 52], [-4, 60], [16, -40], [30, -44]];
      spots.forEach((p, i) => {
        const def = MONSTERS[i % MONSTERS.length];
        const o = makeFigure(def.color, 1.3); o.scale.setScalar(1.4);
        o.position.set(p[0], 0, p[1]); s.add(o);
        this.monsters.push({ def, obj: o, hp: def.hp, alive: true, atkAt: 0 });
      });
    } else {
      buildBossArena(s);
      this.pos.set(0, 0, 20);
      this.player = makeFigure(0x3a4a6a); this.player.position.copy(this.pos); s.add(this.player);
      this.companion = makeFigure(0xe88ca0); // Kaito companion this.companion.position.set(3, 0, 20); s.add(this.companion);
      this.bossObj = makeButterfly(); this.bossObj.position.set(0, 7, -10); s.add(this.bossObj);
      this.bossHpMax = 5 * 62000; // 5 bars x ~62,000 (README table), solo-demo scaled in hitBoss this.bossHp = this.bossHpMax; // 5 bars (boss.md)
      this.bossMoveAt = performance.now() + 3500; this.telegraph = null;
      this.bossHud();
    }
  }

  bindInput() {
    addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (e.code === 'KeyV') this.overview = !this.overview;
      if (e.code === 'KeyE') this.interact();
      if (e.code === 'KeyJ') this.swordSkill();
      if (e.code === 'KeyQ') this.doSwitch();
      if (e.code === 'KeyM') this.say(T('音效：', 'Audio: ') + (this.audio.toggle() ? 'ON' : 'OFF'));
    });
    addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    let drag = null;
    const cv = $('world-canvas');
    cv.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; this.audio.start(); });
    addEventListener('pointermove', (e) => {
      if (!drag) return;
      this.yaw -= (e.clientX - drag[0]) * 0.005;
      this.pitch = Math.max(0.05, Math.min(1.2, this.pitch + (e.clientY - drag[1]) * 0.004));
      drag = [e.clientX, e.clientY];
    });
    addEventListener('pointerup', () => { drag = null; });
    // touch joystick
    const joy = $('joystick'), knob = $('joy-knob'); this.joyVec = [0, 0];
    if (joy) {
      let id = null;
      joy.addEventListener('pointerdown', (e) => { id = e.pointerId; joy.setPointerCapture(id); });
      joy.addEventListener('pointermove', (e) => {
        if (e.pointerId !== id) return;
        const r = joy.getBoundingClientRect();
        let dx = (e.clientX - r.left - r.width / 2) / (r.width / 2);
        let dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
        const len = Math.hypot(dx, dy); if (len > 1) { dx /= len; dy /= len; }
        this.joyVec = [dx, dy];
        if (knob) knob.style.transform = `translate(${dx * 26}px,${dy * 26}px)`;
      });
      const end = () => { id = null; this.joyVec = [0, 0]; if (knob) knob.style.transform = ''; };
      joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);
    }
    document.querySelectorAll('[data-quality]').forEach((b) =>
      b.addEventListener('click', () => { this.engine.setQuality(b.dataset.quality); this.say(T('畫質：', 'Quality: ') + b.dataset.quality); }));
    const atk = $('btn-attack'); if (atk) atk.addEventListener('click', () => this.swordSkill());
    const act = $('btn-interact'); if (act) act.addEventListener('click', () => this.interact());
  }

  say(text) { const el = $('dialogue'); if (el) el.textContent = text; }
  hud() {
    const el = $('hud-status'); if (!el) return;
    el.textContent = `${this.playerId} Lv.${this.level} HP ${Math.max(0, Math.round(this.hp))}/${this.hpMax} Col ${this.save.col} | ` +
      T('任務《名冊牆上的空位》：', 'Quest: ') + this.questState;
    const bar = $('hp-fill'); if (bar) bar.style.width = Math.max(0, this.hp / this.hpMax * 100) + '%';
  }
  bossHud() {
    const el = $('boss-bars'); if (!el) return;
    const bars = Math.ceil(this.bossHp / 62000);
    el.textContent = `${T(BOSS.nameZh, BOSS.nameEn)} ${'▰'.repeat(Math.max(0, bars))}${'▱'.repeat(5 - Math.max(0, bars))} ` +
      `${Math.max(0, Math.round(this.bossHp / this.bossHpMax * 100))}%`;
  }
  setFlag(f) { this.save.flags[f] = true; this.save.quest = this.questState; storeSave(this.save); }

  nearestNpc() {
    let best = null, bd = 4.5;
    this.npcObjs.forEach((n) => { const d = n.obj.position.distanceTo(this.pos); if (d < bd) { bd = d; best = n; } });
    return best;
  }

  interact() {
    if (this.mode === 'boss') return;
    // roster wall (Yuna) -> info verified (Bram) -> bell (Elsa)
    if (this.questState === 'escorting' && this.pos.distanceTo(new THREE.Vector3(-8, 0, 6)) < 6) {
      this.questState = 'roster_checked'; this.save.quest = 'roster_checked'; storeSave(this.save);
      this.say(T('尤娜唸出名冊牆每個名字，空位留給未歸者。名冊核對完成——去情報驗證所找布拉姆（東側）。',
                 'Yuna reads every name on the roster wall. Now verify intel with Bram (east).'));
      this.audio.blip(880, 0.3); this.hud(); return;
    }
    if (this.questState === 'roster_checked' && this.pos.distanceTo(new THREE.Vector3(12, 0, -6)) < 6) {
      this.questState = 'info_verified'; this.save.quest = 'info_verified'; storeSave(this.save);
      this.say(T('布拉姆：「目擊、轉述、傳聞——分清楚了。歸途之門是傳聞級，永夜石城也是。」情報驗證完成，回廣場找艾爾莎敲鐘。',
                 'Bram verifies intel tiers. Return to Elsa at the plaza to ring the bell.'));
      this.audio.blip(990, 0.3); this.hud(); return;
    }
    if (this.questState === 'info_verified' && this.pos.distanceTo(new THREE.Vector3(4, 0, 2)) < 6) {
      this.questState = 'completed';
      this.setFlag('flag_f026_oathbell_rung'); this.setFlag('flag_f026_roster_wall_updated');
      this.setFlag('flag_f026_info_tier_system_adopted'); this.setFlag('flag_f026_night_city_rumor_to_f027');
      this.setFlag('flag_f026_caravan_seed_to_f027');
      this.save.col += 1500; storeSave(this.save);
      this.say(T('誓鐘敲響三下。任務《名冊牆上的空位》完成：信任不是喊出來的，是核對出來的。+1500 Col，27 層傳聞 flag 已寫入。',
                 'The oath bell rings thrice. Quest complete. +1500 Col. Floor 27 rumor flags saved.'));
      this.audio.blip(660, 0.6); this.hud(); return;
    }
    if (this.pos.distanceTo(new THREE.Vector3(42, 0, -49)) < 7) {
      location.href = 'boss.html' + (lang === 'en' ? '?lang=en' : ''); return;
    }
    const n = this.nearestNpc();
    if (!n) { this.say(T('附近沒有可互動對象。', 'Nothing to interact with nearby.')); return; }
    const d = n.data;
    if (d.quest === 'oathbell-roster' && this.questState === 'available') {
      this.questState = 'escorting'; this.save.quest = 'escorting'; storeSave(this.save);
      this.say(T('艾爾莎・守鐘人：「敲鐘之前，先核對。」去名冊牆找尤娜（西側），再到情報驗證所找布拉姆。',
                 'Elsa: "Verify before the bell." See Yuna at the roster wall, then Bram.'));
      this.hud(); return;
    }
    const idx = (this.talkIdx[d.id] = ((this.talkIdx[d.id] || 0) + 1) % d.lines.length);
    this.say(`${T(d.zh, d.en)}（${d.roleZh}）：「${d.lines[idx]}」［${d.boundaryZh}］`);
    this.audio.blip(740, 0.08);
  }

  swordSkill() {
    const now = performance.now();
    if (now < this.cooldownUntil) return;
    this.audio.start();
    // frame data: pre 420ms -> hit -> post 900ms (450 on weakpoint)
    this.cooldownUntil = now + SKILL.preMs + SKILL.postMs;
    this.say(T(`劍技《${SKILL.nameZh}》`, `Skill: ${SKILL.nameEn}`) + ` (${SKILL.id}, rapier, 1 hit)`);
    setTimeout(() => {
      this.audio.blip(1560, 0.15);
      if (this.mode === 'boss') this.hitBoss(); else this.hitMonster();
    }, SKILL.hitAtMs);
  }

  hitMonster() {
    let best = null, bd = 5;
    this.monsters.forEach((m) => { if (m.alive) { const d = m.obj.position.distanceTo(this.pos); if (d < bd) { bd = d; best = m; } } });
    if (!best) { this.say(T('劍技揮空。靠近怪物再出招。', 'Skill missed. Get closer.')); return; }
    const dmg = Math.round(900 * SKILL.damageMult);
    best.hp -= dmg;
    this.say(T(`${best.def.zh} 受到 ${dmg} 傷害`, `${best.def.en} takes ${dmg}`));
    if (best.hp <= 0) {
      best.alive = false; best.obj.visible = false; this.save.col += best.def.col; storeSave(this.save);
      this.say(T(`${best.def.zh} 化作多邊形碎片。+${best.def.col} Col`, `${best.def.en} shatters. +${best.def.col} Col`));
    }
    this.hud();
  }

  hitBoss() {
    if (this.bossHp <= 0) return;
    const weak = this.telegraph && this.telegraph.weakWindow;
    const dmg = Math.round(9000 * SKILL.damageMult * (weak ? 1.8 : 1)); // solo-demo scaling vs 5x62,000 raid HP
    this.bossHp -= dmg;
    if (weak) this.cooldownUntil = performance.now() + SKILL.postWeakMs;
    this.say(T(`《核對斬》命中${weak ? '雙首弱點' : ''}：${dmg}`, `Oath-Check Slash${weak ? ' weakpoint' : ''}: ${dmg}`));
    this.bossHud();
    if (this.bossHp <= 0) {
      this.bossObj.visible = false;
      this.setFlag('flag_f026_boss_cleared');
      this.say(T(`雙首誓約者・奧思貝爾化作多邊形碎片！LA 獎勵《${BOSS.laZh}》入手。通往 27 層的樓梯開啟。`,
                 `Oathbell shatters! LA bonus: ${BOSS.laEn}. Stairs to Floor 27 open.`));
    }
  }

  doSwitch() {
    const now = performance.now();
    if (now < this.switchUntil) return;
    this.switchUntil = now + 4000;
    this.say(T('Switch！海翔切入承接仇恨，雙首硬直——現在斬！', 'Switch! Kaito takes aggro; twin heads staggered.'));
    if (this.mode === 'boss' && this.telegraph) this.telegraph.weakWindow = true;
    this.audio.blip(990, 0.12);
  }

  bossTick(now, dt) {
    if (this.bossHp <= 0) return;
    const t = now / 1000;
    this.bossObj.position.y = 7 + Math.sin(t * 1.4) * 1.2;
    this.bossObj.position.x = Math.sin(t * 0.35) * 10;
    this.bossObj.lookAt(this.pos.x, 7, this.pos.z);
    this.bossObj.userData.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(t * 9) * 0.55; });
    const pct = this.bossHp / this.bossHpMax * 100;
    const phase = pct > 60 ? 1 : pct > 25 ? 2 : 3;
    if (!this.telegraph && now >= this.bossMoveAt) {
      const moves = phase === 1 ? BOSS.moves.slice(0, 2) : BOSS.moves;
      const mv = moves[Math.floor(Math.random() * moves.length)];
      this.telegraph = { mv, until: now + mv.telegraphS * 1000, weakWindow: false };
      this.say(T(`⚠ ${mv.zh} 前搖 ${mv.telegraphS}s——離開危區或 Q Switch！`,
                 `⚠ ${mv.id} telegraph ${mv.telegraphS}s — move or Switch (Q)!`));
      const dz = $('danger'); if (dz) dz.style.opacity = '1';
    }
    if (this.telegraph && now >= this.telegraph.until) {
      const mv = this.telegraph.mv;
      const dist = this.pos.distanceTo(new THREE.Vector3(this.bossObj.position.x, 0, this.bossObj.position.z));
      const hit = mv.id === 'oathbell_shockwave' ? true : dist < 14;
      if (hit && !this.telegraph.weakWindow) {
        const dmg = Math.round(this.hpMax * (mv.pctAll ?? mv.pctNonTank ?? 0.2));
        this.hp -= dmg; this.say(T(`${mv.zh} 命中：-${dmg} HP`, `${mv.id} hits: -${dmg} HP`));
        if (this.hp <= 0) { this.hp = this.hpMax; this.pos.set(0, 0, 20); this.say(T('HP 歸零——在 Boss 房入口重整（demo 安全模式）。', 'Downed — regroup at arena entrance (demo safe mode).')); }
      } else this.say(T(`${mv.zh} 落空。雙首硬直，J 斬！`, `${mv.id} missed. Strike now (J)!`));
      if (this.telegraph) this.telegraph.weakWindow = true;
      setTimeout(() => { this.telegraph = null; const dz = $('danger'); if (dz) dz.style.opacity = '0'; }, 1600);
      this.bossMoveAt = now + (phase === 3 ? 2600 : 3800);
      this.hud();
    }
    // companion auto-attack
    if (now > this.companionAtkAt) {
      this.companionAtkAt = now + 2400;
      this.bossHp -= 4000; this.bossHud();
      if (this.bossHp <= 0) this.hitBoss();
    }
    this.companion.position.set(this.pos.x + 3, 0, this.pos.z + 1);
  }

  loop(now) {
    requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
    const speed = (this.keys.ShiftLeft || this.keys.ShiftRight) ? 13 : 7;
    let mx = 0, mz = 0;
    if (this.keys.KeyW || this.keys.ArrowUp) mz -= 1;
    if (this.keys.KeyS || this.keys.ArrowDown) mz += 1;
    if (this.keys.KeyA || this.keys.ArrowLeft) mx -= 1;
    if (this.keys.KeyD || this.keys.ArrowRight) mx += 1;
    mx += this.joyVec[0]; mz += this.joyVec[1];
    const len = Math.hypot(mx, mz);
    if (len > 0.01) {
      const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
      this.pos.x += ((mx * cos - mz * sin) / Math.max(1, len)) * speed * dt;
      this.pos.z += ((mx * sin + mz * cos) / Math.max(1, len)) * speed * dt;
      const lim = this.mode === 'boss' ? 24 : 108;
      const d = Math.hypot(this.pos.x, this.pos.z);
      if (d > lim) { this.pos.x *= lim / d; this.pos.z *= lim / d; }
    }
    this.player.position.copy(this.pos);
    this.player.rotation.y = this.yaw + Math.PI;
    // Kaito follows once quest completed (recruitable companion per README)
    if (this.mode === 'world' && this.questState === 'completed') {
      const kaito = this.npcObjs[3].obj;
      const target = new THREE.Vector3(this.pos.x - 2, 0, this.pos.z + 2);
      kaito.position.lerp(target, Math.min(1, dt * 2.2));
    }
    // monsters chase/attack in field
    if (this.mode === 'world') this.monsters.forEach((m) => {
      if (!m.alive) return;
      const d = m.obj.position.distanceTo(this.pos);
      if (d < 16 && d > 2.2) m.obj.position.lerp(this.pos, dt * 0.55);
      if (d <= 2.4 && now > m.atkAt) {
        m.atkAt = now + 1600; this.hp -= m.def.atk;
        this.say(T(`${m.def.zh} 攻擊：-${m.def.atk} HP`, `${m.def.en} attacks: -${m.def.atk} HP`));
        if (this.hp <= 0) { this.hp = this.hpMax; this.pos.set(0, 0, 14); this.say(T('在誓鐘廣場醒來（demo 安全模式）。', 'You wake in Oathbell plaza (demo safe mode).')); }
        this.hud();
      }
    });
    if (this.mode === 'boss') this.bossTick(now, dt);
    if (this.pollen) this.pollen.rotation.y += dt * 0.01;
    // camera
    const cam = this.engine.camera;
    if (this.overview) { cam.position.set(this.pos.x, 70, this.pos.z + 55); cam.lookAt(this.pos.x, 0, this.pos.z); }
    else {
      const dist = 13;
      cam.position.set(
        this.pos.x + Math.sin(this.yaw) * Math.cos(this.pitch) * dist,
        2.2 + Math.sin(this.pitch) * dist,
        this.pos.z + Math.cos(this.yaw) * Math.cos(this.pitch) * dist);
      cam.lookAt(this.pos.x, 2, this.pos.z);
    }
    const zoneEl = $('zone-name');
    if (zoneEl && this.mode === 'world') {
      const z = this.pos.z > 66 ? T('黑石丘陵（field）', 'Blackrock Hills (field)')
        : this.pos.z > 24 ? T('會議原野（field）', 'Council Plain (field)')
        : this.pos.x < -24 && this.pos.z > 30 ? T('傳聞之門遺跡（labyrinth）', 'Rumored Gate Ruins (labyrinth)')
        : this.pos.x > 28 && this.pos.z < -36 ? T('黑石迷宮塔（labyrinth）E 進 Boss 廳', 'Blackrock Labyrinth — E for boss hall')
        : T('誓鐘鎮（safe_zone）鋼鐵可見度 25%', 'Oathbell Town (safe_zone) steel 25%');
      zoneEl.textContent = z;
    }
    this.engine.render();
  }
}
