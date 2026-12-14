/**
 * Floor 024 boss hall: Kargas, the Anchor-Chain Crab (original boss;
 * canon only states this floor's boss is far easier than Floor 25's).
 * 5 HP bars, 3 phases, every telegraph >= 0.8 s with chain-sound + ripple
 * warnings, damage as % of player HP, Switch (Q), anchor-joint break,
 * Last Attack bonus. Arena: 44 m diameter circular pool, 20 m ceiling,
 * four pontoon platforms on winches (boss.md / design-spec).
 */
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { createAincradCinemaPipeline } from '../floor-001/aincrad-lighting.js';
import { loadSharedGlb } from './shared-rig-loader.js';
import { makeMaterials, buildCrab } from './world-assets.js';
import { BOSS, SWORD_SKILLS, FLOOR, t } from './world-data.js';
import { Floor024BossAudio } from './audio-engine.js';

const PBR_BASE = new URL('../floor-001/textures/pbr/', import.meta.url).href;
const BAR_HP = 5200; // solo-demo scaling of a 36-player raid boss

function figure(color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.95, 6, 12),
    new THREE.MeshStandardMaterial({ color, roughness: 0.7 }));
  body.position.y = 1.05; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xe8c8a8, roughness: 0.6 }));
  head.position.y = 1.95; g.add(head);
  const sword = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.15, 0.11),
    new THREE.MeshStandardMaterial({ color: 0xc8d4dc, metalness: 0.9, roughness: 0.25 }));
  sword.position.set(0.48, 1.15, 0.1); sword.rotation.z = 0.5; g.add(sword);
  return g;
}

export class Floor024BossGame {
  constructor(canvas, save, callbacks = {}) {
    this.canvas = canvas; this.save = save; this.cb = callbacks;
    this.audio = new Floor024BossAudio();
    this.keys = new Set(); this.moveVec = { x: 0, z: 0 };
    this.yaw = 0; this.pitch = 0.42; this.camDist = 17;
    this.playerPos = new THREE.Vector3(0, 0.7, 16);
    this.allyPos = new THREE.Vector3(3.5, 0.7, 15);
    this.bossHp = BAR_HP * BOSS.hpBars; this.bossMax = this.bossHp;
    this.joints = [2600, 2600]; this.jointsBroken = 0;
    this.phase = 1; this.state = 'intro'; // intro | fight | cleared | dead
    this.nextMoveAt = 0; this.telegraph = null; this.attackCdUntil = 0; this.postDelayUntil = 0;
    this.switchCdUntil = 0; this.aggro = 'player'; this.blocking = false;
    this.allyAtkAt = 0; this._bursts = []; this._raf = null; this._last = performance.now();
    this._initRenderer(); this._initScene(); this._initActors(); this._initInput();
  }
  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.camera = new THREE.PerspectiveCamera(56, 1, 0.1, 600);
    this.cinemaPipeline = createAincradCinemaPipeline(this.renderer, this.camera);
    this.cinemaPipeline?.setMood('afternoon');
    this._resize();
    window.addEventListener('resize', () => this._resize());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { cancelAnimationFrame(this._raf); this._raf = null; }
      else if (!this._raf) { this._last = performance.now(); this._loop(); }
    });
  }
  _resize() {
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.cinemaPipeline?.resize?.(window.innerWidth, window.innerHeight);
  }
  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x8fb4c8);
    this.scene.fog = new THREE.FogExp2(0xa8c4d2, 0.006);
    new RGBELoader().load(`${PBR_BASE}aincrad_sky_1k.hdr`, (hdr) => {
      try {
        const pmrem = new THREE.PMREMGenerator(this.renderer);
        this.scene.environment = pmrem.fromEquirectangular(hdr).texture;
        hdr.dispose(); pmrem.dispose();
      } catch {}
    }, undefined, () => {});
    this.scene.add(new THREE.HemisphereLight(0xbdd8ea, 0x2a3a3a, 0.8));
    const sun = new THREE.DirectionalLight(0xfff0d8, 2.4);
    sun.position.set(40, 70, 25); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -32; sun.shadow.camera.right = 32;
    sun.shadow.camera.top = 32; sun.shadow.camera.bottom = -32;
    this.scene.add(sun);
    this.mats = makeMaterials();
    // circular pool arena (44 m) with wet-stone rim wall (20 m ceiling implied by tower shaft)
    const pool = new THREE.Mesh(new THREE.CircleGeometry(22, 44), this.mats.water);
    pool.rotation.x = -Math.PI / 2; pool.position.y = -0.4; this.scene.add(pool);
    this.pool = pool;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(23.5, 24.5, 7, 44, 1, true), this.mats.stone);
    rim.position.y = 2.6; rim.material = this.mats.stone.clone(); rim.material.side = THREE.BackSide;
    this.scene.add(rim);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(23.5, 23.5, 14, 44, 1, true), this.mats.stone);
    shaft.position.y = 13; shaft.material = rim.material; this.scene.add(shaft);
    // four pontoon platforms on winches
    this.platforms = [];
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4;
      const plat = new THREE.Group();
      const deck = new THREE.Mesh(new THREE.BoxGeometry(11, 0.35, 8.5), this.mats.oak);
      deck.castShadow = deck.receiveShadow = true; plat.add(deck);
      for (const [fx, fz] of [[-4.5, -3.2], [4.5, -3.2], [-4.5, 3.2], [4.5, 3.2]]) {
        const float_ = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 3, 8), this.mats.oakDry);
        float_.rotation.x = Math.PI / 2; float_.position.set(fx, -0.55, fz); plat.add(float_);
      }
      const winchPost = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 3.4, 8), this.mats.iron);
      winchPost.position.set(0, 1.7, -3.6); plat.add(winchPost);
      plat.position.set(Math.cos(a) * 12.5, 0.55, Math.sin(a) * 12.5);
      plat.rotation.y = -a;
      this.scene.add(plat);
      this.platforms.push({ group: plat, angle: a, sinkUntil: 0 });
    }
    this.platformRing = new THREE.Group(); // logical rotation applied per-platform
    // telegraph ring (ripple warning)
    this.teleRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48),
      new THREE.MeshBasicMaterial({ color: 0xff4030, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    this.teleRing.rotation.x = -Math.PI / 2; this.teleRing.position.y = 0.85;
    this.scene.add(this.teleRing);
    // mist curtain for phase 2 bubble mist
    this.mist = new THREE.Mesh(new THREE.CylinderGeometry(21, 21, 9, 32, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xdfe9ec, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    this.mist.position.y = 4; this.scene.add(this.mist);
  }
  _initActors() {
    this.bossGroup = buildCrab(0x7a4a34, 4.4);
    this.bossGroup.position.set(0, 0.2, -6);
    this.scene.add(this.bossGroup);
    // anchor joints (weak points) as glowing chain links on both claws
    this.jointMeshes = [-1, 1].map((side) => {
      const j = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.24, 8, 18),
        new THREE.MeshStandardMaterial({ color: 0x8a949e, metalness: 0.95, roughness: 0.3, emissive: 0xff8a3a, emissiveIntensity: 0.55 }));
      j.position.set(side * 6.4, 3.4, -1.5);
      this.scene.add(j);
      return j;
    });
    this.playerGroup = new THREE.Group();
    this.playerFallback = figure(0x2a2f3a);
    this.playerGroup.add(this.playerFallback);
    this.playerGroup.position.copy(this.playerPos);
    this.scene.add(this.playerGroup);
    this.playerRig = null;
    loadSharedGlb('player_swordsman.glb', { targetHeight: 1.74, role: 'player' })
      .then((rig) => { if (rig?.group) { this.playerFallback.visible = false; this.playerRig = rig; this.playerGroup.add(rig.group); } })
      .catch(() => {});
    // Switch partner: bridge-office apprentice behavior-tree ally (original, README §11)
    this.allyGroup = new THREE.Group();
    this.allyFallback = figure(0x3f6d8e);
    this.allyGroup.add(this.allyFallback);
    this.allyGroup.position.copy(this.allyPos);
    this.scene.add(this.allyGroup);
    loadSharedGlb('ally_rapier_fencer.glb', { targetHeight: 1.64, role: 'ally' })
      .then((rig) => { if (rig?.group) { this.allyFallback.visible = false; this.allyGroup.add(rig.group); } })
      .catch(() => {});
  }
  _initInput() {
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      this.keys.add(k);
      if (k === 'j' || k === ' ') { e.preventDefault?.(); this.attack(0); }
      const idx = ['1', '2', '3', '4'].indexOf(k);
      if (idx >= 0) this.attack(idx);
      if (k === 'q') this.switchAlly();
      if (k === 'f') this.blocking = true;
    });
    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      this.keys.delete(k);
      if (k === 'f') this.blocking = false;
    });
    let dragging = false, lx = 0, ly = 0;
    this.canvas.addEventListener('pointerdown', (e) => { dragging = true; lx = e.clientX; ly = e.clientY; });
    window.addEventListener('pointerup', () => { dragging = false; });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      this.yaw -= (e.clientX - lx) * 0.005;
      this.pitch = Math.max(0.08, Math.min(1.1, this.pitch + (e.clientY - ly) * 0.004));
      lx = e.clientX; ly = e.clientY;
    });
    this.canvas.addEventListener('dblclick', () => this.attack(0));
  }
  setMoveVector(x, z) { this.moveVec = { x, z }; }
  startFight() {
    if (this.state !== 'intro') return;
    this.state = 'fight';
    this.nextMoveAt = performance.now() + 2600;
    this.audio.startBoss();
    this.cb.onToast?.(t('錨鏈巨蟹・卡爾加斯 現身！前搖皆 ≥0.8 秒——聽鏈聲、看漣漪。', 'Kargas appears! Every wind-up is ≥0.8 s — listen for chains, watch the ripples.'));
  }
  switchAlly() {
    const now = performance.now();
    if (this.state !== 'fight' || now < this.switchCdUntil) return;
    this.switchCdUntil = now + 6000;
    this.aggro = this.aggro === 'player' ? 'ally' : 'player';
    this.audio.switchDash();
    // dash swap positions (Switch! 0.25 s afterimage beat)
    const tmp = this.playerPos.clone();
    this.playerPos.copy(this.allyPos); this.allyPos.copy(tmp);
    this.cb.onToast?.(t(`Switch！仇恨轉移至${this.aggro === 'ally' ? '橋守學徒' : '你'}。`, `Switch! Aggro moves to ${this.aggro === 'ally' ? 'the apprentice' : 'you'}.`));
    this.cb.onSwitch?.(this.aggro);
  }
  attack(skillIdx = 0) {
    const now = performance.now();
    if (this.state !== 'fight' || now < this.attackCdUntil || now < this.postDelayUntil) return;
    const skill = SWORD_SKILLS[skillIdx] || SWORD_SKILLS[0];
    this.attackCdUntil = now + skill.preMs + skill.postMs + 100;
    this.postDelayUntil = now + skill.preMs + skill.postMs;
    this.audio.swing();
    skill.hits.forEach((hit, i) => {
      const at = skill.preMs + (hit.atMs ? hit.atMs - 220 : i * 160);
      setTimeout(() => this._resolveHit(skill, hit), Math.max(0, at));
    });
  }
  _resolveHit(skill, hit) {
    if (this.state !== 'fight') return;
    const bossPos = this.bossGroup.position;
    const dist = Math.hypot(this.playerPos.x - bossPos.x, this.playerPos.z - bossPos.z);
    if (dist > 11.5) { this.cb.onToast?.(t('太遠了——靠近巨蟹或等牠夾橋硬直。', 'Too far — close in, or wait for the clamp stagger.')); return; }
    const clampWindow = this.telegraph?.move.id === 'bridge_clamp_fail' || this._clampStaggerUntil > performance.now();
    const thrustBonus = skill.thrust ? 1.3 : 1; // pierce weakness
    let dmg = Math.round(660 * hit.mult * thrustBonus * (0.92 + Math.random() * 0.16));
    // anchor-joint damage while a claw is clamped on a platform (6 s Switch window)
    if (clampWindow && this.jointsBroken < 2) {
      const j = this.joints[0] > 0 ? 0 : 1;
      this.joints[j] -= dmg;
      this.cb.onDamageNumber?.(this.jointMeshes[j].position.clone(), dmg, '#ffb060', t('錨鏈關節', 'joint'));
      if (this.joints[j] <= 0) {
        this.jointsBroken++;
        this.jointMeshes[j].visible = false;
        this._spawnBurst(this.jointMeshes[j].position.clone(), 0xffb060);
        this.cb.onToast?.(t(`錨鏈關節破壞（${this.jointsBroken}/2）！平台旋轉減緩、Boss 移速下降。`, `Anchor joint broken (${this.jointsBroken}/2)! Platforms slow; the boss slows.`));
      }
    }
    this.bossHp -= dmg;
    this.audio.hit();
    this.cb.onDamageNumber?.(bossPos.clone().add(new THREE.Vector3(0, 6.4, 0)), dmg, skill.color);
    this._afterBossDamage();
  }
  _afterBossDamage() {
    const frac = Math.max(0, this.bossHp / this.bossMax);
    const newPhase = frac > 0.6 ? 1 : frac > 0.25 ? 2 : 3;
    if (newPhase !== this.phase && this.bossHp > 0) {
      this.phase = newPhase;
      this.audio.setPhase(newPhase);
      this.cb.onPhase?.(newPhase);
      this.cb.onToast?.(newPhase === 2
        ? t('Phase 2：吐泡霧幕，索敵下降——靠錨鏈聲定位。', 'Phase 2: bubble mist; rely on chain sounds.')
        : t('Phase 3：狂暴！平台傾斜加大，連環橫掃。', 'Phase 3: enrage! Platforms tilt harder; chain flurries.'));
    }
    this.cb.onBossHp?.(Math.max(0, this.bossHp), this.bossMax, BOSS.hpBars);
    if (this.bossHp <= 0 && this.state === 'fight') this._clear();
  }
  _clear() {
    this.state = 'cleared';
    this._spawnBurst(this.bossGroup.position.clone().add(new THREE.Vector3(0, 3.5, 0)), 0x9fd8ff, 260);
    this.bossGroup.visible = false;
    this.jointMeshes.forEach(j => { j.visible = false; });
    this.audio.cleared(); this.audio.shatter();
    this.cb.onClear?.();
  }
  _spawnBurst(pos, color, n = 110) {
    const geo = new THREE.BufferGeometry();
    const arr = new Float32Array(n * 3), vel = [];
    for (let i = 0; i < n; i++) {
      arr.set([pos.x, pos.y, pos.z], i * 3);
      vel.push(new THREE.Vector3((Math.random() - 0.5) * 9, Math.random() * 8, (Math.random() - 0.5) * 9));
    }
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const points = new THREE.Points(geo, new THREE.PointsMaterial({ color, size: 0.2, transparent: true }));
    this.scene.add(points);
    this._bursts.push({ points, vel, born: performance.now() });
  }
  _pickMove() {
    const pool = BOSS.moves.filter(m => m.phase <= this.phase);
    return pool[Math.floor(Math.random() * pool.length)];
  }
  _startTelegraph(move, now) {
    this.telegraph = { move, endsAt: now + move.telegraphS * 1000, startedAt: now };
    this.audio.chainTelegraph();
    const target = this.aggro === 'player' ? this.playerPos : this.allyPos;
    this.teleRing.position.set(
      move.id === 'anchor_chain_sweep' || move.id === 'chain_sweep_each' ? this.bossGroup.position.x : target.x,
      0.85,
      move.id === 'anchor_chain_sweep' || move.id === 'chain_sweep_each' ? this.bossGroup.position.z : target.z);
    const radius = move.id.includes('sweep') ? 15 : move.id === 'mist_blind' ? 21 : 6.5;
    this.teleRing.scale.setScalar(radius);
    this.cb.onTelegraph?.(move);
  }
  _resolveMove(move, now) {
    const targetPos = this.aggro === 'player' ? this.playerPos : this.allyPos;
    const bossPos = this.bossGroup.position;
    const distBoss = Math.hypot(this.playerPos.x - bossPos.x, this.playerPos.z - bossPos.z);
    let hit = false;
    if (move.id === 'mist_blind') {
      this._mistUntil = now + 6000;
      this.cb.onToast?.(t('霧幕籠罩競技場——靠錨鏈聲與紅色漣漪定位。', 'Mist covers the arena — track chains and red ripples.'));
    } else if (move.id === 'bridge_clamp_fail') {
      // clamp the platform nearest the aggro target: it sinks, claw staggers 6 s
      let nearest = this.platforms[0], nd = 1e9;
      for (const p of this.platforms) {
        const d = Math.hypot(p.group.position.x - targetPos.x, p.group.position.z - targetPos.z);
        if (d < nd) { nd = d; nearest = p; }
      }
      nearest.sinkUntil = now + 5200;
      this._clampStaggerUntil = now + 6000;
      const onIt = Math.hypot(nearest.group.position.x - this.playerPos.x, nearest.group.position.z - this.playerPos.z) < 6;
      hit = onIt && this.aggro === 'player';
      this.cb.onToast?.(t('巨螯卡住橋板——6 秒 Switch 窗口，攻擊錨鏈關節！', 'Claw stuck in the deck — 6 s Switch window; strike the anchor joint!'));
    } else if (move.id.includes('sweep')) {
      hit = distBoss < 15.5 && this.aggro === 'player';
      if (move.id === 'chain_sweep_each') this._secondSweepAt = now + 950; // second 0.8 s telegraph beat
    } else if (move.id === 'twin_claw') {
      hit = Math.hypot(this.playerPos.x - targetPos.x, this.playerPos.z - targetPos.z) < 6.5 && this.aggro === 'player';
    } else if (move.id === 'whirlpool_per_sec') {
      this._whirlpoolUntil = now + 5000;
      this.cb.onToast?.(t('沉池漩渦！站上未沉平台即停止結算。', 'Whirlpool! Stand on a raised platform to stop the drain.'));
    }
    if (hit && move.dmgPct > 0) {
      let dmg = Math.round(FLOOR.playerHpMax * move.dmgPct);
      if (this.blocking) { dmg = Math.round(dmg * 0.4); this.audio.parry(); this.cb.onToast?.(t('盾格擋減傷 60%。', 'Blocked: 60% reduced.')); }
      this.cb.onPlayerDamage?.(dmg, move);
    } else if (move.dmgPct > 0 && this.aggro === 'ally') {
      this.cb.onToast?.(t('橋守學徒承受了攻擊——Switch 拉回仇恨！', 'The apprentice took the hit — Switch to pull aggro back!'));
      this.aggro = 'player';
    }
    this.telegraph = null;
    this.teleRing.material.opacity = 0;
    const speedUp = 1 + (BOSS.hpBars - Math.ceil(Math.max(0, this.bossHp) / BAR_HP)) * 0.1; // soft enrage +10%/bar
    this.nextMoveAt = now + (3400 / speedUp) * (this.jointsBroken >= 2 ? 1.35 : 1);
  }
  start() { if (!this._raf) this._loop(); }
  _loop = () => {
    this._raf = requestAnimationFrame(this._loop);
    const now = performance.now();
    const dt = Math.min(0.05, (now - this._last) / 1000); this._last = now;
    this._update(dt, now);
    if (this.cinemaPipeline) this.cinemaPipeline.render(this.scene);
    else this.renderer.render(this.scene, this.camera);
  };
  _update(dt, now) {
    const tSec = now / 1000;
    // player movement (arena-clamped)
    const fwd = (this.keys.has('w') ? 1 : 0) - (this.keys.has('s') ? 1 : 0) - this.moveVec.z;
    const strafe = (this.keys.has('d') ? 1 : 0) - (this.keys.has('a') ? 1 : 0) + this.moveVec.x;
    const speed = this.keys.has('shift') ? 9.8 : 5.8;
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    let mx = sin * fwd + cos * strafe, mz = cos * fwd - sin * strafe;
    const mLen = Math.hypot(mx, mz);
    const moving = mLen > 0.05 && now >= this.postDelayUntil && this.state !== 'dead';
    if (moving) {
      mx = mx / Math.max(1, mLen) * speed * dt;
      mz = mz / Math.max(1, mLen) * speed * dt;
      this.playerPos.x += mx; this.playerPos.z += mz;
      const r = Math.hypot(this.playerPos.x, this.playerPos.z);
      if (r > 20.5) { this.playerPos.x *= 20.5 / r; this.playerPos.z *= 20.5 / r; }
      this.playerGroup.rotation.y = Math.atan2(mx, mz);
    }
    this.playerGroup.position.copy(this.playerPos);
    this.playerRig?.updatePose?.({ speed: moving ? speed : 0, walkPhase: tSec * 9, time: tSec, combatReady: true });
    // ally follows offset, auto-attacks (apprentice behavior tree)
    const allyTarget = new THREE.Vector3(
      this.bossGroup.position.x + 7.5, 0.7, this.bossGroup.position.z + 6);
    if (this.state === 'fight') {
      const to = allyTarget.clone().sub(this.allyPos); to.y = 0;
      if (to.length() > 1.2) { to.normalize(); this.allyPos.addScaledVector(to, 4.6 * dt); }
      this.allyGroup.rotation.y = Math.atan2(this.bossGroup.position.x - this.allyPos.x, this.bossGroup.position.z - this.allyPos.z);
      if (now > this.allyAtkAt && this.bossHp > 0) {
        this.allyAtkAt = now + 1700;
        this.bossHp -= 430;
        this.cb.onDamageNumber?.(this.bossGroup.position.clone().add(new THREE.Vector3(2.5, 5.4, 0)), 430, '#a8e6c8');
        this._afterBossDamage();
      }
    }
    this.allyGroup.position.copy(this.allyPos);
    // platforms rotate / tilt / sink (winch rearrangement each bar)
    const rotSpeed = (this.phase >= 2 ? 0.045 : 0.028) * (this.jointsBroken >= 2 ? 0.45 : 1);
    this.platforms.forEach((p, i) => {
      p.angle += rotSpeed * dt * (i % 2 === 0 ? 1 : -0.7);
      p.group.position.x = Math.cos(p.angle) * 12.5;
      p.group.position.z = Math.sin(p.angle) * 12.5;
      const sinking = now < p.sinkUntil;
      const targetY = sinking ? -0.85 : 0.55 + Math.sin(tSec * 0.9 + i * 1.7) * 0.1;
      p.group.position.y += (targetY - p.group.position.y) * Math.min(1, dt * 2.2);
      p.group.rotation.z = Math.sin(tSec * 0.6 + i) * (this.phase >= 3 ? 0.075 : 0.035);
      p.group.rotation.y = -p.angle;
    });
    // whirlpool drain if not on a raised platform
    if (this._whirlpoolUntil > now && this.state === 'fight') {
      const onRaised = this.platforms.some(p => now >= p.sinkUntil &&
        Math.hypot(p.group.position.x - this.playerPos.x, p.group.position.z - this.playerPos.z) < 6);
      if (!onRaised && now - (this._whirlTick || 0) > 1000) {
        this._whirlTick = now;
        this.cb.onPlayerDamage?.(Math.round(FLOOR.playerHpMax * 0.10), BOSS.moves[5]);
      }
    }
    // boss idle / claw animation / joint follow
    if (this.state === 'fight' || this.state === 'intro') {
      this.bossGroup.position.y = 0.2 + Math.sin(tSec * 0.8) * 0.16;
      const target = this.aggro === 'player' ? this.playerPos : this.allyPos;
      const wantYaw = Math.atan2(target.x - this.bossGroup.position.x, target.z - this.bossGroup.position.z);
      let dy = wantYaw - this.bossGroup.rotation.y;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      this.bossGroup.rotation.y += dy * Math.min(1, dt * (this.jointsBroken >= 2 ? 0.5 : 0.9));
      const claws = this.bossGroup.userData.claws;
      const tele = this.telegraph ? 0.85 : 0;
      claws?.forEach((c, i) => { c.rotation.x = Math.sin(tSec * 1.6 + i * 2.6) * 0.14 - tele; });
      this.jointMeshes.forEach((j, i) => {
        const side = i === 0 ? -1 : 1;
        const local = new THREE.Vector3(side * 6.4, 3.4, 4.2);
        j.position.copy(this.bossGroup.localToWorld(local.clone()));
        j.rotation.y = tSec * 1.2;
        j.material.emissiveIntensity = this._clampStaggerUntil > now ? 1.8 : 0.55;
      });
    }
    // boss move cycle
    if (this.state === 'fight') {
      if (this._secondSweepAt && now > this._secondSweepAt && !this.telegraph) {
        this._secondSweepAt = 0;
        this._startTelegraph({ ...BOSS.moves[4], telegraphS: 0.8 }, now);
      } else if (!this.telegraph && now > this.nextMoveAt) {
        this._startTelegraph(this._pickMove(), now);
      }
      if (this.telegraph) {
        const remain = (this.telegraph.endsAt - now) / 1000;
        this.teleRing.material.opacity = 0.35 + 0.4 * Math.abs(Math.sin(tSec * 9));
        this.cb.onTelegraphTick?.(this.telegraph.move, Math.max(0, remain));
        if (remain <= 0) this._resolveMove(this.telegraph.move, now);
      }
    }
    this.mist.material.opacity += (((this._mistUntil > now) ? 0.34 : 0) - this.mist.material.opacity) * Math.min(1, dt * 1.6);
    this.pool.position.y = -0.4 + Math.sin(tSec * 0.7) * 0.05;
    // camera
    const cx = this.playerPos.x - Math.sin(this.yaw) * Math.cos(this.pitch) * this.camDist;
    const cz = this.playerPos.z - Math.cos(this.yaw) * Math.cos(this.pitch) * this.camDist;
    const cy = 2.4 + Math.sin(this.pitch) * this.camDist;
    this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 6));
    this.camera.lookAt(
      (this.playerPos.x + this.bossGroup.position.x) / 2, 2.6,
      (this.playerPos.z + this.bossGroup.position.z) / 2);
    // bursts
    this._bursts = this._bursts.filter((b) => {
      const age = (now - b.born) / 1000;
      if (age > 1.2) { this.scene.remove(b.points); b.points.geometry.dispose(); return false; }
      const arr = b.points.geometry.attributes.position.array;
      b.vel.forEach((v, i) => {
        v.y -= 7.5 * dt;
        arr[i * 3] += v.x * dt; arr[i * 3 + 1] += v.y * dt; arr[i * 3 + 2] += v.z * dt;
      });
      b.points.geometry.attributes.position.needsUpdate = true;
      b.points.material.opacity = 1 - age / 1.2;
      return true;
    });
  }
  projectToScreen(worldPos) {
    const v = worldPos.clone().project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * window.innerWidth, y: (-v.y * 0.5 + 0.5) * window.innerHeight, behind: v.z > 1 };
  }
}
