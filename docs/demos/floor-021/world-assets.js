/**
* SAO 100 Floors — Floor 021 procedural assets.
* Zero binary duplication: CC0 PBR textures are referenced from
*../floor-001/textures/pbr/* (see CREDITS_CC0.json there); characters use
*../floor-001/models/*.glb via shared-rig-loader.js.
*/
import * as THREE from 'three';

const PBR_BASE = new URL('../floor-001/textures/pbr/', import.meta.url).href;
const texLoader = new THREE.TextureLoader();
const texCache = new Map();

function pbrTex(name, srgb = false, repeat = 1) {
const key = `${name}@${repeat}`;
if (!texCache.has(key)) {
const t = texLoader.load(`${PBR_BASE}${name}`);
t.wrapS = t.wrapT = THREE.RepeatWrapping;
t.anisotropy = 8;
t.repeat.set(repeat, repeat);
if (srgb) t.colorSpace = THREE.SRGBColorSpace;
texCache.set(key, t);
}
return texCache.get(key);
}

export function pbrMaterial(base, { repeat = 1, color = 0xffffff, roughness = 1, metalness = 0} = {}) {
const map = pbrTex(`${base}_diff.webp`, true, repeat);
  const normalMap = pbrTex(`${base}_nor.webp`, false, repeat);
  const roughnessMap = pbrTex(`${base}_rough.webp`, false, repeat);
return new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap, color, roughness, metalness});
}

export const MAT = {
stone: () => pbrMaterial('castle_stone', { repeat: 3}),
cobble: () => pbrMaterial('cobble', { repeat: 10}),
wood: () => pbrMaterial('oak_wood', { repeat: 2, color: 0xcbb59a}),
darkWood: () => pbrMaterial('oak_wood', { repeat: 2, color: 0x8a6b4d}),
plaster: () => pbrMaterial('plaster', { repeat: 2, color: 0xf2e8d5}),
roof: () => pbrMaterial('roof', { repeat: 2, color: 0x9a6a55}),
steel: () => pbrMaterial('dark_iron', { repeat: 2, color: 0xb8c4cc, metalness: 0.85, roughness: 0.45}),
grass: () => new THREE.MeshStandardMaterial({ color: 0x5d7d46, roughness: 1}),
pineNeedle: () => new THREE.MeshStandardMaterial({ color: 0x43583a, roughness: 1}),
sand: () => new THREE.MeshStandardMaterial({ color: 0xc9b98f, roughness: 0.95}),
silverSand: () => new THREE.MeshStandardMaterial({ color: 0xd8dde2, roughness: 0.35, metalness: 0.55}),
water: () => new THREE.MeshPhysicalMaterial({
color: 0x2e7fa8, transparent: true, opacity: 0.72, roughness: 0.12, metalness: 0,
clearcoat: 0.6, clearcoatRoughness: 0.25
})
};

function box(w, h, d, mat, x = 0, y = 0, z = 0) {
const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
m.position.set(x, y, z);
m.castShadow = true; m.receiveShadow = true;
return m;
}
function cyl(rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 14) {
const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
m.position.set(x, y, z);
m.castShadow = true; m.receiveShadow = true;
return m;
}

/** Floating name label (canvas sprite). */
export function nameSprite(text, color = '#f3efe6') {
const c = document.createElement('canvas');
c.width = 512; c.height = 96;
const g = c.getContext('2d');
g.font = '700 44px "Noto Serif TC", serif';
g.textAlign = 'center'; g.textBaseline = 'middle';
g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 10;
g.fillStyle = color;
g.fillText(text, 256, 48);
const tex = new THREE.CanvasTexture(c);
tex.colorSpace = THREE.SRGBColorSpace;
const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false}));
sp.scale.set(4.4, 0.82, 1);
return sp;
}

/** Long-stay wooden house （長住木屋街） with plaster walls + pitched roof. */
export function makeHouse(w = 6, d = 5, h = 3.4) {
const g = new THREE.Group();
g.add(box(w, h, d, MAT.plaster(), 0, h / 2, 0));
const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) / 2 + 0.5, 2.0, 4), MAT.roof());
roof.position.y = h + 1.0; roof.rotation.y = Math.PI / 4;
roof.scale.set(w / Math.hypot(w, d), 1, d / Math.hypot(w, d));
roof.castShadow = true;
g.add(roof);
g.add(box(1.0, 2.0, 0.12, MAT.darkWood(), 0, 1.0, d / 2 + 0.04)); // door
const winMat = new THREE.MeshStandardMaterial({ color: 0xffd98a, emissive: 0xffb84d, emissiveIntensity: 0.55});
g.add(box(0.9, 0.9, 0.1, winMat, -w / 4, 1.9, d / 2 + 0.04));
g.add(box(0.9, 0.9, 0.1, winMat, w / 4, 1.9, d / 2 + 0.04));
// exposed steel corner braces （鋼鐵可見度 ~25% 的呈現）
for (const sx of [-1, 1]) g.add(box(0.14, h, 0.14, MAT.steel(), sx * (w / 2 - 0.07), h / 2, d / 2 - 0.07));
return g;
}

/**
* Aqueduct （引水拱橋）: stone arches + water channel on top + exposed riveted
* steel frame on the piers. Runs along +X, deck at deckY.
*/
export function makeAqueduct(length = 190, deckY = 13) {
const g = new THREE.Group();
const stone = MAT.stone();
const steel = MAT.steel();
const archCount = Math.floor(length / 12);
for (let i = 0; i <= archCount; i++) {
const x = -length / 2 + i * 12;
g.add(box(2.2, deckY, 5.2, stone, x, deckY / 2, 0)); // pier
// exposed steel bracing + maintenance ladder on pier face
g.add(box(0.18, deckY - 1, 0.18, steel, x - 0.8, deckY / 2, 2.7));
g.add(box(0.18, deckY - 1, 0.18, steel, x + 0.8, deckY / 2, 2.7));
for (let r = 0; r < 8; r++) g.add(box(1.7, 0.09, 0.09, steel, x, 1.2 + r * 1.4, 2.7));
if (i < archCount) {
const arch = new THREE.Mesh(new THREE.TorusGeometry(4.9, 0.85, 10, 20, Math.PI), stone);
arch.position.set(x + 6, deckY - 4.6, 0);
arch.castShadow = true; arch.receiveShadow = true;
g.add(arch);
g.add(box(12, 1.6, 5.2, stone, x + 6, deckY - 0.8, 0)); // spandrel
}
}
// channel walls + walkway
g.add(box(length, 0.5, 5.6, stone, 0, deckY + 0.25, 0));
g.add(box(length, 1.1, 0.5, stone, 0, deckY + 0.9, -2.55));
g.add(box(length, 1.1, 0.5, stone, 0, deckY + 0.9, 2.55));
const channelWater = new THREE.Mesh(new THREE.PlaneGeometry(length, 4.4), MAT.water());
channelWater.rotation.x = -Math.PI / 2;
channelWater.position.y = deckY + 0.78;
g.add(channelWater);
g.userData.channelWater = channelWater;
return g;
}

/** Water-clock pillar （水鐘柱）: transparent column, level = town clock. */
export function makeWaterClockPillar() {
const g = new THREE.Group();
g.add(cyl(2.3, 2.7, 1.0, MAT.stone(), 0, 0.5, 0, 20));
const glass = new THREE.Mesh(
new THREE.CylinderGeometry(1.15, 1.15, 9, 24, 1, true),
new THREE.MeshPhysicalMaterial({ color: 0xcfe8f2, transparent: true, opacity: 0.28, roughness: 0.08, side: THREE.DoubleSide})
);
glass.position.y = 5.5;
g.add(glass);
const column = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 1, 24), MAT.water());
column.position.y = 1.0;
g.add(column);
// tick marks: one tick = one phase boundary reading
const tickMat = new THREE.MeshStandardMaterial({ color: 0xd6a85a, emissive: 0x8a6420, emissiveIntensity: 0.4});
for (let i = 0; i <= 10; i++) {
const tick = box(i % 5 === 0? 0.7: 0.4, 0.07, 0.07, tickMat, 0, 1.2 + i * 0.86, 1.18);
g.add(tick);
}
g.add(cyl(1.5, 1.2, 0.7, MAT.steel(), 0, 10.35, 0, 20)); // steel cap
const label = nameSprite('水鐘柱', '#a8e6f0');
label.position.y = 11.6;
g.add(label);
g.userData.column = column;
g.userData.setLevel = (frac) => {
const h = Math.max(0.15, frac * 8.6);
column.scale.y = h;
column.position.y = 1.0 + h / 2;
};
g.userData.setLevel(0.6);
return g;
}

/** Memorial wall （記名牆） with carved-name texture + blank space left. */
export function makeMemorialWall() {
const g = new THREE.Group();
const c = document.createElement('canvas');
c.width = 1024; c.height = 384;
const ctx = c.getContext('2d');
ctx.fillStyle = '#6d6a63'; ctx.fillRect(0, 0, 1024, 384);
ctx.fillStyle = 'rgba(40,38,34,0.85)';
ctx.font = '28px "Noto Serif TC", serif';
const names = ['……', '記名牆', '（生活玩家自發維護）', '名字由留下的人刻上', '不辦儀式、只添名字'];
names.forEach((n, i) => ctx.fillText(n, 40, 60 + i * 52));
// rows of faint carved strokes; right third left blank — 留給「以後」
ctx.strokeStyle = 'rgba(30,28,26,0.55)'; ctx.lineWidth = 3;
for (let r = 0; r < 6; r++) for (let col = 0; col < 9; col++) {
const x = 40 + col * 62, y = 300 + r * 0; // single band of marks
ctx.beginPath(); ctx.moveTo(x, y + r * 12); ctx.lineTo(x + 34, y + r * 12); ctx.stroke();
}
const tex = new THREE.CanvasTexture(c);
tex.colorSpace = THREE.SRGBColorSpace;
const wall = new THREE.Mesh(new THREE.BoxGeometry(12, 4.2, 0.7),
[MAT.stone(), MAT.stone(), MAT.stone(), MAT.stone(),
new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95}), MAT.stone()]);
wall.position.y = 2.1; wall.castShadow = true; wall.receiveShadow = true;
g.add(wall);
const label = nameSprite('記名牆', '#e8e2d4');
label.position.y = 5.2;
g.add(label);
return g;
}

/** Steel sluice gate （主閘門：整面鋼製閘板＋配重鏈條）; plate slides up when open. */
export function makeSluiceGate(w = 6, h = 7) {
const g = new THREE.Group();
const stone = MAT.stone();
const steel = MAT.steel();
g.add(box(1.4, h + 3.4, 1.6, stone, -w / 2 - 0.7, (h + 3.4) / 2, 0));
g.add(box(1.4, h + 3.4, 1.6, stone, w / 2 + 0.7, (h + 3.4) / 2, 0));
g.add(box(w + 2.8, 1.2, 1.6, stone, 0, h + 3.2, 0)); // lintel
const plate = box(w, h, 0.45, steel, 0, h / 2, 0);
// rivet rows on the plate
for (let r = 0; r < 5; r++) for (let col = 0; col < 6; col++) {
const rivet = cyl(0.09, 0.09, 0.12, steel, -w / 2 + 0.6 + col * (w - 1.2) / 5, 0.8 + r * (h - 1.6) / 4, 0.28, 8);
rivet.rotation.x = Math.PI / 2;
plate.add(rivet.clone());
rivet.position.z = 0;
}
g.add(plate);
// counterweight + chains
const weight = box(1.1, 2.2, 1.1, steel, w / 2 + 0.7, h + 0.6, 1.4);
g.add(weight);
const chainMat = new THREE.MeshStandardMaterial({ color: 0x3a4148, metalness: 0.8, roughness: 0.5});
const chain = cyl(0.05, 0.05, 3.4, chainMat, w / 2 + 0.7, h + 2.4, 1.4, 6);
g.add(chain);
g.userData.plate = plate;
g.userData.weight = weight;
g.userData.openFrac = 0;
g.userData.setOpen = (frac) => {
g.userData.openFrac = frac;
plate.position.y = h / 2 + frac * (h - 0.6);
weight.position.y = h + 0.6 - frac * 2.6;
};
return g;
}

/** Waterwheel （水車） — turns with the water-clock phase. */
export function makeWaterwheel(r = 3.2) {
const g = new THREE.Group();
const wood = MAT.darkWood();
const wheel = new THREE.Group();
for (const side of [-0.55, 0.55]) {
const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.16, 8, 28), wood);
rim.position.z = side; rim.castShadow = true;
wheel.add(rim);
}
for (let i = 0; i < 12; i++) {
const a = (i / 12) * Math.PI * 2;
const paddle = box(0.14, 1.0, 1.25, wood, Math.cos(a) * r, Math.sin(a) * r, 0);
paddle.rotation.z = a;
wheel.add(paddle);
const spoke = box(0.1, r, 0.1, wood, Math.cos(a) * r / 2, Math.sin(a) * r / 2, 0);
spoke.rotation.z = a + Math.PI / 2;
wheel.add(spoke);
}
wheel.position.y = r + 0.4;
g.add(wheel);
g.add(box(0.35, r + 0.4, 0.35, wood, 0, (r + 0.4) / 2, -1.0));
g.add(box(0.35, r + 0.4, 0.35, wood, 0, (r + 0.4) / 2, 1.0));
g.userData.wheel = wheel;
return g;
}

/** Conifer field via InstancedMesh （針葉林緣）. */
export function makeConiferField(count, area, seed = 7) {
const g = new THREE.Group();
let s = seed;
const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647;};
const trunkGeo = new THREE.CylinderGeometry(0.16, 0.26, 2.2, 7);
const coneGeo = new THREE.ConeGeometry(1.7, 5.2, 9);
const trunks = new THREE.InstancedMesh(trunkGeo, MAT.darkWood(), count);
const cones = new THREE.InstancedMesh(coneGeo, new THREE.MeshStandardMaterial({ color: 0x33513a, roughness: 1}), count);
const m = new THREE.Matrix4();
const q = new THREE.Quaternion();
const e = new THREE.Euler();
for (let i = 0; i < count; i++) {
const x = area.x + (rand() - 0.5) * area.w;
const z = area.z + (rand() - 0.5) * area.d;
const sc = 0.75 + rand() * 0.9;
e.set(0, rand() * Math.PI * 2, 0); q.setFromEuler(e);
m.compose(new THREE.Vector3(x, 1.1 * sc, z), q, new THREE.Vector3(sc, sc, sc));
trunks.setMatrixAt(i, m);
m.compose(new THREE.Vector3(x, (2.2 + 2.4) * sc, z), q, new THREE.Vector3(sc, sc, sc));
cones.setMatrixAt(i, m);
}
trunks.castShadow = cones.castShadow = true;
g.add(trunks, cones);
return g;
}

/** Dam of logs/mud/sand — Baren's nest, 3 destructible segments （三層壩體）. */
export function makeDamSegment(w = 7) {
const g = new THREE.Group();
const logMat = MAT.darkWood();
const mudMat = new THREE.MeshStandardMaterial({ color: 0x5c4a36, roughness: 1});
for (let row = 0; row < 4; row++) {
const log = cyl(0.42, 0.42, w - row * 0.7, logMat, 0, 0.45 + row * 0.78, (row % 2? 0.35: -0.35), 9);
log.rotation.z = Math.PI / 2;
log.rotation.y = (row % 2? 0.05: -0.04);
g.add(log);
}
const mud = new THREE.Mesh(new THREE.SphereGeometry(w / 2.4, 12, 9), mudMat);
mud.scale.set(1.1, 0.42, 0.62);
mud.position.y = 1.1; mud.castShadow = true; mud.receiveShadow = true;
g.add(mud);
return g;
}

/**
* Baren the Sluice Warden — procedural giant otter (~8 m), original design.
* NOT the ALO New Aincrad stone golem (must not be reused; see boss.md).
*/
export function makeOtterBoss() {
const g = new THREE.Group();
const fur = new THREE.MeshStandardMaterial({ color: 0x5a4232, roughness: 0.92});
const furLight = new THREE.MeshStandardMaterial({ color: 0xcbb79b, roughness: 0.95});
const wet = new THREE.MeshStandardMaterial({ color: 0x3d2c20, roughness: 0.55});
const body = new THREE.Mesh(new THREE.SphereGeometry(2.1, 24, 18), fur);
body.scale.set(1, 0.82, 1.65);
body.position.y = 1.9; body.castShadow = true;
g.add(body);
const belly = new THREE.Mesh(new THREE.SphereGeometry(1.7, 20, 14), furLight);
belly.scale.set(0.82, 0.7, 1.35);
belly.position.set(0, 1.35, 0.35); belly.castShadow = true;
g.add(belly);
const head = new THREE.Group();
head.position.set(0, 2.9, 3.3);
const skull = new THREE.Mesh(new THREE.SphereGeometry(1.05, 22, 16), fur);
skull.scale.set(1, 0.88, 1.05); skull.castShadow = true;
head.add(skull);
const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12), furLight);
muzzle.scale.set(1.05, 0.72, 0.9);
muzzle.position.set(0, -0.28, 0.85);
head.add(muzzle);
const nose = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), wet);
nose.position.set(0, -0.05, 1.42);
head.add(nose);
for (const sx of [-1, 1]) {
const ear = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), wet);
ear.scale.set(1, 1, 0.45);
ear.position.set(sx * 0.78, 0.72, -0.1);
head.add(ear);
const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8),
new THREE.MeshStandardMaterial({ color: 0x140f0a, roughness: 0.25, emissive: 0x331a05, emissiveIntensity: 0.6}));
eye.position.set(sx * 0.45, 0.28, 0.92);
head.add(eye);
// whiskers
for (let wI = 0; wI < 3; wI++) {
const whisker = cyl(0.012, 0.012, 1.15, furLight, sx * 0.95, -0.25 + wI * 0.12, 1.15, 4);
whisker.rotation.z = sx * (Math.PI / 2 - 0.25);
whisker.rotation.y = sx * 0.35;
head.add(whisker);
}
}
g.add(head);
// flat tail like a sluice plate （尾巴寬扁如閘板）
const tail = new THREE.Group();
tail.position.set(0, 1.7, -3.2);
const tailMesh = box(1.5, 0.32, 3.6, wet, 0, 0, -1.7);
tailMesh.geometry.translate(0, 0, 0);
tail.add(tailMesh);
const tailTip = box(1.15, 0.24, 1.4, wet, 0, -0.04, -4.0);
tail.add(tailTip);
g.add(tail);
// legs with webbed paws
const legs = [];
for (const [lx, lz] of [[-1.5, 2.0], [1.5, 2.0], [-1.6, -1.9], [1.6, -1.9]]) {
const leg = new THREE.Group();
leg.position.set(lx, 1.5, lz);
const upper = cyl(0.42, 0.34, 1.5, fur, 0, -0.7, 0, 10);
leg.add(upper);
const paw = box(0.85, 0.28, 1.15, wet, 0, -1.42, 0.22);
leg.add(paw);
g.add(leg);
legs.push(leg);
}
// waterweed + driftwood debris in the back fur
const weedMat = new THREE.MeshStandardMaterial({ color: 0x3f6b3a, roughness: 1});
for (let i = 0; i < 9; i++) {
const weed = box(0.09, 0.9 + (i % 3) * 0.3, 0.09, weedMat,
Math.sin(i * 2.4) * 1.3, 3.3, -2.2 + i * 0.55);
weed.rotation.z = Math.sin(i * 1.7) * 0.5;
g.add(weed);
}
g.userData = { head, tail, legs, body, belly};
return g;
}

/** Field monsters (procedural, original). */
export function makeMonster(kind) {
const g = new THREE.Group();
if (kind === 'mantis') { // 針葉螳螂 Lv.35
const mat = new THREE.MeshStandardMaterial({ color: 0x4d7a3a, roughness: 0.8});
const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), mat);
abdomen.scale.set(0.8, 0.8, 1.9); abdomen.position.set(0, 1.5, -0.5); abdomen.rotation.x = -0.5;
abdomen.castShadow = true; g.add(abdomen);
const thorax = cyl(0.22, 0.3, 1.3, mat, 0, 1.7, 0.55, 8); thorax.rotation.x = 0.7; g.add(thorax);
const head = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.8, 3), mat);
head.position.set(0, 2.35, 1.05); head.rotation.x = Math.PI; head.castShadow = true; g.add(head);
for (const sx of [-1, 1]) {
const eye = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8),
new THREE.MeshStandardMaterial({ color: 0xc23b2e, emissive: 0x6b1408, emissiveIntensity: 0.7}));
eye.position.set(sx * 0.3, 2.5, 1.15); g.add(eye);
const blade = box(0.09, 1.25, 0.3, mat, sx * 0.55, 1.75, 1.0);
blade.rotation.z = sx * 0.7; blade.rotation.x = -0.4; g.add(blade);
for (let l = 0; l < 2; l++) {
const leg = cyl(0.05, 0.04, 1.9, mat, sx * 0.75, 0.85, 0.2 - l * 0.85, 6);
leg.rotation.z = sx * 0.75; g.add(leg);
}
}
} else if (kind === 'loach') { // 退水灘泥鰍獸 Lv.36
const mat = new THREE.MeshStandardMaterial({ color: 0x6b5a43, roughness: 0.6});
for (let i = 0; i < 5; i++) {
const seg = new THREE.Mesh(new THREE.SphereGeometry(0.62 - i * 0.07, 14, 10), mat);
seg.scale.set(1, 0.85, 1.25);
seg.position.set(Math.sin(i * 0.9) * 0.22, 0.62, 0.9 - i * 0.72);
seg.castShadow = true; g.add(seg);
}
for (const sx of [-1, 1]) {
const barbel = cyl(0.025, 0.025, 0.95, mat, sx * 0.5, 0.55, 1.75, 5);
barbel.rotation.x = 1.15; barbel.rotation.z = sx * 0.5; g.add(barbel);
const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8),
new THREE.MeshStandardMaterial({ color: 0x1a140d, emissive: 0x442200, emissiveIntensity: 0.5}));
eye.position.set(sx * 0.34, 0.95, 1.42); g.add(eye);
}
} else if (kind === 'crab') { // 閘口守衛蟹 Lv.37 菁英
const mat = new THREE.MeshStandardMaterial({ color: 0x8a4a38, roughness: 0.55, metalness: 0.15});
const shell = new THREE.Mesh(new THREE.SphereGeometry(1.05, 18, 12), mat);
shell.scale.set(1.25, 0.55, 1); shell.position.y = 0.85; shell.castShadow = true; g.add(shell);
for (const sx of [-1, 1]) {
const claw = new THREE.Group(); claw.position.set(sx * 1.15, 0.95, 0.85);
const palm = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 10), mat);
palm.scale.set(0.8, 0.7, 1.25); palm.castShadow = true; claw.add(palm);
const pincer = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.85, 8), mat);
pincer.position.set(sx * 0.14, 0.08, 0.75); pincer.rotation.x = Math.PI / 2.2; claw.add(pincer);
g.add(claw);
for (let l = 0; l < 3; l++) {
const leg = cyl(0.07, 0.05, 1.5, mat, sx * 1.35, 0.5, 0.35 - l * 0.5, 6);
leg.rotation.z = sx * 1.0; g.add(leg);
}
const stalk = cyl(0.05, 0.05, 0.5, mat, sx * 0.32, 1.5, 0.72, 6); g.add(stalk);
const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8),
new THREE.MeshStandardMaterial({ color: 0x140f0a, emissive: 0x7a1e08, emissiveIntensity: 0.8}));
eye.position.set(sx * 0.32, 1.78, 0.72); g.add(eye);
}
} else if (kind === 'owl') { // 霧梟 Lv.36（靜水期）
const mat = new THREE.MeshStandardMaterial({ color: 0x7d7468, roughness: 1});
const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12), mat);
body.scale.set(1, 1.25, 0.9); body.position.y = 1.05; body.castShadow = true; g.add(body);
const face = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 10),
new THREE.MeshStandardMaterial({ color: 0xd8cfbc, roughness: 1}));
face.scale.set(1, 0.9, 0.55); face.position.set(0, 1.72, 0.34); g.add(face);
for (const sx of [-1, 1]) {
const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8),
new THREE.MeshStandardMaterial({ color: 0xf0b429, emissive: 0xa86e00, emissiveIntensity: 0.9}));
eye.position.set(sx * 0.2, 1.78, 0.72); g.add(eye);
const wing = box(0.12, 1.05, 0.75, mat, sx * 0.68, 1.1, -0.05);
wing.rotation.z = sx * 0.28; g.add(wing);
g.userData[sx < 0? 'wingL': 'wingR'] = wing;
}
}
return g;
}

/** Silver fish （水道銀魚，非敵對——水位活信號）. */
export function makeSilverFish() {
const g = new THREE.Group();
const mat = new THREE.MeshStandardMaterial({ color: 0xcfe3ea, roughness: 0.25, metalness: 0.7});
const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mat);
body.scale.set(0.55, 0.8, 2.1);
g.add(body);
const tail = box(0.03, 0.22, 0.2, mat, 0, 0, -0.42);
g.add(tail);
return g;
}

/** Seedling tray + fry bucket （松苗/魚苗，往湖畔）. */
export function makeSeedlingTray() {
const g = new THREE.Group();
g.add(box(2.4, 0.35, 1.2, MAT.darkWood(), 0, 0.45, 0));
const sproutMat = new THREE.MeshStandardMaterial({ color: 0x3f7a44, roughness: 1});
for (let i = 0; i < 8; i++) {
const sprout = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.65, 7), sproutMat);
sprout.position.set(-1.0 + (i % 4) * 0.66, 0.95, i < 4? -0.28: 0.28);
sprout.castShadow = true;
g.add(sprout);
// wet burlap root wrap （濕麻布護根）
g.add(cyl(0.13, 0.15, 0.22, new THREE.MeshStandardMaterial({ color: 0xb8a888, roughness: 1}),
sprout.position.x, 0.68, sprout.position.z, 8));
}
const bucket = cyl(0.42, 0.34, 0.7, MAT.wood(), 1.8, 0.35, 0.2, 12);
g.add(bucket);
const fryWater = new THREE.Mesh(new THREE.CircleGeometry(0.38, 16), MAT.water());
fryWater.rotation.x = -Math.PI / 2; fryWater.position.set(1.8, 0.68, 0.2);
g.add(fryWater);
return g;
}

/** Handrail stone pillar （扶手石柱——Boss 房躲避點）. */
export function makeStonePillar(h = 5.2) {
const g = new THREE.Group();
g.add(cyl(0.85, 1.05, h, MAT.stone(), 0, h / 2, 0, 12));
g.add(cyl(1.1, 0.95, 0.5, MAT.stone(), 0, h + 0.25, 0, 12));
const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.07, 8, 20), MAT.steel());
ring.rotation.x = Math.PI / 2; ring.position.y = 1.25;
g.add(ring);
return g;
}
