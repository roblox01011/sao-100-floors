import * as THREE from 'three';
const mat=(c,r=.85,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
export function buildWorld(scene){
 const ground=new THREE.Mesh(new THREE.CircleGeometry(150,64),mat(0x2e2620,.95));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
 // Cinderpost buildings (procedural, PBR-ish flat colors per ART bible palette)
 const roof=mat(0x4a4d52,.8),wall=mat(0x8a7a63,.9),obs=mat(0x23262b,.35);
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2,r=14+((i*7)%9);const h=3+(i%4);const b=new THREE.Mesh(new THREE.BoxGeometry(4,h,4),wall);b.position.set(Math.cos(a)*r,h/2,Math.sin(a)*r);b.castShadow=b.receiveShadow=true;scene.add(b);
  const rf=new THREE.Mesh(new THREE.ConeGeometry(3.4,1.6,4),roof);rf.position.set(b.position.x,h+.8,b.position.z);rf.rotation.y=Math.PI/4;rf.castShadow=true;scene.add(rf);}
 // Echo tower + basalt echo tubes
 const tower=new THREE.Mesh(new THREE.CylinderGeometry(4,6,34,8),obs);tower.position.set(95,17,-85);tower.castShadow=true;scene.add(tower);
 const tubeGeo=new THREE.CylinderGeometry(.5,.7,7,8),tubes=new THREE.InstancedMesh(tubeGeo,obs,60),d=new THREE.Object3D();
 for(let i=0;i<60;i++){d.position.set(-60+((i*37)%170),3.5,-90+((i*53)%130));d.rotation.z=(i%5-2)*.06;d.updateMatrix();tubes.setMatrixAt(i,d.matrix)}tubes.castShadow=true;scene.add(tubes);
 // Instanced volcanic forest
 const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.25,.4,4,6),mat(0x3a2c20,.9),240);
 const crown=new THREE.InstancedMesh(new THREE.ConeGeometry(1.8,5,7),mat(0x2f5d3a,.9),240);
 for(let i=0;i<240;i++){const x=-120+((i*61)%260),z=-120+((i*47)%220);if(Math.hypot(x,z)<18){d.position.set(x+40,2,z+40)}else d.position.set(x,2,z);d.rotation.set(0,i,0);d.updateMatrix();trunk.setMatrixAt(i,d.matrix);d.position.y=6;d.updateMatrix();crown.setMatrixAt(i,d.matrix)}
 trunk.castShadow=crown.castShadow=true;scene.add(trunk,crown);
 // Steam vents particles
 const N=600,pos=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=-70+Math.random()*180;pos[i*3+1]=Math.random()*14;pos[i*3+2]=-100+Math.random()*170}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const steam=new THREE.Points(g,new THREE.PointsMaterial({color:0xd8dee2,size:.55,transparent:true,opacity:.45}));scene.add(steam);
 // Upper floor steel underside ring (steel visibility ~20%)
 const ring=new THREE.Mesh(new THREE.TorusGeometry(145,1.2,6,72),mat(0x3c4148,.5,.9));ring.rotation.x=Math.PI/2;ring.position.y=55;scene.add(ring);
 return {steam};
}
export function npcMarker(color){const m=new THREE.Mesh(new THREE.CapsuleGeometry(.35,1,4,8),mat(color,.6));m.castShadow=true;return m}
