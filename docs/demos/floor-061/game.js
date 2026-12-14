// Floor 61 playable demo — Selmburg / Insect Lake. Data:./world-data.js (floor docs).
// Shared modules are loaded dynamically with fallbacks so a shared-module failure
// never white-screens the floor; procedural figures remain if GLB loading fails.
import * as THREE from 'three';
import { FLOOR61} from './world-data.js';

const en = new URLSearchParams(location.search).get('lang') === 'en';
const hud = document.getElementById('hud'), dialog = document.getElementById('dialog');
const save = JSON.parse(localStorage.getItem('sao_floor061_save') || '{"flags":{},"quest":0,"col":5000}');
save.flags = save.flags || {};
if (save.flags[FLOOR61.crossFloor.fromF060] === undefined) save.flags[FLOOR61.crossFloor.fromF060] = true; // from-60 interface
const persist = () => localStorage.setItem('sao_floor061_save', JSON.stringify(save)); persist();
const say = (zh, enText) => { dialog.textContent = en? enText: zh;};

// --- renderer / lighting: shadows, ACES, fog, aincrad-lighting pipeline (4xMSAA Contact AO + Bloom)
const renderer = new THREE.WebGLRenderer({ antialias: true});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfd9e2);
scene.fog = new THREE.Fog(FLOOR61.lighting.fogColor, 110, 380);
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 700);
const sun = new THREE.DirectionalLight(0xfff3e0, 2.7);
sun.position.set(90, 130, 50); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -170, right: 170, top: 170, bottom: -170});
scene.add(sun, new THREE.HemisphereLight(0xdff2f2, 0x6b7a5f, 0.85));
let pipeline = null;
import('../floor-001/aincrad-lighting.js')
.then(m => { pipeline = m.createAincradCinemaPipeline?.(renderer, camera) || null;})
.catch(() => console.info('[floor-061] aincrad-lighting unavailable, plain ACES fallback'));
import('../../shared/link-start-login.js')
.then(m => m.launchLinkStartLogin?.({ floorNumber: 61, floorTitle: en? FLOOR61.nameEn: FLOOR61.nameZh,
floorSubtitle: 'FLOOR 061 // SELMBURG · INSECT LAND'}))
.catch(() => console.info('[floor-061] link-start-login unavailable'));
import('../../sao-vfx.js').then(m => m.initSaoVfx?.())
.catch(() => console.info('[floor-061] sao-vfx unavailable'));

// --- PBR textures referenced from floor-001 (zero duplicate binaries)
const texLoader = new THREE.TextureLoader();
const pbr = name => { const t = texLoader.load(`../floor-001/textures/pbr/${name}`,
x => { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(10, 10);},
undefined, () => console.info('[floor-061] PBR fallback colour:', name)); return t;};
const graniteTex = pbr('castle_stone_diff.webp'), cobbleTex = pbr('cobble_diff.webp'), woodTex = pbr('oak_wood_diff.webp');

// --- lake, islands, Selmburg (pink-white granite, central spire), steel visibility 65%
const lake = new THREE.Mesh(new THREE.CircleGeometry(230, 56),
new THREE.MeshStandardMaterial({ color: 0x2e7d8c, roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.94}));
lake.rotation.x = -Math.PI / 2; lake.position.y = -0.35; lake.receiveShadow = true; scene.add(lake);
const steelRing = new THREE.Mesh(new THREE.RingGeometry(175, 300, 56),
new THREE.MeshStandardMaterial({ color: 0x4a5058, metalness: 0.9, roughness: 0.4, side: THREE.DoubleSide}));
steelRing.rotation.x = Math.PI / 2; steelRing.position.y = 105; scene.add(steelRing); // upper-floor underside
const mat = (c, rough = 0.85, metal = 0, map = null) =>
new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal, map});
function disc(x, z, r, color, map = null, y = 0) {
const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), mat(color, 0.9, 0, map));
m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m;
}
function box(x, y, z, w, h, d, color, rough = 0.85, metal = 0, map = null) {
const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, rough, metal, map));
m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m;
}
function cone(x, y, z, r, h, color, rough = 0.9) {
const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), mat(color, rough));
m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m;
}
disc(0, 4, 42, 0xe8d8d2, graniteTex, 0.02); // Selmburg island
disc(78, -48, 21, 0x9db38a, null, 0.02); // 晾網島
disc(-72, -78, 17, 0x8fa382, null, 0.02); // 靜燈島
disc(108, -96, 30, 0x93a58c, null, 0.02); // 迷宮島
cone(78, 5, -58, 13, 11, 0x6f8a5f); cone(-74, 4, -86, 11, 9, 0x637d58);
cone(114, 11, -104, 20, 23, 0x707a72); // labyrinth mountain
for (let i = 0; i < 4; i++) { const rib = box(100 + i * 7, 8, -102 + i * 2, 1.2, 17, 1.2, 0x565e66, 0.35, 1);
rib.rotation.z = 0.5 - i * 0.12;} // riveted steel ribs (65% steel)
disc(0, 0, 11, 0xf2e6de, cobbleTex, 0.12); // teleport-gate plaza (safe_zone spawn)
const gate = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.45, 10, 32), mat(0xf6ece4, 0.5, 0.1, graniteTex));
gate.position.set(0, 4.4, -6); gate.castShadow = true; scene.add(gate);
box(0, 9, -20, 9, 18, 9, 0xf3e3dc, 0.85, 0, graniteTex); // castle keep
cone(0, 25, -20, 5.5, 15, 0x8fb8c4, 0.55); // central spire
for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = 24 + (i % 3) * 5;
if (Math.abs(Math.sin(a)) < 0.22 && Math.cos(a) > 0) continue; // keep pier lane open
box(Math.cos(a) * r, 3, 4 + Math.sin(a) * r, 6, 6 + (i % 3) * 1.6, 6,
i % 2? 0xf5e7df: 0xeed9d2, 0.85, 0, graniteTex);
cone(Math.cos(a) * r, 8.4 + (i % 3) * 1.6, 4 + Math.sin(a) * r, 4.6, 3.4, 0x7d9aa8, 0.7);}
box(-14, 2.2, 16, 9, 4.4, 7, 0xf0ddd2, 0.85, 0, graniteTex); // 湖風灶
box(38, 0.5, 12, 16, 1, 5, 0x8a6b4a, 0.65, 0, woodTex); // ferry pier
box(44, 1.4, 12, 9, 1.6, 3.6, 0xa8835f, 0.65, 0, woodTex); // ferry boat
cone(44, 6, 12, 0.25, 9, 0x6b543a);
for (let i = 0; i < 7; i++) cone(52 + i * 8, 0.4, 6 - i * 8, 0.7, 1.6, 0xd86a4a, 0.5); // ferry-route buoys
for (let i = 0; i < 5; i++) box(72 + i * 3, 1.6, -40, 0.25, 3.2, 0.25, 0x6b543a); // net racks 晾網島
box(-72, 1.8, -78, 6, 3.6, 5, 0x9aa39b, 0.95); // 靜燈島 unlit shelter
box(104, 6, -92, 3, 12, 16, 0x8d99ae, 0.4, 0.8); // labyrinth gate -> boss.html
box(104, 13.4, -92, 5, 2.4, 19, 0x6b7280, 0.35, 1);
// instanced trees on the islets
const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.35, 0.55, 5, 6), mat(0x5a4632), 110);
const canopy = new THREE.InstancedMesh(new THREE.SphereGeometry(2.4, 8, 6), mat(0x446b45, 0.95), 110);
const M = new THREE.Matrix4(), islets = [[0, 4, 38], [78, -48, 18], [-72, -78, 14], [108, -96, 25]];
for (let i = 0; i < 110; i++) { const [cx, cz, r] = islets[i % 4], a = Math.random() * 6.28, d = 9 + Math.random() * (r - 10);
const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
M.makeTranslation(x, 2.5, z); trunk.setMatrixAt(i, M);
M.makeTranslation(x, 6.2, z); canopy.setMatrixAt(i, M);}
trunk.castShadow = canopy.castShadow = true; scene.add(trunk, canopy);

// --- figures: procedural fallback first, GLB (floor-001) swaps in when it loads
function figure(x, z, color, s = 1) {
const g = new THREE.Group();
const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.45 * s, 1.1 * s, 4, 10), mat(color, 0.7));
body.position.y = 1.1 * s; body.castShadow = true; g.add(body);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.34 * s, 12, 10), mat(0xe8c39e, 0.6));
head.position.y = 2.15 * s; g.add(head); g.position.set(x, 0, z); scene.add(g);
g.userData.fallback = [body, head]; return g;
}
const player = figure(0, 8, 0x2b3a55); // plaza spawn, safe_zone
const npcs = FLOOR61.npcs.map(n => ({...n, obj: figure(n.pos[0], n.pos[1], n.color)}));
let playerRig = null;
import('../floor-001/glb-rig-loader.js').then(async m => {
for (const [file, host, role] of [['player_swordsman.glb', player, 'player'],
['npc_argo.glb', npcs[0].obj, 'npc']]) {
try {
const loaded = await m.loadSmartGlb(file, { targetHeight: 1.8, role});
const obj = loaded && (loaded.group || loaded.scene); // loadSmartGlb shape
if (obj && obj.isObject3D) { host.add(obj);
host.userData.fallback.forEach(p => p.visible = false);
if (host === player) playerRig = loaded;}
} catch { console.info('[floor-061] GLB fallback kept:', file);}
}
}).catch(() => console.info('[floor-061] glb-rig-loader unavailable, procedural figures kept'));

// --- monsters (kind-shaped; Bull Slug canon-known, rest original)
function monsterObj(m) {
const g = new THREE.Group();
if (m.kind === 'slug') {
const b = new THREE.Mesh(new THREE.CapsuleGeometry(1.1, 2.4, 4, 10), mat(m.color, 0.35));
b.rotation.z = Math.PI / 2; b.scale.y = 0.75; b.position.y = 0.9; b.castShadow = true; g.add(b);
    for (const s of [-1, 1]) { const stalk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.07, 1.3, 5), mat(m.color, 0.4));
      stalk.position.set(1.9, 1.7, s * 0.4); stalk.rotation.z = -0.4; g.add(stalk); }
} else if (m.kind === 'crab') {
const b = new THREE.Mesh(new THREE.SphereGeometry(2.1, 14, 10), mat(m.color, 0.55));
b.scale.set(1.25, 0.6, 1); b.position.y = 1.3; b.castShadow = true; g.add(b);
for (let i = 0; i < 6; i++) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.6, 5), mat(m.color, 0.6));
leg.position.set((i % 3 - 1) * 1.4, 0.7, (i < 3? -1: 1) * 2); leg.rotation.x = (i < 3? 1: -1) * 0.9; g.add(leg);}
} else { // swarm / moth: orbiting winged specks around a core
const n = m.kind === 'swarm'? 9: 1;
for (let i = 0; i < n; i++) { const s = new THREE.Group();
const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.7, 3, 8), mat(m.color, 0.5));
b.rotation.z = Math.PI / 2; s.add(b);
for (const w of [-1, 1]) { const wing = new THREE.Mesh(new THREE.CircleGeometry(0.75, 10),
new THREE.MeshStandardMaterial({ color: 0xcfeeea, transparent: true, opacity: 0.55, side: THREE.DoubleSide}));
wing.position.set(0, 0.25, w * 0.7); wing.rotation.x = -Math.PI / 2.6 * w; s.add(wing);}
s.userData.orbit = i / n * 6.28; g.add(s);}
}
g.position.set(m.pos[0], m.kind === 'slug' || m.kind === 'crab'? 0: 3.2, m.pos[1]);
scene.add(g); return g;
}
const mobs = FLOOR61.monsters.map(m => ({...m, hp: m.elite? 2600: 900, obj: monsterObj(m)}));

// --- input: WASD + Shift + V top view + drag look + G quality + touch joystick/buttons
const keys = {}; let yaw = 0, pitch = 0.34, topView = false, quality = 0, walkPhase = 0;
const QUALITY = [{ pr: Math.min(devicePixelRatio, 2), shadow: true, pipe: true, zh: '電影', en: 'Cinema'},
{ pr: 1.25, shadow: true, pipe: true, zh: '平衡', en: 'Balanced'},
{ pr: 0.75, shadow: false, pipe: false, zh: '極速', en: 'Fast'}];
addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true;
const k = e.key.toLowerCase();
if (k === 'v') topView =!topView;
if (k === 'e') interact();
if (e.key === ' ') { e.preventDefault(); attack();}
if (k === 'g') { quality = (quality + 1) % 3; const q = QUALITY[quality];
renderer.setPixelRatio(q.pr); sun.castShadow = q.shadow;
say(`畫質：${q.zh}（G 切換三段）`, `Quality: ${q.en} (G cycles 3 tiers)`);}});
addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
let drag = null;
renderer.domElement.addEventListener('pointerdown', e => drag = [e.clientX, e.clientY]);
addEventListener('pointerup', () => drag = null);
addEventListener('pointermove', e => { if (!drag) return;
yaw -= (e.clientX - drag[0]) * 0.005;
pitch = Math.max(0.05, Math.min(1.25, pitch + (e.clientY - drag[1]) * 0.004));
drag = [e.clientX, e.clientY];});
const joy = { x: 0, y: 0}, stick = document.getElementById('stick'), knob = document.getElementById('knob');
let joyId = null;
stick.addEventListener('pointerdown', e => { joyId = e.pointerId; stick.setPointerCapture(joyId);});
stick.addEventListener('pointermove', e => { if (e.pointerId!== joyId) return;
const r = stick.getBoundingClientRect();
joy.x = Math.max(-1, Math.min(1, (e.clientX - r.left - 52) / 40));
joy.y = Math.max(-1, Math.min(1, (e.clientY - r.top - 52) / 40));
knob.style.left = 32 + joy.x * 30 + 'px'; knob.style.top = 32 + joy.y * 30 + 'px';});
const joyEnd = () => { joyId = null; joy.x = joy.y = 0; knob.style.left = knob.style.top = '32px';};
stick.addEventListener('pointerup', joyEnd); stick.addEventListener('pointercancel', joyEnd);
document.getElementById('btnE').addEventListener('click', interact);
document.getElementById('btnAtk').addEventListener('click', attack);

// --- quest chain / dialogue / combat (skill-f061-ripple-thrust frame data)
function nearest(list, r) { let best = null, bd = r;
for (const o of list) { const d = player.position.distanceTo(o.obj.position); if (d < bd) { bd = d; best = o;}}
return best;}
function interact() {
if (player.position.distanceTo(new THREE.Vector3(104, 0, -92)) < 6.5) {
location.href = 'boss.html' + location.search; return;}
const n = nearest(npcs, 7); if (!n) return;
const q = FLOOR61.questChain[save.quest];
if (q && q.npc === n.id) {
save.flags[q.flag] = true; save.quest++; save.col += q.col;
if (q.id === 'wetmap') { save.flags[FLOOR61.crossFloor.cloudsailF067] = true;
save.flags[FLOOR61.crossFloor.toF062] = true;}
persist();
say(`${n.zh}：${q.zh} 完成！flag ${q.flag} 已寫入（+${q.col} Col）` +
(save.quest >= FLOOR61.questChain.length? ' — 雲帆 F067 節點與往 F062 湖路接口已開，迷宮島 Boss 廳可進。': ''),
`${n.en}: ${q.en} complete! flag ${q.flag} written (+${q.col} Col)` +
(save.quest >= FLOOR61.questChain.length? ' — Cloud-Sail F067 node + F062 lake route open; boss hall ready.': ''));
} else {
const lines = en? n.linesEn: n.lines;
say(`${n.zh}（${n.role}）：${lines[Math.floor(Math.random() * lines.length)]}`,
`${n.en} (${n.roleEn}): ${lines[Math.floor(Math.random() * lines.length)]}`);
}
}
let skillLockUntil = 0;
const trail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.6, 6),
new THREE.MeshBasicMaterial({ color: 0x7fd4c8, transparent: true, opacity: 0}));
trail.rotation.z = Math.PI / 2.4; scene.add(trail);
function attack() { // pre 220ms, hits 260/440/620ms, post 620ms — sword-skills.json
const now = performance.now(); if (now < skillLockUntil) return;
const m = nearest(mobs.filter(x => x.hp > 0), 9);
skillLockUntil = now + FLOOR61.skill.hitsMs[2] + FLOOR61.skill.postMs;
FLOOR61.skill.hitsMs.forEach((ms, i) => setTimeout(() => {
trail.position.copy(player.position).add(new THREE.Vector3(Math.sin(yaw) * -2.4, 1.5, Math.cos(yaw) * -2.4));
trail.rotation.y = -yaw; trail.material.opacity = 0.9;
setTimeout(() => trail.material.opacity = 0, 130);
if (!m || m.hp <= 0) return;
m.hp -= Math.round(320 * FLOOR61.skill.mult[i]);
say(`《漣漪突刺》第 ${i + 1} 擊命中 ${m.zh} Lv.${m.lv}（HP ${Math.max(0, m.hp)}）`,
`Ripple Thrust hit ${i + 1} on ${m.en} Lv.${m.lv} (HP ${Math.max(0, m.hp)})`);
if (m.hp <= 0) { m.obj.visible = false; const gain = m.elite? 900: 180;
save.col += gain; persist();
say(`${m.zh} 擊破！多邊形碎裂 +${gain} Col`, `${m.en} shattered! +${gain} Col`);}
}, ms));
if (!m) say('《漣漪突刺》劃過湖風（附近無敵人，硬直 620ms）',
'Ripple Thrust cuts lake wind (no target, 620ms post-delay)');
}

// --- WebAudio soundscape: lake wind noise + wing buzz near insects, 3-note lake motif
let audio = null;
addEventListener('pointerdown', () => { if (audio) return;
try {
const ctx = new (window.AudioContext || window.webkitAudioContext)();
const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
const noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
const windFilter = ctx.createBiquadFilter(); windFilter.type = 'lowpass'; windFilter.frequency.value = 420;
const windGain = ctx.createGain(); windGain.gain.value = 0.05;
noise.connect(windFilter).connect(windGain).connect(ctx.destination); noise.start();
const buzz = ctx.createOscillator(); buzz.type = 'sawtooth'; buzz.frequency.value = 165;
const buzzFilter = ctx.createBiquadFilter(); buzzFilter.type = 'bandpass'; buzzFilter.frequency.value = 900;
const buzzGain = ctx.createGain(); buzzGain.gain.value = 0.0;
buzz.connect(buzzFilter).connect(buzzGain).connect(ctx.destination); buzz.start();
audio = { ctx, windGain, buzzGain, buzz};
[523.25, 659.25, 392].forEach((f, i) => { // 湖光動機：中、高、低
const o = ctx.createOscillator(), g = ctx.createGain();
o.type = 'sine'; o.frequency.value = f;
g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.42);
g.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + i * 0.42 + 0.05);
g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.42 + 0.8);
o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + i * 0.42);
o.stop(ctx.currentTime + i * 0.42 + 0.9);});
} catch { /* audio optional */}
});

// --- main loop: movement, day colour temperature 5700K<->2800K, FPS HUD
let last = performance.now(), frames = 0, fps = 60, t = 0;
const noonSun = new THREE.Color(0xfff3e0), duskSun = new THREE.Color(0xff9a4d);
function loop(now) { requestAnimationFrame(loop);
const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
frames++; if (frames % 30 === 0) fps = Math.round(1 / Math.max(dt, 0.001));
const run = keys.shift, sp = (run? 30: 14) * dt;
const f = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), r = new THREE.Vector3(f.z, 0, -f.x);
const move = new THREE.Vector3();
if (keys.w) move.addScaledVector(f, -1); if (keys.s) move.addScaledVector(f, 1);
if (keys.a) move.addScaledVector(r, -1); if (keys.d) move.addScaledVector(r, 1);
move.addScaledVector(f, joy.y).addScaledVector(r, joy.x);
if (move.lengthSq() > 0) { move.normalize(); player.position.addScaledVector(move, sp);
player.rotation.y = Math.atan2(move.x, move.z); walkPhase += dt * (run? 11: 7);}
player.position.x = Math.max(-155, Math.min(155, player.position.x));
player.position.z = Math.max(-155, Math.min(155, player.position.z));
playerRig?.updatePose?.({ speed: move.lengthSq()? (run? 1: 0.55): 0, walkPhase, time: t});
for (const m of mobs) { if (m.hp <= 0) continue;
if (m.kind === 'swarm' || m.kind === 'moth') {
m.obj.position.y = 3.2 + Math.sin(t * 2.4 + m.pos[0]) * 0.7;
m.obj.children.forEach((s, i) => { const a = s.userData.orbit + t * 1.7;
s.position.set(Math.cos(a) * 2.2, Math.sin(t * 5 + i) * 0.4, Math.sin(a) * 2.2);
s.rotation.y = -a;});
} else m.obj.position.y = Math.abs(Math.sin(t * 1.6 + m.pos[0])) * 0.18;}
lake.material.color.setHSL(0.52, 0.45, 0.3 + Math.sin(t * 0.5) * 0.035);
const day = (Math.sin(t * 0.016) + 1) / 2; // slow noon<->dusk cycle
const kelvin = Math.round(FLOOR61.lighting.sunsetKelvin +
day * (FLOOR61.lighting.noonKelvin - FLOOR61.lighting.sunsetKelvin));
sun.intensity = 1.3 + day * 1.7; sun.color.copy(duskSun).lerp(noonSun, day);
sun.position.set(90 - day * 40, 35 + day * 105, 50);
scene.background.setHSL(0.54, 0.38, 0.42 + day * 0.32);
scene.fog.color.copy(scene.background);
if (pipeline && QUALITY[quality].pipe) pipeline.setMood?.(day < 0.32? 'dusk': 'day');
if (audio) { const near = nearest(mobs.filter(x => x.hp > 0), 60);
const d = near? player.position.distanceTo(near.obj.position): 60;
audio.buzzGain.gain.value = Math.max(0, 0.035 * (1 - d / 60));
audio.buzz.frequency.value = 150 + (1 - d / 60) * 90; // pitch rise = dive warning
audio.windGain.gain.value = 0.04 + Math.sin(t * 0.7) * 0.015;}
const camPos = topView? player.position.clone().add(new THREE.Vector3(0, 150, 45))
: player.position.clone().add(new THREE.Vector3(
Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(27));
camera.position.lerp(camPos, 0.12); camera.lookAt(player.position.x, 2.2, player.position.z);
const q = FLOOR61.questChain[save.quest];
hud.textContent = `${en? FLOOR61.nameEn: FLOOR61.nameZh} | Lv.78-83 | Col ${save.col} | FPS ${fps} | ${kelvin}K | ` +
(q? `${en? 'Quest': '任務'} ${en? q.en: q.zh}`: (en? 'Chain complete -> Labyrinth Island boss hall': '任務鏈完成 -> 迷宮島 Boss 廳')) +
` | WASD ${en? 'move': '移動'} Shift ${en? 'run': '疾跑'} E ${en? 'talk': '對話'} Space ${en? 'Ripple Thrust': '漣漪突刺'} V ${en? 'top': '俯瞰'} G ${en? 'quality': '畫質'}:${en? QUALITY[quality].en: QUALITY[quality].zh}`;
if (pipeline && QUALITY[quality].pipe) pipeline.render(scene);
else renderer.render(scene, camera);
}
requestAnimationFrame(loop);
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight;
camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight);});
