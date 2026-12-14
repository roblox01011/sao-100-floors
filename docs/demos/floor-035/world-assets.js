// Procedural Mishe + Forest of Wandering. InstancedMesh, zero new binaries.
import * as THREE from 'three';
export function buildWorld(scene) {
  const g = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.CircleGeometry(230, 48),
    new THREE.MeshStandardMaterial({ color: 0x6a7a52, roughness: 0.95 }));
  ground.rotation.x = -Math.PI/2; ground.receiveShadow = true; g.add(ground);
  // cobblestone avenue
  const road = new THREE.Mesh(new THREE.PlaneGeometry(16, 90),
    new THREE.MeshStandardMaterial({ color: 0x8a8578, roughness: 0.35 }));
  road.rotation.x = -Math.PI/2; road.position.set(0, 0.02, -10); road.receiveShadow = true; g.add(road);
  // Mishe houses: white walls, red roofs (canon)
  const wallGeo = new THREE.BoxGeometry(6, 7, 6), roofGeo = new THREE.ConeGeometry(5, 3, 4);
  const walls = new THREE.InstancedMesh(wallGeo, new THREE.MeshStandardMaterial({ color: 0xEBE7DF, roughness: 0.9 }), 42);
  const roofs = new THREE.InstancedMesh(roofGeo, new THREE.MeshStandardMaterial({ color: 0x9a3a30, roughness: 0.8 }), 42);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1,1,1);
  let i = 0;
  for (let r = 0; r < 6; r++) for (const side of [-1, 1]) for (let k = 0; k < 3 && i < 42; k++, i++) {
    const x = side * (14 + k * 9), z = 24 - r * 11, h = 0.8 + ((r + k) % 3) * 0.35;
    e.set(0, (r % 2) * 0.12, 0); q.setFromEuler(e);
    m.compose(new THREE.Vector3(x, 3.5 * h, z), q, new THREE.Vector3(1, h, 1)); walls.setMatrixAt(i, m);
    e.set(0, Math.PI/4, 0); q.setFromEuler(e);
    m.compose(new THREE.Vector3(x, 7 * h + 1.5, z), q, s); roofs.setMatrixAt(i, m);
  }
  walls.castShadow = roofs.castShadow = true; g.add(walls, roofs);
  // Weathercock Pavilion sign post
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 0.7 }));
  sign.position.set(14, 2, -4); g.add(sign);
  // Giant forest trees (instanced)
  const trunkGeo = new THREE.CylinderGeometry(0.9, 1.4, 22, 7);
  const canopyGeo = new THREE.ConeGeometry(6, 16, 8);
  const N = 260;
  const trunks = new THREE.InstancedMesh(trunkGeo, new THREE.MeshStandardMaterial({ color: 0x4a3826, roughness: 0.9 }), N);
  const canopies = new THREE.InstancedMesh(canopyGeo, new THREE.MeshStandardMaterial({ color: 0x2e5230, roughness: 0.95 }), N);
  let seed = 35; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < N; n++) {
    const x = (rnd() - 0.5) * 320, z = -70 - rnd() * 170, sc = 0.8 + rnd() * 0.9;
    m.compose(new THREE.Vector3(x, 11 * sc, z), q.identity(), new THREE.Vector3(sc, sc, sc)); trunks.setMatrixAt(n, m);
    m.compose(new THREE.Vector3(x, 26 * sc, z), q, new THREE.Vector3(sc, sc, sc)); canopies.setMatrixAt(n, m);
  }
  trunks.castShadow = canopies.castShadow = true; g.add(trunks, canopies);
  // Giant fir (Nicholas spawn, canon landmark)
  const fir = new THREE.Mesh(new THREE.ConeGeometry(9, 42, 9),
    new THREE.MeshStandardMaterial({ color: 0x24402a, roughness: 0.95 }));
  fir.position.set(-25, 21, -150); fir.castShadow = true; g.add(fir);
  // Labyrinth tower with steel ribs (steel visibility anchor, original)
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(14, 18, 70, 10),
    new THREE.MeshStandardMaterial({ color: 0x7a7d82, roughness: 0.45, metalness: 0.9 }));
  tower.position.set(95, 35, -95); tower.castShadow = true; g.add(tower);
  // Teleport gate
  const gate = new THREE.Mesh(new THREE.TorusGeometry(4, 0.35, 10, 32),
    new THREE.MeshStandardMaterial({ color: 0x60C8FF, emissive: 0x1a4a6a, roughness: 0.2, metalness: 0.6 }));
  gate.position.set(0, 4.5, 18); g.add(gate);
  scene.add(g);
  return { group: g, gate };
}
export function makeFigure(color, h = 1.72) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, h * 0.55, 4, 10),
    new THREE.MeshStandardMaterial({ color, roughness: 0.6 }));
  body.position.y = h * 0.55; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xe8c8a8, roughness: 0.55 }));
  head.position.y = h * 0.92; g.add(head);
  return g;
}
export function makeDrunkApe() {
  const g = makeFigure(0x7a2e22, 2.6);
  const club = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.8, 7),
    new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 0.9 }));
  club.position.set(0.7, 1.4, 0); club.rotation.z = 0.7; g.add(club);
  const gourd = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xb08a4a, roughness: 0.5 }));
  gourd.position.set(-0.7, 1.1, 0); gourd.name = 'gourd'; g.add(gourd);
  return g;
}
