/**
* Floor 048 procedural assets: canal, waterwheels, artisan streets, church,
* sluice tower. PBR textures referenced (not copied) from
*../floor-001/textures/pbr/ (CC0, see CREDITS_CC0.json there). AI-assisted.
*/
import * as THREE from 'three';

const PBR = new URL('../floor-001/textures/pbr/', import.meta.url).href;
const texLoader = new THREE.TextureLoader();
function pbrSet(name, rx = 4, ry = 4) {
const mk = (suffix, srgb) => {
const tex = texLoader.load(`${PBR}${name}_${suffix}.webp`);
tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(rx, ry);
tex.anisotropy = 8; if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
return tex;
};
return { map: mk('diff', true), normalMap: mk('nor'), roughnessMap: mk('rough')};
}
export function materials() {
return {
cobble: new THREE.MeshStandardMaterial({...pbrSet('cobble', 60, 60), roughness: 0.9}),
stone: new THREE.MeshStandardMaterial({...pbrSet('castle_stone', 3, 2), roughness: 0.92}),
plaster: new THREE.MeshStandardMaterial({...pbrSet('plaster', 2, 2), roughness: 0.95}),
wood: new THREE.MeshStandardMaterial({...pbrSet('oak_wood', 2, 2), roughness: 0.85}),
roof: new THREE.MeshStandardMaterial({...pbrSet('roof', 3, 2), roughness: 0.9}),
iron: new THREE.MeshStandardMaterial({...pbrSet('dark_iron', 2, 2), roughness: 0.45, metalness: 0.85}),
grass: new THREE.MeshStandardMaterial({ color: 0x6f9e52, roughness: 1}),
water: new THREE.MeshStandardMaterial({ color: 0x2e7fa8, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.88}),
leaf: new THREE.MeshStandardMaterial({ color: 0x4d7c3a, roughness: 1}),
trunk: new THREE.MeshStandardMaterial({ color: 0x5d4630, roughness: 1}),
glow: new THREE.MeshStandardMaterial({ color: 0xffc46b, emissive: 0xff9a2e, emissiveIntensity: 2.2}),
bronze: new THREE.MeshStandardMaterial({ color: 0x8a6a3b, roughness: 0.4, metalness: 0.9}),
};
}
const box = (m, w, h, d, x = 0, y = 0, z = 0) => {
const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; return mesh;
};
const cyl = (m, r1, r2, h, seg = 12) => {
const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m);
mesh.castShadow = mesh.receiveShadow = true; return mesh;
};

export function makeHouse(M, { w = 9, d = 8, h = 5, roofH = 3} = {}) {
const g = new THREE.Group();
g.add(box(M.plaster, w, h, d, 0, h / 2, 0));
const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) / 2 * 0.78, roofH, 4), M.roof);
roof.position.y = h + roofH / 2; roof.rotation.y = Math.PI / 4; roof.scale.set(w / d, 1, 1);
roof.castShadow = true; g.add(roof);
for (const sx of [-1, 1]) { // timber framing + warm windows
g.add(box(M.wood, 0.28, h, 0.28, sx * w / 2, h / 2, d / 2));
const win = box(M.glow, 1.1, 1.3, 0.1, sx * w / 4, h * 0.55, d / 2 + 0.03); win.castShadow = false; g.add(win);
}
g.add(box(M.wood, 1.4, 2.4, 0.15, 0, 1.2, d / 2 + 0.03));
return g;
}

/** Rotating waterwheel; returns {group, wheel} — caller spins wheel.rotation.z. */
export function makeWaterwheel(M, radius = 4.2) {
const g = new THREE.Group();
const wheel = new THREE.Group();
for (const side of [-0.55, 0.55]) {
const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.16, 8, 28), M.wood);
ring.position.z = side; ring.castShadow = true; wheel.add(ring);
}
for (let i = 0; i < 12; i++) {
const a = (i / 12) * Math.PI * 2;
const paddle = box(M.wood, 0.18, radius * 0.42, 1.25, Math.cos(a) * radius, Math.sin(a) * radius, 0);
paddle.rotation.z = a + Math.PI / 2; wheel.add(paddle);
const spoke = box(M.wood, radius, 0.14, 0.14, Math.cos(a) * radius / 2, Math.sin(a) * radius / 2, 0);
spoke.rotation.z = a; wheel.add(spoke);
}
const axle = cyl(M.iron, 0.32, 0.32, 2.6); axle.rotation.x = Math.PI / 2; wheel.add(axle);
wheel.position.y = radius * 0.92; g.add(wheel);
for (const sx of [-1, 1]) { const post = box(M.stone, 0.7, radius * 0.95, 0.7, sx * 0, radius * 0.47, sx * 1.1); g.add(post);}
return { group: g, wheel};
}

export function makeChurch(M) {
const g = new THREE.Group();
g.add(box(M.stone, 16, 11, 26, 0, 5.5, 0));
const roof = new THREE.Mesh(new THREE.ConeGeometry(11.5, 6, 4), M.roof);
roof.position.y = 14; roof.rotation.y = Math.PI / 4; roof.scale.set(0.72, 1, 1.18); roof.castShadow = true; g.add(roof);
const tower = box(M.stone, 6, 24, 6, 0, 12, 14); g.add(tower);
const spire = new THREE.Mesh(new THREE.ConeGeometry(4.6, 9, 4), M.iron);
spire.position.set(0, 28.5, 14); spire.rotation.y = Math.PI / 4; spire.castShadow = true; g.add(spire);
const rose = new THREE.Mesh(new THREE.CircleGeometry(2.6, 24),
new THREE.MeshStandardMaterial({ color: 0x7fc4e8, emissive: 0x3d7ea6, emissiveIntensity: 0.9}));
rose.position.set(0, 17, 17.05); g.add(rose);
g.add(box(M.wood, 3.4, 5.5, 0.3, 0, 2.75, 17.05));
return g;
}

export function makeBridge(M, len = 26) {
const g = new THREE.Group();
for (let i = 0; i < 9; i++) {
const u = i / 8, x = (u - 0.5) * len, y = Math.sin(u * Math.PI) * 2.2;
const seg = box(M.stone, len / 8 + 0.2, 0.7, 6, x, y, 0);
seg.rotation.z = Math.cos(u * Math.PI) * 0.32; g.add(seg);
for (const sz of [-2.8, 2.8]) g.add(box(M.stone, len / 8, 0.9, 0.35, x, y + 0.75, sz));
}
return g;
}

export function makeSluiceTower(M) { // 迷宮塔外觀
const g = new THREE.Group();
const body = cyl(M.stone, 17, 21, 58, 10); body.position.y = 29; g.add(body);
const crown = cyl(M.iron, 19, 17, 5, 10); crown.position.y = 60; g.add(crown);
const wheel = makeWaterwheel(M, 9); wheel.group.position.set(0, 2, 20); g.add(wheel.group);
g.userData.wheel = wheel.wheel;
const gate = box(M.bronze, 7, 11, 0.8, 0, 5.5, 19.4); g.add(gate); // 青銅門
for (let i = 0; i < 6; i++) {
const a = (i / 6) * Math.PI * 2;
const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), M.glow);
lamp.position.set(Math.cos(a) * 18.5, 63.5, Math.sin(a) * 18.5); g.add(lamp);
}
return g;
}

export function makeTrees(M, positions) { // InstancedMesh foliage+trunks
const g = new THREE.Group();
const trunkGeo = new THREE.CylinderGeometry(0.28, 0.45, 3.2, 7);
const leafGeo = new THREE.IcosahedronGeometry(2.3, 1);
const trunks = new THREE.InstancedMesh(trunkGeo, M.trunk, positions.length);
const leaves = new THREE.InstancedMesh(leafGeo, M.leaf, positions.length);
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
positions.forEach(([x, z, s = 1], i) => {
e.set(0, (i * 1.7) % Math.PI, 0); q.setFromEuler(e);
m4.compose(new THREE.Vector3(x, 1.6 * s, z), q, new THREE.Vector3(s, s, s)); trunks.setMatrixAt(i, m4);
m4.compose(new THREE.Vector3(x, (3.2 + 1.7) * s, z), q, new THREE.Vector3(s, s * 1.15, s)); leaves.setMatrixAt(i, m4);
});
trunks.castShadow = leaves.castShadow = true;
g.add(trunks, leaves);
return g;
}

export function makeLamp(M) {
const g = new THREE.Group();
const post = cyl(M.iron, 0.09, 0.13, 3.6, 8); post.position.y = 1.8; g.add(post);
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 12), M.glow);
bulb.position.y = 3.8; g.add(bulb);
return g;
}

export function makeCart(M) { // caravan cart
const g = new THREE.Group();
g.add(box(M.wood, 4.6, 0.3, 2.4, 0, 1.15, 0));
for (const [x, z] of [[-1.7, 1.25], [1.7, 1.25], [-1.7, -1.25], [1.7, -1.25]]) {
const w = cyl(M.wood, 0.85, 0.85, 0.18, 14); w.rotation.x = Math.PI / 2; w.position.set(x, 0.85, z); g.add(w);
}
g.add(box(M.plaster, 3.6, 1.5, 2.1, -0.2, 2.1, 0)); // canvas cargo
g.add(box(M.wood, 1.1, 1.1, 1.1, 1.8, 1.9, 0.4));
return g;
}

export function makeQuenchPool(M) { // 淬火池 41°C 地熱
const g = new THREE.Group();
const rim = cyl(M.stone, 4.6, 5.0, 1.1, 18); rim.position.y = 0.55; g.add(rim);
const water = new THREE.Mesh(new THREE.CircleGeometry(4.1, 24),
new THREE.MeshStandardMaterial({ color: 0x3fa8a0, roughness: 0.05, emissive: 0x1d5a54, emissiveIntensity: 0.5, transparent: true, opacity: 0.92}));
water.rotation.x = -Math.PI / 2; water.position.y = 1.12; g.add(water);
g.userData.water = water;
return g;
}

export function makeMonsterMesh(M, kind, color) {
const g = new THREE.Group();
const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.75});
if (kind === 'riverbank_crab') {
const shell = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 10), mat);
shell.scale.set(1.25, 0.55, 1); shell.position.y = 0.75; shell.castShadow = true; g.add(shell);
for (const sx of [-1, 1]) {
const claw = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), mat);
claw.position.set(sx * 1.5, 0.8, 0.9); claw.castShadow = true; g.add(claw);
for (let i = 0; i < 3; i++) { const leg = box(mat, 1.3, 0.14, 0.14, sx * 1.5, 0.35, -0.6 + i * 0.55); leg.rotation.z = sx * 0.5; g.add(leg);}
}
} else if (kind === 'hill_longhorn_deer') {
const body = box(mat, 2.3, 1.25, 1.0, 0, 1.55, 0); g.add(body);
const neck = box(mat, 0.55, 1.1, 0.55, 1.25, 2.3, 0); neck.rotation.z = -0.5; g.add(neck);
g.add(box(mat, 0.95, 0.5, 0.5, 1.75, 2.85, 0));
for (const sz of [-0.35, 0.35]) {
const horn = cyl(M.wood, 0.05, 0.1, 1.7, 6); horn.position.set(1.55, 3.7, sz); horn.rotation.z = 0.45; g.add(horn);
for (const sx of [-0.85, 0.85]) g.add(box(mat, 0.22, 1.5, 0.22, sx, 0.75, sz));
}
} else if (kind === 'waterway_eel') {
for (let i = 0; i < 6; i++) {
const seg = new THREE.Mesh(new THREE.SphereGeometry(0.62 - i * 0.07, 12, 10), mat);
seg.position.set(-i * 0.85, 0.75 + Math.sin(i) * 0.15, 0); seg.castShadow = true; g.add(seg);
}
const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), M.glow);
eye.position.set(0.45, 1.0, 0.4); g.add(eye);
const eye2 = eye.clone(); eye2.position.z = -0.4; g.add(eye2);
} else { // sluice_statue elite
g.add(box(M.stone, 1.7, 2.6, 1.1, 0, 2.0, 0));
g.add(box(M.stone, 0.9, 0.9, 0.9, 0, 3.85, 0));
for (const sx of [-1, 1]) {
g.add(box(M.stone, 0.5, 2.2, 0.5, sx * 1.25, 2.1, 0));
g.add(box(M.stone, 0.6, 1.5, 0.6, sx * 0.5, 0.75, 0));
}
const core = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 12), M.glow);
core.position.set(0, 2.5, 0.62); g.add(core);
const gear = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.2, 8, 10), M.bronze);
gear.position.set(0, 2.6, -0.75); g.add(gear); g.userData.gear = gear;
}
return g;
}

export function makeNameSprite(text, color = '#f3efe6') {
const c = document.createElement('canvas'); c.width = 512; c.height = 96;
const ctx = c.getContext('2d');
ctx.font = '600 44px "Noto Serif TC", serif'; ctx.textAlign = 'center';
ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 8;
ctx.fillStyle = color; ctx.fillText(text, 256, 60);
const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false}));
sp.scale.set(6.4, 1.2, 1);
return sp;
}
