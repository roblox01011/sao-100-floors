// Procedural assets [original]: instanced architecture/terrain, shared CC0 PBR textures from floor-001 (zero duplicated binaries).
import * as THREE from 'three';
const PBR='../floor-001/textures/pbr/';
function tex(name,rx=8,ry=8){ const t=new THREE.TextureLoader().load(PBR+name); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx,ry); t.colorSpace=THREE.SRGBColorSpace; return t; }
export function buildWorld(scene,F){
  const g=new THREE.Group(); scene.add(g);
  const groundMat=new THREE.MeshStandardMaterial({map:tex(F.groundTex,60,60),roughness:.92,metalness:0,color:F.groundTint});
  const ground=new THREE.Mesh(new THREE.CircleGeometry(F.radius,64),groundMat); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; g.add(ground);
  const stone=new THREE.MeshStandardMaterial({map:tex('castle_stone_diff.webp',3,3),normalMap:tex('castle_stone_nor.webp',3,3),roughness:.88});
  const dark=new THREE.MeshStandardMaterial({map:tex('dark_iron_diff.webp',2,2),roughness:.45,metalness:.85});
  const wood=new THREE.MeshStandardMaterial({map:tex('oak_wood_diff.webp',2,2),roughness:.65});
  const accent=new THREE.MeshStandardMaterial({color:F.accent,roughness:.5,metalness:.1,emissive:F.accent,emissiveIntensity:.15});
  const colliders=[];
  const box=(x,y,z,sx,sy,sz,mat=stone,ry=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;g.add(m);if(sy>1.2)colliders.push({x,z,r:Math.max(sx,sz)/2});return m;};
  const cyl=(x,y,z,r,h,mat=stone,seg=20)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);colliders.push({x,z,r});return m;};
  // Teleport gate plaza
  cyl(0,.25,0,14,.5,stone,36);
  const gate=new THREE.Mesh(new THREE.TorusGeometry(5,.45,12,40),accent); gate.position.set(0,5.4,-10); gate.castShadow=true; g.add(gate);
  box(-5.4,2.7,-10,1.2,5.4,1.2); box(5.4,2.7,-10,1.2,5.4,1.2);
  // Landmark structures by type
  for(const L of F.landmarks){
    if(L.type==='colosseum'){ for(let i=0;i<28;i++){const a=i/28*Math.PI*2; if(Math.abs(a-Math.PI/2)<.22)continue; box(L.x+Math.cos(a)*L.r,7,L.z+Math.sin(a)*L.r,5.5,14,2.2,stone,-a);} cyl(L.x,.3,L.z,L.r*.82,.6,stone,40); }
    else if(L.type==='temple'){ box(L.x,1,L.z,26,2,18); for(let i=-2;i<=2;i++){cyl(L.x+i*5,6,L.z-7,1,10);cyl(L.x+i*5,6,L.z+7,1,10);} const roof=box(L.x,12.4,L.z,30,1.2,21,wood); roof.rotation.z=.0; box(L.x,14.2,L.z,18,2.4,12,stone); }
    else if(L.type==='tower'){ cyl(L.x,L.h/2,L.z,L.r,L.h,dark,24); const cone=new THREE.Mesh(new THREE.ConeGeometry(L.r*1.25,7,24),accent); cone.position.set(L.x,L.h+3.5,L.z); cone.castShadow=true; g.add(cone); }
    else if(L.type==='waterway'){ const w=new THREE.Mesh(new THREE.PlaneGeometry(L.len,7),new THREE.MeshStandardMaterial({color:0x2e7fa8,roughness:.08,metalness:.1,transparent:true,opacity:.88})); w.rotation.x=-Math.PI/2; w.rotation.z=L.ry||0; w.position.set(L.x,.12,L.z); g.add(w); box(L.x,.5,L.z-4.4,L.len,1,1); box(L.x,.5,L.z+4.4,L.len,1,1); }
    else if(L.type==='canyon'){ for(let i=0;i<16;i++){const s=i%2?1:-1; box(L.x+i*9-70,9+((i*7)%9),L.z+s*(16+(i%3)*4),10,18+((i*7)%9)*2,9,stone,i*.13);} }
    else if(L.type==='bell'){ box(L.x-2.4,5,L.z,1,10,1,wood); box(L.x+2.4,5,L.z,1,10,1,wood); box(L.x,10.2,L.z,7,1,1.4,wood); const bell=new THREE.Mesh(new THREE.ConeGeometry(1.7,2.6,20),accent); bell.position.set(L.x,8.2,L.z); bell.castShadow=true; g.add(bell); }
    else if(L.type==='camp'){ for(let i=0;i<5;i++){const a=i/5*6.28; const tent=new THREE.Mesh(new THREE.ConeGeometry(3,3.4,4),wood); tent.position.set(L.x+Math.cos(a)*8,1.7,L.z+Math.sin(a)*8); tent.rotation.y=a; tent.castShadow=true; g.add(tent);} }
    else { box(L.x,3,L.z,10,6,10,stone,L.ry||0); box(L.x,6.6,L.z,11,1,11,wood,L.ry||0); }
  }
  // Instanced pillars / trees / rocks
  const inst=(geo,mat,n,fn)=>{const m=new THREE.InstancedMesh(geo,mat,n);const d=new THREE.Object3D();for(let i=0;i<n;i++){fn(d,i);d.updateMatrix();m.setMatrixAt(i,d.matrix);}m.castShadow=m.receiveShadow=true;g.add(m);return m;};
  let seed=F.floor*7919; const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
  inst(new THREE.CylinderGeometry(.55,.7,7,10),stone,90,(d)=>{const a=rnd()*6.28,r=34+rnd()*(F.radius-50);d.position.set(Math.cos(a)*r,3.5,Math.sin(a)*r);d.rotation.set(0,rnd()*3,(rnd()-.5)*.06);const s=.7+rnd();d.scale.set(s,s,s);});
  inst(new THREE.ConeGeometry(2.2,6,8),new THREE.MeshStandardMaterial({color:F.treeColor,roughness:.9}),140,(d)=>{const a=rnd()*6.28,r=40+rnd()*(F.radius-46);d.position.set(Math.cos(a)*r,4.4,Math.sin(a)*r);d.rotation.set(0,rnd()*3,0);const s=.8+rnd()*1.1;d.scale.set(s,s,s);});
  inst(new THREE.DodecahedronGeometry(1.4),stone,110,(d)=>{const a=rnd()*6.28,r=26+rnd()*(F.radius-36);d.position.set(Math.cos(a)*r,.7,Math.sin(a)*r);d.rotation.set(rnd()*3,rnd()*3,0);const s=.5+rnd()*1.6;d.scale.set(s,s*.7,s);});
  // Steel anchor columns (upper-floor underside logic)
  for(let i=0;i<6;i++){const a=i/6*6.28+.4; cyl(Math.cos(a)*(F.radius-14),26,Math.sin(a)*(F.radius-14),2.2,52,dark,14);}
  const sky=new THREE.Mesh(new THREE.SphereGeometry(F.radius*3.2,24,16),new THREE.MeshBasicMaterial({color:F.sky,side:THREE.BackSide,fog:false}));
  scene.add(sky);
  scene.fog=new THREE.Fog(F.fog,90,F.radius*2.6);
  return {group:g,colliders};
}
export function makeFigure(color,h=1.72){
  const g=new THREE.Group();
  const mat=new THREE.MeshStandardMaterial({color,roughness:.6});
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.32,h*.42,6,12),mat); body.position.y=h*.55; body.castShadow=true; g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.24,18,14),new THREE.MeshStandardMaterial({color:0xf2c9a4,roughness:.55})); head.position.y=h*.96; head.castShadow=true; g.add(head);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.55,.045,8,28),new THREE.MeshBasicMaterial({color:0x7ee2ff})); ring.rotation.x=Math.PI/2; ring.position.y=.06; g.add(ring);
  return g;
}
