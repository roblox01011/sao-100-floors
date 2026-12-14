/**
* Floor 048 world engine: renderer + Floor 001 cinema lighting pipeline
* (../floor-001/aincrad-lighting.js: 4x MSAA, Contact AO, Bloom), day/water
* schedule lighting (environment.yaml 5600K noon / 2900K sunset), quality tiers,
* player controller (WASD/drag/Shift/V/touch), GLB rigs via shared-rig-loader
* (models referenced from../floor-001/models, zero duplicate binaries),
* monster realtime combat. AI-assisted.
*/
import * as THREE from 'three';
import { createAincradCinemaPipeline} from '../floor-001/aincrad-lighting.js';
import { loadSharedGlb} from './shared-rig-loader.js';
import * as A from './world-assets.js';
import { NODES, NPCS, MONSTERS, WATER_PERIODS, ENV, t} from './world-data.js';

export class WorldEngine {
constructor(canvas, hooks = {}) {
this.hooks = hooks;
this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true});
this.renderer.shadowMap.enabled = true;
this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
this.renderer.toneMappingExposure = 1.08;
this.scene = new THREE.Scene();
this.scene.background = new THREE.Color(0x9fc8e8);
this.scene.fog = new THREE.Fog(0xa8cbe4, 160, ENV.visibilityM.clear);
this.camera = new THREE.PerspectiveCamera(58, 1, 0.1, 1400);
this.pipeline = createAincradCinemaPipeline(this.renderer, this.camera);
this.M = A.materials();
this.wheels = []; this.monsters = []; this.npcActors = []; this.interactables = [];
this.playerPos = new THREE.Vector3(0, 0, 14); this.playerYaw = Math.PI; this.camYaw = Math.PI; this.camPitch = 0.32;
this.keys = {}; this.joy = { x: 0, y: 0}; this.overview = false;
this.elapsed = 0; this.dayT = 0.34; this.periodIdx = 0; this.periodTimer = 0;
this.quality = 'balanced'; this.fps = 60; this._fpsAcc = 0; this._fpsN = 0; this._fpsT = 0;
this.attackAnim = 0; this.walkPhase = 0; this.paused = false;
this._lights(); this._buildWorld(); this._bindInput(canvas); this.resize();
addEventListener('resize', () => this.resize());
document.addEventListener('visibilitychange', () => { this.paused = document.hidden;});
}
resize() {
const w = innerWidth, h = innerHeight;
const dprCap = this.quality === 'cinema'? 2: this.quality === 'balanced'? 1.5: 1;
this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
this.renderer.setSize(w, h);
this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
}
setQuality(q) {
this.quality = q;
this.sun.castShadow = q!== 'eco';
if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null;}
this.sun.shadow.mapSize.set(q === 'cinema'? 2048: 1024, q === 'cinema'? 2048: 1024);
this.resize();
}
_lights() {
this.sun = new THREE.DirectionalLight(0xfff2dd, 2.6);
this.sun.position.set(120, 180, 60); this.sun.castShadow = true;
this.sun.shadow.camera.left = -160; this.sun.shadow.camera.right = 160;
this.sun.shadow.camera.top = 160; this.sun.shadow.camera.bottom = -160;
this.sun.shadow.camera.far = 520; this.sun.shadow.bias = -0.0006;
this.sun.shadow.mapSize.set(1024, 1024);
this.scene.add(this.sun, this.sun.target);
this.hemi = new THREE.HemisphereLight(0xbfe0f5, 0x6a7a52, 0.75);
this.scene.add(this.hemi);
// upper-floor steel underside hint (steel visibility ~35%): dark ring far above edge
const ring = new THREE.Mesh(new THREE.RingGeometry(430, 900, 48),
new THREE.MeshBasicMaterial({ color: 0x39434e, side: THREE.DoubleSide, transparent: true, opacity: 0.55}));
ring.rotation.x = Math.PI / 2; ring.position.y = ENV.skyCeilingM * 0.62;
this.scene.add(ring);
}
_buildWorld() {
const M = this.M, S = this.scene;
const ground = new THREE.Mesh(new THREE.CircleGeometry(460, 56), M.grass);
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; S.add(ground);
const plaza = new THREE.Mesh(new THREE.CircleGeometry(30, 40), M.cobble);
plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.04; plaza.receiveShadow = true; S.add(plaza);
// canal NW->SE (z = x diagonal), water surface + stone banks
const canal = new THREE.Group();
const water = new THREE.Mesh(new THREE.PlaneGeometry(760, 15), M.water);
water.rotation.x = -Math.PI / 2; water.position.y = 0.22; canal.add(water);
this.canalWater = water;
for (const sz of [-8.6, 8.6]) {
const bank = new THREE.Mesh(new THREE.BoxGeometry(760, 1.1, 2.2), M.stone);
bank.position.set(0, 0.55, sz); bank.castShadow = bank.receiveShadow = true; canal.add(bank);
}
canal.rotation.y = -Math.PI / 4; canal.position.set(0, 0, 0);
S.add(canal);
// bridges over canal
for (const [x, z, ry] of [[0, 0, Math.PI / 4], [-95, -95, Math.PI / 4], [95, 95, Math.PI / 4], [-180, -180, Math.PI / 4]]) {
const b = A.makeBridge(M, 30); b.position.set(x, 0.4, z); b.rotation.y = ry; S.add(b);
}
// church facing plaza + teleport gate
const church = A.makeChurch(M); church.position.set(0, 0, -42); S.add(church);
const gate = new THREE.Group();
for (const sx of [-4.2, 4.2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 11, 10), M.stone); p.position.set(sx, 5.5, 0); p.castShadow = true; gate.add(p);}
const arch = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.55, 10, 24, Math.PI), M.bronze);
arch.position.y = 11; gate.add(arch);
const portal = new THREE.Mesh(new THREE.CircleGeometry(3.9, 28),
new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.4, side: THREE.DoubleSide}));
portal.position.y = 5.6; portal.scale.y = 1.35; gate.add(portal); this.portal = portal;
gate.position.set(0, 0, 4); S.add(gate);
this.interactables.push({ kind: 'gate47', pos: new THREE.Vector3(0, 0, 4), label: t('傳送門（47 層承接／49 層伏筆）', 'Teleport Gate (F047 link / F049 seed)')});
// artisan streets: rows of houses south (forge) & north (textile)
const rng = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647;};
const rand = rng(48048);
const houseAt = (x, z, ry, big = false) => {
const h = A.makeHouse(M, big? { w: 15, d: 13, h: 7.5, roofH: 4.5}: { w: 8 + rand() * 3, d: 7 + rand() * 3, h: 4.5 + rand() * 2, roofH: 2.6 + rand()});
h.position.set(x, 0, z); h.rotation.y = ry; S.add(h); return h;
};
// Lisbeth shop (canon: south, 1 wheel) & Ashley shop (canon: north, 2 wheels, ~3x)
houseAt(-35, 72, Math.PI, true);
this._wheel(-46, 66, 'south', 5.2);
houseAt(40, -84, 0, true);
this._wheel(28, -76, 'north', 4.6); this._wheel(52, -76, 'north', 4.6);
for (let i = 0; i < 9; i++) houseAt(-78 + i * 13 + rand() * 4, 88 + (i % 2) * 16, Math.PI + (rand() - 0.5) * 0.3);
for (let i = 0; i < 9; i++) houseAt(-16 + i * 13 + rand() * 4, -104 - (i % 2) * 16, (rand() - 0.5) * 0.3);
for (let i = 0; i < 7; i++) { // canal-side wheels
const u = -240 + i * 80, side = i % 2? 13: -13;
this._wheel(u + side * 0.707, u - side * 0.707, u > 0? 'south': 'north', 3.8 + rand() * 1.2);
}
// sluice office+ schedule board
houseAt(-105, -54, Math.PI * 0.75, true);
this._wheel(-116, -38, 'north', 4.4);
// caravan station: warehouse + carts
houseAt(-14, -178, 0.2, true); houseAt(18, -182, -0.15, true);
for (const [x, z, ry] of [[-6, -158, 0.4], [8, -156, -0.3], [16, -166, 1.2]]) {
const c = A.makeCart(M); c.position.set(x, 0, z); c.rotation.y = ry; S.add(c);
}
// quench yardpools + sheds
for (const [x, z] of [[158, 158], [172, 168], [150, 176]]) { const p = A.makeQuenchPool(M); p.position.set(x, 0, z); S.add(p);}
houseAt(178, 148, -0.7); houseAt(142, 150, 0.5);
// upstream forest + first sluice gate
const sluice = new THREE.Group();
for (const sx of [-7, 7]) { const p = new THREE.Mesh(new THREE.BoxGeometry(2.4, 13, 3), M.stone); p.position.set(sx, 6.5, 0); p.castShadow = true; sluice.add(p);}
const beam = new THREE.Mesh(new THREE.BoxGeometry(17, 1.6, 2.4), M.wood); beam.position.y = 13; sluice.add(beam);
const gateLeaf = new THREE.Mesh(new THREE.BoxGeometry(12, 8, 0.7), M.iron); gateLeaf.position.y = 5; sluice.add(gateLeaf);
sluice.position.set(-215, 0, -215); sluice.rotation.y = Math.PI / 4; S.add(sluice);
this.interactables.push({ kind: 'firstSluice', pos: new THREE.Vector3(-215, 0, -215), label: t('第一水閘', 'First Sluice [original]')});
// sluice labyrinth tower
const tower = A.makeSluiceTower(M); tower.position.set(235, 0, -235); tower.rotation.y = -Math.PI * 0.75; S.add(tower);
this.towerWheel = tower.userData.wheel;
this.interactables.push({ kind: 'bossGate', pos: new THREE.Vector3(222, 0, -222), label: t('水閘迷宮塔・青銅門→ Boss 廳', 'Sluice Tower bronze gate [original] → Boss Hall')});
// trees (instanced) + lamps along canal/plaza
const trees = [];
for (let i = 0; i < 130; i++) {
const a = rand() * Math.PI * 2, r = 70 + rand() * 330;
const x = Math.cos(a) * r, z = Math.sin(a) * r;
if (Math.abs(x - z) < 16) continue; // keep canal clear
trees.push([x, z, 0.8 + rand() * 1.1]);
}
for (let i = 0; i < 26; i++) trees.push([-250 + rand() * 90, -250 + rand() * 90, 1 + rand()]); // upstream forest
S.add(A.makeTrees(M, trees));
for (let i = 0; i < 14; i++) {
const a = (i / 14) * Math.PI * 2, lamp = A.makeLamp(M);
lamp.position.set(Math.cos(a) * 27, 0, Math.sin(a) * 27); S.add(lamp);
}
// node markers
for (const n of NODES) {
const sp = A.makeNameSprite(t(n.zh, n.en), n.tag === 'safe_zone'? '#ffe9b8': '#ffb3a0');
sp.position.set(n.pos[0], 13, n.pos[1]); sp.scale.set(17, 3.2, 1); S.add(sp);
}
this._spawnActors();
}
_wheel(x, z, district, radius) {
const { group, wheel} = A.makeWaterwheel(this.M, radius);
group.position.set(x, 0, z); group.rotation.y = Math.PI / 4;
this.scene.add(group);
this.wheels.push({ wheel, district, phase: Math.random() * 6});
}
_spawnActors() {
// player GLB (shared from floor-001) with procedural fallback capsule
this.playerGroup = new THREE.Group(); this.scene.add(this.playerGroup);
const fallback = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.0, 6, 12),
new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.6}));
fallback.position.y = 0.95; fallback.castShadow = true; this.playerGroup.add(fallback);
loadSharedGlb('player_swordsman.glb', { targetHeight: 1.78, role: 'player'}).then((rig) => {
if (!rig?.group) return;
this.playerGroup.remove(fallback); this.playerGroup.add(rig.group); this.playerRig = rig;
loadSharedGlb('weapon_straight_sword.glb', { targetHeight: 1.24, role: 'weapon_sword'}).then((w) => {
if (w?.group && rig.rightHandBone) {
w.group.rotation.set(Math.PI * 0.46, 0, 0); w.group.position.set(0, -0.02, 0.06);
rig.rightHandBone.add(w.group);
}
}).catch(() => {});
}).catch(() => {});
for (const npc of NPCS) {
const g = new THREE.Group(); g.position.set(npc.pos[0], 0, npc.pos[1]);
const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.0, 6, 12),
new THREE.MeshStandardMaterial({ color: npc.color, roughness: 0.65}));
body.position.y = 0.95; body.castShadow = true; g.add(body);
const label = A.makeNameSprite(`${t(npc.nameZh, npc.nameEn)}${npc.canon? '': ''}`, '#ffe9b8');
label.position.y = 2.75; g.add(label);
const ring = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.4, 28),
new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.85, side: THREE.DoubleSide}));
ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; g.add(ring);
this.scene.add(g);
const actor = { npc, group: g, rig: null, phase: Math.random() * 6};
this.npcActors.push(actor);
loadSharedGlb(npc.model, { targetHeight: 1.72, role: npc.rigRole}).then((rig) => {
if (!rig?.group) return;
g.remove(body); g.add(rig.group); actor.rig = rig;
}).catch(() => {});
}
const colors = { riverbank_crab: 0xb8563e, hill_longhorn_deer: 0x9a7a52, waterway_eel: 0x3e6e8e, sluice_statue: 0x8b93a0};
const spots = {
riverbank_crab: [[112, 122], [132, 146], [118, 152], [140, 126]],
hill_longhorn_deer: [[104, 116], [146, 138], [128, 108]],
waterway_eel: [[-198, -206], [-228, -198], [-206, -232], [-186, -222]],
sluice_statue: [[214, -214], [226, -204]],
};
for (const def of MONSTERS) for (const [x, z] of spots[def.id]) this._spawnMonster(def, x, z, colors[def.id]);
}
_spawnMonster(def, x, z, color) {
const mesh = A.makeMonsterMesh(this.M, def.id, color);
mesh.position.set(x, 0, z); this.scene.add(mesh);
const label = A.makeNameSprite(`${t(def.zh, def.en)} Lv${def.level[0]}–${def.level[1]}`, '#ffb3a0');
label.position.y = 4.6; mesh.add(label);
const hpBar = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.34),
new THREE.MeshBasicMaterial({ color: 0xe5484d, side: THREE.DoubleSide}));
hpBar.position.y = 3.9; mesh.add(hpBar);
this.monsters.push({ def, mesh, hpBar, hp: def.hp, home: new THREE.Vector3(x, 0, z), state: 'idle', atkT: 0, dead: false, respawnT: 0, phase: Math.random() * 6});
}
_bindInput(canvas) {
addEventListener('keydown', (e) => { this.keys[e.code] = true; if (e.code === 'KeyV') this.overview =!this.overview;});
addEventListener('keyup', (e) => { this.keys[e.code] = false;});
let drag = null;
canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY}; canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove', (e) => {
if (!drag) return;
this.camYaw -= (e.clientX - drag.x) * 0.005;
this.camPitch = THREE.MathUtils.clamp(this.camPitch + (e.clientY - drag.y) * 0.004, 0.05, 1.25);
drag = { x: e.clientX, y: e.clientY};
});
canvas.addEventListener('pointerup', () => { drag = null;});
canvas.addEventListener('wheel', (e) => { this.camDist = THREE.MathUtils.clamp((this.camDist || 13) + e.deltaY * 0.02, 6, 30);}, { passive: true});
}
get period() { return WATER_PERIODS[this.periodIdx];}
districtAt(pos) { return pos.z > 30? 'south': pos.z < -30? 'north': 'balanced';}
nearestInteractable() {
let best = null, bestD = 7;
for (const a of this.npcActors) {
const d = a.group.position.distanceTo(this.playerPos);
if (d < bestD) { bestD = d; best = { kind: 'npc', npc: a.npc, label: t(`與 ${a.npc.nameZh} 對話`, `Talk to ${a.npc.nameEn}`)};}
}
for (const it of this.interactables) {
const d = it.pos.distanceTo(this.playerPos);
if (d < bestD + 3) { bestD = d; best = it;}
}
return best;
}
update(dt) {
if (this.paused) return;
this.elapsed += dt;
this._fpsAcc += dt; this._fpsN++; this._fpsT += dt;
if (this._fpsT > 0.5) { this.fps = Math.round(this._fpsN / this._fpsAcc); this._fpsAcc = 0; this._fpsN = 0; this._fpsT = 0;}
// day cycle + water schedule: one period per 75s demo time
this.dayT = (this.dayT + dt / 450) % 1;
this.periodTimer += dt;
if (this.periodTimer > 75) {
this.periodTimer = 0; this.periodIdx = (this.periodIdx + 1) % WATER_PERIODS.length;
this.hooks.onPeriod?.(this.period);
}
const sunA = (this.dayT - 0.25) * Math.PI * 2;
const elev = Math.sin(sunA);
this.sun.position.set(Math.cos(sunA) * 260, Math.max(28, elev * 300), 110);
this.sun.target.position.copy(this.playerPos);
const dusk = THREE.MathUtils.clamp(1 - Math.abs(elev) * 2.4, 0, 1);
this.sun.color.setHSL(0.1 - dusk * 0.045, 0.55 + dusk * 0.3, 0.72 - dusk * 0.08); // 5600K noon -> 2900K sunset
this.sun.intensity = 0.7 + Math.max(0, elev) * 2.1;
this.hemi.intensity = 0.35 + Math.max(0, elev) * 0.5;
this.scene.background.setHSL(0.58 - dusk * 0.09, 0.52, 0.42 + Math.max(0, elev) * 0.3);
this.scene.fog.color.copy(this.scene.background);
this.pipeline?.setMood?.(dusk > 0.55? 'dusk': 'afternoon');
// waterwheels: priority district full speed, other half (water schedule)
for (const w of this.wheels) {
const speed = this.period.priority === 'balanced' || this.period.priority === w.district? 0.85: 0.42;
w.wheel.rotation.z -= dt * speed;
}
if (this.towerWheel) this.towerWheel.rotation.z -= dt * 0.5;
if (this.portal) this.portal.material.opacity = 0.32 + Math.sin(this.elapsed * 2.4) * 0.12;
// player movement (camera-relative)
const k = this.keys;
let mx = (k.KeyD? 1: 0) - (k.KeyA? 1: 0) + this.joy.x;
let mz = (k.KeyS? 1: 0) - (k.KeyW? 1: 0) + this.joy.y;
const mag = Math.hypot(mx, mz);
const speed = (k.ShiftLeft || k.ShiftRight)? 17: 8.5;
if (mag > 0.01) {
mx /= Math.max(1, mag); mz /= Math.max(1, mag);
const sin = Math.sin(this.camYaw), cos = Math.cos(this.camYaw);
const vx = (mx * cos - mz * sin) * speed, vz = (-mx * sin - mz * cos) * speed;
this.playerPos.x = THREE.MathUtils.clamp(this.playerPos.x + vx * dt, -380, 380);
this.playerPos.z = THREE.MathUtils.clamp(this.playerPos.z + vz * dt, -380, 380);
this.playerYaw = Math.atan2(vx, vz);
this.walkPhase += dt * speed * 1.35;
}
this.playerGroup.position.copy(this.playerPos);
this.playerGroup.rotation.y = this.playerYaw;
if (this.attackAnim > 0) this.attackAnim = Math.max(0, this.attackAnim - dt);
this.playerRig?.updatePose?.({
speed: mag > 0.01? Math.min(1, speed / 17): 0, walkPhase: this.walkPhase, time: this.elapsed,
combatReady: this.attackAnim > 0, attackType: this.attackAnim > 0? 'skill': 'none',
attackProg: this.attackAnim > 0? 1 - this.attackAnim / 0.45: 0, wading: 0,
});
for (const a of this.npcActors) {
a.group.rotation.y = Math.atan2(this.playerPos.x - a.group.position.x, this.playerPos.z - a.group.position.z);
a.rig?.updatePose?.({ speed: 0, walkPhase: 0, time: this.elapsed + a.phase, combatReady: false, attackType: 'none', attackProg: 0, wading: 0});
}
// monsters: aggro/chase/attack/respawn (respawn per design-spec, demo-accelerated x0.25)
for (const m of this.monsters) {
if (m.dead) {
m.respawnT -= dt;
if (m.respawnT <= 0) { m.dead = false; m.hp = m.def.hp; m.mesh.visible = true; m.mesh.position.copy(m.home);}
continue;
}
const d = m.mesh.position.distanceTo(this.playerPos);
m.hpBar.scale.x = Math.max(0.001, m.hp / m.def.hp);
m.hpBar.lookAt(this.camera.position.x, m.mesh.position.y + 3.9, this.camera.position.z);
if (m.mesh.userData.gear) m.mesh.userData.gear.rotation.z += dt * 1.4;
if (d < 26 && d > 3.4) {
const dir = this.playerPos.clone().sub(m.mesh.position).setY(0).normalize();
m.mesh.position.addScaledVector(dir, dt * 4.6);
m.mesh.rotation.y = Math.atan2(dir.x, dir.z) - Math.PI / 2;
m.state = 'chase';
} else if (d <= 3.4) {
m.atkT -= dt;
if (m.atkT <= 0) { m.atkT = 1.6; this.hooks.onPlayerHit?.(m);}
m.state = 'attack';
} else if (m.mesh.position.distanceTo(m.home) > 2) {
const dir = m.home.clone().sub(m.mesh.position).setY(0).normalize();
m.mesh.position.addScaledVector(dir, dt * 3);
m.state = 'return';
} else m.state = 'idle';
m.mesh.position.y = Math.abs(Math.sin(this.elapsed * 3 + m.phase)) * (m.state === 'chase'? 0.22: 0.05);
}
// camera
if (this.overview) {
this.camera.position.set(this.playerPos.x, 190, this.playerPos.z + 60);
this.camera.lookAt(this.playerPos.x, 0, this.playerPos.z);
} else {
const dist = this.camDist || 13;
const cx = this.playerPos.x - Math.sin(this.camYaw) * Math.cos(this.camPitch) * dist;
const cz = this.playerPos.z - Math.cos(this.camYaw) * Math.cos(this.camPitch) * dist;
const cy = 2 + Math.sin(this.camPitch) * dist;
this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), 0.16);
this.camera.lookAt(this.playerPos.x, 2.2, this.playerPos.z);
}
if (this.pipeline && this.quality!== 'eco') this.pipeline.render(this.scene);
else this.renderer.render(this.scene, this.camera);
}
damageMonster(m, dmg) {
if (m.dead) return false;
m.hp -= dmg;
if (m.hp <= 0) {
m.dead = true; m.mesh.visible = false; m.respawnT = m.def.respawnS * 0.25;
this.hooks.onMonsterKilled?.(m);
return true;
}
return false;
}
nearestMonster(range = 6.5) {
let best = null, bestD = range;
for (const m of this.monsters) {
if (m.dead) continue;
const d = m.mesh.position.distanceTo(this.playerPos);
if (d < bestD) { bestD = d; best = m;}
}
return best;
}
}
