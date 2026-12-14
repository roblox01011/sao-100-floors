// Procedural Oathbell Town (original): stone plaza + oath bell, roster wall,
// blackrock hills, rumored-gate ruins, labyrinth tower, steel anchors
// (upper plate + edge railing, 25% visibility). Zero new binaries;
// PBR/HDRI referenced from ../floor-001 (CC0, see its CREDITS_CC0.json).
import * as THREE from 'three';

const M = (c, r = 0.85, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
function box(w, h, d, c, x, y, z, r) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c, r)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; }
function cyl(rt, rb, h, c, x, y, z, seg = 14) { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), M(c)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; }

export function buildWorld(scene) {
  const g = new THREE.Group(); scene.add(g);
  // ground: flower hills
  const ground = new THREE.Mesh(new THREE.CircleGeometry(120, 48), M(0x7a7264, 0.95)) // blackrock hills ground;
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
  // Oathbell plaza: stone + cross paths
  const plaza = cyl(17, 17, 0.3, 0x8a8078, 0, 0.15, 0, 36); g.add(plaza);
  g.add(box(34, 0.34, 3.2, 0xc9b8a3, 0, 0.17, 0)); g.add(box(3.2, 0.34, 34, 0xc9b8a3, 0, 0.17, 0));
  // teleport gate
  const gate = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.35, 12, 40), M(0xd8d3c8, 0.35, 0.8));
  gate.position.set(0, 3.4, -8); gate.castShadow = true; g.add(gate);
  const gateGlow = new THREE.Mesh(new THREE.CircleGeometry(3, 32),
    new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
  gateGlow.position.copy(gate.position); g.add(gateGlow);
  // oath bell tower (plaza center-north) + roster wall (west)
  g.add(box(3, 11, 3, 0x8a8078, 4, 5.5, -14));
  const bell = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.4, 18), M(0xb08a4a, 0.35, 0.9));
  bell.position.set(4, 10.2, -14); bell.castShadow = true; g.add(bell);
  g.add(box(10, 3.2, 0.6, 0x9a9184, -10, 1.6, 6)); // roster wall
  g.add(box(6, 2.6, 0.6, 0x7a7264, 14, 1.3, -6)); // info verification office sign wall
  // town houses ring
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2, x = Math.cos(a) * 26, z = Math.sin(a) * 26;
    if (z > 18) continue; // keep south road open
    const h = box(6, 4.5, 5, [0xe8dcc8, 0xdfc9ae, 0xe3d2c0][i % 3], x, 2.25, z);
    h.lookAt(0, 2.25, 0); g.add(h);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.2, 4), M(0x9a5a48));
    roof.position.set(x, 5.6, z); roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
  }
  // south arch: silver-white metal + vines/white flowers
  const arch = new THREE.Mesh(new THREE.TorusGeometry(5, 0.3, 10, 32, Math.PI), M(0xe8e6df, 0.3, 1));
  arch.position.set(0, 0.2, 30); arch.castShadow = true; g.add(arch);
  g.add(cyl(0.3, 0.3, 5, 0xe8e6df, -5, 2.5, 30)); g.add(cyl(0.3, 0.3, 5, 0xe8e6df, 5, 2.5, 30));
  // south road + stream + bridge + hill path
  g.add(box(4, 0.12, 48, 0xb0705a, 0, 0.06, 54));
  const stream = box(70, 0.1, 5, 0x5aa8c8, 0, 0.08, 62, 0.1); g.add(stream);
  g.add(box(5, 0.4, 7, 0x8a6a4a, 0, 0.45, 62)); // bridge
  const hill = new THREE.Mesh(new THREE.ConeGeometry(20, 9, 32), M(0x5a554c, 0.95));
  hill.position.set(0, 4.5, 86); hill.receiveShadow = true; g.add(hill);
  g.add(box(3, 0.15, 22, 0xb0705a, 0, 3.2, 76)); // red-brick steep path (approx slope)
  const whiteStone = box(2.2, 1.4, 1.2, 0xf2efe4, 0, 9.6, 86, 0.4);
  whiteStone.material.emissive = new THREE.Color(0x888066); g.add(whiteStone);
  // giant flower forest (north-west)
  for (let i = 0; i < 16; i++) {
    const x = -38 + (Math.random() - 0.5) * 30, z = -52 + (Math.random() - 0.5) * 26, h = 5 + Math.random() * 5;
    g.add(cyl(0.25, 0.4, h, 0x4a8a4a, x, h / 2, z, 8));
    for (let p = 0; p < 6; p++) {
      const petal = new THREE.Mesh(new THREE.SphereGeometry(1.5, 10, 8), M([0xe88ca0, 0xf2c14e, 0xb48ce8][i % 3], 0.6));
      const a = (p / 6) * Math.PI * 2;
      petal.scale.set(1, 0.25, 0.55); petal.position.set(x + Math.cos(a) * 1.6, h, z + Math.sin(a) * 1.6);
      petal.rotation.y = -a; petal.castShadow = true; g.add(petal);
    }
  }
  // labyrinth tower (north-east) with exposed riveted steel ring
  g.add(cyl(7, 9, 30, 0x9a8f80, 42, 15, -58, 18));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(7.6, 0.5, 10, 36), M(0x6a6f76, 0.45, 1));
  ring.rotation.x = Math.PI / 2; ring.position.set(42, 22, -58); g.add(ring);
  g.add(box(4, 6, 0.6, 0x4a4038, 42, 3, -49.2)); // boss door
  // steel anchors: upper plate shadow disc + edge railing (25% visibility)
  const plate = new THREE.Mesh(new THREE.CircleGeometry(125, 48),
    new THREE.MeshStandardMaterial({ color: 0x555b63, roughness: 0.7, metalness: 0.9, side: THREE.DoubleSide }));
  plate.rotation.x = Math.PI / 2; plate.position.y = 95; g.add(plate);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    g.add(cyl(0.12, 0.12, 2.2, 0x7a8088, Math.cos(a) * 112, 1.1, Math.sin(a) * 112, 6));
  }
  const rail = new THREE.Mesh(new THREE.TorusGeometry(112, 0.12, 6, 72), M(0x7a8088, 0.4, 1));
  rail.rotation.x = Math.PI / 2; rail.position.y = 2.2; g.add(rail);
  // instanced blackrock scatter (InstancedMesh)
  const flowerGeo = new THREE.SphereGeometry(0.22, 8, 6);
  const colors = [0x4a4640, 0x6a6258, 0x8a8078, 0xd6a85a, 0x3a3f4a]; // blackrock scatter
  colors.forEach((c, ci) => {
    const inst = new THREE.InstancedMesh(flowerGeo, M(c, 0.6), 260);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < 260; i++) {
      const a = Math.random() * Math.PI * 2, r = 6 + Math.random() * 95;
      m4.makeTranslation(Math.cos(a) * r, 0.35, Math.sin(a) * r);
      inst.setMatrixAt(i, m4);
    }
    inst.instanceMatrix.needsUpdate = true; g.add(inst);
  });
  // hill dust particles
  const pGeo = new THREE.BufferGeometry(); const N = 700; const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 180; pos[i * 3 + 1] = Math.random() * 14 + 0.5; pos[i * 3 + 2] = (Math.random() - 0.5) * 180; }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pollen = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xd8cdb8, size: 0.16, transparent: true, opacity: 0.75 }));
  g.add(pollen);
  return { group: g, pollen, gateGlow, whiteStone };
}

export function buildBossArena(scene) {
  const g = new THREE.Group(); scene.add(g);
  const floor = cyl(23, 23, 0.4, 0x6a6258, 0, 0.2, 0, 44); g.add(floor); // 46m diameter
  for (let i = 0; i < 8; i++) { // water channels (tactic: intermittent sluice)
    const a = (i / 8) * Math.PI * 2;
    const ch = box(2, 0.15, 22, 0x5aa8c8, Math.cos(a) * 13, 0.45, Math.sin(a) * 13, 0.1);
    ch.rotation.y = -a + Math.PI / 2; g.add(ch);
  }
  for (let i = 0; i < 24; i++) { // steel railing + rivets
    const a = (i / 24) * Math.PI * 2;
    g.add(cyl(0.15, 0.15, 3, 0x7a8088, Math.cos(a) * 25.5, 1.5, Math.sin(a) * 25.5, 6));
  }
  const plate = new THREE.Mesh(new THREE.CircleGeometry(30, 40),
    new THREE.MeshStandardMaterial({ color: 0x555b63, roughness: 0.7, metalness: 0.9, side: THREE.DoubleSide }));
  plate.rotation.x = Math.PI / 2; plate.position.y = 20; g.add(plate); // 20m height
  return g;
}

export function makeFigure(color, h = 1.7) {
  const g = new THREE.Group();
  const body = cyl(0.22, 0.3, h * 0.62, color, 0, h * 0.45, 0, 10); g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), M(0xf2d8c0, 0.55));
  head.position.y = h * 0.92; head.castShadow = true; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), M(0x4a3428, 0.8));
  hair.position.y = h * 0.95; g.add(hair);
  return g;
}

export function makeButterfly() { // twin-headed oathkeeper beast (name kept for game.js)
  const g = new THREE.Group();
  const body = cyl(1.1, 1.5, 7, 0x4a4640, 0, 0, 0, 14); body.rotation.x = Math.PI / 2; g.add(body);
  const wings = [];
  [-1, 1].forEach((s) => { // two heads: true (gold bell collar) / false (dark collar)
    const neck = new THREE.Group();
    const head = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 12), M(0x5a554c, 0.7));
    head.scale.set(0.9, 0.85, 1.35); head.position.set(s * 1.9, 1.4, 3.8); head.castShadow = true; neck.add(head);
    const snout = box(0.9, 0.6, 1.6, 0x4a4640, s * 1.9, 1.1, 5.2); neck.add(snout);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.22, 10, 24),
      M(s < 0 ? 0xd6a85a : 0x2e3238, 0.35, 0.9));
    collar.position.set(s * 1.7, 0.9, 2.9); collar.rotation.x = 0.5; neck.add(collar);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.1, 8), M(0x3a3f4a, 0.8));
    ear.position.set(s * 1.9, 2.6, 3.4); neck.add(ear);
    g.add(neck); wings.push(neck); // heads bob via game.js wing animation slot
  });
  const tail = cyl(0.25, 0.6, 5, 0x4a4640, 0, 0.4, -5.5, 10); tail.rotation.x = Math.PI / 2.4; g.add(tail);
  g.userData.wings = wings;
  return g;
}
