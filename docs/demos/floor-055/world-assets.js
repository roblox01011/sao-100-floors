// Procedural Granzam: steel plaza, KoB tower, forge lane, west snow mountain
// with crystal pillars + wyrm nest pit, northern hamlet, canyon labyrinth,
// steel anchors (upper plate + edge railing, 50% visibility). Zero binaries.
import * as THREE from 'three';
const M=(c,r=.85,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function box(w,h,d,c,x,y,z,r){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c,r));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o;}
function cyl(rt,rb,h,c,x,y,z,seg=14){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),M(c));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o;}
export function buildWorld(scene){
  const g=new THREE.Group();scene.add(g);
  const ground=new THREE.Mesh(new THREE.CircleGeometry(125,48),M(0x7a8a5e,.95));
  ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;g.add(ground);
  // snow west / canyon east ground patches
  const snow=new THREE.Mesh(new THREE.CircleGeometry(58,32),M(0xe8eef4,.6));
  snow.rotation.x=-Math.PI/2;snow.position.set(-72,.04,-52);snow.receiveShadow=true;g.add(snow);
  const canyon=new THREE.Mesh(new THREE.CircleGeometry(52,32),M(0xb07a52,.95));
  canyon.rotation.x=-Math.PI/2;canyon.position.set(66,.04,-44);canyon.receiveShadow=true;g.add(canyon);
  // Granzam plaza steel-edged stone + fortress avenue
  g.add(cyl(17,17,.3,0x8a8f96,0,.15,0,36));
  g.add(box(40,.34,4,0x9aa0a8,0,.17,0));g.add(box(4,.34,40,0x9aa0a8,0,.17,0));
  const gate=new THREE.Mesh(new THREE.TorusGeometry(3.2,.35,12,40),M(0xd8d3c8,.35,.8));
  gate.position.set(0,3.4,-8);gate.castShadow=true;g.add(gate);
  const gateGlow=new THREE.Mesh(new THREE.CircleGeometry(3,32),
    new THREE.MeshBasicMaterial({color:0x9fd8ff,transparent:true,opacity:.35,side:THREE.DoubleSide}));
  gateGlow.position.copy(gate.position);g.add(gateGlow);
  // KoB HQ steel tower (canon) north of plaza, red-white banners
  const tower=cyl(6,7.5,34,0x5a626e,0,17,-26,10);g.add(tower);
  g.add(box(1.2,7,.3,0xc0392b,-3,12,-19.2));g.add(box(1.2,7,.3,0xf2efe6,3,12,-19.2));
  g.add(box(8,5,2,0x6a727e,0,2.5,-19));
  // town ring + forge lane chimneys
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2,x=Math.cos(a)*27,z=Math.sin(a)*27;
    if(z<-16&&Math.abs(x)<10)continue;
    const h=box(6,4.5,5,[0xb8b0a2,0xa89e90,0xc0b6a6][i%3],x,2.25,z);h.lookAt(0,2.25,0);g.add(h);
    const roof=new THREE.Mesh(new THREE.ConeGeometry(4.6,2.2,4),M(0x5e4a42));
    roof.position.set(x,5.6,z);roof.rotation.y=Math.PI/4;roof.castShadow=true;g.add(roof);
    if(z>14)g.add(cyl(.5,.7,7,0x6e5a4e,x+2,6,z));}
  // west gate + road to hamlet/mountain
  g.add(box(2,9,2,0x6a727e,-20,4.5,-6));g.add(box(2,9,2,0x6a727e,-20,4.5,6));
  g.add(box(70,.12,4,0x9a9488,-52,.06,-20));
  // northern hamlet houses
  [[-52,-38],[-58,-32],[-46,-44],[-56,-46]].forEach(p=>{
    g.add(box(5,3.6,4.4,0xd8cfc0,p[0],1.8,p[1]));
    const r=new THREE.Mesh(new THREE.ConeGeometry(4,1.8,4),M(0xe8eef4));
    r.position.set(p[0],4.5,p[1]);r.rotation.y=Math.PI/4;r.castShadow=true;g.add(r);});
  // West Mountain + crystal pillars + nest pit (canon)
  const mt=new THREE.Mesh(new THREE.ConeGeometry(26,20,28),M(0xdfe8f0,.7));
  mt.position.set(-84,10,-68);mt.receiveShadow=true;g.add(mt);
  for(let i=0;i<7;i++){const a=i/7*Math.PI*2;
    const c=cyl(.5,1.1,9+((i*37)%5),0xb9c4e8,-78+Math.cos(a)*6,12,-62+Math.sin(a)*6,6);
    c.material.emissive=new THREE.Color(0x2a3350);g.add(c);}
  const whiteStone=cyl(3.4,3.4,.6,0x3a4250,-78,10.4,-62,24);g.add(whiteStone); // nest pit
  const ingot=box(1.4,.7,.9,0xdfe9f5,-74,10.8,-58,.25);ingot.material.emissive=new THREE.Color(0x445577);g.add(ingot);
  // canyon walls + labyrinth tower NE
  for(let i=0;i<10;i++){const x=38+i*6;g.add(box(5,10+((i*29)%7),4,0xa06a48,x,5,-70));g.add(box(5,8+((i*17)%6),4,0x96603f,x,4,-24));}
  const lab=cyl(7,9,30,0x7a6a5e,58,15,-58,10);g.add(lab);
  g.add(box(5,7,1.5,0x4a4038,58,3.5,-49.5));
  for(let i=0;i<5;i++)g.add(cyl(.7,.7,16,0x6a727e,44+i*7,8,-52)); // steel struts
  // steel anchors: upper plate shadow disc + edge railing posts (50%)
  const plate=new THREE.Mesh(new THREE.CircleGeometry(90,40),
    new THREE.MeshBasicMaterial({color:0x2c3440,transparent:true,opacity:.16,side:THREE.DoubleSide}));
  plate.rotation.x=Math.PI/2;plate.position.y=58;g.add(plate);
  const postGeo=new THREE.BoxGeometry(.4,3,.4);
  const posts=new THREE.InstancedMesh(postGeo,M(0x7c858f,.4,.9),72);
  const mtx=new THREE.Matrix4();
  for(let i=0;i<72;i++){const a=i/72*Math.PI*2;mtx.setPosition(Math.cos(a)*112,1.5,Math.sin(a)*112);posts.setMatrixAt(i,mtx);}
  g.add(posts);
  // cold-wind / dust particles
  const N=700,pos=new Float32Array(N*3);
  for(let i=0;i<N;i++){pos[i*3]=(Math.random()-.5)*220;pos[i*3+1]=Math.random()*16+1;pos[i*3+2]=(Math.random()-.5)*220;}
  const pGeo=new THREE.BufferGeometry();pGeo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const pollen=new THREE.Points(pGeo,new THREE.PointsMaterial({color:0xdfe9f5,size:.15,transparent:true,opacity:.7}));
  g.add(pollen);
  return {group:g,pollen,gateGlow,whiteStone};
}
export function buildBossArena(scene){
  const g=new THREE.Group();scene.add(g);
  const floor=cyl(28,28,.4,0x6e6258,0,.2,0,36);g.add(floor);
  g.add(box(2,.5,48,0x9aa0a8,0,.45,0)); // central rail
  for(let i=-2;i<=2;i++){g.add(cyl(2.6,2.6,1.2,0x4a7a9e,-14,.6,i*11));g.add(cyl(2.6,2.6,1.2,0x4a7a9e,14,.6,i*11));} // cooling tanks
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;g.add(cyl(.8,.8,24,0x6a727e,Math.cos(a)*25,12,Math.sin(a)*25));}
  const plate=new THREE.Mesh(new THREE.CircleGeometry(34,32),
    new THREE.MeshBasicMaterial({color:0x2c3440,transparent:true,opacity:.2,side:THREE.DoubleSide}));
  plate.rotation.x=Math.PI/2;plate.position.y=26;g.add(plate);
  return g;
}
export function makeFigure(color,scale=1){
  const g=new THREE.Group();
  const body=cyl(.32,.42,1.05,color,0,.95,0,10);g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.27,14,12),M(0xe8c8a8,.6));
  head.position.y=1.72;head.castShadow=true;g.add(head);
  g.add(box(.14,.8,.14,0x3a4250,-.2,.4,0));g.add(box(.14,.8,.14,0x3a4250,.2,.4,0));
  g.scale.setScalar(scale);return g;
}
export function makeBalkan(){ // original forge colossus on rail base (boss.md ~11m)
  const g=new THREE.Group();
  g.add(box(7,2.2,7,0x5a4a42,0,1.1,0)); // rail base
  g.add(box(5.6,5.5,3.4,0x6e5a4e,0,5,0)); // torso
  const core=new THREE.Mesh(new THREE.SphereGeometry(1,18,14),M(0xb9c4e8,.25));
  core.material.emissive=new THREE.Color(0x7a2a1a);core.position.set(0,5.6,1.9);g.add(core);
  const blade=box(.5,7,1.6,0x9aa8b8,4.2,5.5,0,.3);blade.rotation.z=.5;g.add(blade); // great blade arm
  g.add(box(2.6,3.4,.5,0x7c6a5a,-3.8,5,1.2)); // valve shield arm
  const wings=[];
  for(let i=0;i<4;i++){const pipe=cyl(.45,.45,5,0x8a7a6a,-1.8+i*1.2,9.5,-1.2);pipe.rotation.x=.5;g.add(pipe);wings.push(pipe);}
  g.userData.wings=wings;g.userData.core=core;
  return g;
}
