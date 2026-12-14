/**
 * Floor 024 main world engine: Panareze artificial island + pontoon
 * archipelago exploration, NPCs, field-monster real-time combat.
 * Lighting: shared aincrad-lighting cinema pipeline (4x MSAA, contact AO,
 * bloom) + CC0 HDRI/PBR referenced from ../floor-001/ (zero duplication).
 * Characters: shared GLB rig loader (../floor-001/models/) with procedural
 * fallback so the demo never hard-fails on a model fetch.
 */
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { createAincradCinemaPipeline } from '../floor-001/aincrad-lighting.js';
import { loadSharedGlb } from './shared-rig-loader.js';
import { makeMaterials, buildWorld, groundHeight, buildCrab, buildEel, buildHeron, buildTurtle } from './world-assets.js';
import { NPC_DEFS, MONSTER_DEFS, MONSTER_SPAWNS, LANDMARKS, SWORD_SKILLS, FLOOR, t } from './world-data.js';

const PBR_BASE = new URL('../floor-001/textures/pbr/', import.meta.url).href;

function nameSprite(text, color = '#f3efe6') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const ctx = c.getContext('2d');
  ctx.font = '600 44px "Noto Serif TC", serif'; ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 8;
  ctx.fillStyle = color; ctx.fillText(text, 256, 60);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  spr.scale.set(4.6, 0.86, 1);
  return spr;
}

function fallbackFigure(color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.95, 6, 12),
    new THREE.MeshStandardMaterial({ color, roughness: 0.7 }));
  body.position.y = 1.05; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xe8c8a8, roughness: 0.6 }));
  head.position.y = 1.95; g.add(head);
  return g;
}

export class Floor024WorldEngine {
  constructor(canvas, save, callbacks = {}) {
    this.canvas = canvas; this.save = save; this.cb = callbacks;
    this.keys = new Set(); this.moveVec = { x: 0, z: 0 };
    this.yaw = Math.PI; this.pitch = 0.32; this.camDist = 11; this.overview = false;
    this.quality = 'balanced'; this.hour = 9.5; this.fps = 0;
    this.playerPos = new THREE.Vector3(0, 1.6, 6);
    this.playerVelY = 0; this.attackCdUntil = 0; this.postDelayUntil = 0;
    this.nearestNpc = null; this.nearestLandmark = null;
    this._bursts = []; this._raf = null; this._last = performance.now();
    this._fpsAcc = 0; this._fpsN = 0; this._fpsTime = 0;
    this._initRenderer(); this._initScene(); this._initActors(); this._initInput();
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.camera = new THREE.PerspectiveCamera(58, 1, 0.1, 900);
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
    const w = window.innerWidth, h = window.innerHeight;
    const pr = this.quality === 'cinema' ? Math.min(devicePixelRatio, 2)
      : this.quality === 'balanced' ? Math.min(devicePixelRatio, 1.35) : 1;
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.cinemaPipeline?.resize?.(w, h);
  }
  setQuality(q) {
    this.quality = q;
    this.renderer.shadowMap.enabled = q !== 'fast';
    if (this.sun) this.sun.castShadow = q !== 'fast';
    this._resize();
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xa8c8dc);
    this.scene.fog = new THREE.FogExp2(0xc4d8e2, 0.0042); // morning lake mist
    new RGBELoader().load(`${PBR_BASE}aincrad_sky_1k.hdr`, (hdr) => {
      try {
        const pmrem = new THREE.PMREMGenerator(this.renderer);
        this.scene.environment = pmrem.fromEquirectangular(hdr).texture;
        hdr.dispose(); pmrem.dispose();
      } catch {}
    }, undefined, () => {});
    this.hemi = new THREE.HemisphereLight(0xbdd8ea, 0x3a4a42, 0.85);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xfff2dd, 2.6); // ~5600K noon
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -70; this.sun.shadow.camera.right = 70;
    this.sun.shadow.camera.top = 70; this.sun.shadow.camera.bottom = -70;
    this.sun.shadow.camera.far = 320; this.sun.shadow.bias = -0.0006;
    this.scene.add(this.sun); this.scene.add(this.sun.target);
    this.mats = makeMaterials();
    const { world, animated } = buildWorld(this.mats);
    this.scene.add(world); this.animated = animated;
    this.setHour(this.hour);
  }

  setHour(hour) {
    this.hour = hour;
    const f = Math.max(0, Math.min(1, (hour - 6) / 12)); // 06:00-18:00 arc
    const elev = Math.sin(f * Math.PI);
    const az = (f - 0.5) * Math.PI * 1.15;
    this.sun.position.set(Math.sin(az) * 160, 28 + elev * 130, Math.cos(az) * 90);
    const dusk = 1 - elev;
    this.sun.color.setHSL(0.1 - dusk * 0.045, 0.55 * dusk + 0.12, 0.72 - dusk * 0.1); // 5600K -> 3000K
    this.sun.intensity = 0.7 + elev * 2.1;
    this.hemi.intensity = 0.35 + elev * 0.55;
    this.scene.background.setHSL(0.56 - dusk * 0.09, 0.42, 0.32 + elev * 0.38);
    this.scene.fog.color.copy(this.scene.background).lerp(new THREE.Color(0xe8ecec), 0.45);
    this.scene.fog.density = 0.0032 + dusk * 0.0028;
    this.mats.lantern.emissiveIntensity = 0.35 + dusk * 2.4; // 2200K lanterns at dusk
    this.cinemaPipeline?.setMood(hour < 8 ? 'dawn' : hour > 16.5 ? 'dusk' : 'afternoon');
  }

  _initActors() {
    // player
    this.playerGroup = new THREE.Group();
    this.playerFallback = fallbackFigure(0x2a2f3a);
    const sword = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.15, 0.11),
      new THREE.MeshStandardMaterial({ color: 0xc8d4dc, metalness: 0.9, roughness: 0.25 }));
    sword.position.set(0.48, 1.15, 0.1); sword.rotation.z = 0.5;
    this.playerFallback.add(sword);
    this.playerGroup.add(this.playerFallback);
    this.playerGroup.position.copy(this.playerPos);
    this.scene.add(this.playerGroup);
    this.playerRig = null;
    loadSharedGlb('player_swordsman.glb', { targetHeight: 1.74, role: 'player' })
      .then((rig) => {
        if (!rig?.group) return;
        this.playerFallback.visible = false;
        this.playerRig = rig; this.playerGroup.add(rig.group);
        loadSharedGlb('weapon_straight_sword.glb', { targetHeight: 1.2, role: 'weapon_sword' })
          .then((w) => { if (w?.group && rig.rightHandBone) { w.group.rotation.set(Math.PI * 0.46, 0, 0); rig.rightHandBone.add(w.group); } })
          .catch(() => {});
      }).catch(() => {});

    // NPCs (all four, talkable)
    this.npcs = NPC_DEFS.map((def) => {
      const group = new THREE.Group();
      const gy = groundHeight(def.x, def.z);
      group.position.set(def.x, gy, def.z);
      const fallback = fallbackFigure(def.color);
      group.add(fallback);
      const label = nameSprite(t(def.nameZh, def.nameEn), '#ffe9b8');
      label.position.y = 2.75; group.add(label);
      const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.2),
        new THREE.MeshStandardMaterial({ color: 0xffd76a, emissive: 0xcc9420, emissiveIntensity: 1.5 }));
      marker.position.y = 3.35; group.add(marker);
      this.scene.add(group);
      loadSharedGlb(def.model, { targetHeight: 1.68, role: 'npc_argo' })
        .then((rig) => { if (rig?.group) { fallback.visible = false; group.add(rig.group); } })
        .catch(() => {});
      return { def, group, marker, baseY: gy };
    });

    // monsters
    const builders = { lake_crab: buildCrab, reed_eel: buildEel, mist_heron: buildHeron, reef_turtle: buildTurtle };
    this.monsters = MONSTER_SPAWNS.map((spawn) => {
      const def = MONSTER_DEFS.find(m => m.id === spawn.type);
      const group = builders[spawn.type](def.color, def.scale);
      const gy = groundHeight(spawn.x, spawn.z);
      group.position.set(spawn.x, Math.max(gy, 0.1), spawn.z);
      const label = nameSprite(t(def.nameZh, def.nameEn), def.elite ? '#ffb0a0' : '#f3efe6');
      label.position.y = 2.6 * def.scale; group.add(label);
      const barBg = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.22),
        new THREE.MeshBasicMaterial({ color: 0x14181e, transparent: true, opacity: 0.75, depthTest: false }));
      barBg.position.y = 2.25 * def.scale; group.add(barBg);
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.14),
        new THREE.MeshBasicMaterial({ color: 0xe0483e, depthTest: false }));
      bar.position.set(0, 2.25 * def.scale, 0.01); group.add(bar);
      this.scene.add(group);
      return { def, group, bar, hp: def.hp, home: new THREE.Vector3(spawn.x, gy, spawn.z), state: 'idle', atkAt: 0, telegraphUntil: 0, respawnAt: 0, wanderSeed: Math.random() * 10 };
    });
  }

  _initInput() {
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      this.keys.add(k);
      if (k === 'v') this.overview = !this.overview;
      if (k === 'e') this.cb.onInteract?.();
      if (k === 'j' || k === ' ') { e.preventDefault?.(); this.attack(0); }
      const idx = ['1', '2', '3', '4'].indexOf(k);
      if (idx >= 0) this.attack(idx);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    let dragging = false, lx = 0, ly = 0;
    this.canvas.addEventListener('pointerdown', (e) => { dragging = true; lx = e.clientX; ly = e.clientY; });
    window.addEventListener('pointerup', () => { dragging = false; });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      this.yaw -= (e.clientX - lx) * 0.005;
      this.pitch = Math.max(0.06, Math.min(1.25, this.pitch + (e.clientY - ly) * 0.004));
      lx = e.clientX; ly = e.clientY;
    });
    this.canvas.addEventListener('wheel', (e) => {
      this.camDist = Math.max(6, Math.min(26, this.camDist + Math.sign(e.deltaY) * 1.6));
    }, { passive: true });
    this.canvas.addEventListener('dblclick', () => this.attack(0));
  }
  setMoveVector(x, z) { this.moveVec = { x, z }; }
  teleport(x, z) {
    this.playerPos.set(x, groundHeight(x, z), z);
    this.cb.onToast?.(t('渡船抵達。船慢一點，人穩一點。', 'Ferry arrived. Slower boat, steadier people.'));
  }

  attack(skillIdx = 0) {
    const now = performance.now();
    if (now < this.attackCdUntil || now < this.postDelayUntil) return;
    const skill = SWORD_SKILLS[skillIdx] || SWORD_SKILLS[0];
    this.attackCdUntil = now + skill.preMs + skill.postMs + 120;
    this.postDelayUntil = now + skill.preMs + skill.postMs; // post-motion delay (hard stop)
    this.cb.onSwing?.(skill);
    skill.hits.forEach((hit, i) => {
      const at = skill.preMs + (hit.atMs ? hit.atMs - 220 : i * 160);
      setTimeout(() => this._resolveHit(skill, hit), Math.max(0, at));
    });
  }
  _resolveHit(skill, hit) {
    const facing = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    let hitAny = false;
    for (const m of this.monsters) {
      if (m.state === 'dead') continue;
      const to = m.group.position.clone().sub(this.playerPos); to.y = 0;
      const dist = to.length();
      if (dist > 3.6 * m.def.scale + 1.2) continue;
      if (dist > 0.1 && to.normalize().dot(facing) < 0.25) continue;
      hitAny = true;
      const thrustBonus = skill.thrust ? 1.15 : 1; // pierce weakness family
      const dmg = Math.round(640 * hit.mult * thrustBonus * (0.92 + Math.random() * 0.16));
      m.hp -= dmg; m.state = 'chase';
      this.cb.onDamageNumber?.(m.group.position.clone().add(new THREE.Vector3(0, 2.4, 0)), dmg, skill.color);
      this.cb.onHit?.();
      if (m.hp <= 0) this._killMonster(m);
      else this._updateBar(m);
    }
    if (!hitAny) this.cb.onWhiff?.();
  }
  _updateBar(m) {
    const f = Math.max(0, m.hp / m.def.hp);
    m.bar.scale.x = Math.max(0.001, f);
    m.bar.position.x = -(1 - f) * 1.05;
  }
  _killMonster(m) {
    m.state = 'dead'; m.respawnAt = performance.now() + 25000;
    this._spawnBurst(m.group.position.clone().add(new THREE.Vector3(0, 1, 0)), 0x9fd8ff);
    m.group.visible = false;
    const drops = [];
    for (const d of m.def.drops) if (Math.random() < d.chance) drops.push(d);
    this.cb.onKill?.(m.def, drops);
  }
  _spawnBurst(pos, color) {
    const n = 90;
    const geo = new THREE.BufferGeometry();
    const posArr = new Float32Array(n * 3), vel = [];
    for (let i = 0; i < n; i++) {
      posArr.set([pos.x, pos.y, pos.z], i * 3);
      vel.push(new THREE.Vector3((Math.random() - 0.5) * 6, Math.random() * 5.5, (Math.random() - 0.5) * 6));
    }
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const points = new THREE.Points(geo, new THREE.PointsMaterial({ color, size: 0.16, transparent: true, opacity: 1 }));
    this.scene.add(points);
    this._bursts.push({ points, vel, born: performance.now() });
    this.cb.onShatter?.();
  }

  start() { if (!this._raf) this._loop(); }
  _loop = () => {
    this._raf = requestAnimationFrame(this._loop);
    const now = performance.now();
    const dt = Math.min(0.05, (now - this._last) / 1000); this._last = now;
    this._fpsAcc += dt; this._fpsN++; this._fpsTime += dt;
    if (this._fpsTime > 0.5) {
      this.fps = Math.round(this._fpsN / this._fpsAcc);
      this._fpsAcc = 0; this._fpsN = 0; this._fpsTime = 0;
      this.cb.onFps?.(this.fps);
    }
    this._update(dt, now);
    if (this.quality !== 'fast' && this.cinemaPipeline) this.cinemaPipeline.render(this.scene);
    else this.renderer.render(this.scene, this.camera);
  };

  _update(dt, now) {
    const tSec = now / 1000;
    // movement (WASD relative to camera yaw; Shift sprint; swim slows)
    const fwd = (this.keys.has('w') ? 1 : 0) - (this.keys.has('s') ? 1 : 0) - this.moveVec.z;
    const strafe = (this.keys.has('d') ? 1 : 0) - (this.keys.has('a') ? 1 : 0) + this.moveVec.x;
    const inWater = groundHeight(this.playerPos.x, this.playerPos.z) < 0;
    const speed = (this.keys.has('shift') ? 9.5 : 5.6) * (inWater ? 0.45 : 1);
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    let mx = (sin * fwd + cos * strafe), mz = (cos * fwd - sin * strafe);
    const mLen = Math.hypot(mx, mz);
    const moving = mLen > 0.05 && now >= this.postDelayUntil;
    if (moving) {
      mx = mx / Math.max(1, mLen) * speed * dt;
      mz = mz / Math.max(1, mLen) * speed * dt;
      this.playerPos.x = Math.max(-170, Math.min(170, this.playerPos.x + mx));
      this.playerPos.z = Math.max(-195, Math.min(130, this.playerPos.z + mz));
      this.playerGroup.rotation.y = Math.atan2(mx, mz);
    }
    const gy = groundHeight(this.playerPos.x, this.playerPos.z);
    this.playerPos.y += (gy - this.playerPos.y) * Math.min(1, dt * 10);
    const bob = inWater ? Math.sin(tSec * 2.2) * 0.12 : 0;
    this.playerGroup.position.set(this.playerPos.x, this.playerPos.y + bob, this.playerPos.z);
    this.playerRig?.updatePose?.({ speed: moving ? speed : 0, walkPhase: tSec * (this.keys.has('shift') ? 11 : 8), time: tSec, combatReady: true });

    // camera
    if (this.overview) {
      this.camera.position.set(this.playerPos.x, 95, this.playerPos.z + 55);
      this.camera.lookAt(this.playerPos.x, 0, this.playerPos.z - 18);
    } else {
      const cx = this.playerPos.x - Math.sin(this.yaw) * Math.cos(this.pitch) * this.camDist;
      const cz = this.playerPos.z - Math.cos(this.yaw) * Math.cos(this.pitch) * this.camDist;
      const cy = this.playerPos.y + 2.2 + Math.sin(this.pitch) * this.camDist;
      this.camera.position.lerp(new THREE.Vector3(cx, Math.max(cy, 1.2), cz), Math.min(1, dt * 7));
      this.camera.lookAt(this.playerPos.x, this.playerPos.y + 2.0, this.playerPos.z);
    }
    this.sun.target.position.copy(this.playerPos);

    // ambient animation: water, gate ring, boats, npc markers, pontoon sway
    if (this.animated.water) this.animated.water.position.y = -0.55 + Math.sin(tSec * 0.7) * 0.05;
    if (this.animated.gateRing) this.animated.gateRing.rotation.z = tSec * 0.35;
    this.animated.boats.forEach((b, i) => { b.position.y = -0.35 + Math.sin(tSec * 0.9 + i * 2) * 0.09; b.rotation.z = Math.sin(tSec * 0.7 + i) * 0.02; });
    this.npcs.forEach((n, i) => {
      n.marker.position.y = 3.35 + Math.sin(tSec * 2.4 + i) * 0.14;
      n.marker.rotation.y = tSec * 1.8;
      n.group.rotation.y = Math.atan2(this.playerPos.x - n.group.position.x, this.playerPos.z - n.group.position.z);
    });

    // nearest NPC / landmark for interaction prompt
    let bestNpc = null, bestD = 4.6;
    for (const n of this.npcs) {
      const d = Math.hypot(n.group.position.x - this.playerPos.x, n.group.position.z - this.playerPos.z);
      if (d < bestD) { bestD = d; bestNpc = n; }
    }
    if (bestNpc !== this.nearestNpc) { this.nearestNpc = bestNpc; this.cb.onInteractPrompt?.(bestNpc?.def || null); }
    let bestLm = null; bestD = 1e9;
    for (const lm of LANDMARKS) {
      const d = Math.hypot(lm.x - this.playerPos.x, lm.z - this.playerPos.z);
      if (d < lm.r && d < bestD) { bestD = d; bestLm = lm; }
    }
    if (bestLm?.id !== this.nearestLandmark?.id) {
      this.nearestLandmark = bestLm;
      if (bestLm) this.cb.onLandmark?.(bestLm);
    }

    // monsters AI
    for (const m of this.monsters) {
      if (m.state === 'dead') {
        if (now > m.respawnAt) {
          m.hp = m.def.hp; m.state = 'idle'; m.group.visible = true;
          m.group.position.copy(m.home); this._updateBar(m);
        }
        continue;
      }
      const toPlayer = this.playerPos.clone().sub(m.group.position); toPlayer.y = 0;
      const dist = toPlayer.length();
      const playerInSafe = groundHeight(this.playerPos.x, this.playerPos.z) > 1.0 &&
        Math.hypot(this.playerPos.x, this.playerPos.z) < 27;
      if (m.state === 'idle' && dist < 17 && !playerInSafe) m.state = 'chase';
      if (m.state === 'chase') {
        if (dist > 42 || playerInSafe) { m.state = 'return'; }
        else if (dist > 2.3 * m.def.scale) {
          toPlayer.normalize();
          m.group.position.addScaledVector(toPlayer, m.def.speed * dt);
          m.group.position.y = Math.max(groundHeight(m.group.position.x, m.group.position.z), 0.05);
          m.group.rotation.y = Math.atan2(toPlayer.x, toPlayer.z);
        } else if (now > m.atkAt) {
          m.atkAt = now + 2100; m.telegraphUntil = now + 550; // visible wind-up
          setTimeout(() => {
            const d2 = Math.hypot(this.playerPos.x - m.group.position.x, this.playerPos.z - m.group.position.z);
            if (m.state !== 'dead' && d2 < 3.4 * m.def.scale) {
              const dmg = Math.round(FLOOR.playerHpMax * m.def.atkPct);
              this.cb.onPlayerDamage?.(dmg, m.def);
            }
          }, 550);
        }
      } else if (m.state === 'return') {
        const home = m.home.clone().sub(m.group.position); home.y = 0;
        if (home.length() < 1) { m.state = 'idle'; m.hp = Math.min(m.def.hp, m.hp + m.def.hp * 0.3); this._updateBar(m); }
        else { home.normalize(); m.group.position.addScaledVector(home, m.def.speed * 1.3 * dt); }
      } else {
        m.group.rotation.y += Math.sin(tSec * 0.4 + m.wanderSeed) * dt * 0.3;
      }
      // idle animation + telegraph flash + hp bar billboard
      const claws = m.group.userData.claws;
      if (claws) claws.forEach((c, i) => { c.rotation.x = Math.sin(tSec * 2.2 + i * 2.4 + m.wanderSeed) * 0.16 - (now < m.telegraphUntil ? 0.55 : 0); });
      const wings = m.group.userData.wings;
      if (wings) wings.forEach((w, i) => { w.rotation.z = (i === 0 ? -1 : 1) * Math.sin(tSec * 5.5) * 0.45; });
      m.bar.parent.children.forEach(ch => { if (ch.isMesh && ch.material?.depthTest === false) ch.quaternion.copy(this.camera.quaternion); });
      const shell = m.group.userData.shell;
      if (shell) shell.material.emissive?.setHex(now < m.telegraphUntil ? 0x661111 : 0x000000);
    }

    // shatter bursts
    this._bursts = this._bursts.filter((b) => {
      const age = (now - b.born) / 1000;
      if (age > 0.95) { this.scene.remove(b.points); b.points.geometry.dispose(); return false; }
      const arr = b.points.geometry.attributes.position.array;
      b.vel.forEach((v, i) => {
        v.y -= 7.5 * dt;
        arr[i * 3] += v.x * dt; arr[i * 3 + 1] += v.y * dt; arr[i * 3 + 2] += v.z * dt;
      });
      b.points.geometry.attributes.position.needsUpdate = true;
      b.points.material.opacity = 1 - age / 0.95;
      return true;
    });
  }

  projectToScreen(worldPos) {
    const v = worldPos.clone().project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * window.innerWidth, y: (-v.y * 0.5 + 0.5) * window.innerHeight, behind: v.z > 1 };
  }
}
