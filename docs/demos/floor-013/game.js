/**
 * Floor 013 boss battle — 熔渣射手・阿拉茲 (Alaz the Blaze Shooter).
 * Name/volcano anchor from Integral Factor 13F (NON-CANON); appearance,
 * five moves, phases, arena mechanics and LA are this project's original
 * design. Frame data / %HP damage verbatim from data/frame-data.json +
 * design-spec.yaml (denominator Lv26 HP 4523). LA disclosure: docs name
 * 熔渣長弓「窯火」which conflicts with the no-bows rule; demo implements
 * the proposed thrown-blade form「熔渣投刃・窯火」pending maintainer
 * confirmation — not a final rename. AI-assisted, curator @roblox01011.
 */
import * as THREE from 'three';
import { createAincradCinemaPipeline } from '../floor-001/aincrad-lighting.js';
import { loadSharedGlb } from './shared-rig-loader.js';
import { FLOOR013, BOSS, PLAYER_SKILLS, MONSTERS } from './world-data.js';
import { Floor013Audio } from './audio-engine.js';
import * as A from './world-assets.js';

const SAVE_KEY = 'sao_f013_save';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist2d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export class Floor013BossGame {
  constructor(canvas, ui = {}) {
    this.canvas = canvas; this.ui = ui;
    this.quality = 'cinema'; this.started = false; this.over = false;
    this.keys = {}; this.yaw = 0; this.pitch = 0.4; this.camDist = 17; this.topView = false;
    this.joy = { x: 0, y: 0 };
    this.hp = FLOOR013.playerHpMax; this.hpMax = FLOOR013.playerHpMax;
    this.bossHp = BOSS.totalHp; this.bossHpMax = BOSS.totalHp; this.phase = 1;
    this.elapsed = 0; this.fps = 0; this._fa = 0; this._fn = 0; this._ft = 0;
    this.braceUntil = 0; this.skillReadyAt = [0, 0, 0]; this.atkReadyAt = 0; this.allyReadyAt = 0;
    this.bossState = 'idle'; this.bossTimer = 2.2; this.currentSkill = null;
    this.interruptDmg = 0; this.quenchUntil = 0; this.staggerUntil = 0; this.summoned = false;
    this.audio = new Floor013Audio();
    try { this.save = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null') || { col: 1500, flags: {}, quests: { main: 0, letter: 0, kiln: 0, insc: 0 }, accounts: [] }; }
    catch { this.save = { col: 1500, flags: {}, quests: {}, accounts: [] }; }
    this.initRenderer(); this.buildArena(); this.bindInput();
    this.clock = new THREE.Clock();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
    window.__F013_BOSS__ = {
      game: this,
      state: () => ({ bossHp: Math.round(this.bossHp), phase: this.phase, hp: Math.round(this.hp),
        bossState: this.bossState, skill: this.currentSkill && this.currentSkill.id, over: this.over,
        flags: { ...this.save.flags } }),
      teleport: (x, z) => this.player.position.set(x, 0, z),
      setBossHpPct: (p) => { this.bossHp = this.bossHpMax * p / 100; this.checkPhase(); },
      forceSkill: (id) => this.startBossSkill(BOSS.skills.find(s => s.id === id)),
      hitBoss: (n) => this.damageBoss(n, 'debug')
    };
  }
  persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.save)); } catch {} }
  toast(m) { this.ui.toast && this.ui.toast(m); }
  hud() {
    this.ui.hud && this.ui.hud({ playerId: this.playerId || 'PLAYER', hp: Math.max(0, Math.round(this.hp)), hpMax: this.hpMax,
      bossHp: Math.max(0, this.bossHp), bossHpMax: this.bossHpMax, bars: BOSS.hpBars, phase: this.phase,
      fps: this.fps, quality: this.quality, telegraph: this.telegraphText || null,
      allyReady: this.elapsed >= this.allyReadyAt, quenched: this.elapsed < this.quenchUntil });
  }
  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.1;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x2a1c14);
    this.scene.fog = new THREE.Fog(0x3a2618, 55, 190);
    this.camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 600);
    try { this.cinema = createAincradCinemaPipeline(this.renderer, this.camera); } catch { this.cinema = null; }
    if (this.cinema && this.cinema.setMood) this.cinema.setMood('warning');
    addEventListener('resize', () => {
      this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix();
      this.renderer.setSize(innerWidth, innerHeight);
    });
    import('three/addons/loaders/RGBELoader.js').then(({ RGBELoader }) => {
      new RGBELoader().load(A.PBR_BASE + 'aincrad_sky_1k.hdr', (tex) => {
        tex.mapping = THREE.EquirectangularReflectionMapping;
        this.scene.environment = tex; this.scene.environmentIntensity = 0.4;
      }, undefined, () => {});
    }).catch(() => {});
  }
  buildArena() {
    const S = this.scene, tl = new THREE.TextureLoader();
    const basalt = new THREE.MeshStandardMaterial({ map: A.loadPbr(tl, 'castle_stone_diff.webp', 4, 4), color: 0x5f4c3e, roughness: 0.92 });
    const steel = new THREE.MeshStandardMaterial({ map: A.loadPbr(tl, 'dark_iron_diff.webp', 6, 2), color: 0x9aa2a8, roughness: 0.42, metalness: 0.85 });
    this.mats = { basalt, steel };
    const sun = new THREE.DirectionalLight(0xffd9b0, 1.7); sun.position.set(40, 80, 20);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, far: 220 });
    S.add(sun); this.sun = sun;
    S.add(new THREE.HemisphereLight(0x8a97a8, 0x4a2c1c, 0.65));
    const glow = new THREE.PointLight(0xff6a2a, 120, 80, 1.7); glow.position.set(0, 6, -18); S.add(glow);

    // Circular hall Ø60 m, ceiling 22 m (design-spec), anti-crystal zone
    const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 48),
      new THREE.MeshStandardMaterial({ map: A.loadPbr(tl, 'cobble_diff.webp', 16, 16), color: 0x7a6753, roughness: 0.95 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(30.5, 30.5, 22, 40, 1, true),
      new THREE.MeshStandardMaterial({ map: A.loadPbr(tl, 'castle_stone_diff.webp', 18, 4), color: 0x4e4036, roughness: 0.95, side: THREE.BackSide }));
    wall.position.y = 11; S.add(wall);
    const ceil = new THREE.Mesh(new THREE.CircleGeometry(30.5, 40), A.mat(0x33261d, 1));
    ceil.rotation.x = Math.PI / 2; ceil.position.y = 22; S.add(ceil);
    // Slag platform (far end) + first-shot scorch line at the door
    const plat = A.cyl(8, 10, 1.6, basalt, 0, 0.8, -19, 18); S.add(plat);
    const scorch = A.makeCrack(18); scorch.position.set(0, 0.07, 16); S.add(scorch);
    // Four basalt pillars (cover; collapse on 3rd hit)
    this.pillars = [[-11, -4], [11, -4], [-11, 10], [11, 10]].map(([x, z]) => {
      const p = A.cyl(1.5, 1.9, 13, basalt, x, 6.5, z, 10); S.add(p);
      const cap = A.box(4, 1, 4, basalt, x, 13.4, z); S.add(cap);
      return { mesh: p, cap, pos: new THREE.Vector3(x, 0, z), hits: 0, down: false };
    });
    // Two cooling channels (shelter + quench) with sluice wheels
    this.channels = [-19, 19].map(x => {
      const water = new THREE.Mesh(new THREE.PlaneGeometry(5, 46),
        new THREE.MeshStandardMaterial({ color: 0x2f8fb4, transparent: true, opacity: 0.85, roughness: 0.12 }));
      water.rotation.x = -Math.PI / 2; water.position.set(x, 0.09, 0); S.add(water);
      const sluice = A.makeSluice(basalt, steel, '冷卻水槽閘門');
      sluice.position.set(x, 0, 14); sluice.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; S.add(sluice);
      return { x, water, sluice, pos: new THREE.Vector3(x, 0, 11) };
    });
    this.cracks = [];
    for (let i = 0; i < 16; i++) {
      const c = A.makeCrack(7 + Math.random() * 12);
      const a = Math.random() * Math.PI * 2, r = 6 + Math.random() * 21;
      c.position.x = Math.cos(a) * r; c.position.z = Math.sin(a) * r; c.rotation.z = Math.random() * Math.PI;
      S.add(c); this.cracks.push(c);
    }
    this.ash = A.makeAshParticles(500, 34); this.ash.position.y = 2; S.add(this.ash);

    // Boss beast (~9 m) + player + Q ally (Greyfeather-style shield ally)
    this.boss = A.makeBeast(0x5a2e1e, 3.1, true);
    this.boss.position.set(0, 1.6, -19); this.boss.rotation.y = Math.PI / 2; S.add(this.boss);
    const bl = A.labelSprite('熔渣射手・阿拉茲（IF 非正典錨點）', 1.0, '#ffb08a'); bl.position.y = 5.2; this.boss.add(bl);
    this.player = new THREE.Group(); this.player.position.set(0, 0, 22); S.add(this.player);
    this.player.add(A.makeHumanoid(0x2b4c7e));
    this.loadActor(this.player, 'player_swordsman.glb', 1.74, 'player');
    this.ally = new THREE.Group(); this.ally.position.set(4, 0, 24); S.add(this.ally);
    this.ally.add(A.makeHumanoid(0x9a4a3a, 1.66));
    const al = A.labelSprite('隊友・灰羽（Q）', 0.55, '#cfe8ff'); al.position.y = 2.7; this.ally.add(al);
    this.loadActor(this.ally, 'npc_argo.glb', 1.66, 'ally');
    this.minions = [];
    this.projectiles = [];
  }
  async loadActor(group, file, height, role) {
    try {
      const loaded = await loadSharedGlb(file, { targetHeight: height, role });
      const obj = loaded && (loaded.group || loaded.scene || loaded.object || loaded);
      if (obj && obj.isObject3D) { group.children.filter(c => c.userData.fallback).forEach(c => group.remove(c)); group.add(obj); }
    } catch {}
  }
  bindInput() {
    addEventListener('keydown', e => {
      this.keys[e.code] = true;
      if (e.code === 'KeyE') this.interact();
      if (e.code === 'KeyJ') this.attack();
      if (e.code === 'Digit1') this.useSkill(0);
      if (e.code === 'Digit2') this.useSkill(1);
      if (e.code === 'Digit3') this.useSkill(2);
      if (e.code === 'KeyQ') this.allySwitch();
      if (e.code === 'KeyV') { this.topView = !this.topView; this.toast(this.topView ? '俯瞰視角' : '跟隨視角'); }
    });
    addEventListener('keyup', e => { this.keys[e.code] = false; });
    let drag = null;
    this.canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; });
    addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
      this.yaw -= dx * 0.005; this.pitch = clamp(this.pitch + dy * 0.004, 0.08, 1.25);
    });
    addEventListener('pointerup', e => { if (drag && drag.moved < 6 && e.target === this.canvas) this.attack(); drag = null; });
    addEventListener('wheel', e => { this.camDist = clamp(this.camDist + e.deltaY * 0.02, 8, 40); }, { passive: true });
  }
  setJoystick(x, y) { this.joy = { x, y }; }
  start(playerId) {
    this.playerId = playerId; this.started = true;
    this.audio.ensure(); this.audio.setMode('boss');
    this.toast('阿拉茲第一發熔渣打在門前地面——劃線：過線就進射程。前搖≥0.8s，看甲縫、聽吸氣！');
    this.hud();
  }
  setQuality(q) {
    this.quality = q;
    this.renderer.setPixelRatio(q === 'cinema' ? Math.min(devicePixelRatio, 2) : q === 'balanced' ? Math.min(devicePixelRatio, 1.5) : 1);
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.shadowMap.enabled = q !== 'eco'; this.sun.castShadow = q !== 'eco';
    this.ash.visible = q !== 'eco'; this.hud();
  }
  setSound(on) { this.audio.setEnabled(on); }
  inChannel(p) { return Math.abs(Math.abs(p.x) - 19) < 3.2 && Math.abs(p.z) < 23; }
  behindPillar(p) {
    // shelter if a standing pillar lies roughly between boss and player
    for (const pil of this.pillars) {
      if (pil.down) continue;
      const d = dist2d(p, pil.pos);
      if (d < 3.4 && dist2d(this.boss.position, pil.pos) < dist2d(this.boss.position, p)) return pil;
    }
    return null;
  }
  interact() { // operate cooling sluice -> quench brittle window
    if (!this.started || this.over) return;
    const ch = this.channels.find(c => dist2d(this.player.position, c.pos) < 6);
    if (!ch) { this.toast('靠近冷卻水槽閘門按 E 放水淬火。'); return; }
    if (this.elapsed < this.quenchUntil) { this.toast('水槽已放水，甲殼脆化中！'); return; }
    this.quenchUntil = this.elapsed + 9;
    ch.sluice.userData.water.visible = true;
    this.audio.gate();
    this.toast('放水淬火！阿拉茲甲殼脆化 9 秒——鈍擊傷害提升（水中移動變慢）。');
    this.hud();
  }
  attack() {
    if (!this.started || this.over || this.elapsed < this.atkReadyAt) return;
    this.atkReadyAt = this.elapsed + 0.55; this.audio.slash(); this.swingT = 0.25;
    const m = this.nearestMinion(3.6);
    if (m) return this.damageMinion(m, 430 + Math.random() * 150);
    if (dist2d(this.player.position, this.boss.position) < 9.5) this.damageBoss(430 + Math.random() * 160, '普攻');
    else this.toast('距離太遠——等 Switch 窗口或用投擲刃（2）打喉囊。');
  }
  useSkill(i) {
    if (!this.started || this.over || this.elapsed < this.skillReadyAt[i]) return;
    const sk = PLAYER_SKILLS[i];
    this.skillReadyAt[i] = this.elapsed + sk.preMotionMs / 1000 + sk.activeS + sk.postMotionDelayMs / 1000;
    this.audio.slash(); this.swingT = 0.35;
    setTimeout(() => {
      if (i === 2) { this.braceUntil = this.elapsed + 2.4; this.toast('盾衛 Switch 頂盾！下一次傷害以坦克 % 計算。'); return; }
      const m = this.nearestMinion(sk.range);
      if (m && i === 0) return this.damageMinion(m, 460 * sk.damageMult);
      if (dist2d(this.player.position, this.boss.position) > sk.range + 6) { this.toast(`${sk.nameZh}：超出範圍`); return; }
      let dmg = 470 * sk.damageMult * (0.9 + Math.random() * 0.2);
      const sacWindow = this.bossState === 'telegraph' || this.elapsed < this.staggerUntil;
      if (i === 0) dmg *= this.elapsed < this.quenchUntil ? 1.7 : 1.25; // blunt cracks shell, quench brittle
      if (i === 1 && sacWindow) dmg *= 2.1; // thrown blade into throat sac
      this.damageBoss(dmg, sk.nameZh + (sacWindow && i === 1 ? '・喉囊命中' : ''));
    }, sk.preMotionMs);
  }
  allySwitch() { // Q: ally Switch strike / cover
    if (!this.started || this.over || this.elapsed < this.allyReadyAt) return;
    this.allyReadyAt = this.elapsed + 9;
    this.ally.position.set(this.player.position.x + 2.2, 0, this.player.position.z - 1);
    this.audio.slash();
    const sacWindow = this.bossState === 'telegraph' || this.elapsed < this.staggerUntil;
    this.damageBoss(sacWindow ? 1500 : 800, 'Switch・灰羽戰錘');
    this.toast('Switch！灰羽頂上，換你輸出喉囊。');
    this.hud();
  }
  nearestMinion(range) {
    let best = null, bd = range;
    for (const m of this.minions) { if (m.hp <= 0) continue;
      const d = dist2d(this.player.position, m.mesh.position); if (d < bd) { bd = d; best = m; } }
    return best;
  }
  damageMinion(m, dmg) {
    m.hp -= dmg; this.audio.hit();
    this.ui.damage && this.ui.damage(Math.round(dmg), m.mesh.position, '焦岩蜥');
    if (m.hp <= 0) { m.mesh.rotation.z = Math.PI / 2.2; this.save.col += m.def.col; this.persist();
      this.toast(`清掉焦岩蜥（+${m.def.col} Col）`); }
  }
  damageBoss(dmg, how) {
    if (this.over) return;
    if (this.bossState === 'telegraph' && this.currentSkill && this.currentSkill.id === 'alaz_final_blast')
      this.interruptDmg += dmg;
    this.bossHp -= dmg; this.audio.hit();
    this.ui.damage && this.ui.damage(Math.round(dmg), this.boss.position, how);
    const sac = this.boss.userData.sac; if (sac) sac.scale.setScalar(0.8);
    this.checkPhase();
    if (this.bossHp <= 0) this.win();
    this.hud();
  }
  checkPhase() {
    const pct = this.bossHp / this.bossHpMax * 100;
    const p = pct > 60 ? 1 : pct > 25 ? 2 : 3;
    if (p !== this.phase) {
      this.phase = p;
      if (p === 2) {
        this.toast('Phase 2（60–25%）：甲殼碎裂、阿拉茲開始移動換位，召喚 4 隻焦岩蜥！新增蓄壓連射。');
        this.summonMinions();
      } else this.toast('Phase 3（25–0%）：窯心狂暴！甲縫全亮——全場蓄壓噴吐前音樂會抽空，打斷或躲水槽/柱後！');
      this.audio.warning();
    }
  }
  summonMinions() {
    if (this.summoned) return; this.summoned = true;
    const def = MONSTERS[1];
    [[-14, -14], [14, -14], [-20, 4], [20, 4]].forEach(([x, z]) => {
      const mesh = A.makeBeast(def.color, def.scale, false);
      mesh.position.set(x, 0, z); this.scene.add(mesh);
      this.minions.push({ def, mesh, hp: def.hp, atkAt: 0 });
    });
  }
  win() {
    this.over = true; this.bossState = 'dead';
    this.boss.rotation.z = Math.PI / 2.4; this.boss.position.y = 1.2;
    this.audio.setMode('town'); this.audio.quest();
    this.save.flags.flag_f013_boss_cleared = true;
    this.save.col += 2400; this.persist();
    this.ui.result && this.ui.result({ win: true,
      text: `LA 獎勵：${BOSS.la.nameZh}——${BOSS.la.note}。常規掉落：風蝕精鋼、高空水晶砂、熔渣甲片。+2400 Col。轉移門開啟，通往第 14 層。` });
    this.toast('守層 Boss 擊破！多邊形碎裂——第 14 層轉移門開啟。');
    this.hud();
  }
  hurtPlayer(pct, label, opts = {}) {
    if (this.over) return;
    let real = pct;
    const sheltered = this.inChannel(this.player.position) || this.behindPillar(this.player.position);
    if (opts.shelterable && sheltered) real *= 0.18;
    else if (this.elapsed < this.braceUntil && opts.tankPct !== undefined) real = opts.tankPct;
    this.hp -= this.hpMax * real; this.audio.hurt();
    this.ui.damage && this.ui.damage('-' + Math.round(this.hpMax * real), this.player.position,
      label + (opts.shelterable && sheltered ? '（掩體/水槽）' : ''), true);
    if (this.hp <= 0) {
      this.over = true; this.audio.setMode('silent');
      this.ui.result && this.ui.result({ win: false, text: 'HP 歸零。記住：前搖≥0.8s 看甲縫聽吸氣、掃射退水槽、蓄壓連射繞柱、全場噴吐打斷喉囊或躲掩體。重新挑戰吧。' });
    }
    this.hud();
  }
  // ----- boss AI: telegraph (>=0.8 s) -> active -> recovery/Switch window
  startBossSkill(skill) {
    if (!skill || this.over) return;
    this.currentSkill = skill; this.bossState = 'telegraph';
    this.bossTimer = skill.preMotionMs / 1000; this.interruptDmg = 0;
    this.telegraphText = `⚠ ${skill.nameZh} 前搖 ${(skill.preMotionMs / 1000).toFixed(1)}s——${skill.telegraph}｜應對：${skill.counter}`;
    this.audio.warning(); this.audio.inhale();
    if (skill.id === 'alaz_final_blast') this.audio.setMode('dropout'); // music drops out
    const sac = this.boss.userData.sac; if (sac) sac.scale.setScalar(1.65);
    if (this.boss.userData.shellMat) this.boss.userData.shellMat.emissiveIntensity = 1.6;
    this.hud();
  }
  resolveBossSkill() {
    const sk = this.currentSkill; if (!sk) return;
    const p = this.player.position, d = dist2d(p, this.boss.position);
    this.audio.blast();
    if (sk.id === 'alaz_slag_bolt' || sk.id === 'alaz_triple_shot') {
      const hits = sk.hits;
      for (let i = 0; i < hits; i++) setTimeout(() => {
        const pil = this.behindPillar(this.player.position);
        if (pil) { this.hitPillar(pil); this.toast('熔渣彈被石柱擋下！（柱受擊累積裂痕）'); }
        else this.hurtPlayer(sk.dmgNonTank / hits * (hits > 1 ? 1.6 : 1), sk.nameZh, { tankPct: sk.dmgTank / hits * (hits > 1 ? 1.6 : 1) });
        this.spawnProjectile();
      }, i * 420);
    } else if (sk.id === 'alaz_sweep_spray') {
      const pct = sk.dmgRaidwide[0] + Math.random() * (sk.dmgRaidwide[1] - sk.dmgRaidwide[0]);
      this.hurtPlayer(pct, sk.nameZh, { shelterable: true });
      this.toast('掃射噴吐結束——喉囊收縮期，Switch 集火！');
    } else if (sk.id === 'alaz_stomp') {
      if (d < 13) this.hurtPlayer(sk.dmgNonTank, sk.nameZh, { tankPct: sk.dmgTank });
      else this.toast('跺地震波落空（距離足夠）。');
    } else if (sk.id === 'alaz_final_blast') {
      if (this.interruptDmg >= 1600) {
        this.staggerUntil = this.elapsed + 6;
        this.toast('打斷成功！阿拉茲癱瘓 6 秒——LA 競逐窗口，集火喉囊！');
        this.audio.setMode('boss'); this.audio.quest();
      } else {
        const sheltered = this.inChannel(p) || this.behindPillar(p);
        this.hurtPlayer(sheltered ? 0.30 : 1.05, sk.nameZh, { shelterable: false });
        if (!sheltered) this.toast('全場蓄壓噴吐未減傷命中（≥100% HP）——必須躲水槽/柱後或打斷！');
        this.audio.setMode('boss');
      }
    }
    this.bossState = 'recovery';
    this.bossTimer = Math.max(sk.postMotionDelayMs / 1000, sk.switchWindowS || 0.6);
    this.telegraphText = `Switch 窗口 ${(sk.switchWindowS || 0.6).toFixed(1)}s——輸出喉囊！`;
    const sac = this.boss.userData.sac; if (sac) sac.scale.setScalar(0.85);
    if (this.boss.userData.shellMat) this.boss.userData.shellMat.emissiveIntensity = 0.55;
    this.hud();
  }
  hitPillar(pil) {
    pil.hits++;
    pil.mesh.rotation.z = pil.hits * 0.05;
    if (pil.hits >= 3 && !pil.down) {
      pil.down = true; pil.mesh.rotation.z = Math.PI / 2.3; pil.mesh.position.y = 1.6; pil.cap.visible = false;
      this.toast('石柱第三次受擊崩塌——掩體不是永久的！');
    }
  }
  spawnProjectile() {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10),
      A.mat(0xff8a4a, 0.3, 0, { emissive: 0xff5a1a, emissiveIntensity: 2.2 }));
    m.position.copy(this.boss.position).add(new THREE.Vector3(0, 3.4, 0));
    this.scene.add(m);
    this.projectiles.push({ mesh: m, t: 0, from: m.position.clone(), to: this.player.position.clone().add(new THREE.Vector3(0, 1.2, 0)) });
  }
  pickSkill() {
    const avail = BOSS.skills.filter(s => s.phase.includes(this.phase));
    // final blast only in phase 3, roughly every other cycle
    const pool = avail.filter(s => s.id !== 'alaz_final_blast' || Math.random() < 0.55);
    return pool[Math.floor(Math.random() * pool.length)];
  }
  updateBoss(dt) {
    if (!this.started || this.over) return;
    const sac = this.boss.userData.sac;
    if (this.elapsed < this.staggerUntil) { this.telegraphText = '癱瘓中——LA 窗口！'; return; }
    // face player; phase>=2 repositions
    const dir = new THREE.Vector3().subVectors(this.player.position, this.boss.position).setY(0);
    const targetYaw = Math.atan2(dir.x, dir.z) - Math.PI / 2;
    this.boss.rotation.y += (targetYaw - this.boss.rotation.y) * Math.min(1, dt * 1.6);
    if (this.phase >= 2 && this.bossState === 'idle') {
      const orbit = new THREE.Vector3(Math.sin(this.elapsed * 0.16) * 13, 0, -8 + Math.cos(this.elapsed * 0.13) * 7);
      this.boss.position.lerp(new THREE.Vector3(orbit.x, 0.4, orbit.z), dt * 0.35);
    }
    if (sac && this.bossState === 'idle') sac.scale.setScalar(1 + Math.sin(this.elapsed * 3.2) * 0.15);
    this.bossTimer -= dt;
    if (this.bossState === 'idle' && this.bossTimer <= 0) this.startBossSkill(this.pickSkill());
    else if (this.bossState === 'telegraph' && this.bossTimer <= 0) this.resolveBossSkill();
    else if (this.bossState === 'recovery' && this.bossTimer <= 0) {
      this.bossState = 'idle'; this.telegraphText = null;
      const softEnrage = 1 - (BOSS.hpBars - Math.ceil(this.bossHp / this.bossHpMax * BOSS.hpBars)) * 0.12;
      this.bossTimer = (this.phase === 3 ? 1.5 : 2.1) * Math.max(0.62, softEnrage);
      this.hud();
    }
    // minions
    for (const m of this.minions) {
      if (m.hp <= 0) continue;
      const d = dist2d(this.player.position, m.mesh.position);
      if (d > m.def.range) {
        const v = new THREE.Vector3().subVectors(this.player.position, m.mesh.position).setY(0).normalize();
        m.mesh.position.addScaledVector(v, m.def.speed * dt);
        m.mesh.rotation.y = Math.atan2(v.x, v.z) - Math.PI / 2;
      } else if (this.elapsed >= m.atkAt) { m.atkAt = this.elapsed + 1.8; this.hurtPlayer(m.def.dmgPct, '焦岩蜥'); }
    }
    // projectiles visual
    this.projectiles = this.projectiles.filter(pr => {
      pr.t += dt * 1.7;
      pr.mesh.position.lerpVectors(pr.from, pr.to, Math.min(1, pr.t));
      pr.mesh.position.y += Math.sin(Math.min(1, pr.t) * Math.PI) * 2.2 * dt * 4;
      if (pr.t >= 1) { this.scene.remove(pr.mesh); return false; }
      return true;
    });
    // crack heat
    this.cracks.forEach((c, i) => { c.material.opacity = 0.3 + 0.45 * Math.abs(Math.sin(this.elapsed * (this.phase === 3 ? 1.3 : 0.7) + i)); });
  }
  updatePlayer(dt) {
    const k = this.keys;
    let mx = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0) + this.joy.x;
    let mz = (k.KeyS ? 1 : 0) - (k.KeyW ? 1 : 0) + this.joy.y;
    const len = Math.hypot(mx, mz);
    if (len > 0.05) {
      mx /= Math.max(1, len); mz /= Math.max(1, len);
      let speed = (k.ShiftLeft || k.ShiftRight) ? 14.5 : 8.5;
      if (this.inChannel(this.player.position)) speed *= 0.62; // wading slows
      const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
      const wx = mx * cos + mz * sin, wz = -mx * sin + mz * cos;
      const nx = this.player.position.x + wx * speed * dt;
      const nz = this.player.position.z + wz * speed * dt;
      if (Math.hypot(nx, nz) < 27.5) this.player.position.set(nx, 0, nz);
      this.player.rotation.y = Math.atan2(wx, wz);
      this.walkT = (this.walkT || 0) + dt * speed;
      this.player.position.y = Math.abs(Math.sin(this.walkT * 1.4)) * 0.09;
    } else this.player.position.y *= 0.8;
    if (this.swingT > 0) { this.swingT -= dt; this.player.rotation.z = Math.sin(this.swingT * 18) * 0.14; }
    else this.player.rotation.z = 0;
    // ally follows at offset
    const ap = new THREE.Vector3(this.player.position.x + 3.4, 0, this.player.position.z + 2.4);
    this.ally.position.lerp(ap, Math.min(1, dt * 2.2));
    this.ally.rotation.y = Math.atan2(this.boss.position.x - this.ally.position.x, this.boss.position.z - this.ally.position.z);
  }
  loop() {
    requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;
    this._fa += dt; this._fn++; this._ft += dt;
    if (this._ft > 0.5) { this.fps = Math.round(this._fn / this._fa); this._fa = 0; this._fn = 0; this._ft = 0; if (this.started) this.hud(); }
    if (this.started && !this.over) this.updatePlayer(dt);
    this.updateBoss(dt);
    this.ash.rotation.y += dt * 0.02;
    const p = this.player.position;
    if (this.topView) this.camera.position.set(p.x, 72, p.z + 24);
    else this.camera.position.set(p.x + Math.sin(this.yaw) * Math.cos(this.pitch) * this.camDist,
      2.2 + Math.sin(this.pitch) * this.camDist,
      p.z + Math.cos(this.yaw) * Math.cos(this.pitch) * this.camDist);
    this.camera.lookAt((p.x + this.boss.position.x) / 2, 2.4, (p.z + this.boss.position.z) / 2);
    if (this.quality === 'cinema' && this.cinema) this.cinema.render(this.scene);
    else this.renderer.render(this.scene, this.camera);
    const nearSluice = this.started && this.channels.some(c => dist2d(p, c.pos) < 6);
    this.ui.prompt && this.ui.prompt(nearSluice ? 'E・開冷卻水槽閘門（淬火脆化）' : null);
  }
}
