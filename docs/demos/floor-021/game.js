/**
* SAO 100 Floors — Floor 021 Boss fight: 閘守巨獺・巴倫 (Baren the Sluice Warden).
* 原作/Integral Factor 皆無第 21 層 Boss；New Aincrad (ALO)
* 21 層 stone golem 不可挪用，本戰未採用其形象或機制（見 floors/floor-021/boss.md）。
* Numbers from boss.md + data/frame-data.json: 5 HP bars, phases 100-70/70-35/35-0,
* telegraphs >= 0.8s, damage % of Lv.35 HP 6244, Switch/Q ally, LA 水鐘短劍「歸潮」.
* Arena: 55 m diameter circular hall, ring channel, 3-segment dam, 2 sluice gates.
*/
import * as THREE from 'three';
import { createAincradCinemaPipeline} from '../floor-001/aincrad-lighting.js';
import { loadSharedGlb} from './shared-rig-loader.js';
import {
MAT, makeOtterBoss, makeDamSegment, makeSluiceGate, makeStonePillar,
makeMonster, nameSprite
} from './world-assets.js';
import { FLOOR021, BOSS, PLAYER_SKILLS} from './world-data.js';
import { Floor021Audio} from './audio-engine.js';

const ARENA_R = BOSS.arenaDiameterM / 2; // 27.5 m

export class Floor021BossGame {
constructor(canvas, ui) {
this.canvas = canvas;
this.ui = ui;
this.audio = new Floor021Audio();
this.clock = new THREE.Clock();
this.elapsed = 0;
this.started = false;
this.finished = false;
this.qualityMode = matchMedia('(pointer: coarse)').matches? 'balanced': 'cinema';
this.fps = 60; this._fpsAcc = 0; this._fpsN = 0; this._fpsT = 0;

this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance'});
this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
this.renderer.toneMappingExposure = 1.04;
this.renderer.shadowMap.enabled = true;
this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
this.scene = new THREE.Scene();
this.scene.fog = new THREE.Fog(0x8fa8ba, 55, 170);
this.camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 500);

// player Lv.35 HP 6244 (design-spec denominator)
this.hpMax = FLOOR021.playerHpMax;
this.hp = this.hpMax;
this.playerPos = new THREE.Vector3(0, 0, 19);
this.playerYaw = Math.PI;
this.camYaw = 0; this.camPitch = 0.34; this.camDist = 12;
this.overview = false;
this.keys = new Set();
this.joy = { x: 0, y: 0};
this.walkPhase = 0;
this.attackT = 0; this.postMotionT = 0; this.blockT = 0;
this.invulnT = 0;

// ally for Switch (Q)
this.allyPos = new THREE.Vector3(4.5, 0, 17);
this.allyYaw = Math.PI;
this.allyActive = false; // true during Switch window: ally takes aggro & attacks
this.switchCd = 0;

// boss state: 5 bars; demo HP pool tuned so a full clear takes a few minutes
this.bossHpMax = 52000;
this.bossHp = this.bossHpMax;
this.bossPos = new THREE.Vector3(0, 0, -9);
this.bossYaw = 0;
this.phase = 1;
this.bossState = 'idle'; // idle | telegraph | active | recover | stranded | repair | dead
this.stateT = 2.2;
this.currentSkill = null;
this.damSegments = [];
this.crabs = [];
this.crabsSummoned = false;
this.finalSlamUsed = false;
this.waterLevel = 0.55;

this._buildLights();
this._buildArena();
this._buildActors();
this._bindInput();
this.setQuality(this.qualityMode, true);
this._resize();
addEventListener('resize', () => this._resize());
document.addEventListener('visibilitychange', () => { this.clock.getDelta();});
this._loop = this._loop.bind(this);
requestAnimationFrame(this._loop);
}

// ------------------------------------------------------------- scene
_buildLights() {
const sun = new THREE.DirectionalLight(0xfff0d8, 2.3);
sun.position.set(-40, 70, -25);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -45; sun.shadow.camera.right = 45;
sun.shadow.camera.top = 45; sun.shadow.camera.bottom = -45;
sun.shadow.camera.far = 220;
sun.shadow.bias = -0.0006;
this.scene.add(sun);
this.sun = sun;
this.scene.add(new THREE.HemisphereLight(0xaecade, 0x4d5a48, 0.8));
const sky = new THREE.Mesh(new THREE.SphereGeometry(240, 24, 14),
new THREE.ShaderMaterial({
side: THREE.BackSide, depthWrite: false, fog: false,
uniforms: { top: { value: new THREE.Color(0x5d92bd)}, low: { value: new THREE.Color(0xd9e4ea)}},
vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);}',
fragmentShader: `varying vec3 vP; uniform vec3 top; uniform vec3 low;
void main(){ float h = normalize(vP).y;
gl_FragColor = vec4(mix(low, top, smoothstep(0.02, 0.7, h)), 1.0);}`
}));
this.scene.add(sky);
import('three/addons/loaders/RGBELoader.js').then(({ RGBELoader}) => {
new RGBELoader().load(new URL('../floor-001/textures/pbr/aincrad_sky_1k.hdr', import.meta.url).href, (tex) => {
tex.mapping = THREE.EquirectangularReflectionMapping;
this.scene.environment = tex;
this.scene.environmentIntensity = 0.5;
}, undefined, () => {});
}).catch(() => {});
this.cinema = createAincradCinemaPipeline(this.renderer, this.camera);
}

_buildArena() {
const S = this.scene;
// circular stone hall floor (diameter 55 m, ceiling 20 m per design-spec)
const floor = new THREE.Mesh(new THREE.CircleGeometry(ARENA_R + 3, 48),
(() => { const m = MAT.cobble(); return m;})());
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
S.add(floor);
// ring channel （環形水槽）
const channel = new THREE.Mesh(new THREE.RingGeometry(ARENA_R - 6.5, ARENA_R - 1.2, 56),
new THREE.MeshStandardMaterial({ color: 0x6d5f4a, roughness: 1}));
channel.rotation.x = -Math.PI / 2; channel.position.y = -0.35;
channel.receiveShadow = true;
S.add(channel);
this.ringWater = new THREE.Mesh(new THREE.RingGeometry(ARENA_R - 6.2, ARENA_R - 1.5, 56), MAT.water());
this.ringWater.rotation.x = -Math.PI / 2;
this.ringWater.position.y = 0.05;
S.add(this.ringWater);
// arena wall with steel sluice frame band （鋼鐵可見度 ~25%)
const wall = new THREE.Mesh(new THREE.CylinderGeometry(ARENA_R + 3, ARENA_R + 3, 20, 48, 1, true), MAT.stone());
wall.material = wall.material.clone();
wall.material.side = THREE.BackSide;
wall.position.y = 10;
S.add(wall);
const steelBand = new THREE.Mesh(new THREE.TorusGeometry(ARENA_R + 2.6, 0.45, 8, 64), MAT.steel());
steelBand.rotation.x = Math.PI / 2;
steelBand.position.y = 12;
S.add(steelBand);
// handrail stone pillars (cover points)
this.pillars = [];
for (let i = 0; i < 6; i++) {
const a = (i / 6) * Math.PI * 2 + 0.35;
const pillar = makeStonePillar(5.2);
pillar.position.set(Math.cos(a) * 15.5, 0, Math.sin(a) * 15.5);
S.add(pillar);
this.pillars.push(pillar.position.clone());
}
// dam: 3 segments across the north side (boss nest)
for (let i = 0; i < 3; i++) {
const seg = makeDamSegment(9);
seg.position.set(-8.5 + i * 8.5, 0, -16.5 + Math.abs(i - 1) * 1.6);
seg.rotation.y = (i - 1) * 0.22;
S.add(seg);
this.damSegments.push({ mesh: seg, hp: 2600, broken: false});
}
// two operable sluice gates (east / west)
this.gates = [];
for (const [gx, gz, ry] of [[-ARENA_R + 2.2, -4, Math.PI / 2], [ARENA_R - 2.2, -4, -Math.PI / 2]]) {
const gate = makeSluiceGate(6, 7);
gate.position.set(gx, 0, gz);
gate.rotation.y = ry;
S.add(gate);
const label = nameSprite('可操作閘門（E 開閘放水）', '#a8e6f0');
label.position.set(gx * 0.88, 11.4, gz);
S.add(label);
this.gates.push({ mesh: gate, pos: new THREE.Vector3(gx * 0.82, 0, gz), cd: 0, anim: 0});
}
// shoal high ground （沉砂灘高處）south
const shoal = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.8, 1.1, 22), MAT.sand());
shoal.position.set(14, 0.55, 14);
shoal.receiveShadow = true; shoal.castShadow = true;
S.add(shoal);
this.shoalPos = new THREE.Vector3(14, 0, 14);
// telegraph ring (reused)
this.telegraph = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48),
new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false}));
this.telegraph.rotation.x = -Math.PI / 2;
this.telegraph.position.y = 0.12;
this.telegraph.visible = false;
S.add(this.telegraph);
}

_fallbackFigure(color, h = 1.72) {
const g = new THREE.Group();
const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, h - 0.85, 6, 12),
new THREE.MeshStandardMaterial({ color, roughness: 0.85}));
body.position.y = h / 2; body.castShadow = true;
g.add(body);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10),
new THREE.MeshStandardMaterial({ color: 0xe8c8a8, roughness: 0.8}));
head.position.y = h - 0.12; head.castShadow = true;
g.add(head);
return g;
}

_buildActors() {
// player
this.playerGroup = new THREE.Group();
this.playerGroup.position.copy(this.playerPos);
this.scene.add(this.playerGroup);
const pFallback = this._fallbackFigure(0x2e4a6b, 1.74);
this.playerGroup.add(pFallback);
this.playerRig = null;
loadSharedGlb('player_swordsman.glb', { targetHeight: 1.74, role: 'player'})
.then((res) => {
if (!res) return;
this.playerGroup.remove(pFallback);
this.playerGroup.add(res.group);
this.playerRig = res;
return loadSharedGlb('weapon_straight_sword.glb', { targetHeight: 1.15, role: 'weapon_sword'});
})
.then((w) => {
if (w && this.playerRig?.rightHandBone) {
w.group.rotation.set(Math.PI / 2.4, 0, 0);
this.playerRig.rightHandBone.add(w.group);
}
}).catch(() => {});
// ally (Switch partner)
this.allyGroup = new THREE.Group();
this.allyGroup.position.copy(this.allyPos);
const allyLabel = nameSprite('Switch 隊友', '#b8e8c8');
allyLabel.position.y = 2.7;
allyLabel.scale.set(3.2, 0.6, 1);
this.allyGroup.add(allyLabel);
this.scene.add(this.allyGroup);
const aFallback = this._fallbackFigure(0x6b3a4a, 1.64);
this.allyGroup.add(aFallback);
this.allyRig = null;
loadSharedGlb('ally_rapier_fencer.glb', { targetHeight: 1.64, role: 'ally'})
.then((res) => {
if (!res) return;
this.allyGroup.remove(aFallback);
this.allyGroup.add(res.group);
this.allyRig = res;
return loadSharedGlb('weapon_rapier.glb', { targetHeight: 1.1, role: 'weapon_rapier'});
})
.then((w) => {
if (w && this.allyRig?.rightHandBone) {
w.group.rotation.set(Math.PI / 2.4, 0, 0);
this.allyRig.rightHandBone.add(w.group);
}
}).catch(() => {});
// boss: procedural giant otter (original; NOT ALO stone golem)
this.bossGroup = makeOtterBoss();
this.bossGroup.position.copy(this.bossPos);
this.scene.add(this.bossGroup);
const bossLabel = nameSprite('閘守巨獺・巴倫', '#ffb08a');
bossLabel.position.y = 6.4;
this.bossGroup.add(bossLabel);
}

// ------------------------------------------------------------- input
_bindInput() {
addEventListener('keydown', (e) => {
const k = e.key.toLowerCase();
this.keys.add(k);
if (!this.started || this.finished) return;
if (k === 'v') this.overview =!this.overview;
if (k === 'e') this.triggerInteract();
if (k === 'q') this.triggerSwitch();
if (k === 'j') this.triggerAttack('normal');
if (k === '1') this.triggerAttack(0);
if (k === '2') this.triggerAttack(1);
if (k === '3') this.triggerAttack(2);
});
addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
let dragging = false, lx = 0, ly = 0, moved = 0;
this.canvas.addEventListener('pointerdown', (e) => { dragging = true; lx = e.clientX; ly = e.clientY; moved = 0;});
addEventListener('pointermove', (e) => {
if (!dragging) return;
const dx = e.clientX - lx, dy = e.clientY - ly;
moved += Math.abs(dx) + Math.abs(dy);
lx = e.clientX; ly = e.clientY;
this.camYaw -= dx * 0.0052;
this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.004, 0.05, 1.25);
});
addEventListener('pointerup', (e) => {
if (dragging && moved < 6 && this.started && e.target === this.canvas) this.triggerAttack('normal');
dragging = false;
});
this.canvas.addEventListener('wheel', (e) => {
this.camDist = THREE.MathUtils.clamp(this.camDist + Math.sign(e.deltaY) * 1.6, 7, 28);
}, { passive: true});
}

setJoystick(x, y) { this.joy.x = x; this.joy.y = y;}

start() {
this.started = true;
this.audio.ensure();
this.audio.startBossMusic(1);
this.ui.onBanner('閘守巨獺・巴倫', 'Baren the Sluice Warden — 5 條血・攻略隊 30–42 人（demo 單人＋Switch 隊友）');
this.ui.onToast('開閘放水可沖垮壩體、逼出腹部弱點；每招後搖即 Switch 窗口（Q）');
}

setQuality(mode, silent = false) {
this.qualityMode = mode;
const dpr = window.devicePixelRatio || 1;
if (mode === 'cinema') {
this.renderer.setPixelRatio(Math.min(dpr, 1.5));
this.renderer.shadowMap.enabled = true;
if (this.sun) this.sun.castShadow = true;
} else if (mode === 'balanced') {
this.renderer.setPixelRatio(Math.min(dpr, 1.25));
this.renderer.shadowMap.enabled = true;
if (this.sun) this.sun.castShadow = true;
} else {
this.renderer.setPixelRatio(1);
this.renderer.shadowMap.enabled = false;
if (this.sun) this.sun.castShadow = false;
}
this._resize();
if (!silent) this.ui.onToast(`畫質：${{ cinema: '電影', balanced: '平衡 60fps', turbo: '極速省電'}[mode]}`);
}

_resize() {
this.renderer.setSize(innerWidth, innerHeight);
this.camera.aspect = innerWidth / innerHeight;
this.camera.updateProjectionMatrix();
}

// ------------------------------------------------------------- player actions
triggerSwitch() {
if (!this.started || this.finished || this.switchCd > 0) return;
this.switchCd = 6;
this.allyActive = true;
this.invulnT = Math.max(this.invulnT, 1.2);
this.audio.switchCue();
this.ui.onBanner('Switch!', '隊友接手仇恨——趁後搖窗口輸出或開閘');
// swap positions' roles: ally dashes in, player steps back
const dir = new THREE.Vector3().subVectors(this.bossPos, this.playerPos).setY(0).normalize();
this.allyPos.copy(this.playerPos).addScaledVector(dir, 2.2);
this.playerPos.addScaledVector(dir, -2.4);
setTimeout(() => { this.allyActive = false;}, 5200);
}

triggerInteract() {
if (!this.started || this.finished) return;
for (const gate of this.gates) {
if (this.playerPos.distanceTo(gate.pos) < 6 && gate.cd <= 0) {
gate.cd = 18;
gate.anim = 0.001;
this.audio.gateOpen();
this.ui.onBanner('開閘放水!', '水流衝擊——沖垮壩體、巴倫被迫修壩露出腹部');
// surge: break one dam segment + stagger boss (weakness: 閘門放水的水流衝擊）
const seg = this.damSegments.find(s =>!s.broken);
if (seg) {
seg.broken = true;
seg.mesh.rotation.z = 0.5;
seg.mesh.position.y = -1.1;
this.audio.splash(true);
}
if (this.bossState!== 'dead') {
this.bossState = 'stranded';
this.stateT = 4.5;
this.telegraph.visible = false;
this.ui.onToast('巴倫擱淺修壩——腹部弱點暴露，Switch 爆發窗口！');
}
this._damageBoss(1400, '閘門放水衝擊');
return;
}
}
this.ui.onToast('靠近兩側可操作閘門按 E 開閘放水');
}

triggerAttack(kind) {
if (!this.started || this.finished || this.postMotionT > 0 || this.attackT > 0) return;
if (kind === 'normal') {
this.attackT = 0.34;
this.audio.swing();
this._playerHit(1.0, 5.2, '通常攻擊');
return;
}
const skill = PLAYER_SKILLS[kind];
if (!skill) return;
this.audio.skillGlow();
this.ui.onToast(`劍技：${skill.nameZh}（前搖 ${skill.preMotionMs}ms／後搖 ${skill.postMotionMs}ms）`);
this.attackT = skill.preMotionMs / 1000 + skill.activeS;
this.postMotionT = skill.postMotionMs / 1000;
if (skill.skillId === 'skill-f021-shield-switch-brace') {
this.blockT = 1.6;
this.audio.block();
return;
}
const range = skill.skillId.includes('thrown')? 20: 5.6;
setTimeout(() => this._playerHit(skill.damageMult * skill.hits, range, skill.nameZh), skill.preMotionMs);
}

_playerHit(mult, range, label) {
if (this.finished) return;
// crabs first if closer
let crab = null, crabD = range;
for (const c of this.crabs) {
if (!c.alive) continue;
const d = this.playerPos.distanceTo(c.mesh.position);
if (d < crabD) { crab = c; crabD = d;}
}
const bossD = this.playerPos.distanceTo(this.bossPos);
const exposed = this.bossState === 'stranded' || this.bossState === 'repair';
if (crab && (bossD > range || crabD < bossD - 2)) {
const dmg = Math.round(640 * mult * (0.92 + Math.random() * 0.16));
crab.hp -= dmg;
this.audio.hit();
this.ui.onDamage(crab.mesh.position.clone().add(new THREE.Vector3(0, 2.4, 0)), dmg, label);
if (crab.hp <= 0) {
crab.alive = false;
crab.mesh.visible = false;
this.audio.shatter();
this.ui.onToast('擊破閘口守衛蟹 Lv.37');
}
return;
}
if (bossD > range) {
if (range > 10) this.ui.onToast('投擲刃落空——距離太遠');
return;
}
this.playerYaw = Math.atan2(this.bossPos.x - this.playerPos.x, this.bossPos.z - this.playerPos.z);
let dmg = 640 * mult * (0.92 + Math.random() * 0.16);
if (exposed) dmg *= 1.9; // belly weakness during repair/stranded
// interrupt final slam by focusing tail root during telegraph
if (this.bossState === 'telegraph' && this.currentSkill?.id === 'baren_final_slam') {
this._interruptFinalSlam();
}
if (this.bossState === 'telegraph' && this.currentSkill?.id === 'baren_log_sweep' && range > 10) {
this.ui.onToast('投擲刃命中原木——抱木橫掃被提前打斷！');
this.bossState = 'recover';
this.stateT = 1.1;
this.telegraph.visible = false;
}
this._damageBoss(Math.round(dmg), label, exposed);
}

_damageBoss(dmg, label, crit = false) {
if (this.finished || this.bossHp <= 0) return;
this.bossHp = Math.max(0, this.bossHp - dmg);
this.audio.hit();
this.ui.onDamage(this.bossPos.clone().add(new THREE.Vector3(0, 4.6, 0)), dmg, label, false, crit);
const frac = this.bossHp / this.bossHpMax;
const newPhase = frac > 0.70? 1: frac > 0.35? 2: 3;
if (newPhase!== this.phase && this.bossHp > 0) {
this.phase = newPhase;
this.audio.setBossPhase(newPhase);
if (newPhase === 2) {
this.ui.onBanner('Phase 2：壩破與召喚', '巴倫開始修壩（腹部暴露）；召喚 4 隻閘口守衛蟹 Lv.37 守閘門');
this._summonCrabs();
} else {
this.ui.onBanner('Phase 3：棄壩狂暴', '尾拍浪頻率上升、後搖拉長——越危險，破綻越大');
for (const seg of this.damSegments) {
if (!seg.broken) { seg.broken = true; seg.mesh.rotation.z = 0.55; seg.mesh.position.y = -1.2;}
}
}
}
if (this.bossHp <= 0) this._bossDefeated(label);
}

_summonCrabs() {
if (this.crabsSummoned) return;
this.crabsSummoned = true;
for (const gate of this.gates) {
for (let i = 0; i < 2; i++) {
const mesh = makeMonster('crab');
mesh.position.set(gate.pos.x * 0.92, 0, gate.pos.z + (i? 4.5: -4.5));
const label = nameSprite('閘口守衛蟹 Lv.37', '#ffb08a');
label.position.y = 3.0;
mesh.add(label);
this.scene.add(mesh);
this.crabs.push({ mesh, hp: 3900, alive: true, atkT: 1 + i});
}
}
}

_interruptFinalSlam() {
this.bossState = 'stranded';
this.stateT = 6; // 6s stranded = LA window (boss.md)
this.telegraph.visible = false;
this.audio.setBossPhase(this.phase);
this.audio.splash(true);
this.ui.onBanner('打斷成功!', '巴倫擱淺癱瘓 6 秒——LA 競逐窗口，集火！');
}

_bossDefeated(lastLabel) {
this.finished = true;
this.bossState = 'dead';
this.telegraph.visible = false;
this.audio.stopBossMusic();
this.audio.shatter();
this.audio.laFanfare();
// persist clear flag alongside floor save
try {
const raw = localStorage.getItem('sao_f021_save');
const s = raw? JSON.parse(raw): { floor: 21, flags: []};
s.flags = [...new Set([...(s.flags || []), 'flag_f021_boss_cleared'])];
s.la = BOSS.lastAttackBonus;
localStorage.setItem('sao_f021_save', JSON.stringify(s));
} catch { /* ignore */}
this.ui.onVictory({
la: BOSS.lastAttackBonus,
drops: BOSS.drops,
lastLabel
});
}

_playerHurt(pct, label) {
if (this.finished || this.invulnT > 0) return;
let dmg = Math.round(this.hpMax * pct);
if (this.blockT > 0) { dmg = Math.round(dmg * 0.22); this.audio.block(); this.ui.onToast('頂盾格擋——Switch 窗口！（Q）');}
this.hp = Math.max(0, this.hp - dmg);
this.audio.hurt();
this.ui.onDamage(this.playerPos.clone().add(new THREE.Vector3(0, 2.5, 0)), dmg, label, true);
if (this.hp <= 0) {
this.finished = true;
this.audio.stopBossMusic();
this.ui.onDefeat();
}
}

_behindPillar() {
// cover check: a stone pillar roughly between player and boss
for (const p of this.pillars) {
const toPillar = new THREE.Vector3().subVectors(p, this.bossPos).setY(0);
const toPlayer = new THREE.Vector3().subVectors(this.playerPos, this.bossPos).setY(0);
const angle = toPillar.angleTo(toPlayer);
if (angle < 0.32 && toPillar.length() < toPlayer.length()) return true;
}
return false;
}

// ------------------------------------------------------------- boss AI
_pickSkill() {
const frac = this.bossHp / this.bossHpMax;
// final slam once in phase 3 at low HP (last bar)
if (this.phase === 3 &&!this.finalSlamUsed && frac < 0.18) {
this.finalSlamUsed = true;
return BOSS.skills.find(s => s.id === 'baren_final_slam');
}
const pool = BOSS.skills.filter(s => s.phases.includes(this.phase) && s.id!== 'baren_final_slam');
return pool[Math.floor(Math.random() * pool.length)];
}

_updateBoss(dt) {
const u = this.bossGroup.userData;
// idle animation: breathing, tail sway
const breathe = Math.sin(this.elapsed * 1.6) * 0.05;
u.body.scale.set(1 + breathe * 0.4, 0.82 + breathe, 1.65);
if (this.bossState!== 'telegraph') {
u.tail.rotation.x = Math.sin(this.elapsed * 1.3) * 0.14;
u.head.rotation.y = Math.sin(this.elapsed * 0.7) * 0.16;
}
if (this.finished) {
if (this.bossState === 'dead') {
this.bossGroup.rotation.z = THREE.MathUtils.lerp(this.bossGroup.rotation.z, 1.25, dt * 1.4);
this.bossGroup.position.y = THREE.MathUtils.lerp(this.bossGroup.position.y, -0.6, dt * 1.4);
}
return;
}
// face the aggro target (ally during Switch, else player)
const target = this.allyActive? this.allyPos: this.playerPos;
const distToTarget = this.bossPos.distanceTo(target);
const desiredYaw = Math.atan2(target.x - this.bossPos.x, target.z - this.bossPos.z);
let yawDiff = desiredYaw - this.bossYaw;
while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
this.bossYaw += yawDiff * Math.min(1, dt * (this.bossState === 'telegraph'? 0.7: 2.2));
this.bossGroup.rotation.y = this.bossYaw;
this.bossGroup.position.copy(this.bossPos);

this.stateT -= dt;
switch (this.bossState) {
case 'idle': {
// lumber toward target, keep some distance; stay near dam in phase 1
const homePull = this.phase === 1? new THREE.Vector3(0, 0, -10): null;
if (distToTarget > 8.5) {
const dir = new THREE.Vector3().subVectors(target, this.bossPos).setY(0).normalize();
this.bossPos.addScaledVector(dir, dt * (this.phase === 3? 3.4: 2.5));
} else if (homePull && this.bossPos.distanceTo(homePull) > 9) {
const dir = new THREE.Vector3().subVectors(homePull, this.bossPos).setY(0).normalize();
this.bossPos.addScaledVector(dir, dt * 1.8);
}
const r = Math.hypot(this.bossPos.x, this.bossPos.z);
if (r > ARENA_R - 6) { this.bossPos.x *= (ARENA_R - 6) / r; this.bossPos.z *= (ARENA_R - 6) / r;}
u.legs.forEach((leg, i) => { leg.rotation.x = Math.sin(this.elapsed * 4.4 + i * Math.PI) * 0.3;});
if (this.stateT <= 0) {
this.currentSkill = this._pickSkill();
this.bossState = 'telegraph';
this.stateT = this.currentSkill.preMotionMs / 1000;
this.audio.telegraphCue(this.currentSkill.id);
if (this.currentSkill.id === 'baren_final_slam') {
this.audio.setBossPhase(0); // music drops out, only draining water
this.ui.onBanner('全場蓄壓拍水!', '前搖 2.0 秒——躲石柱後，或集火尾根打斷（LA 窗口）');
} else {
this.ui.onToast(`巴倫・${this.currentSkill.nameZh}（前搖 ${(this.currentSkill.preMotionMs / 1000).toFixed(1)}s：${this.currentSkill.telegraph}）`);
}
// telegraph ring radius by skill
const radius = { baren_tail_wave: 13, baren_log_sweep: 10.5, baren_dive_charge: 7, baren_dam_breach: ARENA_R - 2, baren_final_slam: ARENA_R - 1}[this.currentSkill.id];
this.telegraph.scale.setScalar(radius);
this.telegraph.position.set(this.bossPos.x, 0.12, this.bossPos.z);
if (this.currentSkill.id === 'baren_dam_breach' || this.currentSkill.id === 'baren_final_slam') {
this.telegraph.position.set(0, 0.12, 0);
}
this.telegraph.visible = true;
}
break;
}
case 'telegraph': {
const skill = this.currentSkill;
const prog = 1 - this.stateT / (skill.preMotionMs / 1000);
this.telegraph.material.opacity = 0.35 + prog * 0.5;
if (skill.id === 'baren_tail_wave' || skill.id === 'baren_final_slam') {
u.tail.rotation.x = -0.25 - prog * 0.85; // tail raised high
}
if (skill.id === 'baren_log_sweep') u.body.rotation.y = prog * 0.5; // half-turn
if (skill.id === 'baren_dive_charge') this.bossGroup.position.y = -prog * 1.7; // submerge, ripples only
if (skill.id === 'baren_final_slam') {
this.waterLevel = THREE.MathUtils.lerp(this.waterLevel, 0.12, dt * 2); // channel drawn down
this.bossGroup.position.y = prog * 2.2; // climbs sluice top
}
if (this.stateT <= 0) this._bossStrike();
break;
}
case 'recover': {
u.tail.rotation.x = THREE.MathUtils.lerp(u.tail.rotation.x, 0.35, dt * 5);
u.body.rotation.y = THREE.MathUtils.lerp(u.body.rotation.y, 0, dt * 5);
this.bossGroup.position.y = THREE.MathUtils.lerp(this.bossGroup.position.y, 0, dt * 5);
if (this.stateT <= 0) {
this.bossState = 'idle';
// phase 3: faster attacks but longer recovery (already in postMotion)
this.stateT = this.phase === 3? 0.9 + Math.random() * 0.7: 1.5 + Math.random() * 1.1;
}
break;
}
case 'stranded': { // repair / stranded: belly exposed
this.bossGroup.rotation.z = Math.sin(this.elapsed * 2.2) * 0.06;
u.head.rotation.x = 0.35;
if (this.stateT <= 0) {
this.bossGroup.rotation.z = 0;
u.head.rotation.x = 0;
this.bossState = 'idle';
this.stateT = 1.2;
this.ui.onToast('巴倫爬起身——弱點窗口結束');
}
break;
}
default: break;
}
// ring water follows level
this.ringWater.position.y = -0.3 + this.waterLevel * 0.75;
this.waterLevel = THREE.MathUtils.lerp(this.waterLevel, 0.55, dt * 0.25);
}

_bossStrike() {
const skill = this.currentSkill;
this.telegraph.visible = false;
this.bossState = 'recover';
this.stateT = skill.postMotionMs / 1000;
const u = this.bossGroup.userData;
u.tail.rotation.x = 0.55;
const dist = this.playerPos.distanceTo(this.bossPos);
const covered = this._behindPillar();
const onShoal = this.playerPos.distanceTo(this.shoalPos) < 6.5;
const inChannel = Math.hypot(this.playerPos.x, this.playerPos.z) > ARENA_R - 6.5;
this.audio.splash(skill.id === 'baren_final_slam' || skill.id === 'baren_dam_breach');
switch (skill.id) {
case 'baren_tail_wave': {
if (dist < 13 &&!covered &&!onShoal) this._playerHurt(skill.damagePctHp.nonTank, '尾拍浪');
else if (dist < 13) this.ui.onToast(covered? '石柱擋下尾拍浪——Switch 打尾根！': '沉砂灘高處避開水浪');
break;
}
case 'baren_log_sweep': {
if (dist < 10.5 &&!covered) this._playerHurt(skill.damagePctHp.nonTank, '抱木橫掃');
break;
}
case 'baren_dive_charge': {
// charges along facing; hit if player in the channel lane
const dir = new THREE.Vector3(Math.sin(this.bossYaw), 0, Math.cos(this.bossYaw));
const toPlayer = new THREE.Vector3().subVectors(this.playerPos, this.bossPos).setY(0);
const along = toPlayer.dot(dir);
const lateral = Math.abs(toPlayer.x * dir.z - toPlayer.z * dir.x);
this.bossPos.addScaledVector(dir, 9);
if (along > 0 && along < 15 && lateral < 3.2 &&!covered) {
this._playerHurt(inChannel? skill.damagePctHp.nonTank: skill.damagePctHp.nonTank * 0.7, '潛水突襲');
}
break;
}
case 'baren_dam_breach': {
// raidwide flood: high ground / pillar grip avoids most
this.waterLevel = 1;
if (!covered &&!onShoal) this._playerHurt(0.32, '決堤沖場');
else this.ui.onToast('抓緊石柱／高處——決堤沖場後巴倫短暫擱淺');
setTimeout(() => {
if (!this.finished && this.bossState === 'recover') {
this.bossState = 'stranded';
this.stateT = 3.2;
}
}, 900);
break;
}
case 'baren_final_slam': {
this.audio.setBossPhase(this.phase);
this.waterLevel = 1;
if (!covered) this._playerHurt(0.92, '全場蓄壓拍水');
else this.ui.onToast('石柱後避開全場拍水——後搖 6 秒，集火！');
break;
}
default: break;
}
// ally chip damage during Switch window
if (this.allyActive &&!this.finished) this._damageBoss(900, '隊友 Switch 輸出');
}

_updateCrabs(dt) {
for (const c of this.crabs) {
if (!c.alive) continue;
const toPlayer = new THREE.Vector3().subVectors(this.playerPos, c.mesh.position).setY(0);
const dist = toPlayer.length();
c.atkT -= dt;
if (dist > 2.8) {
c.mesh.position.addScaledVector(toPlayer.normalize(), dt * 2.6);
c.mesh.rotation.y = Math.atan2(toPlayer.x, toPlayer.z);
} else if (c.atkT <= 0) {
c.atkT = 1.9;
this._playerHurt(0.09, '閘口守衛蟹');
}
}
}

// ------------------------------------------------------------- loop
_updatePlayer(dt) {
const sprint = this.keys.has('shift');
const speed = sprint? 10.5: 6.4;
let ix = 0, iz = 0;
if (this.keys.has('w') || this.keys.has('arrowup')) iz += 1;
if (this.keys.has('s') || this.keys.has('arrowdown')) iz -= 1;
if (this.keys.has('a') || this.keys.has('arrowleft')) ix -= 1;
if (this.keys.has('d') || this.keys.has('arrowright')) ix += 1;
ix += this.joy.x; iz -= this.joy.y;
const len = Math.hypot(ix, iz);
let moving = 0;
if (len > 0.08 && this.postMotionT <= 0 &&!this.finished) {
const nx = ix / Math.max(1, len), nz = iz / Math.max(1, len);
const sin = Math.sin(this.camYaw), cos = Math.cos(this.camYaw);
const wx = nx * cos - nz * sin;
const wz = -nz * cos - nx * sin;
this.playerPos.x += wx * speed * dt;
this.playerPos.z += wz * speed * dt;
const r = Math.hypot(this.playerPos.x, this.playerPos.z);
if (r > ARENA_R - 1.6) {
this.playerPos.x *= (ARENA_R - 1.6) / r;
this.playerPos.z *= (ARENA_R - 1.6) / r;
}
this.playerYaw = Math.atan2(wx, wz);
moving = Math.min(1, len) * (sprint? 1: 0.62);
}
this.walkPhase += dt * moving * 9;
this.playerGroup.position.copy(this.playerPos);
this.playerGroup.rotation.y = this.playerYaw;
if (this.playerRig?.updatePose) {
this.playerRig.updatePose({
speed: moving, walkPhase: this.walkPhase, time: this.elapsed,
combatReady: true,
attackType: this.attackT > 0? 'attack': 'none',
attackProg: this.attackT > 0? 1 - this.attackT / 0.5: 0,
wading: Math.hypot(this.playerPos.x, this.playerPos.z) > ARENA_R - 6.5? 0.6: 0
});
}
// ally follows / engages during Switch
const allyTarget = this.allyActive
? new THREE.Vector3().lerpVectors(this.bossPos, this.playerPos, 0.32)
: new THREE.Vector3(this.playerPos.x + 3.4, 0, this.playerPos.z + 2.2);
const allyDir = new THREE.Vector3().subVectors(allyTarget, this.allyPos).setY(0);
const allyDist = allyDir.length();
if (allyDist > 0.6) {
this.allyPos.addScaledVector(allyDir.normalize(), Math.min(allyDist, dt * 7.5));
this.allyYaw = Math.atan2(allyDir.x, allyDir.z);
} else if (this.allyActive) {
this.allyYaw = Math.atan2(this.bossPos.x - this.allyPos.x, this.bossPos.z - this.allyPos.z);
}
this.allyGroup.position.copy(this.allyPos);
this.allyGroup.rotation.y = this.allyYaw;
if (this.allyRig?.updatePose) {
this.allyRig.updatePose({
speed: allyDist > 0.6? 0.8: 0,
walkPhase: this.elapsed * 8, time: this.elapsed,
combatReady: true,
attackType: this.allyActive && Math.sin(this.elapsed * 3.4) > 0.55? 'attack': 'none',
attackProg: (this.elapsed * 1.7) % 1
});
}
// ally periodic damage while active (Switch output window)
if (this.allyActive &&!this.finished) {
this._allyDpsT = (this._allyDpsT || 0) + dt;
if (this._allyDpsT > 1.15) {
this._allyDpsT = 0;
this._damageBoss(720, '隊友 Switch 輸出');
}
}
}

_updateCamera(dt) {
if (this.overview) {
this.camera.position.lerp(new THREE.Vector3(0, 62, 44), Math.min(1, dt * 2.2));
this.camera.lookAt(0, 0, -4);
return;
}
const dist = this.camDist;
const cx = this.playerPos.x + Math.sin(this.camYaw) * Math.cos(this.camPitch) * dist;
const cz = this.playerPos.z + Math.cos(this.camYaw) * Math.cos(this.camPitch) * dist;
const cy = 2.4 + Math.sin(this.camPitch) * dist;
this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 7));
this.camera.lookAt(this.playerPos.x, 2.2, this.playerPos.z);
}

_loop() {
requestAnimationFrame(this._loop);
const dt = Math.min(0.05, this.clock.getDelta());
this.elapsed += dt;
this._fpsAcc += dt; this._fpsN++; this._fpsT += dt;
if (this._fpsT > 0.5) {
this.fps = Math.round(this._fpsN / this._fpsAcc);
this._fpsAcc = 0; this._fpsN = 0; this._fpsT = 0;
}
if (this.attackT > 0) this.attackT -= dt;
if (this.postMotionT > 0) this.postMotionT -= dt;
if (this.blockT > 0) this.blockT -= dt;
if (this.invulnT > 0) this.invulnT -= dt;
if (this.switchCd > 0) this.switchCd -= dt;
for (const gate of this.gates) {
if (gate.cd > 0) gate.cd -= dt;
if (gate.anim > 0 && gate.anim < 1) {
gate.anim = Math.min(1, gate.anim + dt * 0.5);
gate.mesh.userData.setOpen(gate.anim);
if (gate.anim >= 1) setTimeout(() => { gate.anim = 0; gate.mesh.userData.setOpen(0);}, 6000);
}
}
if (this.started) {
this._updatePlayer(dt);
this._updateBoss(dt);
this._updateCrabs(dt);
this._updateCamera(dt);
} else {
const a = this.elapsed * 0.06;
this.camera.position.set(Math.sin(a) * 26, 11 + Math.sin(this.elapsed * 0.13) * 2.4, 24 + Math.cos(a) * 6);
this.camera.lookAt(0, 3.4, -10);
this._updateBoss(dt * 0.35); // idle breathing behind title
}
if (this.started && (this._hudT = (this._hudT || 0) + dt) > 0.1) {
this._hudT = 0;
this.ui.onHud({
hp: Math.round(this.hp), hpMax: this.hpMax,
bossHp: this.bossHp, bossHpMax: this.bossHpMax, bossBars: BOSS.hpBars,
phase: this.phase, fps: this.fps, quality: this.qualityMode,
switchCd: Math.max(0, this.switchCd), allyActive: this.allyActive,
bossState: this.bossState
});
}
if (this.qualityMode === 'cinema' && this.cinema) this.cinema.render(this.scene);
else this.renderer.render(this.scene, this.camera);
}
}
