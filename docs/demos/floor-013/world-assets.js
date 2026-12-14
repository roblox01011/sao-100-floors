/**
* Floor 013 procedural assets — basalt Ashkiln with white ceramic-tile roofs,
* cooling channels, thermometer pillar, steam vents, glowing cracks,
* riveted steel heat pipes in the rift (steel visibility ~20%), cooling
* tower, grotto mouth, kiln-layer inscription wall. Zero binary assets;
* PBR textures are the shared CC0 set from../floor-001/textures/pbr/.
* Original design; AI-assisted, curator @roblox01011.
*/
import * as THREE from 'three';

export const PBR_BASE = new URL('../floor-001/textures/pbr/', import.meta.url).href;
export function loadPbr(texLoader, name, rx = 4, ry = 4) {
const t = texLoader.load(PBR_BASE + name);
t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
t.colorSpace = name.includes('_diff')? THREE.SRGBColorSpace: THREE.NoColorSpace;
t.anisotropy = 8; return t;
}
export function mat(color, rough = 0.85, metal = 0.05, extra = {}) {
return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal,...extra});
}
export function box(w, h, d, material, x = 0, y = 0, z = 0) {
const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}
export function cyl(rt, rb, h, material, x = 0, y = 0, z = 0, seg = 14) {
const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}
export function labelSprite(text, scale = 1, color = '#ffe9c4') {
const c = document.createElement('canvas'); c.width = 512; c.height = 96;
const g = c.getContext('2d');
g.font = '700 44px "Noto Serif TC", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 10; g.fillStyle = color;
g.fillText(text, 256, 48);
const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false}));
sp.scale.set(10 * scale, 1.9 * scale, 1); return sp;
}

/** Ashkiln house: dark basalt walls, white ceramic-tile hip roof (heat reflector). */
export function makeHouse(w = 7, h = 4.2, d = 6, wallMat, roofMat) {
const g = new THREE.Group();
g.add(box(w, h, d, wallMat, 0, h / 2, 0));
const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) / 2 + 0.7, 2.2, 4), roofMat);
roof.position.y = h + 1.1; roof.rotation.y = Math.PI / 4;
roof.scale.set(w / Math.hypot(w, d), 1, d / Math.hypot(w, d));
roof.castShadow = true; g.add(roof);
const door = box(1.3, 2.3, 0.12, mat(0x4a3421, 0.9), 0, 1.15, d / 2 + 0.04); g.add(door);
const winMat = mat(0xffc46b, 0.4, 0, { emissive: 0xff9a3c, emissiveIntensity: 0.85});
g.add(box(1.1, 1.1, 0.1, winMat, -w / 4, 2.4, d / 2 + 0.04));
g.add(box(1.1, 1.1, 0.1, winMat, w / 4, 2.4, d / 2 + 0.04));
g.add(cyl(0.32, 0.4, 1.6, wallMat, w / 3, h + 1.4, -d / 4, 8)); // kiln chimney
return g;
}

/** Thermometer pillar: scale bands change colour with the geothermal cycle. */
export function makeThermoPillar(stoneMat) {
const g = new THREE.Group();
g.add(cyl(1.6, 2.0, 1.0, stoneMat, 0, 0.5, 0, 10));
g.add(cyl(0.55, 0.75, 9, stoneMat, 0, 5.5, 0, 10));
const bands = [];
for (let i = 0; i < 6; i++) {
const b = cyl(0.62, 0.62, 0.55, mat(0x3a3a3a, 0.5, 0.2, { emissive: 0xff5a1a, emissiveIntensity: 0.1}), 0, 2.2 + i * 1.25, 0, 12);
bands.push(b); g.add(b);
}
const orb = new THREE.Mesh(new THREE.SphereGeometry(0.85, 18, 14),
mat(0xffb36b, 0.3, 0, { emissive: 0xff7a2a, emissiveIntensity: 1.4}));
orb.position.y = 10.6; g.add(orb);
g.userData = { bands, orb};
return g;
}

/** Steam vent: basalt cone + translucent steam column (height animated). */
export function makeVent(stoneMat) {
const g = new THREE.Group();
g.add(cyl(0.7, 2.4, 2.2, stoneMat, 0, 1.1, 0, 9));
const steamMat = new THREE.MeshBasicMaterial({ color: 0xf4f8ff, transparent: true, opacity: 0.30, depthWrite: false});
const col = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 0.8, 16, 12, 1, true), steamMat);
col.position.y = 9; g.add(col);
const glow = new THREE.PointLight(0xff7a33, 0, 18); glow.position.y = 2.4; g.add(glow);
g.userData = { col, steamMat, glow};
return g;
}

/** Glowing crack strip on the ash plain (brightness follows the cycle). */
export function makeCrack(len = 14) {
const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.55),
new THREE.MeshBasicMaterial({ color: 0xff5a1a, transparent: true, opacity: 0.55, depthWrite: false}));
m.rotation.x = -Math.PI / 2; m.position.y = 0.06;
return m;
}

/** Riveted steel heat pipe run (rift steel anchor, ~20% steel visibility). */
export function makeHeatPipe(len, steelMat) {
const g = new THREE.Group();
const pipe = cyl(1.15, 1.15, len, steelMat, 0, 0, 0, 16);
pipe.rotation.z = Math.PI / 2; g.add(pipe);
const rivetMat = mat(0x2c2f33, 0.45, 0.85);
for (let x = -len / 2 + 3; x < len / 2; x += 6) {
const ring = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.16, 8, 20), rivetMat);
ring.position.x = x; ring.rotation.y = Math.PI / 2; ring.castShadow = true; g.add(ring);
g.add(box(0.5, 3.4, 0.5, rivetMat, x, -2.6, 0)); // support strut
}
return g;
}

/** Cooling sluice gate: stone frame + steel wheel + water sheet. */
export function makeSluice(stoneMat, steelMat, label) {
const g = new THREE.Group();
g.add(box(1.1, 5.4, 1.1, stoneMat, -2.4, 2.7, 0));
g.add(box(1.1, 5.4, 1.1, stoneMat, 2.4, 2.7, 0));
g.add(box(6, 1.0, 1.2, stoneMat, 0, 5.6, 0));
const door = box(3.7, 3.6, 0.35, steelMat, 0, 1.8, 0); g.add(door);
const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.13, 8, 20), mat(0xb84a2a, 0.5, 0.6));
wheel.position.set(0, 4.4, 0.75); wheel.castShadow = true; g.add(wheel);
const water = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.2),
new THREE.MeshStandardMaterial({ color: 0x3fa8c9, transparent: true, opacity: 0.55, roughness: 0.15, metalness: 0.1, side: THREE.DoubleSide}));
water.position.set(0, 1.6, 0.45); water.visible = false; g.add(water);
const sp = labelSprite(label, 0.62); sp.position.y = 7.2; g.add(sp);
g.userData = { door, wheel, water};
return g;
}

/** Cooling-channel tower (labyrinth) with boss-room gate at its base. */
export function makeCoolingTower(stoneMat, steelMat, roofMat) {
const g = new THREE.Group();
g.add(cyl(9, 11.5, 26, stoneMat, 0, 13, 0, 14));
g.add(cyl(10.4, 10.4, 1.6, steelMat, 0, 26.6, 0, 14));
const cap = new THREE.Mesh(new THREE.ConeGeometry(10.8, 6, 14), roofMat);
cap.position.y = 30.4; cap.castShadow = true; g.add(cap);
for (let i = 0; i < 5; i++) { // channel arches with water
const a = (i / 5) * Math.PI * 2;
const arch = box(2.6, 5.5, 0.6, mat(0x1c2a30, 0.9), Math.sin(a) * 10.2, 2.75, Math.cos(a) * 10.2);
arch.lookAt(0, 2.75, 0); g.add(arch);
}
const gate = box(4.6, 6.4, 0.7, mat(0x33241c, 0.7, 0.4, { emissive: 0xff5a1a, emissiveIntensity: 0.18}), 0, 3.2, 11.2);
g.add(gate);
const sp = labelSprite('冷卻水道塔・Boss 房入口', 1.15, '#ffd9a8'); sp.position.set(0, 36, 0); g.add(sp);
g.userData = { gate};
return g;
}

/** Scorched grotto mouth (labyrinth entrance in a basalt crag). */
export function makeGrotto(stoneMat) {
const g = new THREE.Group();
const crag = new THREE.Mesh(new THREE.ConeGeometry(11, 17, 8), stoneMat);
crag.position.y = 8.5; crag.castShadow = true; crag.receiveShadow = true; g.add(crag);
const mouth = new THREE.Mesh(new THREE.CircleGeometry(3.4, 20),
new THREE.MeshBasicMaterial({ color: 0x120a06}));
mouth.position.set(0, 3.2, 8.6); g.add(mouth);
const rim = new THREE.Mesh(new THREE.TorusGeometry(3.5, 0.45, 8, 22),
mat(0x4a2c1e, 0.8, 0.1, { emissive: 0xff5a1a, emissiveIntensity: 0.25}));
rim.position.copy(mouth.position); g.add(rim);
const sp = labelSprite('焦岩洞窟', 0.95); sp.position.set(0, 13.5, 6); g.add(sp);
return g;
}

/** Kiln-Heart Layer inscription wall (half-line pointing to F14 風切). */
export function makeInscriptionWall(stoneMat) {
const g = new THREE.Group();
g.add(box(9, 6.5, 1.2, stoneMat, 0, 3.25, 0));
const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
const x = c.getContext('2d');
x.fillStyle = '#241a12'; x.fillRect(0, 0, 1024, 512);
x.fillStyle = '#ffd9a8'; x.font = '700 92px "Noto Serif TC", serif'; x.textAlign = 'center';
x.fillText('……風 切 ↑', 512, 210);
x.font = '44px "Noto Serif TC", serif'; x.fillStyle = '#c9a87a';
x.fillText('（半行銘文・下一行空白）', 512, 330);
const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
const face = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 4.2),
new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, emissive: 0x442200, emissiveIntensity: 0.35, emissiveMap: tex}));
face.position.set(0, 3.4, 0.65); g.add(face);
const sp = labelSprite('窯心夾層・銘文', 0.85); sp.position.y = 8; g.add(sp);
return g;
}

/** Procedural beast (rat / lizard / elite / boss share the rig, rescaled). */
export function makeBeast(color, scale = 1, elite = false) {
const g = new THREE.Group();
const hide = mat(color, 0.8, 0.08);
const shell = mat(0x2e2019, 0.6, 0.25, { emissive: 0xff5a1a, emissiveIntensity: elite? 0.5: 0.22});
const body = new THREE.Mesh(new THREE.SphereGeometry(1.05, 18, 14), hide);
body.scale.set(1.45, 0.85, 0.95); body.position.y = 1.0; body.castShadow = true; g.add(body);
const plates = [];
for (let i = 0; i < 5; i++) {
const p = box(0.55, 0.28, 1.5 - Math.abs(i - 2) * 0.22, shell, -1.0 + i * 0.52, 1.72 - Math.abs(i - 2) * 0.14, 0);
p.rotation.z = (i - 2) * -0.16; plates.push(p); g.add(p);
}
const head = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.5, 10), hide);
head.rotation.z = -Math.PI / 2.25; head.position.set(1.75, 1.05, 0); head.castShadow = true; g.add(head);
const sac = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12),
mat(0xff8a4a, 0.35, 0, { emissive: 0xff6a1a, emissiveIntensity: 0.9}));
sac.position.set(1.25, 0.62, 0); g.add(sac); // throat sac (charge window)
const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffd23c});
[-0.3, 0.3].forEach((z) => {
const e = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), eyeMat);
e.position.set(1.95, 1.32, z); g.add(e);
});
const legs = [];
[[0.85, 0.55], [0.85, -0.55], [-0.85, 0.55], [-0.85, -0.55]].forEach(([x, z]) => {
const leg = cyl(0.17, 0.13, 1.0, hide, x, 0.5, z, 8); legs.push(leg); g.add(leg);
});
const tail = cyl(0.08, 0.3, 2.0, hide, -1.95, 0.9, 0, 8);
tail.rotation.z = Math.PI / 2.6; g.add(tail);
if (elite) { // slag crest
const crest = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.3, 6), shell);
crest.position.set(1.35, 1.95, 0); g.add(crest);
}
g.scale.setScalar(scale);
g.userData = { body, sac, plates, legs, head, shellMat: shell};
return g;
}

/** Fallback humanoid if a shared GLB is unavailable (never blocks play). */
export function makeHumanoid(color, height = 1.72) {
const g = new THREE.Group(); const s = height / 1.72;
const cloth = mat(color, 0.85), skin = mat(0xd9a884, 0.7);
g.add(cyl(0.21, 0.26, 0.72, cloth, 0, 1.02, 0, 10));
const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), skin);
head.position.y = 1.58; head.castShadow = true; g.add(head);
g.add(cyl(0.2, 0.22, 0.16, mat(0x2a2019, 0.9), 0, 1.72, 0, 10)); // hair/hood
[-0.34, 0.34].forEach((x) => { const a = cyl(0.08, 0.07, 0.62, cloth, x, 1.05, 0, 8); a.rotation.z = x > 0? 0.18: -0.18; g.add(a);});
[-0.14, 0.14].forEach((x) => g.add(cyl(0.1, 0.09, 0.68, mat(0x33302c, 0.9), x, 0.34, 0, 8)));
g.scale.setScalar(s); g.userData = { fallback: true};
return g;
}

/** Instanced ash mounds / basalt shards scattered on the wastes. */
export function scatterInstanced(geo, material, count, area, seed = 13) {
const inst = new THREE.InstancedMesh(geo, material, count);
const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
let s = seed * 7919;
const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647;};
for (let i = 0; i < count; i++) {
const a = rnd() * Math.PI * 2, r = area.min + rnd() * (area.max - area.min);
v.set(Math.cos(a) * r + (area.cx || 0), 0, Math.sin(a) * r + (area.cz || 0));
e.set(0, rnd() * Math.PI * 2, 0); q.setFromEuler(e);
const k = 0.6 + rnd() * 1.7; sc.set(k, k * (0.5 + rnd() * 0.7), k);
m.compose(v, q, sc); inst.setMatrixAt(i, m);
}
inst.castShadow = true; inst.receiveShadow = true;
return inst;
}

/** Drifting ash particle field (浮灰, SE wind). */
export function makeAshParticles(count = 900, radius = 150) {
const pos = new Float32Array(count * 3);
for (let i = 0; i < count; i++) {
pos[i * 3] = (Math.random() - 0.5) * radius * 2;
pos[i * 3 + 1] = Math.random() * 22;
pos[i * 3 + 2] = (Math.random() - 0.5) * radius * 2;
}
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
const pts = new THREE.Points(geo, new THREE.PointsMaterial({
color: 0xd8cfc0, size: 0.22, transparent: true, opacity: 0.55, depthWrite: false
}));
pts.userData = { radius};
return pts;
}
