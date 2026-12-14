/**
* Floor 013 explorable world engine — Ashkiln / sieve village / cooling
* station / drifting & distant wastes / scorched grotto / rift heat pipes /
* cooling tower / Kiln-Heart Layer. Geothermal 90-min cycle accelerated to
* 270 s (silent 8 min -> 24 s). Shared modules only: floor-001 cinema
* lighting + CC0 PBR/HDRI + shared GLB rig loader (zero binary duplication).
* Original; IF Alaz anchor non-canon. AI-assisted, @roblox01011.
*/
import * as THREE from 'three';
import { createAincradCinemaPipeline} from '../floor-001/aincrad-lighting.js';
import { loadSharedGlb} from './shared-rig-loader.js';
import { FLOOR013, GEOTHERMAL_PHASES, DEMO_CYCLE_SECONDS, NPCS, MONSTERS, PLAYER_SKILLS, QUESTS} from './world-data.js';
import { Floor013WorldAudio} from './world-audio.js';
import * as A from './world-assets.js';

const SAVE_KEY = 'sao_f013_save';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist2d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export class Floor013World {
constructor(canvas, ui = {}) {
this.canvas = canvas; this.ui = ui;
this.quality = 'cinema'; this.soundOn = true; this.started = false;
this.keys = {}; this.yaw = 0.6; this.pitch = 0.42; this.camDist = 15; this.topView = false;
this.joy = { x: 0, y: 0};
this.cycleT = 30; this.phase = GEOTHERMAL_PHASES[0]; this.ventIndex = 0;
this.hp = FLOOR013.playerHpMax; this.hpMax = FLOOR013.playerHpMax;
this.braceUntil = 0; this.skillReadyAt = [0, 0, 0]; this.atkReadyAt = 0; this.target = null;
this.dialogue = null; this.elapsed = 0; this.fps = 0; this._fpsAcc = 0; this._fpsN = 0; this._fpsT = 0;
this.audio = new Floor013WorldAudio();
this.loadSave();
this.initRenderer(); this.buildScene(); this.bindInput();
this.clock = new THREE.Clock();
this.loop = this.loop.bind(this);
requestAnimationFrame(this.loop);
// Debug/verification hook (documented; used by headless quest walkthrough)
window.__F013__ = {
world: this,
state: () => ({ quests: {...this.save.quests}, flags: {...this.save.flags}, col: this.save.col,
phase: this.phase.id, cycleT: Math.round(this.cycleT), hp: Math.round(this.hp),
pos: [Math.round(this.player.position.x), Math.round(this.player.position.z)]}),
teleport: (x, z) => { this.player.position.set(x, 0, z);},
interact: () => this.interact(),
nextDialogue: (i) => this.nextDialogue(i),
toSilent: () => this.jumpToSilent(),
killElite: () => { const e = this.monsters.find(m => m.def.elite && m.hp > 0); if (e) this.damageMonster(e, 99999, 'debug');},
reset: () => { localStorage.removeItem(SAVE_KEY); location.reload();}
};
}
loadSave() {
let s = null;
try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');} catch {}
this.save = s && s.quests? s: { col: 1500, flags: {}, quests: { main: 0, letter: 0, kiln: 0, insc: 0}, accounts: []};
// Read cross-floor flag from a shared save if another floor wrote it.
try {
const shared = JSON.parse(localStorage.getItem('sao_save_state') || 'null');
const f = shared && (shared.flags || shared.worldFlags);
if (f && f.flag_f012_middle_pipe_open) this.save.flags.flag_f012_middle_pipe_open = true;
} catch {}
if (new URLSearchParams(location.search).get('f012') === '1') this.save.flags.flag_f012_middle_pipe_open = true;
}
persist() {
try {
localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
if (this.playerId) localStorage.setItem('sao_player_id', this.playerId);
} catch {}
this.ui.hud && this.ui.hud(this.hudState());
}
hudState() {
return { playerId: this.playerId || 'PLAYER', hp: Math.max(0, Math.round(this.hp)), hpMax: this.hpMax,
col: this.save.col, phase: this.phase, cycleT: this.cycleT, cycleTotal: DEMO_CYCLE_SECONDS,
quests: this.questPanel(), fps: this.fps, quality: this.quality,
target: this.target && this.target.hp > 0? { name: `${this.target.def.nameZh} Lv.${this.target.def.level}`, hp: Math.max(0, Math.round(this.target.hp)), hpMax: this.target.def.hp}: null};
}
questPanel() {
const q = this.save.quests, out = [];
const line = (idx, step, done) => out.push({ title: QUESTS[idx].titleZh, type: QUESTS[idx].type,
step: done? '完成 ✓': QUESTS[idx].steps[Math.min(step, QUESTS[idx].steps.length - 1)], done});
line(0, q.main, q.main >= 5); line(1, q.letter, q.letter >= 4);
line(2, q.kiln, q.kiln >= 3); line(3, q.insc, q.insc >= 3);
return out;
}
toast(msg) { this.ui.toast && this.ui.toast(msg);}
setFlag(k) { this.save.flags[k] = true; this.persist();}

initRenderer() {
this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true});
this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
this.renderer.setSize(innerWidth, innerHeight);
this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.12;
this.scene = new THREE.Scene();
this.scene.background = new THREE.Color(0xc7b299);
this.scene.fog = new THREE.Fog(0xcbb59b, 90, 340); // steam/ash haze
this.camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 900);
try { this.cinema = createAincradCinemaPipeline(this.renderer, this.camera);} catch { this.cinema = null;}
if (this.cinema && this.cinema.setMood) this.cinema.setMood('dusk'); // 2700K sunset warmth
addEventListener('resize', () => {
this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix();
this.renderer.setSize(innerWidth, innerHeight);
});
// HDRI (shared CC0) — failure is non-fatal
import('three/addons/loaders/RGBELoader.js').then(({ RGBELoader}) => {
new RGBELoader().load(A.PBR_BASE + 'aincrad_sky_1k.hdr', (tex) => {
tex.mapping = THREE.EquirectangularReflectionMapping;
this.scene.environment = tex; this.scene.environmentIntensity = 0.55;
}, undefined, () => {});
}).catch(() => {});
}

buildScene() {
const S = this.scene, tl = new THREE.TextureLoader();
const stoneTex = A.loadPbr(tl, 'castle_stone_diff.webp', 3, 3);
const stoneNor = A.loadPbr(tl, 'castle_stone_nor.webp', 3, 3);
const cobbleTex = A.loadPbr(tl, 'cobble_diff.webp', 30, 30);
const roofTex = A.loadPbr(tl, 'plaster_diff.webp', 3, 3); // pale ceramic tile
const ironTex = A.loadPbr(tl, 'dark_iron_diff.webp', 6, 2);
const basalt = new THREE.MeshStandardMaterial({ map: stoneTex, normalMap: stoneNor, color: 0x6b5a4c, roughness: 0.92});
const darkBasalt = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x453a33, roughness: 0.95});
const whiteTile = new THREE.MeshStandardMaterial({ map: roofTex, color: 0xf2ead8, roughness: 0.55}); // 白陶瓦反射熱輻射
const steel = new THREE.MeshStandardMaterial({ map: ironTex, color: 0x9aa2a8, roughness: 0.42, metalness: 0.85});
this.mats = { basalt, darkBasalt, whiteTile, steel};

// Lights: noon 5800K sun slanting over the rim + crack-glow fill
const sun = new THREE.DirectionalLight(0xfff1dd, 2.6);
sun.position.set(90, 130, 40); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -160, right: 160, top: 160, bottom: -160, far: 420});
S.add(sun); this.sun = sun;
S.add(new THREE.HemisphereLight(0xd8e4f0, 0x5a4232, 0.75));
const crackFill = new THREE.PointLight(0xff6a2a, 60, 120, 1.6); crackFill.position.set(0, 4, 60); S.add(crackFill);

// Ground: ash plain (8.8 km floor, demo compresses districts) + town plaza
const ground = new THREE.Mesh(new THREE.CircleGeometry(210, 48),
new THREE.MeshStandardMaterial({ map: cobbleTex, color: 0x8a7a68, roughness: 1}));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; S.add(ground);
const plaza = new THREE.Mesh(new THREE.CircleGeometry(26, 36),
new THREE.MeshStandardMaterial({ map: A.loadPbr(tl, 'cobble_diff.webp', 12, 12), color: 0xb8a88e, roughness: 0.9}));
plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.04; plaza.receiveShadow = true; S.add(plaza);
// Rim steel guardrail far edge (外緣鋼鐵護欄) + upper-floor steel underside hint
const rim = new THREE.Mesh(new THREE.TorusGeometry(205, 1.1, 8, 72), steel);
rim.rotation.x = Math.PI / 2; rim.position.y = 3; S.add(rim);

// Cooling channel through town (water strip + bridges)
const waterMat = new THREE.MeshStandardMaterial({ color: 0x2f8fb4, transparent: true, opacity: 0.82, roughness: 0.12, metalness: 0.15});
const channel = new THREE.Mesh(new THREE.PlaneGeometry(120, 5.5), waterMat);
channel.rotation.x = -Math.PI / 2; channel.rotation.z = 0.35; channel.position.set(6, 0.1, 16); S.add(channel);
this.channelWater = channel;
[-14, 4, 22].forEach(x => { const b = A.box(3.4, 0.4, 7, A.mat(0x63452a, 0.92), x, 0.4, 16 - x * 0.36); b.rotation.y = -0.35; S.add(b);});

// Ashkiln houses ring + forge + inn
const houseAt = (x, z, ry, w = 7, h = 4.2) => { const hs = A.makeHouse(w, h, 6, basalt, whiteTile); hs.position.set(x, 0, z); hs.rotation.y = ry; S.add(hs); return hs;};
[[-20, -16, 0.5], [-8, -22, 0.15], [8, -22, -0.2], [24, -14, -0.6], [26, 4, -1.2], [-26, 2, 1.2], [-22, 22, 2.4], [14, 26, 3.0]]
.forEach(([x, z, r]) => houseAt(x, z, r));
houseAt(18, -12, 0, 9, 5.2); // forge (greyfeather)
const forgeSign = A.labelSprite('灰羽鍛造鋪', 0.8); forgeSign.position.set(18, 9.5, -6); S.add(forgeSign);
houseAt(-16, -16, 0.4, 10, 5.6); // inn
const innSign = A.labelSprite('旅店 240 Col/晚', 0.8); innSign.position.set(-16, 10, -10); S.add(innSign);
const townSign = A.labelSprite('灰窯鎮 Ashkiln', 1.5, '#ffe2b0'); townSign.position.set(0, 17, -4); S.add(townSign);

// Thermometer pillar + transfer gate
this.pillar = A.makeThermoPillar(darkBasalt); this.pillar.position.set(0, 0, 4); S.add(this.pillar);
const gateRing = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.32, 10, 36),
A.mat(0x9ad8e8, 0.25, 0.3, { emissive: 0x3fa8c9, emissiveIntensity: 1.1}));
gateRing.position.set(-4, 3.6, -2); S.add(gateRing); this.gateRing = gateRing;

// Sieve village (SW) + cooling station (NE) + tower (far E)
[[-92, 58], [-80, 62], [-70, 56], [-88, 40]].forEach(([x, z], i) => houseAt(x, z, i * 0.7, 6, 3.6));
const sieveSign = A.labelSprite('篩灰村', 1.1); sieveSign.position.set(-82, 11, 50); S.add(sieveSign);
for (let i = 0; i < 6; i++) // drying heat-gloves line (village gate)
S.add(A.box(0.7, 1.0, 0.15, A.mat(0xa86a3e, 0.9), -86 + i * 1.6, 1.8, 44));
[[84, -30], [92, -42], [70, -40]].forEach(([x, z], i) => houseAt(x, z, i, 6.5, 4));
const stSign = A.labelSprite('冷卻站', 1.1); stSign.position.set(80, 11, -36); S.add(stSign);
this.tower = A.makeCoolingTower(darkBasalt, steel, whiteTile); this.tower.position.set(126, 0, -72); S.add(this.tower);
this.grotto = A.makeGrotto(darkBasalt); this.grotto.position.set(-58, 0, -76); this.grotto.rotation.y = 0.5; S.add(this.grotto);

// Rift with riveted heat pipes (south) + kiln-layer inscription
const rift = A.box(150, 1.2, 14, A.mat(0x2e2119, 1), 10, -0.4, 92); S.add(rift);
[86, 92, 98].forEach((z, i) => { const p = A.makeHeatPipe(140, steel); p.position.set(10, 1.6 + i * 0.4, z); S.add(p);});
const riftSign = A.labelSprite('裂谷・鉚接熱管（鋼鐵約20%）', 1.0); riftSign.position.set(10, 10, 92); S.add(riftSign);
this.inscription = A.makeInscriptionWall(darkBasalt); this.inscription.position.set(34, 0, 76); this.inscription.rotation.y = -0.4; S.add(this.inscription);

// Sluice gates 1/2/3 at cooling station + jammed gate No.3 inspection point
this.sluices = [62, 78, 94].map((x, i) => {
const s = A.makeSluice(darkBasalt, steel, `${['一', '二', '三'][i]}號冷卻閘`);
s.position.set(x, 0, -56); S.add(s); return { mesh: s, open: false, pos: new THREE.Vector3(x, 0, -52)};
});
// Steam vents (rotation order) + glowing cracks
this.vents = [[-40, -30], [30, -46], [58, 26], [-18, 58], [-66, 8], [96, 30]].map(([x, z]) => {
const v = A.makeVent(darkBasalt); v.position.set(x, 0, z); S.add(v); return v;
});
this.cracks = [];
for (let i = 0; i < 26; i++) {
const c = A.makeCrack(8 + Math.random() * 16);
const a = Math.random() * Math.PI * 2, r = 38 + Math.random() * 130;
c.position.x = Math.cos(a) * r; c.position.z = Math.sin(a) * r;
c.rotation.z = Math.random() * Math.PI; S.add(c); this.cracks.push(c);
}
// Instanced ash mounds + basalt shards (drifting/distant wastes)
S.add(A.scatterInstanced(new THREE.SphereGeometry(2.2, 10, 7), A.mat(0x756453, 1), 130, { min: 34, max: 190}, 13));
S.add(A.scatterInstanced(new THREE.ConeGeometry(1.1, 3.4, 6), darkBasalt, 110, { min: 40, max: 195}, 29));
this.ash = A.makeAshParticles(900, 160); S.add(this.ash);
// Steam birds (汽鳥) — burst skyward before a vent fires
this.birds = new THREE.Group();
for (let i = 0; i < 14; i++) {
const b = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 5), A.mat(0xe8e2d4, 0.8));
b.rotation.z = -Math.PI / 2; this.birds.add(b);
}
S.add(this.birds);

// Player + NPCs (shared GLB, procedural fallback)
this.player = new THREE.Group(); this.player.position.set(0, 0, 12); S.add(this.player);
this.playerBody = A.makeHumanoid(0x2b4c7e); this.player.add(this.playerBody);
this.loadActor(this.player, 'player_swordsman.glb', 1.74, 'player');
this.npcObjs = NPCS.map(n => {
const g = new THREE.Group(); g.position.set(n.pos[0], 0, n.pos[1]); S.add(g);
g.add(A.makeHumanoid(n.color, n.height));
const sp = A.labelSprite(n.nameZh, 0.55, '#cfe8ff'); sp.position.y = n.height + 0.9; g.add(sp);
const mark = A.labelSprite('！', 0.4, '#ffd23c'); mark.position.y = n.height + 1.9; g.add(mark);
this.loadActor(g, n.model, n.height, 'ally');
return { def: n, group: g, mark};
});
// Quest props: letter, escort, account ledger glow
this.letterProp = this.glowProp(-35, 30, 0xffe9a8, '灰裡的信');
this.escortProp = this.glowProp(-27, 39, 0xa8d8ff, '被灰埋住的護衛');
this.spawnMonsters();
this.interactables = this.buildInteractables();
}
glowProp(x, z, color, label) {
const g = new THREE.Group(); g.position.set(x, 0, z);
const orb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 12),
A.mat(color, 0.3, 0, { emissive: color, emissiveIntensity: 1.6}));
orb.position.y = 1.1; g.add(orb);
const sp = A.labelSprite(label, 0.6); sp.position.y = 2.6; g.add(sp);
this.scene.add(g); return g;
}
async loadActor(group, file, height, role) {
try {
const loaded = await loadSharedGlb(file, { targetHeight: height, role});
const obj = loaded && (loaded.group || loaded.scene || loaded.object || loaded);
if (obj && obj.isObject3D) { group.children.filter(c => c.userData.fallback).forEach(c => group.remove(c)); group.add(obj);}
} catch { /* fallback humanoid stays */}
}
spawnMonsters() {
this.monsters = [];
const spots = [
[0, -38, -18], [0, -48, 22], [0, -30, 44], [0, 44, 8], [0, -96, 30],
[1, -44, -52], [1, 52, -30], [1, -62, 66], [1, 104, -18], [2, -52, -64]
];
spots.forEach(([di, x, z], i) => {
const def = MONSTERS[di];
const mesh = A.makeBeast(def.color, def.scale,!!def.elite);
mesh.position.set(x, 0, z); this.scene.add(mesh);
const sp = A.labelSprite(`${def.nameZh} Lv.${def.level}`, 0.5, def.elite? '#ffb08a': '#e8dcc8');
sp.position.y = 3.2 * def.scale; mesh.add(sp);
this.monsters.push({ def, mesh, hp: def.hp, home: new THREE.Vector3(x, 0, z), atkAt: 0, deadAt: 0, id: i});
});
}
buildInteractables() {
const npc = id => this.npcObjs.find(n => n.def.id === id);
return [
{ id: 'oldkiln', label: '與老窯對話', pos: () => npc('oldkiln').group.position, act: () => this.talkOldKiln()},
{ id: 'greyfeather', label: '與灰羽對話', pos: () => npc('greyfeather').group.position, act: () => this.talkGrey()},
{ id: 'sanqi', label: '與三汽對話', pos: () => npc('sanqi').group.position, act: () => this.talkSanqi()},
{ id: 'ashuo', label: '與阿朔對話', pos: () => npc('ashuo').group.position, act: () => this.talkAshuo()},
{ id: 'pillar', label: '讀測溫柱', pos: () => new THREE.Vector3(0, 0, 4), act: () => this.readPillar()},
{ id: 'inn', label: `旅店休息（${FLOOR013.innColPerNight} Col）`, pos: () => new THREE.Vector3(-16, 0, -10), act: () => this.restInn()},
{ id: 'gate3', label: '查三號閘（卡死處）', pos: () => new THREE.Vector3(88, 0, -44), act: () => this.inspectGate()},
...this.sluices.map((s, i) => ({ id: 'sluice' + i, label: `開${['一', '二', '三'][i]}號冷卻閘`, pos: () => s.pos, act: () => this.openSluice(i)})),
{ id: 'letter', label: '拾起灰裡的信', pos: () => this.letterProp.position, act: () => this.pickLetter()},
{ id: 'escort', label: '救出護衛', pos: () => this.escortProp.position, act: () => this.rescueEscort()},
{ id: 'deliver', label: '冷卻站交信', pos: () => new THREE.Vector3(80, 0, -32), act: () => this.deliverLetter()},
{ id: 'inscription', label: '拓銘文（靜默期）', pos: () => new THREE.Vector3(34, 0, 72), act: () => this.readInscription()},
{ id: 'tower', label: '進入 Boss 房', pos: () => new THREE.Vector3(126, 0, -60), act: () => { location.href = 'boss.html' + location.search;}}
];
}

// ---------- dialogue / quests ----------
say(name, lines, choices = null, onDone = null) {
this.dialogue = { name, lines: Array.isArray(lines)? lines: [lines], i: 0, choices, onDone};
this.ui.dialogue && this.ui.dialogue({ name, text: this.dialogue.lines[0], choices: null, last: this.dialogue.lines.length === 1});
if (this.dialogue.lines.length === 1 && choices) this.ui.dialogue({ name, text: lines[0] || lines, choices, last: true});
}
nextDialogue(choiceIdx = null) {
const d = this.dialogue; if (!d) return;
if (choiceIdx!== null && choiceIdx!== undefined && d.choices) {
const c = d.choices[choiceIdx]; this.dialogue = null;
this.ui.dialogue && this.ui.dialogue(null);
c && c.act && c.act(); return;
}
d.i++;
if (d.i < d.lines.length) {
const last = d.i === d.lines.length - 1;
this.ui.dialogue && this.ui.dialogue({ name: d.name, text: d.lines[d.i], choices: last? d.choices: null, last});
} else if (!d.choices) {
this.dialogue = null; this.ui.dialogue && this.ui.dialogue(null);
d.onDone && d.onDone();
}
}
advance(quest, to, msg) {
if (this.save.quests[quest] < to) { this.save.quests[quest] = to; this.persist();}
if (msg) this.toast(msg);
this.audio.sfx('quest');
}
reward(col, msg) { this.save.col += col; this.audio.sfx('coin'); this.persist(); this.toast(`${msg}（+${col} Col）`);}
talkOldKiln() {
const q = this.save.quests;
if (q.main === 0) {
const echo = this.save.flags.flag_f012_middle_pipe_open
? '（測溫柱旁有人哼著第 12 層那三個音——低、高、中。你讀過風，現在學讀熱。）': null;
if (echo) this.audio.sfx('threeNotes');
this.say('測溫師・老窯', [...(echo? [echo]: []),...NPCS[0].lines,
'主線〈等窯喘一口氣〉：先去冷卻站查三號閘，再到焦岩洞窟拿備用齒輪。開閘順序照噴口輪轉：二號→三號→一號，靜默期最穩。'],
null, () => this.advance('main', 1, '主線開始：查三號閘（冷卻站）'));
} else if (q.main === 4) {
this.say('測溫師・老窯', ['齒輪到了、三道閘也依序開了。水聲回來了——最後一步你選：等靜默期搶修，還是拆閘圖快？',
'搶修：水道完整，鎮子往後兩年不用多熱三分。拆閘：今晚能進迷宮，代價是旅店與鍛造鋪漲價。'],
[{ label: '搶修（保留水道）', act: () => this.finishMain(true)},
{ label: '拆閘（快速放水）', act: () => this.finishMain(false)}]);
} else if (q.main >= 5) {
this.say('測溫師・老窯', [this.save.flags.flag_f013_sluice_repaired
? '水道聲連貫了。窯喘氣的時候，別跟它搶路——你記住了。夾層深處有一行字，手很穩，不像鎮上的人。'
: '水是放了，鎮子也熱了。……往後每個循環，都要多熱三分。你自己選的路，自己走完。']);
} else this.say('測溫師・老窯', ['窯喘氣的時候，別跟它搶路。汽柱順序二→三→一，靜默期開閘最穩。']);
}
finishMain(repaired) {
this.save.quests.main = 5;
if (repaired) { this.setFlag('flag_f013_sluice_repaired'); this.setFlag('flag_f013_oldkiln_trust');}
else this.setFlag('flag_f013_sluice_bypassed');
this.reward(240, repaired? '主線完成〈冷卻水道守夜人〉搶修分支・隔熱韌革手套入手': '主線完成〈冷卻水道守夜人〉拆閘分支（鎮上物價上升）');
this.persist();
}
inspectGate() {
if (this.save.quests.main === 1) {
this.say('三號閘', ['閘門卡死，齒輪崩了兩齒。牆後水聲斷斷續續，橋下水位明顯下降。',
'備用齒輪在焦岩洞窟深處——焰蜥戰士（Lv.28 菁英）盤踞的地方。'], null,
() => this.advance('main', 2, '擊敗焰蜥戰士取得備用齒輪（焦岩洞窟）'));
} else this.toast('三號閘：' + (this.save.quests.main >= 5? '水聲連貫，運作正常。': '卡死中，齒輪崩齒。'));
}
openSluice(i) {
const q = this.save.quests;
if (q.main < 3) { this.toast('還沒拿到備用齒輪，閘輪轉不動。（主線進度）'); return;}
if (q.main >= 5) { this.toast('冷卻閘運作正常，水聲連貫。'); return;}
const order = [1, 2, 0]; // 二號→三號→一號 (vent rotation order)
const opened = this.sluices.filter(s => s.open).length;
if (this.sluices[i].open) { this.toast('這道閘已經開了。'); return;}
if (order[opened]!== i) {
this.sluices.forEach(s => { s.open = false; s.mesh.userData.water.visible = false; s.mesh.userData.door.position.y = 1.8;});
this.audio.sfx('hurt');
this.toast('順序錯了！水壓回衝，三道閘全關。照噴口輪轉：二號→三號→一號。');
return;
}
const s = this.sluices[i]; s.open = true;
s.mesh.userData.water.visible = true; s.mesh.userData.door.position.y = 4.6;
this.audio.sfx('gate');
const n = opened + 1;
if (n >= 3) {
this.advance('main', 4, this.phase.id === 'silent'
? '靜默期搶修成功！回報老窯做最後抉擇。': '三道閘依序開啟！回報老窯做最後抉擇。');
} else this.toast(`第 ${n}/3 道閘開啟。下一道：${['一', '二', '三'][order[n]]}號閘。`);
}
talkGrey() {
const q = this.save.quests;
if (q.kiln === 0) this.say('灰羽', [...NPCS[1].lines,
'支線〈窯火不熄〉：幫我蒐集三方帳目——三汽的運輸成本、阿朔的手套消耗、我這邊的回火帳。數字攤開，漲價有一半是恐慌囤貨。'],
null, () => this.advance('kiln', 1, '蒐集三方帳目（三汽／阿朔／灰羽）'));
else if (q.kiln === 1 &&!this.save.accounts.includes('grey')) {
this.save.accounts.push('grey'); this.persist(); this.checkAccounts();
this.say('灰羽', ['我的帳：回火省下的燃料夠補三成運費。囤貨的人把價格喊上去，篩灰村先停工——這帳不對。']);
} else if (q.kiln === 2) {
this.say('灰羽', ['三方帳目齊了：漲價一半是恐慌囤貨。談法你選——合作社合資訂貨、商隊給長期價；還是前線優先、價格照漲？'],
[{ label: '合作社平價方案', act: () => {
this.save.quests.kiln = 3; this.setFlag('flag_f013_supply_fair_price'); this.setFlag('flag_f013_kiln_cooperative');
this.reward(200, '支線完成〈窯火不熄〉合作社分支・風蝕精鋼×2・手套先送篩灰村'); this.persist();
}},
{ label: '前線優先', act: () => {
this.save.quests.kiln = 3; this.reward(200, '支線完成〈窯火不熄〉前線優先（篩灰村停工兩日）'); this.persist();
}}]);
} else this.say('灰羽', ['手套比劍先到，人才回得來。隔熱裝備要修，找我。']);
}
checkAccounts() {
if (this.save.accounts.length >= 3 && this.save.quests.kiln === 1)
this.advance('kiln', 2, '三方帳目齊了，回灰羽處談判');
}
talkSanqi() {
const q = this.save.quests;
if (q.kiln === 1 &&!this.save.accounts.includes('sanqi')) {
this.save.accounts.push('sanqi'); this.persist(); this.checkAccounts();
this.say('三汽', ['商隊運輸成本我給你：漲幅裡一半是恐慌囤貨的喊價。情報附退路——這份帳，錯了我付帳。']);
return;
}
if (q.insc === 0) this.say('三汽', [...NPCS[2].lines,
'隱藏支線〈銘文的下一行〉：窯心夾層在裂谷熱管旁，靜默期約八分鐘可進（demo 靜默 24 秒，可按「⏩靜默期」快轉）。我只賣路，不賣字。'],
null, () => this.advance('insc', 1, '靜默期前往窯心夾層拓銘文'));
else this.say('三汽', ['情報的價值不是多準，是它錯的時候誰付帳。輪轉表要更新，找我。']);
}
talkAshuo() {
const q = this.save.quests;
if (q.letter === 0) this.say('篩灰的阿朔', [...NPCS[3].lines,
'支線〈灰裡的信〉：信埋在漂移荒原灰丘背風面，護衛也在附近。先救人還是先送信，你決定——兩件都做得到。'],
null, () => this.advance('letter', 1, '漂移荒原找到灰裡的信'));
else if (q.kiln === 1 &&!this.save.accounts.includes('ashuo')) {
this.save.accounts.push('ashuo'); this.persist(); this.checkAccounts();
this.say('篩灰的阿朔', ['手套消耗我算給你：一隊一天磨壞三副。買不起手套，村子就停工——停工比漲價貴。']);
} else this.say('篩灰的阿朔', ['灰會埋路，也會替人保管東西。採集路線要問，找我。']);
}
pickLetter() {
if (this.save.quests.letter!== 1) { this.toast(this.save.quests.letter === 0? '先去篩灰村找阿朔。': '信已經拿了。'); return;}
this.letterProp.visible = false;
this.advance('letter', 2, '找到信了！護衛就在附近灰丘下——先救人，再送信。');
}
rescueEscort() {
if (this.save.quests.letter!== 2) { this.toast('灰丘下似乎埋著什麼……（先完成前一步）'); return;}
this.escortProp.visible = false; this.setFlag('flag_f013_escort_found');
this.advance('letter', 3, '護衛救出了！把信送到冷卻站。');
}
deliverLetter() {
if (this.save.quests.letter!== 3) { this.toast('冷卻站：商隊調度窗口。'); return;}
this.save.quests.letter = 4; this.setFlag('flag_f013_letter_delivered');
this.reward(180, '支線完成〈灰裡的信〉・高空水晶砂×3（信末那句話，往第14層去了）');
this.persist();
}
readInscription() {
const q = this.save.quests;
if (q.insc >= 3) { this.toast('半行銘文：……風切 ↑。答案在第 14 層。'); return;}
if (this.phase.id!== 'silent') {
this.toast('夾層太熱進不去——等靜默期（汽柱熄聲時），或按「⏩靜默期」快轉 demo 循環。');
this.hp = Math.max(1, this.hp - this.hpMax * 0.03); return;
}
if (q.insc === 0) this.advance('insc', 1);
this.save.quests.insc = 3;
this.setFlag('flag_f013_inscription_read'); this.setFlag('flag_f013_kiln_layer_visited');
this.say('銘文', ['字刻得很穩。刻字的人當時一點都不熱——或者，他早就習慣了。',
'半行銘文指向「風切」二字與一個向上的箭頭。沒有寶藏、沒有劍，只有方向：答案在第 14 層。（flag_f013_inscription_read）']);
this.reward(260, '隱藏支線完成〈銘文的下一行〉・高空水晶砂×5');
this.persist();
}
readPillar() {
const pct = Math.round(this.cycleT / DEMO_CYCLE_SECONDS * 100);
this.toast(`測溫柱：${this.phase.nameZh}（循環 ${pct}%）・${this.phase.note}・開閘順序 二→三→一`);
if (this.save.flags.flag_f012_middle_pipe_open) this.audio.sfx('threeNotes');
}
restInn() {
if (this.save.col < FLOOR013.innColPerNight) { this.toast('Col 不夠住旅店（240 Col/晚）。'); return;}
this.save.col -= FLOOR013.innColPerNight; this.hp = this.hpMax;
this.toast('旅店休息一晚，HP 全回復。（-240 Col）'); this.persist();
}

// ---------- combat ----------
nearestMonster(range) {
let best = null, bd = range;
for (const m of this.monsters) {
if (m.hp <= 0) continue;
const d = dist2d(this.player.position, m.mesh.position);
if (d < bd) { bd = d; best = m;}
}
return best;
}
attack() {
if (!this.started || this.dialogue || this.elapsed < this.atkReadyAt) return;
this.atkReadyAt = this.elapsed + 0.55; this.audio.sfx('slash');
this.swingT = 0.25;
const m = this.nearestMonster(3.6);
if (m) this.damageMonster(m, 420 + Math.random() * 160, 'normal');
}
useSkill(i) {
if (!this.started || this.dialogue || this.elapsed < this.skillReadyAt[i]) return;
const sk = PLAYER_SKILLS[i];
this.skillReadyAt[i] = this.elapsed + sk.preMotionMs / 1000 + sk.activeS + sk.postMotionDelayMs / 1000;
this.audio.sfx('slash'); this.swingT = 0.35;
setTimeout(() => {
if (i === 2) { // Switch brace: next hit counts as tank % + switch window
this.braceUntil = this.elapsed + 2.2;
this.toast('盾衛 Switch 頂盾！格擋窗口開啟（Switch 0.6s）');
return;
}
const m = this.nearestMonster(sk.range);
if (!m) { this.toast(`${sk.nameZh}：範圍內沒有目標`); return;}
let dmg = 460 * sk.damageMult * (0.9 + Math.random() * 0.2);
if (i === 0 && m.def.elite) dmg *= 1.5; // blunt cracks slag shell
this.damageMonster(m, dmg, sk.nameZh);
}, sk.preMotionMs);
}
damageMonster(m, dmg, how) {
m.hp -= dmg; this.target = m; this.audio.sfx('hit');
this.ui.damage && this.ui.damage(Math.round(dmg), m.mesh.position, how);
m.mesh.position.y = 0.25; setTimeout(() => { m.mesh.position.y = 0;}, 90);
if (m.hp <= 0) {
m.deadAt = this.elapsed; m.mesh.rotation.z = Math.PI / 2.2; m.mesh.position.y = 0.4;
this.save.col += m.def.col; this.audio.sfx('coin');
this.toast(`擊敗 ${m.def.nameZh} Lv.${m.def.level}（+${m.def.col} Col / EXP ${m.def.exp}）`);
if (m.def.elite && this.save.quests.main === 2)
this.advance('main', 3, '取得備用齒輪！依序開三道冷卻閘（二→三→一，靜默期最佳）');
this.persist();
}
this.ui.hud && this.ui.hud(this.hudState());
}
hurtPlayer(pct, label) {
const braced = this.elapsed < this.braceUntil;
const real = braced? pct * 0.55: pct;
this.hp -= this.hpMax * real; this.audio.sfx('hurt');
this.ui.damage && this.ui.damage('-' + Math.round(this.hpMax * real), this.player.position, label + (braced? '（頂盾）': ''), true);
if (this.hp <= 0) {
this.hp = this.hpMax * 0.5; this.player.position.set(0, 0, 12);
this.toast('HP 歸零——在灰窯鎮轉移門前醒來（demo 不刪檔）。');
}
this.ui.hud && this.ui.hud(this.hudState());
}

// ---------- input / loop ----------
bindInput() {
addEventListener('keydown', e => {
this.keys[e.code] = true;
if (e.code === 'KeyE') this.interact();
if (e.code === 'KeyJ') this.attack();
if (e.code === 'Digit1') this.useSkill(0);
if (e.code === 'Digit2') this.useSkill(1);
if (e.code === 'Digit3') this.useSkill(2);
if (e.code === 'KeyV') { this.topView =!this.topView; this.toast(this.topView? '俯瞰視角': '跟隨視角');}
if (e.code === 'Space') { e.preventDefault(); this.nextDialogue();}
});
addEventListener('keyup', e => { this.keys[e.code] = false;});
let drag = null;
this.canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0};});
addEventListener('pointermove', e => {
if (!drag) return;
const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
this.yaw -= dx * 0.005; this.pitch = clamp(this.pitch + dy * 0.004, 0.08, 1.25);
});
addEventListener('pointerup', e => {
if (drag && drag.moved < 6 && e.target === this.canvas) this.attack();
drag = null;
});
addEventListener('wheel', e => { this.camDist = clamp(this.camDist + e.deltaY * 0.02, 7, 42);}, { passive: true});
document.addEventListener('visibilitychange', () => { this.clock.getDelta();});
}
setJoystick(x, y) { this.joy = { x, y};}
nearestInteractable() {
let best = null, bd = 6.5;
for (const it of this.interactables) {
const d = dist2d(this.player.position, it.pos());
if (d < bd) { bd = d; best = it;}
}
return best;
}
interact() {
if (!this.started) return;
if (this.dialogue) { this.nextDialogue(); return;}
const it = this.nearestInteractable();
if (it) it.act();
}
start(playerId) {
this.playerId = playerId; this.started = true;
this.audio.start(); this.persist();
if (this.save.flags.flag_f012_middle_pipe_open) {
setTimeout(() => { this.audio.sfx('threeNotes'); this.toast('測溫柱旁有人哼著第 12 層那三個音（flag_f012_middle_pipe_open 回響）');}, 1200);
}
}
setQuality(q) {
this.quality = q;
const pr = q === 'cinema'? Math.min(devicePixelRatio, 2): q === 'balanced'? Math.min(devicePixelRatio, 1.5): 1;
this.renderer.setPixelRatio(pr); this.renderer.setSize(innerWidth, innerHeight);
this.renderer.shadowMap.enabled = q!== 'eco';
this.sun.castShadow = q!== 'eco';
this.ash.visible = q!== 'eco';
this.persist();
}
setSound(on) { this.soundOn = on; this.audio.setEnabled(on);}
jumpToSilent() {
this.cycleT = DEMO_CYCLE_SECONDS - 24 + 0.1; // silent = last 24 s of 270 s
this.toast('demo 快轉：地熱循環進入靜默期（8 分鐘→24 秒）——窯心夾層開放！');
}
zoneOf(p) {
if (Math.hypot(p.x, p.z) < 34) return 'ashkiln';
if (Math.hypot(p.x + 82, p.z - 50) < 30) return 'sieve';
if (Math.hypot(p.x - 80, p.z + 40) < 34) return 'station';
return 'wastes';
}
loop() {
requestAnimationFrame(this.loop);
const dt = Math.min(this.clock.getDelta(), 0.05);
this.elapsed += dt;
this._fpsAcc += dt; this._fpsN++; this._fpsT += dt;
if (this._fpsT > 0.5) { this.fps = Math.round(this._fpsN / this._fpsAcc); this._fpsAcc = 0; this._fpsN = 0; this._fpsT = 0;
this.ui.hud && this.ui.hud(this.hudState());}
this.updateCycle(dt);
if (this.started &&!this.dialogue) this.updatePlayer(dt);
this.updateMonsters(dt); this.updateFx(dt);
// camera
const p = this.player.position;
if (this.topView) this.camera.position.set(p.x, 95, p.z + 26);
else this.camera.position.set(
p.x + Math.sin(this.yaw) * Math.cos(this.pitch) * this.camDist,
2.2 + Math.sin(this.pitch) * this.camDist,
p.z + Math.cos(this.yaw) * Math.cos(this.pitch) * this.camDist);
this.camera.lookAt(p.x, 1.8, p.z);
if (this.quality === 'cinema' && this.cinema) this.cinema.render(this.scene);
else this.renderer.render(this.scene, this.camera);
const it = this.started &&!this.dialogue? this.nearestInteractable(): null;
this.ui.prompt && this.ui.prompt(it? `E・${it.label}`: null);
}
updateCycle(dt) {
this.cycleT = (this.cycleT + dt) % DEMO_CYCLE_SECONDS;
const silentStart = DEMO_CYCLE_SECONDS * (82 / 90);
const phase = this.cycleT >= silentStart? GEOTHERMAL_PHASES[1]: GEOTHERMAL_PHASES[0];
if (phase.id!== this.phase.id) {
this.phase = phase;
this.toast(phase.id === 'silent'
? '靜默期來了：汽柱熄聲、裂紋轉暗——窯心夾層可通行（24 秒）！'
: '噴口輪轉再開：汽柱依序升起，讀順序判路。');
if (phase.id === 'silent') this.audio.sfx('gate');
}
const rot = clamp(this.cycleT / silentStart, 0, 1);
this.ventIndex = Math.floor(rot * this.vents.length) % this.vents.length;
const heat = phase.id === 'silent'? 0.12: 0.45 + 0.55 * Math.sin(rot * Math.PI);
this.vents.forEach((v, i) => {
const active = phase.id!== 'silent' && i === this.ventIndex;
const target = active? 1: phase.id === 'silent'? 0.04: 0.22;
const cur = v.userData.col.scale.y;
v.userData.col.scale.y += (target - cur) * Math.min(1, dt * 1.6);
v.userData.steamMat.opacity = 0.08 + v.userData.col.scale.y * 0.3;
v.userData.glow.intensity = active? 26: 0;
});
this.cracks.forEach((c, i) => { c.material.opacity = heat * (0.35 + 0.4 * Math.abs(Math.sin(this.elapsed * 0.7 + i)));});
const bands = this.pillar.userData.bands;
bands.forEach((b, i) => { b.material.emissiveIntensity = heat * (i / bands.length) * 2.2;});
this.pillar.userData.orb.material.emissiveIntensity = 0.4 + heat * 1.8;
this.channelWater.material.opacity = phase.id === 'silent'? 0.95: 0.75;
// steam birds circle the next vent
const nv = this.vents[(this.ventIndex + 1) % this.vents.length].position;
this.birds.children.forEach((b, i) => {
const a = this.elapsed * 0.9 + i * 0.45;
b.position.set(nv.x + Math.cos(a) * (5 + i % 4), 9 + Math.sin(this.elapsed * 2 + i) * 1.6 + (phase.id === 'silent'? -4: 0), nv.z + Math.sin(a) * (5 + i % 4));
b.rotation.y = -a;
});
this.ash.rotation.y += dt * 0.008;
this.ash.position.x = Math.sin(this.elapsed * 0.05) * 6; // SE wind drift
this.gateRing.rotation.z += dt * 0.4;
this.audio.update({ phaseId: phase.id, zone: this.zoneOf(this.player.position), ventIndex: this.ventIndex});
}
updatePlayer(dt) {
const k = this.keys;
let mx = (k.KeyD? 1: 0) - (k.KeyA? 1: 0) + this.joy.x;
let mz = (k.KeyS? 1: 0) - (k.KeyW? 1: 0) + this.joy.y;
const len = Math.hypot(mx, mz);
if (len > 0.05) {
mx /= Math.max(1, len); mz /= Math.max(1, len);
const speed = (k.ShiftLeft || k.ShiftRight)? 15: 8.5;
const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
const wx = mx * cos + mz * sin, wz = -mx * sin + mz * cos;
// note: forward (W, mz=-1) moves away from camera
this.player.position.x = clamp(this.player.position.x + wx * speed * dt, -185, 185);
this.player.position.z = clamp(this.player.position.z + wz * speed * dt, -185, 185);
this.player.rotation.y = Math.atan2(wx, wz);
this.walkT = (this.walkT || 0) + dt * speed;
this.player.position.y = Math.abs(Math.sin(this.walkT * 1.4)) * 0.09;
} else this.player.position.y *= 0.8;
if (this.swingT > 0) { this.swingT -= dt; this.player.rotation.z = Math.sin(this.swingT * 18) * 0.14;}
else this.player.rotation.z = 0;
// crack heat damage in rotation phase (bright cracks)
if (this.phase.id!== 'silent' && this.zoneOf(this.player.position) === 'wastes') {
for (const c of this.cracks) {
if (c.material.opacity > 0.62 && dist2d(this.player.position, c.position) < 2.2) {
this.crackTick = (this.crackTick || 0) + dt;
if (this.crackTick > 1) { this.crackTick = 0; this.hurtPlayer(0.02, '裂紋熱傷'); this.toast('亮紋區燙腳——繞行或等靜默期！');}
break;
}
}
}
}
updateMonsters(dt) {
for (const m of this.monsters) {
if (m.hp <= 0) {
if (this.elapsed - m.deadAt > 45 &&!m.def.elite) { // field respawn; elite stays down
m.hp = m.def.hp; m.mesh.rotation.z = 0; m.mesh.position.copy(m.home); m.mesh.position.y = 0;
}
continue;
}
const d = dist2d(this.player.position, m.mesh.position);
const sac = m.mesh.userData.sac;
if (sac) sac.scale.setScalar(1 + Math.sin(this.elapsed * 3 + m.id) * 0.16);
if (!this.started || this.dialogue) continue;
if (d < m.def.aggro && d > m.def.range) {
const dir = new THREE.Vector3().subVectors(this.player.position, m.mesh.position).setY(0).normalize();
m.mesh.position.addScaledVector(dir, m.def.speed * dt);
m.mesh.rotation.y = Math.atan2(dir.x, dir.z) - Math.PI / 2;
m.mesh.position.y = Math.abs(Math.sin(this.elapsed * 7 + m.id)) * 0.12;
} else if (d <= m.def.range && this.elapsed >= m.atkAt) {
m.atkAt = this.elapsed + 1.7;
this.hurtPlayer(m.def.dmgPct, m.def.nameZh);
} else if (d >= m.def.aggro) {
const home = dist2d(m.home, m.mesh.position);
if (home > 2) {
const dir = new THREE.Vector3().subVectors(m.home, m.mesh.position).setY(0).normalize();
m.mesh.position.addScaledVector(dir, m.def.speed * 0.5 * dt);
m.mesh.rotation.y = Math.atan2(dir.x, dir.z) - Math.PI / 2;
}
}
}
// NPC idle facing + quest marks
const q = this.save.quests;
const marks = { oldkiln: q.main === 0 || q.main === 4, greyfeather: q.kiln === 0 || q.kiln === 2,
sanqi: q.insc === 0, ashuo: q.letter === 0};
this.npcObjs.forEach(n => {
n.mark.visible =!!marks[n.def.id];
if (dist2d(this.player.position, n.group.position) < 9)
n.group.rotation.y = Math.atan2(this.player.position.x - n.group.position.x, this.player.position.z - n.group.position.z);
});
}
updateFx(dt) {
[this.letterProp, this.escortProp].forEach(p => { if (p.visible) p.rotation.y += dt * 1.2;});
this.sluices.forEach(s => { if (s.open) s.mesh.userData.wheel.rotation.z += dt * 0.8;});
}
}
