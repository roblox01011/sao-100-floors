/**
* SAO 100 Floors — Floor 021「引水台地與歸水鎮」explorable world engine.
* Canon/game sources have no Floor 21; ALO stone golem not used.
* Shared modules: aincrad-lighting (cinema pipeline), shared-rig-loader
* (floor-001 glb-rig-loader pattern, zero binary duplication), CC0 PBR
* textures referenced from../floor-001/textures/pbr/.
* Controls: WASD move, drag orbit, Shift sprint, V overview, E interact,
* J / click attack, 1/2/3 sword skills (frame-data.json), touch joystick.
*/
import * as THREE from 'three';
import { createAincradCinemaPipeline} from '../floor-001/aincrad-lighting.js';
import { loadSharedGlb} from './shared-rig-loader.js';
import {
MAT, makeHouse, makeAqueduct, makeWaterClockPillar, makeMemorialWall,
makeSluiceGate, makeWaterwheel, makeConiferField, makeDamSegment,
makeMonster, makeSilverFish, makeSeedlingTray, nameSprite, pbrMaterial
} from './world-assets.js';
import { FLOOR021, WATER_CLOCK_PHASES, DEMO_CYCLE_SECONDS, NPCS, MONSTERS, PLAYER_SKILLS, QUESTS} from './world-data.js';
import { Floor021WorldAudio} from './world-audio.js';

const SAVE_KEY = 'sao_f021_save';
const BOUND_R = 112;

export class Floor021World {
constructor(canvas, ui) {
this.canvas = canvas;
this.ui = ui; // { onHud, onDialogue, onToast, onQuest, onDamage, onTarget}
this.audio = new Floor021WorldAudio();
this.clock = new THREE.Clock();
this.elapsed = 0;
this.started = false;
this.qualityMode = matchMedia('(pointer: coarse)').matches? 'balanced': 'cinema';
this.fps = 60; this._fpsAcc = 0; this._fpsN = 0; this._fpsT = 0;

this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance'});
this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
this.renderer.toneMappingExposure = 1.05;
this.renderer.shadowMap.enabled = true;
this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

this.scene = new THREE.Scene();
this.scene.fog = new THREE.Fog(0xc4d6e2, 90, 320);
this.camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 900);

// player state (Lv.35, HP 6244 per design-spec)
this.playerPos = new THREE.Vector3(0, 0, 11);
this.playerYaw = Math.PI; // face the water-clock pillar / aqueduct
this.camYaw = 0; this.camPitch = 0.32; this.camDist = 11;
this.overview = false;
this.keys = new Set();
this.joy = { x: 0, y: 0};
this.walkPhase = 0;
this.hp = FLOOR021.playerHpMax; this.hpMax = FLOOR021.playerHpMax;
this.col = 0; this.items = [];
this.attackT = 0; this.attackKind = 'none'; this.postMotionT = 0;
this.blockT = 0;

// quest / flag state (persisted; flags named per quests/*.md)
this.flags = new Set();
this.questStep = { main: 0, pine: 0, caravan: 0, wall: 0};
this.gatesOpened = new Set();
this._loadSave();

// water clock: demo accelerates 100 min -> DEMO_CYCLE_SECONDS, proportions per docs
this.cycleT = DEMO_CYCLE_SECONDS * 0.30; // start in 放水期 so the channel is alive
this.phase = null;

this.npcs = [];
this.monsters = [];
this.interactables = [];
this.fish = [];
this._buildLights();
this._buildWorld();
this._bindInput();
this.setQuality(this.qualityMode, true);
this._resize();
addEventListener('resize', () => this._resize());
document.addEventListener('visibilitychange', () => { this.clock.getDelta();});
this._loop = this._loop.bind(this);
requestAnimationFrame(this._loop);
}

// ------------------------------------------------------------- save
_loadSave() {
try {
const raw = localStorage.getItem(SAVE_KEY);
if (!raw) return;
const s = JSON.parse(raw);
if (Array.isArray(s.flags)) this.flags = new Set(s.flags);
if (s.questStep) Object.assign(this.questStep, s.questStep);
if (Array.isArray(s.gatesOpened)) this.gatesOpened = new Set(s.gatesOpened);
if (typeof s.col === 'number') this.col = s.col;
if (Array.isArray(s.items)) this.items = s.items;
} catch { /* fresh save */}
}
_save() {
try {
localStorage.setItem(SAVE_KEY, JSON.stringify({
floor: 21, flags: [...this.flags], questStep: this.questStep,
gatesOpened: [...this.gatesOpened], col: this.col, items: this.items,
playerId: localStorage.getItem('sao_player_id') || null
}));
} catch { /* storage unavailable */}
}
setFlag(flag) {
if (!this.flags.has(flag)) {
this.flags.add(flag);
this.ui.onToast(`World Flag 已寫入：${flag}`);
this._save();
}
}

// ------------------------------------------------------------- scene
_buildLights() {
// noon sunlight 5600K (environment.yaml), NW wind side
const sun = new THREE.DirectionalLight(0xfff2dd, 2.6);
sun.position.set(-70, 95, -45);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -120; sun.shadow.camera.right = 120;
sun.shadow.camera.top = 120; sun.shadow.camera.bottom = -120;
sun.shadow.camera.far = 320;
sun.shadow.bias = -0.0006;
this.scene.add(sun);
this.sun = sun;
this.scene.add(new THREE.HemisphereLight(0xbcd6ea, 0x5d6b4a, 0.85));
// sky dome + upper-floor steel underside ring （外緣採光：頭頂上層鋼骨底部）
const sky = new THREE.Mesh(new THREE.SphereGeometry(430, 24, 14),
new THREE.ShaderMaterial({
side: THREE.BackSide, depthWrite: false, fog: false,
uniforms: { top: { value: new THREE.Color(0x6fa8cf)}, mid: { value: new THREE.Color(0xc4d6e2)}, low: { value: new THREE.Color(0xe8e2d0)}},
vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);}',
fragmentShader: `varying vec3 vP; uniform vec3 top; uniform vec3 mid; uniform vec3 low;
void main(){ float h = normalize(vP).y;
vec3 c = h > 0.18? mix(mid, top, smoothstep(0.18, 0.75, h)): mix(low, mid, smoothstep(-0.12, 0.18, h));
gl_FragColor = vec4(c, 1.0);}`
}));
this.scene.add(sky);
const steelRing = new THREE.Mesh(new THREE.TorusGeometry(150, 3.2, 8, 64),
new THREE.MeshStandardMaterial({ color: 0x4a545e, metalness: 0.8, roughness: 0.5}));
steelRing.rotation.x = Math.PI / 2;
steelRing.position.y = 120;
this.scene.add(steelRing);
const steelDisc = new THREE.Mesh(new THREE.CircleGeometry(150, 48),
new THREE.MeshStandardMaterial({ color: 0x39424c, metalness: 0.7, roughness: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.35}));
steelDisc.rotation.x = Math.PI / 2;
steelDisc.position.y = 122;
this.scene.add(steelDisc);
// HDRI environment from floor-001 CC0 set (best-effort, non-blocking)
import('three/addons/loaders/RGBELoader.js').then(({ RGBELoader}) => {
new RGBELoader().load(new URL('../floor-001/textures/pbr/aincrad_sky_1k.hdr', import.meta.url).href, (tex) => {
tex.mapping = THREE.EquirectangularReflectionMapping;
this.scene.environment = tex;
this.scene.environmentIntensity = 0.55;
}, undefined, () => { /* keep hemisphere fallback */});
}).catch(() => { /* keep hemisphere fallback */});
this.cinema = createAincradCinemaPipeline(this.renderer, this.camera);
}

_ground() {
const g = new THREE.Group();
const base = new THREE.Mesh(new THREE.CircleGeometry(BOUND_R + 26, 56), MAT.grass());
base.rotation.x = -Math.PI / 2; base.receiveShadow = true;
g.add(base);
// town plaza cobble
const plaza = new THREE.Mesh(new THREE.CircleGeometry(17, 36), MAT.cobble());
plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.03, 4); plaza.receiveShadow = true;
g.add(plaza);
// conifer-edge pine-needle ground (north)
const pine = new THREE.Mesh(new THREE.PlaneGeometry(230, 78), MAT.pineNeedle());
pine.rotation.x = -Math.PI / 2; pine.position.set(-10, 0.02, -66); pine.receiveShadow = true;
g.add(pine);
// ebb shoal sand (south) with silver-sand patches
const shoal = new THREE.Mesh(new THREE.PlaneGeometry(190, 62), MAT.sand());
shoal.rotation.x = -Math.PI / 2; shoal.position.set(0, 0.02, 62); shoal.receiveShadow = true;
g.add(shoal);
for (let i = 0; i < 7; i++) {
const patch = new THREE.Mesh(new THREE.CircleGeometry(2.2 + (i % 3), 18), MAT.silverSand());
patch.rotation.x = -Math.PI / 2;
patch.position.set(-38 + i * 13, 0.05, 44 + (i % 3) * 7);
patch.receiveShadow = true;
g.add(patch);
}
// main channel under the aqueduct (E-W) — water level follows the clock
const channelBed = new THREE.Mesh(new THREE.PlaneGeometry(200, 7.5),
new THREE.MeshStandardMaterial({ color: 0x7a6a52, roughness: 1}));
channelBed.rotation.x = -Math.PI / 2; channelBed.position.set(0, -0.55, -18);
channelBed.receiveShadow = true;
g.add(channelBed);
this.channelWater = new THREE.Mesh(new THREE.PlaneGeometry(200, 6.8), MAT.water());
this.channelWater.rotation.x = -Math.PI / 2;
this.channelWater.position.set(0, 0.1, -18);
g.add(this.channelWater);
// three branch channels through town
for (const bx of [-24, 26]) {
const branch = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 34), MAT.water());
branch.rotation.x = -Math.PI / 2;
branch.position.set(bx, 0.06, 2);
g.add(branch);
}
// stepping stones in the channel （退水期露出石階）
for (let i = 0; i < 9; i++) {
const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.0, 0.5, 9), MAT.stone());
stone.position.set(-52 + i * 13, -0.1, -18 + (i % 2? 1.4: -1.4));
stone.castShadow = true; stone.receiveShadow = true;
g.add(stone);
}
return g;
}

_buildWorld() {
const S = this.scene;
S.add(this._ground());

// aqueduct across the terrace (deck y=13), channel beneath at z=-18
const aqueduct = makeAqueduct(200, 13);
aqueduct.position.set(0, 0, -18);
S.add(aqueduct);
this.aqueductWater = aqueduct.userData.channelWater;

// water-clock pillar at plaza center
this.clockPillar = makeWaterClockPillar();
this.clockPillar.position.set(0, 0, 0);
S.add(this.clockPillar);
this.interactables.push({ id: 'clock', name: '水鐘柱', pos: new THREE.Vector3(0, 0, 0), radius: 4.2});

// memorial wall (west)
const wall = makeMemorialWall();
wall.position.set(-16, 0, 6); wall.rotation.y = Math.PI / 2.6;
S.add(wall);
this.interactables.push({ id: 'wall', name: '記名牆', pos: new THREE.Vector3(-16, 0, 6), radius: 5});

// long-stay house street (east) + rent board
for (let i = 0; i < 5; i++) {
const house = makeHouse(6, 5, 3.4);
house.position.set(15 + i * 8.5, 0, 13);
house.rotation.y = Math.PI;
S.add(house);
}
const board = new THREE.Group();
const boardMesh = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.7, 0.12), MAT.wood());
boardMesh.position.y = 1.7; boardMesh.castShadow = true;
board.add(boardMesh);
const boardLabel = nameSprite('長住木屋・租金公告板', '#f0d9a8');
boardLabel.position.y = 3.1; boardLabel.scale.set(5.4, 1.0, 1);
board.add(boardLabel);
board.position.set(24, 0, 8.5);
S.add(board);

// inn「橋洞下」under the aqueduct arch
const inn = makeHouse(9, 6.5, 4.2);
inn.position.set(9, 0, -9.5);
S.add(inn);
const innLabel = nameSprite('旅店「橋洞下」420 Col/晚', '#ffd98a');
innLabel.position.set(9, 7.4, -9.5);
S.add(innLabel);
this.interactables.push({ id: 'inn', name: '旅店「橋洞下」', pos: new THREE.Vector3(9, 0, -6), radius: 4.5});

// waterwheels on the channel
this.wheels = [];
for (const wx of [-34, 38]) {
const wheel = makeWaterwheel(3.2);
wheel.position.set(wx, 0, -13.6);
S.add(wheel);
this.wheels.push(wheel.userData.wheel);
}

// conifer edge (north) + sunlit clearing ring (SW, Sunshine Forest homage)
S.add(makeConiferField(150, { x: -12, z: -68, w: 220, d: 70}, 11));
S.add(makeConiferField(46, { x: -62, z: 26, w: 52, d: 60}, 23));
const clearingLabel = nameSprite('陽光林隙', '#cfe8b8');
clearingLabel.position.set(-45, 5.5, 30);
S.add(clearingLabel);
// stone-wall grass ring in the clearing （石牆草地，致意地形）
for (let i = 0; i < 14; i++) {
const a = (i / 14) * Math.PI * 2;
const seg = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.1, 0.7), MAT.stone());
seg.position.set(-45 + Math.cos(a) * 9, 0.55, 30 + Math.sin(a) * 9);
seg.rotation.y = -a;
seg.castShadow = true; seg.receiveShadow = true;
S.add(seg);
}

// nursery village (NW): houses + seedling trays + fry pool
for (let i = 0; i < 3; i++) {
const h = makeHouse(5.5, 4.6, 3.1);
h.position.set(-58 + i * 8, 0, -56 + (i % 2) * 3);
h.rotation.y = 0.5 - i * 0.3;
S.add(h);
}
const tray = makeSeedlingTray();
tray.position.set(-47, 0, -45);
S.add(tray);
const nurseryLabel = nameSprite('苗圃村', '#b8e0a8');
nurseryLabel.position.set(-50, 6.4, -50);
S.add(nurseryLabel);

// sluice station (east): outpost + timetable board + holding pool「往湖畔」
const station = makeHouse(8, 6, 3.8);
station.position.set(58, 0, -2);
station.rotation.y = Math.PI;
S.add(station);
const stationLabel = nameSprite('閘口站', '#a8e6f0');
stationLabel.position.set(58, 7.2, -2);
S.add(stationLabel);
const pool = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.5, 22), MAT.stone());
pool.position.set(64, 0.25, -9); pool.receiveShadow = true;
S.add(pool);
const poolWater = new THREE.Mesh(new THREE.CircleGeometry(3.05, 22), MAT.water());
poolWater.rotation.x = -Math.PI / 2; poolWater.position.set(64, 0.52, -9);
S.add(poolWater);
const poolLabel = nameSprite('暫存池・往湖畔', '#b8e0a8');
poolLabel.position.set(64, 2.6, -9);
S.add(poolLabel);
this.interactables.push({ id: 'pool', name: '暫存池（往湖畔）', pos: new THREE.Vector3(64, 0, -9), radius: 5});

// three sluice gates along the channel + Baren's dam at the main gate
this.gates = [];
const gateXs = [30, 52, 74];
gateXs.forEach((gx, i) => {
const gate = makeSluiceGate(6.4, 6.4);
gate.position.set(gx, 0, -18);
gate.rotation.y = Math.PI / 2;
S.add(gate);
const label = nameSprite(`第${['一', '二', '三'][i]}道閘門`, '#a8e6f0');
label.position.set(gx, 11.6, -18);
S.add(label);
const opened = this.gatesOpened.has(i);
gate.userData.setOpen(opened? 1: 0);
this.gates.push({ mesh: gate, index: i, open: opened, anim: opened? 1: 0});
this.interactables.push({ id: `gate${i}`, name: `第${['一', '二', '三'][i]}道閘門`, pos: new THREE.Vector3(gx, 0, -13.5), radius: 5.5});
});
// dam segments blocking the main channel east of gate 3 (quest: 查閘）
this.dam = new THREE.Group();
for (let i = 0; i < 3; i++) {
const seg = makeDamSegment(7.5);
seg.position.set(82, 0, -21.5 + i * 3.6);
seg.rotation.y = Math.PI / 2 + (i - 1) * 0.14;
this.dam.add(seg);
}
S.add(this.dam);
const damLabel = nameSprite('三層壩體（巨獺巢）', '#f0b8a8');
damLabel.position.set(82, 5.4, -18);
S.add(damLabel);
this.interactables.push({ id: 'dam', name: '三層壩體', pos: new THREE.Vector3(80, 0, -14), radius: 6});

// sluice tower / labyrinth entrance (far east) -> boss.html portal
const tower = new THREE.Group();
const towerBody = new THREE.Mesh(new THREE.CylinderGeometry(7, 8.6, 34, 18), MAT.stone());
towerBody.position.y = 17; towerBody.castShadow = true; towerBody.receiveShadow = true;
tower.add(towerBody);
const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(8.6, 6, 18), MAT.roof());
towerRoof.position.y = 37; towerRoof.castShadow = true;
tower.add(towerRoof);
const towerGate = makeSluiceGate(5.4, 6.8);
towerGate.position.set(0, 0, 8.2);
tower.add(towerGate);
const portalGlow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 6.2),
new THREE.MeshBasicMaterial({ color: 0x7fd4e8, transparent: true, opacity: 0.4, side: THREE.DoubleSide}));
portalGlow.position.set(0, 3.1, 8.05);
tower.add(portalGlow);
this.portalGlow = portalGlow;
const towerLabel = nameSprite('閘門塔・迷宮 → Boss 房', '#f0b8a8');
towerLabel.position.y = 15;
tower.add(towerLabel);
tower.position.set(94, 0, -18);
tower.rotation.y = -Math.PI / 2;
S.add(tower);
this.interactables.push({ id: 'boss_portal', name: '閘門塔 Boss 房入口', pos: new THREE.Vector3(85.5, 0, -18), radius: 6});

// transfer gate （轉移門）south of plaza
const tg = new THREE.Group();
for (const sx of [-1, 1]) {
const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 6.4, 12), MAT.stone());
pillar.position.set(sx * 2.6, 3.2, 0); pillar.castShadow = true;
tg.add(pillar);
}
const tgGlow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 5.8),
new THREE.MeshBasicMaterial({ color: 0xa8c8f0, transparent: true, opacity: 0.32, side: THREE.DoubleSide}));
tgGlow.position.y = 3.0;
tg.add(tgGlow);
const tgLabel = nameSprite('歸水鎮・轉移門', '#c8dcf8');
tgLabel.position.y = 7.6;
tg.add(tgLabel);
tg.position.set(0, 0, 23);
S.add(tg);

// silver fish in the channel (non-hostile water-level signal)
for (let i = 0; i < 14; i++) {
const fish = makeSilverFish();
fish.position.set(-70 + i * 10, 0.05, -18 + Math.sin(i * 2.1) * 1.8);
S.add(fish);
this.fish.push({ mesh: fish, seed: i * 1.37});
}

this._buildPlayer();
this._buildNpcs();
this._buildMonsters();
}

_fallbackFigure(color, h = 1.72) {
const g = new THREE.Group();
const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.85});
const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, h - 0.85, 6, 12), mat);
body.position.y = h / 2; body.castShadow = true;
g.add(body);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10),
new THREE.MeshStandardMaterial({ color: 0xe8c8a8, roughness: 0.8}));
head.position.y = h - 0.12; head.castShadow = true;
g.add(head);
return g;
}

_buildPlayer() {
this.playerGroup = new THREE.Group();
this.playerGroup.position.copy(this.playerPos);
this.scene.add(this.playerGroup);
this.playerRig = null;
const fallback = this._fallbackFigure(0x2e4a6b, 1.74);
this.playerGroup.add(fallback);
loadSharedGlb('player_swordsman.glb', { targetHeight: 1.74, role: 'player'})
.then((res) => {
if (!res) return;
this.playerGroup.remove(fallback);
this.playerGroup.add(res.group);
this.playerRig = res;
return loadSharedGlb('weapon_straight_sword.glb', { targetHeight: 1.15, role: 'weapon_sword'});
})
.then((w) => {
if (w && this.playerRig?.rightHandBone) {
w.group.rotation.set(Math.PI / 2.4, 0, 0);
this.playerRig.rightHandBone.add(w.group);
}
})
.catch(() => { /* fallback figure stays */});
}

_buildNpcs() {
for (const def of NPCS) {
const group = new THREE.Group();
group.position.set(def.pos[0], 0, def.pos[1]);
group.rotation.y = Math.atan2(-def.pos[0], 6 - def.pos[1]);
const label = nameSprite(def.nameZh, '#ffe9b8');
label.position.y = def.height + 0.85;
group.add(label);
const marker = nameSprite('！', '#ffd24d');
marker.position.y = def.height + 1.55;
marker.scale.set(0.7, 0.7, 1);
group.add(marker);
const fallback = this._fallbackFigure(def.color, def.height);
group.add(fallback);
this.scene.add(group);
const npc = { def, group, marker, rig: null, baseY: 0};
this.npcs.push(npc);
loadSharedGlb(def.model, { targetHeight: def.height, role: 'ally'})
.then((res) => {
if (!res) return;
group.remove(fallback);
group.add(res.group);
npc.rig = res;
})
.catch(() => { /* fallback stays */});
this.interactables.push({
id: `npc_${def.id}`, name: def.nameZh,
pos: new THREE.Vector3(def.pos[0], 0, def.pos[1]), radius: 4.2, npc
});
}
}

_buildMonsters() {
for (const def of MONSTERS) {
const mesh = makeMonster(def.id);
mesh.position.set(def.pos[0], def.id === 'owl'? 3.2: 0, def.pos[1]);
const label = nameSprite(`${def.nameZh} Lv.${def.level}`, def.elite? '#ffb08a': '#f0c8c8');
label.position.y = def.id === 'crab'? 3.0: 3.4;
mesh.add(label);
this.scene.add(mesh);
this.monsters.push({
def, mesh, hp: def.hp, hpMax: def.hp, home: mesh.position.clone(),
state: 'idle', atkT: 0, telegraphT: 0, respawnT: 0, alive: true
});
}
}

  // ------------------------------------------------------------- input
  _bindInput() {
    addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      this.keys.add(k);
      if (!this.started) return;
      if (k === 'v') { this.overview = !this.overview; this.ui.onToast(this.overview ? '俯瞰視角（V 返回）' : '跟隨視角'); }
      if (k === 'e') this.triggerInteract();
      if (k === 'j') this.triggerAttack('normal');
      if (k === '1') this.triggerAttack(0);
      if (k === '2') this.triggerAttack(1);
      if (k === '3') this.triggerAttack(2);
    });
    addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    let dragging = false, lx = 0, ly = 0, moved = 0;
    this.canvas.addEventListener('pointerdown', (e) => { dragging = true; lx = e.clientX; ly = e.clientY; moved = 0; });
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
      this.camDist = THREE.MathUtils.clamp(this.camDist + Math.sign(e.deltaY) * 1.6, 6, 26);
    }, { passive: true });
  }

  setJoystick(x, y) { this.joy.x = x; this.joy.y = y; }

  start() {
    this.started = true;
    this.audio.ensure();
    this.audio.startTownMusic();
    this.ui.onQuest(this.questSummary());
  }

  // ------------------------------------------------------------- quality
  setQuality(mode, silent = false) {
    this.qualityMode = mode;
    const dpr = window.devicePixelRatio || 1;
    if (mode === 'cinema') { // 電影：4×MSAA pipeline + AO/Bloom, full shadows
      this.renderer.setPixelRatio(Math.min(dpr, 1.5));
      this.renderer.shadowMap.enabled = true;
      if (this.sun) this.sun.castShadow = true;
    } else if (mode === 'balanced') { // 平衡 60fps
      this.renderer.setPixelRatio(Math.min(dpr, 1.25));
      this.renderer.shadowMap.enabled = true;
      if (this.sun) this.sun.castShadow = true;
    } else { // 極速省電
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
      if (this.sun) this.sun.castShadow = false;
    }
    this._resize();
    if (!silent) this.ui.onToast(`畫質：${{ cinema: '電影', balanced: '平衡 60fps', turbo: '極速省電' }[mode]}`);
  }

  _resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this.cinema?.resize) this.cinema.resize(w, h, this.renderer.getPixelRatio());
  }

  // ------------------------------------------------------------- water clock
  _phaseAt(cycleT) {
    const totalMin = WATER_CLOCK_PHASES.reduce((a, p) => a + p.minutes, 0); // 100
    let acc = 0;
    for (const p of WATER_CLOCK_PHASES) {
      const dur = (p.minutes / totalMin) * DEMO_CYCLE_SECONDS;
      if (cycleT < acc + dur) return { phase: p, frac: (cycleT - acc) / dur, remainS: acc + dur - cycleT };
      acc += dur;
    }
    return { phase: WATER_CLOCK_PHASES[0], frac: 0, remainS: DEMO_CYCLE_SECONDS };
  }

  _updateWaterClock(dt) {
    this.cycleT = (this.cycleT + dt) % DEMO_CYCLE_SECONDS;
    const { phase, frac, remainS } = this._phaseAt(this.cycleT);
    const idx = WATER_CLOCK_PHASES.indexOf(phase);
    const next = WATER_CLOCK_PHASES[(idx + 1) % WATER_CLOCK_PHASES.length];
    const level = THREE.MathUtils.lerp(phase.level, next.level, frac * frac * (3 - 2 * frac));
    this.waterLevel = level;
    if (this.phase?.id !== phase.id) {
      this.phase = phase;
      this.audio.setPhase(phase.id);
      this.audio.clockTick();
      this.ui.onToast(`水鐘換格：${phase.nameZh}——${phase.note}`);
    }
    this.clockPillar.userData.setLevel(level);
    this.channelWater.position.y = -0.42 + level * 0.95;
    if (this.aqueductWater) this.aqueductWater.position.y = 13.55 + level * 0.5;
    // waterwheels: full speed in fill, slow in still
    const wheelSpeed = { fill: 1.15, release: 0.85, ebb: 0.4, still: 0.12 }[phase.id];
    for (const w of this.wheels) w.rotation.z -= dt * wheelSpeed;
    // silver fish run in release phase （放水期洄游）
    const fishActive = phase.id === 'release' || phase.id === 'fill';
    for (const f of this.fish) {
      f.mesh.visible = fishActive;
      if (!fishActive) continue;
      f.mesh.position.x += dt * 2.6;
      if (f.mesh.position.x > 78) f.mesh.position.x = -78;
      f.mesh.position.y = this.channelWater.position.y - 0.08 + Math.max(0, Math.sin(this.elapsed * 2.2 + f.seed)) * 0.22;
      f.mesh.rotation.y = Math.PI / 2 + Math.sin(this.elapsed * 3 + f.seed) * 0.25;
    }
    // still phase: duskier light + mist （靜水期水面如鏡、霧梟接管）
    const still = phase.id === 'still';
    this.sun.intensity = THREE.MathUtils.lerp(this.sun.intensity, still ? 1.35 : 2.6, dt * 0.8);
    this.scene.fog.near = THREE.MathUtils.lerp(this.scene.fog.near, still ? 45 : 90, dt * 0.8);
    this.phaseRemainS = remainS;
    this.phaseFrac = frac;
  }

  // ------------------------------------------------------------- quests
  questSummary() {
    const out = [];
    const main = QUESTS.main;
    if (this.questStep.main < main.steps.length) {
      out.push({ title: `主線〈${main.titleZh}〉`, text: main.steps[this.questStep.main].text, main: true });
    } else out.push({ title: `主線〈${main.titleZh}〉`, text: '完成——水鐘時刻表公開，閘門塔已開。', main: true, done: true });
    for (const key of ['pine', 'caravan', 'wall']) {
      const q = QUESTS[key];
      const step = this.questStep[key];
      if (step > 0 && step < q.steps.length) out.push({ title: `支線〈${q.titleZh}〉`, text: q.steps[step].text });
      else if (step >= q.steps.length) out.push({ title: `支線〈${q.titleZh}〉`, text: '完成。', done: true });
    }
    return out;
  }

  _advanceQuest(key, rewardText) {
    this.questStep[key]++;
    const q = QUESTS[key];
    if (this.questStep[key] >= q.steps.length && rewardText) {
      this.audio.questDone();
      this.ui.onToast(`任務完成〈${q.titleZh}〉獎勵：${rewardText}`);
    }
    this._save();
    this.ui.onQuest(this.questSummary());
  }

  _dialogue(name, lines, onDone) {
    this.ui.onDialogue({ name, lines, onDone });
  }

  nearestInteractable() {
    let best = null, bestD = Infinity;
    for (const it of this.interactables) {
      const d = this.playerPos.distanceTo(it.pos);
      if (d < it.radius && d < bestD) { best = it; bestD = d; }
    }
    return best;
  }

  triggerInteract() {
    if (!this.started) return;
    const it = this.nearestInteractable();
    if (!it) return;
    const step = this.questStep;
    if (it.npc) return this._talkNpc(it.npc.def);
    switch (it.id) {
      case 'clock': {
        if (step.main === 1) {
          this._dialogue('水鐘柱', [
            '透明水柱的刻度停在一格，紋絲不動。',
            '用第 20 層的影線校準法核對：漂移不是排程誤差——配重是被外力卡住的。',
            '沿拱橋水道往東查閘。主水道那邊，有什麼東西把水堵住了。'
          ], () => this._advanceQuest('main'));
        } else {
          const p = this.phase;
          this._dialogue('水鐘柱', [
            `現在是${p.nameZh}：${p.note}。`,
            '水鐘循環 100 分鐘（蓄水25→放水30→退水25→靜水20）；demo 加速為 240 秒一循環，比例照文件。',
            this.flags.has('flag_f021_sluice_schedule_public')
              ? '時刻表已刻上廣場石板，鎮民與攻略組共用同一格時間。'
              : '鎮民抬頭看一眼水位，就知道市集收攤、閘門換班、晚飯開火各還剩多久。'
          ]);
        }
        break;
      }
      case 'wall': {
        if (step.wall === 0) {
          this._dialogue('記名牆', [
            '攻略以來殞落者的名字，由生活玩家自發刻上。不辦儀式、只添名字。',
            '牆邊三種立場：刻名派、留白派、只刻日期派。一名玩家請託——他的搭檔在下層失蹤、未確認死亡，該不該刻？',
            '先向奧蕾打聽失蹤者最後目擊情報。'
          ], () => this._advanceQuest('wall'));
        } else if (step.wall === 2) {
          this._dialogue('記名牆', [
            '名字刻上，後面留一個問號。牆邊多了一種新的刻法。',
            '牆角仍留著一大片空白——沒人說出口，但所有人都知道，那是留給「以後」的。'
          ], () => {
            this.setFlag(QUESTS.wall.flag);
            this.col += 3500; this.items.push('記名牆拓片');
            this._advanceQuest('wall', QUESTS.wall.reward);
          });
        } else {
          this._dialogue('記名牆', ['刻上去，是承認他回不來了。不刻，是假裝他還在路上。']);
        }
        break;
      }
      case 'inn': {
        this._dialogue('旅店「橋洞下」', [
          '420 Col/晚，附熱水澡（水車餘熱）。橋洞下永遠有水聲與涼風。',
          '（demo：休息回復 HP）'
        ], () => { this.hp = this.hpMax; this.ui.onToast('HP 已回復'); });
        break;
      }
      case 'dam': {
        if (step.main === 2) {
          this._dialogue('三層壩體', [
            '原木、泥與沉砂築起的三層壩體——主水道被整段堵住，壩後傳來啃咬木頭的咯吱聲。',
            '停擺不是故障：閘守巨獺・巴倫把整條水道當成了巢。',
            '依序開啟三道閘門，引水沖壩，逼牠現身。'
          ], () => {
            this.setFlag('flag_f021_dam_discovered');
            this._advanceQuest('main');
          });
        } else {
          this._dialogue('三層壩體', ['壩體原木上刻著往上游的箭頭與魚形記號，指向第 22 層湖畔方向。']);
        }
        break;
      }
      case 'pool': {
        if (step.pine === 1) {
          this._dialogue('暫存池・往湖畔', [
            '護根松苗與銀魚苗桶安頓進上游暫存池。木牌上刻著「往湖畔」與魚形記號。',
            '門開之後，這批苗與魚苗的去向留給第 22 層決定——產出端在本層，消費端待第 22 層補。'
          ], () => {
            this.setFlag(QUESTS.pine.flag);
            this.col += 4500; this.items.push('針葉硬木 ×6', '蓑婆婆的護根麻布');
            this._advanceQuest('pine', QUESTS.pine.reward);
          });
        } else {
          this._dialogue('暫存池・往湖畔', ['池水清澈，銀魚苗在水面下閃爍。等門開了，苗不能等。']);
        }
        break;
      }
      case 'boss_portal': {
        if (step.main < 5 && !this.flags.has('flag_f021_sluice_schedule_public')) {
          this._dialogue('閘門塔', [
            '迷宮塔下半部是水道與三道閘門機關；頂層是 Boss 房，環形水槽與兩座可操作閘門。',
            '（建議先完成主線〈水鐘停擺的那一格〉再進塔；仍可直接挑戰）',
            '再次互動進入 Boss 房。'
          ], () => { this._bossConfirm = true; });
          if (this._bossConfirm) { this._bossConfirm = false; this._enterBoss(); }
        } else this._enterBoss();
        break;
      }
      default: {
        if (it.id.startsWith('gate')) {
          const idx = Number(it.id.slice(4));
          const gate = this.gates[idx];
          if (gate.open) {
            this._dialogue(it.name, ['閘板已升起，水流轟鳴而過。配重鏈的聲音傳遍台地。']);
          } else if (step.main === 3) {
            const expected = this.gatesOpened.size;
            if (idx !== expected) {
              this._dialogue(it.name, [`順序不對——先開第${['一', '二', '三'][expected]}道閘門，讓水勢一層層疊上去。`]);
            } else {
              gate.open = true;
              this.gatesOpened.add(idx);
              this.audio.gateOpen();
              this.ui.onToast(`${it.name}開啟（${this.gatesOpened.size}/3）`);
              this._save();
              if (this.gatesOpened.size >= 3) {
                this._dialogue('開閘', [
                  '三道閘門全開，水勢沖向壩體——壩後傳來巨獸的低吼。',
                  '回廣場：把水鐘時刻表公開，讓鎮民與攻略組共用同一格時間。'
                ], () => this._advanceQuest('main'));
              }
            }
          } else {
            this._dialogue(it.name, [
              '整面鋼製閘板，開關時鏈條與配重聲傳遍台地。',
              '（主線進行到「開閘」階段時，依序操作三道閘門）'
            ]);
          }
        }
      }
    }
  }

  _enterBoss() {
    this._save();
    const lang = new URLSearchParams(location.search).get('lang');
    location.href = `boss.html${lang ? `?lang=${lang}` : ''}`;
  }

  _talkNpc(def) {
    const step = this.questStep;
    const say = (lines, onDone) => this._dialogue(def.nameZh, lines, onDone);
    if (def.id === 'aolei') {
      if (step.main === 0) {
        return say([
          `「${def.catchphrase}」`,
          '主閘門的配重鏈卡死了，水鐘停在一格。鎮子沒水、迷宮淹水，兩邊都說是對方偷開了閘。',
          '你從下層來，讀影判時學過了。去水鐘柱對錶——用影線校準法核對漂移，看看停擺到底是不是故障。'
        ], () => this._advanceQuest('main'));
      }
      if (step.main === 4) {
        return say([
          '三道閘門都開了，水沖垮了壩的一角……原來真的是那頭巨獺。不是鎮民，也不是攻略組。',
          '「時刻表應該公開。公開了，誰都不用偷。」——把時刻表刻上廣場石板吧。鎮民要明天還有水，你們要今天就上樓，共用同一格時間。',
          '閘口站補給價格會降一成。去吧，閘門塔的 Boss 房在等你。'
        ], () => {
          this.setFlag('flag_f021_sluice_schedule_public');
          this.col += 6000; this.items.push('黑岩重鐵 ×3');
          this._advanceQuest('main', QUESTS.main.reward);
        });
      }
      if (step.wall === 1) {
        return say([
          '失蹤的那個人……最後目擊在放水期水道。情報商的路線表、水鐘時刻都對得上，時間線完整了。',
          '生死仍未明。我不替別人決定刻不刻——但時間，至少要記準。'
        ], () => this._advanceQuest('wall'));
      }
    }
    if (def.id === 'minobaa' && step.pine === 0) {
      return say([
        `「${def.catchphrase}」`,
        '松苗護好根了，銀魚苗也在桶裡。幫我送到閘口站上游暫存池——往湖畔的那塊木牌下。',
        '放水期走水道快但魚苗桶怕晃；退水期走石階穩但慢。林緣路段小心針葉螳螂（Lv.35）。'
      ], () => this._advanceQuest('pine'));
    }
    if (def.id === 'baifan') {
      if (step.caravan === 0) {
        return say([
          `「${def.catchphrase}」`,
          '雲帆的湖產預訂單：淡水魚、針葉木材。杉原怕訂單把本層木價炒高、木屋蓋不起。',
          '去木屋街跟杉原核對建材需求，再回來談條款。帳目攤開才有信任。'
        ], () => this._advanceQuest('caravan'));
      }
      if (step.caravan === 2) {
        return say([
          '合作社條款：木匠與苗圃村合資，商隊給長期價，訂單以「湖產」為主、不搶本層建材。',
          '成交。訂單副本邊緣記著往第 22 層的物資流向——湖還沒開，路先通了。'
        ], () => {
          for (const f of QUESTS.caravan.flags) this.setFlag(f);
          this.col += 5000; this.items.push('湖底銀沙 ×2');
          this._advanceQuest('caravan', QUESTS.caravan.reward);
        });
      }
    }
    if (def.id === 'sugihara' && step.caravan === 1) {
      return say([
        `「${def.catchphrase}」`,
        '木價上漲一半來自恐慌囤貨，不是商隊的單本身。公告板前那些人，算的是能不能住下來。',
        '跟白帆說：訂單以湖產為主、給長期價，木屋街的建材我就不跟他搶。'
      ], () => this._advanceQuest('caravan'));
    }
    // ambient dialogue: persona lines + boundary
    const lines = [...def.lines];
    if (Math.random() < 0.5) lines.push(`（${def.boundaries}）`);
    say(lines);
  }

  // ------------------------------------------------------------- combat
  triggerAttack(kind) {
    if (!this.started || this.postMotionT > 0 || this.attackT > 0) return;
    if (kind === 'normal') {
      this.attackKind = 'normal';
      this.attackT = 0.34;
      this.audio.swing();
      this._applyHit(1.0, 3.4, '通常攻擊');
      return;
    }
    const skill = PLAYER_SKILLS[kind];
    if (!skill) return;
    this.audio.skillGlow();
    this.ui.onToast(`劍技：${skill.nameZh}（前搖 ${skill.preMotionMs}ms）`);
    this.attackKind = skill.skillId;
    this.attackT = skill.preMotionMs / 1000 + skill.activeS;
    this.postMotionT = skill.postMotionMs / 1000;
    if (skill.skillId === 'skill-f021-shield-switch-brace') {
      this.blockT = 1.4;
      this.audio.block();
      return;
    }
    const range = skill.skillId.includes('thrown') ? 16 : 3.8;
    setTimeout(() => this._applyHit(skill.damageMult * skill.hits, range, skill.nameZh), skill.preMotionMs);
  }

  _applyHit(mult, range, label) {
    let best = null, bestD = range;
    for (const m of this.monsters) {
      if (!m.alive) continue;
      const d = this.playerPos.distanceTo(m.mesh.position);
      if (d < bestD) { best = m; bestD = d; }
    }
    if (!best) return;
    // face the target
    this.playerYaw = Math.atan2(best.mesh.position.x - this.playerPos.x, best.mesh.position.z - this.playerPos.z);
    const dmg = Math.round(620 * mult * (0.92 + Math.random() * 0.16));
    best.hp -= dmg;
    this.audio.hit();
    this.ui.onDamage(best.mesh.position.clone().add(new THREE.Vector3(0, 2.6, 0)), dmg, label);
    this.ui.onTarget({ name: `${best.def.nameZh} Lv.${best.def.level}`, hp: Math.max(0, best.hp), hpMax: best.hpMax });
    if (best.hp <= 0) {
      best.alive = false;
      best.respawnT = 45;
      best.mesh.visible = false;
      this.audio.shatter();
      const loot = { mantis: '針葉硬木', loach: '湖底銀沙', crab: '黑岩重鐵', owl: '霧梟羽毛' }[best.def.id];
      const colGain = 180 + best.def.level * 6;
      this.col += colGain;
      if (loot) this.items.push(loot);
      this.ui.onToast(`擊破 ${best.def.nameZh}！+${colGain} Col${loot ? `、${loot}` : ''}`);
      this.ui.onTarget(null);
      this._save();
    }
  }

  _updateMonsters(dt) {
    for (const m of this.monsters) {
      if (!m.alive) {
        m.respawnT -= dt;
        if (m.respawnT <= 0) {
          m.alive = true; m.hp = m.hpMax;
          m.mesh.position.copy(m.home);
          m.mesh.visible = true;
        }
        continue;
      }
      const nightOnly = m.def.nightOnly;
      const active = !nightOnly || this.phase?.id === 'still';
      m.mesh.visible = active;
      if (!active) continue;
      const toPlayer = new THREE.Vector3().subVectors(this.playerPos, m.mesh.position);
      toPlayer.y = 0;
      const dist = toPlayer.length();
      const aggroR = m.def.elite ? 17 : 13;
      m.atkT -= dt;
      if (m.telegraphT > 0) {
        m.telegraphT -= dt;
        m.mesh.position.y = (m.def.id === 'owl' ? 3.2 : 0) + Math.sin(this.elapsed * 26) * 0.05;
        if (m.telegraphT <= 0) {
          // strike: damage % of Lv.35 HP per design-spec bands (field mob)
          if (dist < 3.6) {
            let dmg = Math.round(this.hpMax * m.def.atkPct);
            if (this.blockT > 0) { dmg = Math.round(dmg * 0.25); this.audio.block(); }
            this.hp = Math.max(1, this.hp - dmg);
            this.audio.hurt();
            this.ui.onDamage(this.playerPos.clone().add(new THREE.Vector3(0, 2.4, 0)), dmg, m.def.nameZh, true);
            if (this.hp <= 1) {
              this.hp = this.hpMax;
              this.playerPos.set(0, 0, 11);
              this.ui.onToast('HP 見底——被送回歸水鎮轉移門（demo 保護）');
            }
          }
          m.atkT = 1.6 + Math.random() * 0.8;
        }
        continue;
      }
      if (dist < aggroR && dist > 2.6) {
        const speed = m.def.id === 'owl' ? 4.6 : 3.1;
        m.mesh.position.addScaledVector(toPlayer.normalize(), speed * dt);
        m.mesh.rotation.y = Math.atan2(toPlayer.x, toPlayer.z);
      } else if (dist <= 2.9 && m.atkT <= 0) {
        m.telegraphT = 0.85; // telegraph >= 0.8s (progression-curve red line)
        m.mesh.rotation.y = Math.atan2(toPlayer.x, toPlayer.z);
        this.ui.onTarget({ name: `${m.def.nameZh} Lv.${m.def.level}（攻擊前搖！）`, hp: m.hp, hpMax: m.hpMax });
      } else if (dist >= aggroR) {
        // drift home
        const home = new THREE.Vector3().subVectors(m.home, m.mesh.position);
        home.y = 0;
        if (home.length() > 1) m.mesh.position.addScaledVector(home.normalize(), 1.4 * dt);
      }
      if (m.def.id === 'owl') {
        m.mesh.position.y = 3.2 + Math.sin(this.elapsed * 2.4) * 0.35;
        if (m.mesh.userData.wingL) {
          const flap = Math.sin(this.elapsed * 9) * 0.55;
          m.mesh.userData.wingL.rotation.z = -0.28 - flap;
          m.mesh.userData.wingR.rotation.z = 0.28 + flap;
        }
      }
    }
  }

  // ------------------------------------------------------------- loop
  _updatePlayer(dt) {
    const sprint = this.keys.has('shift');
    const speed = sprint ? 10.5 : 6.2;
    let ix = 0, iz = 0;
    if (this.keys.has('w') || this.keys.has('arrowup')) iz += 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) iz -= 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) ix -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) ix += 1;
    ix += this.joy.x; iz -= this.joy.y;
    const len = Math.hypot(ix, iz);
    let moving = 0;
    if (len > 0.08 && this.postMotionT <= 0) {
      const nx = ix / Math.max(1, len), nz = iz / Math.max(1, len);
      const sin = Math.sin(this.camYaw), cos = Math.cos(this.camYaw);
      // camera-relative movement (camYaw=0 => camera south of player, W = -Z)
      const wx = nx * cos - nz * sin;
      const wz = -nz * cos - nx * sin;
      this.playerPos.x += wx * speed * dt;
      this.playerPos.z += wz * speed * dt;
      const r = Math.hypot(this.playerPos.x, this.playerPos.z);
      if (r > BOUND_R) {
        this.playerPos.x *= BOUND_R / r;
        this.playerPos.z *= BOUND_R / r;
      }
      this.playerYaw = Math.atan2(wx, wz);
      moving = Math.min(1, len) * (sprint ? 1 : 0.62);
    }
    this.walkPhase += dt * moving * 9;
    this.playerGroup.position.copy(this.playerPos);
    this.playerGroup.rotation.y = this.playerYaw;
    if (this.playerRig?.updatePose) {
      this.playerRig.updatePose({
        speed: moving,
        walkPhase: this.walkPhase,
        time: this.elapsed,
        combatReady: true,
        attackType: this.attackT > 0 ? (this.attackKind === 'normal' ? 'attack' : 'skill') : 'none',
        attackProg: this.attackT > 0 ? 1 - this.attackT / 0.5 : 0,
        wading: Math.abs(this.playerPos.z + 18) < 3.4 ? 0.5 : 0
      });
    }
    // NPC idle + quest markers
    for (const npc of this.npcs) {
      npc.marker.visible = this._npcHasQuest(npc.def.id);
      npc.marker.position.y = npc.def.height + 1.55 + Math.sin(this.elapsed * 3) * 0.12;
      if (npc.rig?.updatePose) {
        npc.rig.updatePose({ speed: 0, walkPhase: 0, time: this.elapsed + npc.def.pos[0], combatReady: false });
      }
      // face player when close
      const d = this.playerPos.distanceTo(npc.group.position);
      if (d < 7) {
        const targetYaw = Math.atan2(this.playerPos.x - npc.group.position.x, this.playerPos.z - npc.group.position.z);
        npc.group.rotation.y += (targetYaw - npc.group.rotation.y) * Math.min(1, dt * 4);
      }
    }
    this.audio.setNearWall(this.playerPos.distanceTo(new THREE.Vector3(-16, 0, 6)) < 12);
  }

  _npcHasQuest(id) {
    const s = this.questStep;
    if (id === 'aolei') return s.main === 0 || s.main === 4 || s.wall === 1;
    if (id === 'minobaa') return s.pine === 0;
    if (id === 'baifan') return s.caravan === 0 || s.caravan === 2;
    if (id === 'sugihara') return s.caravan === 1;
    return false;
  }

  _updateCamera(dt) {
    if (this.overview) {
      const target = new THREE.Vector3(6, 0, -6);
      this.camera.position.lerp(new THREE.Vector3(6, 95, 62), Math.min(1, dt * 2.2));
      this.camera.lookAt(target);
      return;
    }
    const dist = this.camDist;
    const cx = this.playerPos.x + Math.sin(this.camYaw) * Math.cos(this.camPitch) * dist;
    const cz = this.playerPos.z + Math.cos(this.camYaw) * Math.cos(this.camPitch) * dist;
    const cy = 2.2 + Math.sin(this.camPitch) * dist;
    this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 7));
    this.camera.lookAt(this.playerPos.x, 2.0, this.playerPos.z);
  }

  _loop() {
    requestAnimationFrame(this._loop);
    const dt = Math.min(0.05, this.clock.getDelta());
    this.elapsed += dt;
    // FPS meter + auto quality drop (cinema -> balanced) if struggling
    this._fpsAcc += dt; this._fpsN++; this._fpsT += dt;
    if (this._fpsT > 0.5) {
      this.fps = Math.round(this._fpsN / this._fpsAcc);
      this._fpsAcc = 0; this._fpsN = 0; this._fpsT = 0;
    }
    if (this.attackT > 0) this.attackT -= dt;
    if (this.postMotionT > 0) this.postMotionT -= dt;
    if (this.blockT > 0) this.blockT -= dt;
    for (const gate of this.gates) {
      const target = gate.open ? 1 : 0;
      if (gate.anim !== target) {
        gate.anim = THREE.MathUtils.clamp(gate.anim + dt * 0.45, 0, 1);
        gate.mesh.userData.setOpen(gate.anim);
      }
    }
    if (this.portalGlow) this.portalGlow.material.opacity = 0.3 + Math.sin(this.elapsed * 2.6) * 0.14;
    this._updateWaterClock(dt);
    if (this.started) {
      this._updatePlayer(dt);
      this._updateMonsters(dt);
    } else {
      // title backdrop: slow orbit over Homewater
      const a = this.elapsed * 0.045;
      this.camera.position.set(Math.sin(a) * 34, 15 + Math.sin(this.elapsed * 0.11) * 3, 26 + Math.cos(a) * 10);
      this.camera.lookAt(4, 5, -14);
    }
    if (this.started) this._updateCamera(dt);
    // HUD push (throttled by frame)
    if (this.started && (this._hudT = (this._hudT || 0) + dt) > 0.12) {
      this._hudT = 0;
      const near = this.nearestInteractable();
      this.ui.onHud({
        hp: Math.round(this.hp), hpMax: this.hpMax, col: this.col,
        phase: this.phase, phaseRemainS: this.phaseRemainS, waterLevel: this.waterLevel,
        fps: this.fps, quality: this.qualityMode,
        interact: near ? near.name : null,
        pos: { x: Math.round(this.playerPos.x), z: Math.round(this.playerPos.z) }
      });
    }
    if (this.qualityMode === 'cinema' && this.cinema) this.cinema.render(this.scene);
    else this.renderer.render(this.scene, this.camera);
  }
}
