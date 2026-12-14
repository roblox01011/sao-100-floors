// Floor 55 playable demo logic (world + boss modes).
// Save: localStorage sao_player_id (shared login) + sao_f055_save {flags, quest, col}.
import * as THREE from 'three';
import { FLOOR, SKILL, BOSS, NPCS, MONSTERS, QUEST } from './world-data.js';
import { buildWorld, buildBossArena, makeFigure, makeBalkan } from './world-assets.js';
import { WorldEngine } from './world-engine.js';
import { WorldAudio } from './world-audio.js';
import { loadSharedGlb } from '../floor-015/shared-rig-loader.js'; // wraps floor-001 glb-rig-loader, zero duplicate binaries

const $ = (id) => document.getElementById(id);
const lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'zh';
const T = (zh, en) => (lang === 'en' ? en : zh);

export function loadSave() {
  try { return JSON.parse(localStorage.getItem('sao_f055_save')) || {}; } catch { return {}; }
}
export function storeSave(s) { try { localStorage.setItem('sao_f055_save', JSON.stringify(s)); } catch {} }

export class Game {
  constructor(mode) {
    this.mode = mode; // 'world' | 'boss'
    this.engine = new WorldEngine($('world-canvas'));
    this.audio = new WorldAudio();
    this.save = Object.assign({ flags: {}, quest: 'available', col: 0 }, loadSave());
    this.playerId = localStorage.getItem('sao_player_id') || 'KIRITO';
    this.hp = 14400; this.hpMax = this.hp; this.level = 74; // design-spec Lv72-76 HP 13969-14857
    this.keys = {}; this.yaw = Math.PI; this.pitch = 0.32; this.overview = false;
    this.pos = new THREE.Vector3(0, 0, 14);
    this.cooldownUntil = 0; this.switchUntil = 0; this.companionAtkAt = 0;
    this.monsters = []; this.npcObjs = []; this.talkIdx = {};
    this.questState = this.save.quest || 'available';
    this.build();
    this.bindInput();
    this.hud();
    this.say(T('格朗札姆：三種天氣，一座要塞。WASD 移動、拖曳視角、E 對話/互動、J 劍技《開閥》、Q Switch、V 俯瞰。',
               'Granzam: three weathers, one fortress. WASD move, drag camera, E talk, J sword skill, Q Switch, V overview.'));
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
      // Tomas companion follows during wyrm quest
      const spots = [[-18, 30], [22, 26], [-58, -48], [40, -30], [52, -42]];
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
      this.companion = makeFigure(0x7fb2d9); this.companion.position.set(3, 0, 20); s.add(this.companion);
      this.bossObj = makeBalkan(); this.bossObj.position.set(0, 0, -10); s.add(this.bossObj);
      this.bossHpMax = 7 * 42000; this.bossHp = this.bossHpMax; // 7 bars (design-spec)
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
      T('任務《白龍巢穴裡沒有礦脈》：', 'Quest: ') + this.questState;
    const bar = $('hp-fill'); if (bar) bar.style.width = Math.max(0, this.hp / this.hpMax * 100) + '%';
  }
  bossHud() {
    const el = $('boss-bars'); if (!el) return;
    const bars = Math.ceil(this.bossHp / 42000);
    el.textContent = `${T(BOSS.nameZh, BOSS.nameEn)} ${'▰'.repeat(Math.max(0, bars))}${'▱'.repeat(7 - Math.max(0, bars))} ` +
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
    // wyrm nest crystal: quest climax
    if (this.pos.distanceTo(new THREE.Vector3(-78, 0, -62)) < 9 && this.questState === 'escorting') {
      this.questState = 'hill_reached';
      this.say(T('西山峰頂水晶柱下，巢穴深洞邊積著水晶鑄塊——原來不是礦脈，是食晶白龍的固體排泄物。取得鑄塊，帶托瑪斯回小村/廣場。',
                 'Crystallite Ingots by the nest pit — no vein, it is the wyrm solid excretion. Return to Tomas/plaza.'));
      this.audio.blip(1320, 0.4); this.hud(); return;
    }
    if (this.pos.distanceTo(new THREE.Vector3(0, 0, 0)) < 8 && this.questState === 'hill_reached') {
      this.questState = 'completed';
      this.setFlag('flag_f055_wyrm_nest_truth_known'); this.setFlag('flag_f055_crystallite_ingot_obtained');
      this.setFlag('flag_f055_caravan_to_f056'); this.setFlag('flag_f055_supply_line_secured');
      this.save.col += 3000; storeSave(this.save);
      this.say(T('任務《白龍巢穴裡沒有礦脈》完成：鑄塊真相已知。+3000 Col，跨層 flag 已寫入（56 層 Pani 商隊）。',
                 'Quest complete. +3000 Col. Cross-floor flags saved.'));
      this.hud(); return;
    }
    if (this.pos.distanceTo(new THREE.Vector3(58, 0, -48)) < 7) {
      location.href = 'boss.html' + (lang === 'en' ? '?lang=en' : ''); return;
    }
    const n = this.nearestNpc();
    if (!n) { this.say(T('附近沒有可互動對象。', 'Nothing to interact with nearby.')); return; }
    const d = n.data;
    if (d.quest === 'white-wyrm' && this.questState === 'available') {
      this.questState = 'escorting'; this.save.quest = 'escorting'; storeSave(this.save);
      this.say(T('托瑪斯・北麓：「先穿好防寒裝備。」任務開始：往西北小村外西山峰頂白龍巢穴（Frozen Bone 出沒）。',
                 'Tomas: head northwest to the White Wyrm nest on West Mountain.'));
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
    this.say(T(`劍技《${SKILL.nameZh}》`, `Skill: ${SKILL.nameEn}`) + ` (${SKILL.id}, one-handed sword, 2 hits)`);
    setTimeout(() => {
      this.audio.blip(1560, 0.15);
      if (this.mode === 'boss') this.hitBoss(); else this.hitMonster();
    }, SKILL.hitAtMs);
  }

  hitMonster() {
    let best = null, bd = 5;
    this.monsters.forEach((m) => { if (m.alive) { const d = m.obj.position.distanceTo(this.pos); if (d < bd) { bd = d; best = m; } } });
    if (!best) { this.say(T('劍技揮空。靠近怪物再出招。', 'Skill missed. Get closer.')); return; }
    const dmg = Math.round(380 * SKILL.damageMult);
    best.hp -= dmg;
    this.say(T(`${best.def.zh} 受到 ${dmg} 傷害（開閥二連）`, `${best.def.en} takes ${dmg} (Open Valve)`));
    if (best.hp <= 0) {
      best.alive = false; best.obj.visible = false; this.save.col += best.def.col; storeSave(this.save);
      this.say(T(`${best.def.zh} 化作多邊形碎片。+${best.def.col} Col`, `${best.def.en} shatters. +${best.def.col} Col`));
    }
    this.hud();
  }

  hitBoss() {
    if (this.bossHp <= 0) return;
    const weak = this.telegraph && this.telegraph.weakWindow;
    const dmg = Math.round(2600 * SKILL.damageMult * (weak ? 1.8 : 1));
    this.bossHp -= dmg;
    if (weak) this.cooldownUntil = performance.now() + SKILL.postWeakMs;
    this.say(T(`《開閥》命中${weak ? '冷卻管弱點' : ''}：${dmg}`, `Open Valve${weak ? ' weakpoint' : ''}: ${dmg}`));
    this.bossHud();
    if (this.bossHp <= 0) {
      this.bossObj.visible = false;
      this.setFlag('flag_f055_boss_cleared');
      this.say(T(`巴爾幹機關停轉、化作多邊形碎片！LA 獎勵《${BOSS.laZh}》入手。第 56 層轉移門開啟（Pani 商隊伏筆）。`,
                 `Balkan shatters! LA bonus: ${BOSS.laEn}. Floor 56 gate opens.`));
    }
  }

  doSwitch() {
    const now = performance.now();
    if (now < this.switchUntil) return;
    this.switchUntil = now + 4000;
    this.say(T('Switch！隊友切入承接仇恨，膝部冷卻管暴露——現在開閥。', 'Switch! Companion takes aggro; cooling pipes exposed.'));
    if (this.mode === 'boss' && this.telegraph) this.telegraph.weakWindow = true;
    this.audio.blip(990, 0.12);
  }

  bossTick(now, dt) {
    if (this.bossHp <= 0) return;
    const t = now / 1000;
    this.bossObj.position.y = 0; // rail-mounted forge base
    this.bossObj.position.x = Math.sin(t * 0.35) * 10;
    this.bossObj.lookAt(this.pos.x, 0, this.pos.z);
    (this.bossObj.userData.wings||[]).forEach((w,i)=>{ w.rotation.y = Math.sin(t*2+i)*0.3; });
    const pct = this.bossHp / this.bossHpMax * 100;
    const phase = pct > 65 ? 1 : pct > 30 ? 2 : 3; // boss.md phases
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
      const hit = mv.id === 'heat_pressure_wave' ? true : dist < 14;
      if (hit && !this.telegraph.weakWindow) {
        const dmg = Math.round(this.hpMax * (mv.pctAll ?? mv.pctNonTank ?? 0.2));
        this.hp -= dmg; this.say(T(`${mv.zh} 命中：-${dmg} HP`, `${mv.id} hits: -${dmg} HP`));
        if (this.hp <= 0) { this.hp = this.hpMax; this.pos.set(0, 0, 20); this.say(T('HP 歸零——在 Boss 房入口重整（demo 安全模式）。', 'Downed — regroup at arena entrance (demo safe mode).')); }
      } else this.say(T(`${mv.zh} 落空。冷卻管暴露，J 開閥！`, `${mv.id} missed. Strike now (J)!`));
      if (this.telegraph) this.telegraph.weakWindow = true;
      setTimeout(() => { this.telegraph = null; const dz = $('danger'); if (dz) dz.style.opacity = '0'; }, 1600);
      this.bossMoveAt = now + (phase === 3 ? 2600 : 3800);
      this.hud();
    }
    // companion auto-attack
    if (now > this.companionAtkAt) {
      this.companionAtkAt = now + 2400;
      this.bossHp -= 900; this.bossHud();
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
    // Tomas follows during quest
    if (this.mode === 'world' && this.questState === 'escorting') {
      const seren = this.npcObjs[1].obj;
      const target = new THREE.Vector3(this.pos.x - 2, 0, this.pos.z + 2);
      seren.position.lerp(target, Math.min(1, dt * 2.2));
    }
    // monsters chase/attack in field
    if (this.mode === 'world') this.monsters.forEach((m) => {
      if (!m.alive) return;
      const d = m.obj.position.distanceTo(this.pos);
      if (d < 16 && d > 2.2) m.obj.position.lerp(this.pos, dt * 0.55);
      if (d <= 2.4 && now > m.atkAt) {
        m.atkAt = now + 1600; this.hp -= m.def.atk;
        this.say(T(`${m.def.zh} 攻擊：-${m.def.atk} HP`, `${m.def.en} attacks: -${m.def.atk} HP`));
        if (this.hp <= 0) { this.hp = this.hpMax; this.pos.set(0, 0, 14); this.say(T('在格朗札姆廣場醒來（demo 安全模式）。', 'You wake in Granzam plaza (demo safe mode).')); }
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
      const z = this.pos.x < -60 && this.pos.z < -45 ? T('西山・白龍巢穴（field）', 'West Mountain Wyrm Nest (field)')
        : this.pos.x < -40 && this.pos.z < -25 ? T('北方無名小村（safe_zone）', 'Northern Hamlet (safe_zone)')
        : this.pos.x > 40 && this.pos.z < -30 ? T('乾旱峽谷迷宮區（labyrinth）E 進 Boss 廳', 'Canyon Labyrinth — E for boss hall')
        : this.pos.x > 24 ? T('丘陵草原（field）', 'Hills Grassland (field)')
        : T('格朗札姆（safe_zone）鋼鐵可見度 50%', 'Granzam (safe_zone) steel 50%');
      zoneEl.textContent = z;
    }
    this.engine.render();
  }
}
