/**
 * Floor 024 procedural assets: artificial-island town, pontoon bridges,
 * satellite isles, steel anchor pillars, north labyrinth tower.
 * PBR textures referenced from ../floor-001/textures/pbr/ (CC0, zero
 * duplication). InstancedMesh for planks / reeds / lanterns / houses parts.
 */
import * as THREE from 'three';
import { ISLANDS, BRIDGES } from './world-data.js';

const PBR_BASE = new URL('../floor-001/textures/pbr/', import.meta.url).href;

function pbrSet(name, repeat = 1) {
  const loader = new THREE.TextureLoader();
  const mk = (suffix, srgb) => {
    const tex = loader.load(`${PBR_BASE}${name}_${suffix}.webp`);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };
  return { map: mk('diff', true), normalMap: mk('nor', false), roughnessMap: mk('rough', false) };
}

export function makeMaterials() {
  return {
    plaster: new THREE.MeshStandardMaterial({ ...pbrSet('plaster', 2), roughness: 0.9 }),
    roof: new THREE.MeshStandardMaterial({ ...pbrSet('roof', 2), roughness: 0.85, color: 0xb98a6a }),
    oak: new THREE.MeshStandardMaterial({ ...pbrSet('oak_wood', 1), roughness: 0.35 }), // wet pontoon planks 0.10-0.30 band
    oakDry: new THREE.MeshStandardMaterial({ ...pbrSet('oak_wood', 2), roughness: 0.65, color: 0xcbb59a }),
    stone: new THREE.MeshStandardMaterial({ ...pbrSet('castle_stone', 3), roughness: 0.9 }),
    cobble: new THREE.MeshStandardMaterial({ ...pbrSet('cobble', 6), roughness: 0.8 }),
    iron: new THREE.MeshStandardMaterial({ ...pbrSet('dark_iron', 1), roughness: 0.38, metalness: 0.95 }),
    sand: new THREE.MeshStandardMaterial({ color: 0xc9b98f, roughness: 0.95 }),
    grass: new THREE.MeshStandardMaterial({ color: 0x6d8f5a, roughness: 0.95 }),
    reed: new THREE.MeshStandardMaterial({ color: 0x7fa05c, roughness: 0.9 }),
    water: new THREE.MeshStandardMaterial({ color: 0x2e6d8e, roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.86 }),
    lantern: new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffa640, emissiveIntensity: 0.4, roughness: 0.6 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x5a646e, roughness: 0.42, metalness: 0.9 }),
    sail: new THREE.MeshStandardMaterial({ color: 0xf0e8d8, roughness: 0.85, side: THREE.DoubleSide }),
  };
}

function house(mats, w = 5, d = 4.4, h = 3.2) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.plaster);
  base.position.y = h / 2; base.castShadow = base.receiveShadow = true; g.add(base);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) / 2 * 1.06, h * 0.62, 4), mats.roof);
  roof.position.y = h + h * 0.31; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.3, 0.12), mats.oakDry); // 2.3 x 1.3 m door scale
  door.position.set(0, 1.15, d / 2 + 0.05); g.add(door);
  // stilt foundation (damp-proof raised storehouses)
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.4, 6), mats.oakDry);
    pile.position.set(sx * (w / 2 - 0.4), -0.5, sz * (d / 2 - 0.4)); g.add(pile);
  }
  return g;
}

function pontoonBridge(mats, bridge, plankTransforms, lanternPts) {
  const [x1, z1] = bridge.from, [x2, z2] = bridge.to;
  const len = Math.hypot(x2 - x1, z2 - z1);
  const ang = Math.atan2(z2 - z1, x2 - x1);
  const group = new THREE.Group();
  const n = Math.floor(len / 1.15);
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const x = x1 + (x2 - x1) * f, z = z1 + (z2 - z1) * f;
    const bob = Math.sin(f * Math.PI * 6) * 0.07;
    plankTransforms.push({ x, y: 0.55 + bob, z, rotY: -ang, bridgeId: bridge.id });
    if (i % 8 === 0) lanternPts.push([x + Math.sin(ang) * 1.7, z - Math.cos(ang) * 1.7]);
  }
  // anchor chains along both sides
  for (const side of [-1.55, 1.55]) {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, len, 5), mats.iron);
    chain.rotation.z = Math.PI / 2; chain.rotation.y = -ang;
    chain.position.set((x1 + x2) / 2 - Math.sin(ang) * side, 1.05, (z1 + z2) / 2 + Math.cos(ang) * side);
    // cylinder axis is Y; rotate to lie along bridge direction
    chain.rotation.set(0, -ang, Math.PI / 2, 'YXZ');
    group.add(chain);
    for (let i = 0; i <= 6; i++) {
      const f = i / 6;
      const float_ = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.6, 8), mats.oakDry);
      float_.rotation.x = Math.PI / 2; float_.rotation.y = -ang;
      float_.position.set(x1 + (x2 - x1) * f, 0.05, z1 + (z2 - z1) * f);
      group.add(float_);
    }
  }
  group.userData.bridgeId = bridge.id;
  return group;
}

export function buildWorld(mats) {
  const world = new THREE.Group();
  const animated = { bridges: [], lanterns: null, water: null, gateRing: null, boats: [] };

  // lake
  const water = new THREE.Mesh(new THREE.CircleGeometry(340, 48), mats.water);
  water.rotation.x = -Math.PI / 2; water.position.y = -0.55; water.receiveShadow = true;
  world.add(water); animated.water = water;

  // islands: stone base + grass/sand top
  for (const isle of ISLANDS) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(isle.r, isle.r * 1.18, isle.h + 1.6, 28), mats.stone);
    base.position.set(isle.x, isle.h - (isle.h + 1.6) / 2 + 0.01, isle.z);
    base.receiveShadow = true; world.add(base);
    const topMat = isle.id === 'panareze-main-island' ? mats.cobble : (isle.zoneTag === 'field' ? mats.sand : mats.grass);
    const top = new THREE.Mesh(new THREE.CircleGeometry(isle.r, 28), topMat);
    top.rotation.x = -Math.PI / 2; top.position.set(isle.x, isle.h + 0.02, isle.z);
    top.receiveShadow = true; world.add(top);
  }

  // Panareze town: ring of houses, teleport plaza, winch yard, market stalls
  const townSpots = [
    [-12, -14, 0.4], [-4, -18, 0.1], [6, -17, -0.3], [14, -13, -0.6], [18, -3, -1.2],
    [13, 16, 2.6], [-2, 20, 3.0], [-13, 15, 2.2], [-19, 4, 1.4], [10, -8, -0.8], [-8, -10, 0.9],
  ];
  for (const [x, z, ry] of townSpots) {
    const h = house(mats, 4.6 + Math.random() * 1.6, 4.2, 3 + Math.random());
    h.position.set(x, 1.6, z); h.rotation.y = ry; world.add(h);
  }
  // teleport gate: twin pillars + ring (upper steel skeleton visible, ~25%)
  const gate = new THREE.Group();
  for (const sx of [-2.6, 2.6]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 7.5, 0.9), mats.stone);
    pillar.position.set(sx, 3.75, 0); pillar.castShadow = true; gate.add(pillar);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.16, 10, 40),
    new THREE.MeshStandardMaterial({ color: 0x9fd8ff, emissive: 0x3a9ad8, emissiveIntensity: 1.6, roughness: 0.3 }));
  ring.position.y = 4.2; gate.add(ring); animated.gateRing = ring;
  gate.position.set(0, 1.6, -2); world.add(gate);
  // winch yard: two great winches with chain drums
  for (const [x, z] of [[-19, -9], [-15, -11]]) {
    const winch = new THREE.Group();
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 2.2, 12), mats.oakDry);
    drum.rotation.z = Math.PI / 2; drum.position.y = 1.1; drum.castShadow = true; winch.add(drum);
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.14, 8, 20), mats.iron);
    wrap.rotation.y = Math.PI / 2; wrap.position.y = 1.1; winch.add(wrap);
    winch.position.set(x, 1.6, z); world.add(winch);
  }
  // fish market stalls (east shore)
  for (let i = 0; i < 4; i++) {
    const stall = new THREE.Group();
    const counter = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 1.4), mats.oakDry);
    counter.position.y = 0.5; counter.castShadow = true; stall.add(counter);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.08, 2.0), mats.sail);
    awning.position.y = 2.3; awning.rotation.z = 0.12; stall.add(awning);
    stall.position.set(17 + (i % 2) * 4, 1.6, 4 + Math.floor(i / 2) * 5);
    stall.rotation.y = -0.5; world.add(stall);
  }
  // satellite isle houses + forge chimney + post warehouse
  const satSpots = [[68, 34], [76, 42], [98, -18], [106, -10], [54, 82], [63, 74], [-100, -58]];
  for (const [x, z] of satSpots) {
    const isle = ISLANDS.find(i => Math.hypot(i.x - x, i.z - z) < i.r);
    const h = house(mats, 4.4, 4, 3);
    h.position.set(x, isle ? isle.h : 1, z); h.rotation.y = Math.random() * 3; world.add(h);
  }
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 5.5, 8), mats.stone);
  chimney.position.set(104, 1.2 + 2.75, -16); chimney.castShadow = true; world.add(chimney);

  // bridges (instanced planks)
  const plankTransforms = [], lanternPts = [];
  for (const b of BRIDGES) {
    const g = pontoonBridge(mats, b, plankTransforms, lanternPts);
    world.add(g); animated.bridges.push(g);
  }
  const plankGeo = new THREE.BoxGeometry(1.05, 0.14, 3.3);
  const planks = new THREE.InstancedMesh(plankGeo, mats.oak, plankTransforms.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
  plankTransforms.forEach((p, i) => {
    e.set(0, p.rotY, 0); q.setFromEuler(e); v.set(p.x, p.y, p.z);
    m4.compose(v, q, s); planks.setMatrixAt(i, m4);
  });
  planks.castShadow = planks.receiveShadow = true;
  world.add(planks); animated.planks = planks; animated.plankData = plankTransforms;

  // lanterns (instanced posts + emissive heads)
  const lampGeo = new THREE.SphereGeometry(0.22, 10, 8);
  const lamps = new THREE.InstancedMesh(lampGeo, mats.lantern, lanternPts.length + 10);
  const townLamps = [[-6, -4], [6, -4], [-10, 8], [10, 12], [0, 14], [-16, -2], [16, 2], [58, 70], [72, 36], [0, -146]];
  [...lanternPts, ...townLamps].forEach(([x, z], i) => {
    const isle = ISLANDS.find(it => Math.hypot(it.x - x, it.z - z) < it.r);
    v.set(x, (isle ? isle.h : 0.6) + 2.1, z); q.identity(); m4.compose(v, q, s);
    lamps.setMatrixAt(i, m4);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.1, 6), mats.oakDry);
    post.position.set(x, (isle ? isle.h : 0.6) + 1.05, z); world.add(post);
  });
  world.add(lamps); animated.lanterns = lamps;

  // reeds (instanced) around reed isle & shoals
  const reedGeo = new THREE.CylinderGeometry(0.02, 0.045, 1.9, 5);
  reedGeo.translate(0, 0.95, 0);
  const reeds = new THREE.InstancedMesh(reedGeo, mats.reed, 700);
  let ri = 0;
  for (const centre of [[72, 38, 17], [-78, 42, 19], [0, 0, 30], [-98, -52, 20]]) {
    for (let i = 0; i < 175 && ri < 700; i++, ri++) {
      const a = Math.random() * Math.PI * 2, rr = centre[2] + Math.random() * 4 - 1;
      v.set(centre[0] + Math.cos(a) * rr, -0.5, centre[1] + Math.sin(a) * rr);
      e.set((Math.random() - 0.5) * 0.16, 0, (Math.random() - 0.5) * 0.16); q.setFromEuler(e);
      const sc = 0.7 + Math.random() * 0.8; m4.compose(v, q, new THREE.Vector3(sc, sc, sc));
      reeds.setMatrixAt(ri, m4);
    }
  }
  world.add(reeds);

  // giant riveted steel anchor pillars rising from the lakebed (Act III ~25% steel)
  for (const [x, z, hgt] of [[-40, -30, 26], [44, -52, 32], [-30, 78, 22], [90, 60, 28], [-120, -10, 36], [30, -110, 30]]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.8, hgt, 10), mats.steel);
    pillar.position.set(x, hgt / 2 - 3, z); pillar.castShadow = true; world.add(pillar);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.35, 8, 18), mats.iron);
    collar.rotation.x = Math.PI / 2; collar.position.set(x, hgt - 6, z); world.add(collar);
  }
  // upper-floor steel skeleton hinted through mist (outer-rim daylight logic)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(300, 3.5, 6, 48), mats.steel);
  rim.rotation.x = Math.PI / 2; rim.position.y = 95; world.add(rim);

  // north labyrinth tower (half-sunk base, water channels)
  const tower = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(9, 12, 46, 12), mats.stone);
  shaft.position.y = 20; shaft.castShadow = true; tower.add(shaft);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(11, 9, 12), mats.roof);
  crown.position.y = 47; tower.add(crown);
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(4.2, 6.5, 0.8), mats.iron);
  doorFrame.position.set(0, 3.2, 11.4); tower.add(doorFrame);
  const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 5.6),
    new THREE.MeshStandardMaterial({ color: 0x2a4a66, emissive: 0x1a6a9a, emissiveIntensity: 0.9 }));
  doorGlow.position.set(0, 3.0, 11.85); tower.add(doorGlow);
  tower.position.set(0, 2.2, -166); world.add(tower);

  // wreck reef: broken hull + masts (anchor-chain graveyard)
  const hull = new THREE.Mesh(new THREE.BoxGeometry(14, 2.6, 4.2), mats.oakDry);
  hull.position.set(-66, 0.6, -104); hull.rotation.set(0.18, 0.7, 0.22); hull.castShadow = true; world.add(hull);
  for (const dx of [-4, 2]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 11, 6), mats.oakDry);
    mast.position.set(-66 + dx, 5, -104); mast.rotation.z = 0.3; world.add(mast);
  }
  // ferry / cargo boats bobbing
  for (const [x, z, ry] of [[26, 14, 0.6], [50, 64, -0.4], [-60, 24, 1.2]]) {
    const boat = new THREE.Group();
    const hullB = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.3, 2.6), mats.oakDry);
    hullB.position.y = 0.4; hullB.castShadow = true; boat.add(hullB);
    const mastB = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 5.5, 6), mats.oakDry);
    mastB.position.y = 3.2; boat.add(mastB);
    const sailB = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.6), mats.sail);
    sailB.position.set(0.4, 3.4, 0); boat.add(sailB);
    boat.position.set(x, -0.35, z); boat.rotation.y = ry;
    world.add(boat); animated.boats.push(boat);
  }
  return { world, animated };
}

/** Ground height: island tops, pontoon decks, else water (swim). */
export function groundHeight(x, z) {
  let best = -0.55;
  for (const isle of ISLANDS) {
    const d = Math.hypot(x - isle.x, z - isle.z);
    if (d < isle.r) best = Math.max(best, isle.h);
    else if (d < isle.r + 2.5) best = Math.max(best, isle.h - (d - isle.r) * 0.55);
  }
  for (const b of BRIDGES) {
    const [x1, z1] = b.from, [x2, z2] = b.to;
    const dx = x2 - x1, dz = z2 - z1, len2 = dx * dx + dz * dz;
    const f = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / len2));
    const px = x1 + dx * f, pz = z1 + dz * f;
    if (Math.hypot(x - px, z - pz) < 1.8) best = Math.max(best, 0.62 + Math.sin(f * Math.PI * 6) * 0.07);
  }
  return best;
}

/** Procedural crab-family monster / boss body. */
export function buildCrab(color, scale = 1) {
  const g = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.08 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: 0.4, metalness: 0.85 });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1.15, 18, 12), shellMat);
  shell.scale.set(1.25, 0.62, 1.0); shell.position.y = 0.95; shell.castShadow = true; g.add(shell);
  const claws = [];
  for (const side of [-1, 1]) {
    const claw = new THREE.Group();
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 1.5, 8), shellMat);
    arm.rotation.z = side * 1.05; arm.position.set(side * 0.75, 0.15, 0.25); claw.add(arm);
    const pincerA = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.5, 9), shellMat);
    pincerA.rotation.x = Math.PI / 2.4; pincerA.position.set(side * 1.55, 0.35, 0.95); pincerA.castShadow = true; claw.add(pincerA);
    const pincerB = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.15, 9), shellMat);
    pincerB.rotation.x = Math.PI / 1.9; pincerB.rotation.y = side * 0.5;
    pincerB.position.set(side * 1.35, 0.1, 1.05); claw.add(pincerB);
    claw.position.set(side * 0.85, 0.75, 0.55);
    g.add(claw); claws.push(claw);
    for (let i = 0; i < 3; i++) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 1.9, 6), shellMat);
      leg.rotation.z = side * 1.15; leg.rotation.y = (i - 1) * 0.45;
      leg.position.set(side * 1.35, 0.45, -0.25 - i * 0.5); g.add(leg);
    }
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x1a0f0a, emissive: 0xff5a3a, emissiveIntensity: 1.4 }));
    eye.position.set(side * 0.42, 1.55, 0.95); g.add(eye);
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 6), shellMat);
    stalk.position.set(side * 0.42, 1.28, 0.9); g.add(stalk);
  }
  // anchor chains wrapped over the shell (Kargas signature; subtle on minions)
  for (let i = 0; i < 3; i++) {
    const chain = new THREE.Mesh(new THREE.TorusGeometry(1.28 - i * 0.16, 0.07, 6, 22), darkMat);
    chain.rotation.set(Math.PI / 2.15, i * 0.5, 0.25 * i);
    chain.position.y = 1.02; g.add(chain);
  }
  g.scale.setScalar(scale);
  g.userData.claws = claws; g.userData.shell = shell;
  return g;
}

export function buildEel(color, scale = 1) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.35 });
  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(new THREE.SphereGeometry(0.34 - i * 0.035, 10, 8), mat);
    seg.position.set(0, 0.45 + Math.sin(i * 1.1) * 0.16, -i * 0.5);
    seg.castShadow = true; g.add(seg);
  }
  const jaw = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.8, 8), mat);
  jaw.rotation.x = Math.PI / 2; jaw.position.set(0, 0.42, 0.55); g.add(jaw);
  g.scale.setScalar(scale);
  return g;
}

export function buildHeron(color, scale = 1) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), mat);
  body.scale.set(0.8, 0.75, 1.3); body.position.y = 1.25; body.castShadow = true; g.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.0, 7), mat);
  neck.position.set(0, 1.85, 0.55); neck.rotation.x = 0.5; g.add(neck);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.1, 7),
    new THREE.MeshStandardMaterial({ color: 0xd8a83a, roughness: 0.5 }));
  beak.rotation.x = Math.PI / 2.15; beak.position.set(0, 2.25, 1.25); g.add(beak);
  const wings = [];
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 0.85), mat);
    wing.position.set(side * 1.05, 1.5, -0.1); wing.castShadow = true;
    const pivot = new THREE.Group(); pivot.add(wing); g.add(pivot); wings.push(pivot);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 5), mat);
    leg.position.set(side * 0.22, 0.55, 0); g.add(leg);
  }
  g.scale.setScalar(scale);
  g.userData.wings = wings;
  return g;
}

export function buildTurtle(color, scale = 1) {
  const g = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({ color, roughness: 0.75 });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1.3, 16, 12), shellMat);
  shell.scale.set(1.15, 0.55, 1.3); shell.position.y = 0.8; shell.castShadow = true; g.add(shell);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), shellMat);
  head.position.set(0, 0.75, 1.65); g.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.7, 8), shellMat);
  beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.68, 2.15); g.add(beak);
  for (const [sx, sz] of [[-1, 0.9], [1, 0.9], [-1, -0.9], [1, -0.9]]) {
    const flipper = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.55), shellMat);
    flipper.position.set(sx * 1.45, 0.35, sz); flipper.rotation.y = sx * 0.4; g.add(flipper);
  }
  g.scale.setScalar(scale);
  return g;
}
