import * as THREE from 'three';
import { ZONES,NPCS,QUESTS,MONSTERS,SKILL } from './world-data.js';
import { buildWorld,npcMarker } from './world-assets.js';
import { createEngine } from './world-engine.js';
import { WorldAudio } from './world-audio.js';
import { loadSmartGlb } from '../floor-001/glb-rig-loader.js';
const $=id=>document.getElementById(id);
const save=JSON.parse(localStorage.getItem('sao_f017_save')||'{"flags":["flag_f016_water_ledger_to_f017"],"col":1200,"done":[]}');
const persist=()=>localStorage.setItem('sao_f017_save',JSON.stringify(save));
const {scene,camera,render}=createEngine($('world-canvas'));const {steam}=buildWorld(scene);const audio=new WorldAudio();
const player=new THREE.Mesh(new THREE.CapsuleGeometry(.35,1,4,10),new THREE.MeshStandardMaterial({color:0x22304a,roughness:.6}));player.position.set(0,1,10);player.castShadow=true;scene.add(player);
loadSmartGlb('player_swordsman.glb',{targetHeight:1.72,role:'player'}).then(m=>{const obj=m&&(m.group||m.scene||m);if(obj&&obj.isObject3D){obj.position.copy(player.position);scene.add(obj);player.visible=false;window.__playerModel=obj}}).catch(()=>{});
const npcs=NPCS.map(n=>{const m=npcMarker(n.color);m.position.set(n.pos[0],1,n.pos[2]);scene.add(m);return{...n,mesh:m}});
const mobs=MONSTERS.map(m=>{const mesh=new THREE.Mesh(new THREE.ConeGeometry(.8,1.6,7),new THREE.MeshStandardMaterial({color:0x5d3a2f,roughness:.9}));mesh.position.set(m.pos[0],.8,m.pos[1]);mesh.castShadow=true;scene.add(mesh);return{...m,mesh,max:m.hp}});
let yaw=0,pitch=.35,keys={},questIdx=save.done.length,hp=5470;
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key===' ')attack();if(e.key.toLowerCase()==='e')interact();if(e.key.toLowerCase()==='v')camera.position.y=camera.position.y>30?9:55});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let drag=null;addEventListener('pointerdown',e=>drag=[e.clientX,e.clientY]);addEventListener('pointerup',()=>drag=null);
addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.005;pitch=Math.max(.05,Math.min(1.2,pitch+(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY]});
function toast(t){$('toast').textContent=t;$('toast').style.opacity=1;setTimeout(()=>$('toast').style.opacity=0,4200)}
function questText(){const q=QUESTS[questIdx];$('quest').innerHTML=q?`任務：${q.title}<br>${q.desc}<br>找 ${q.npc} 按 E`:'任務鏈完成：flag_f017_echo_ledger_to_f018 已送往18層結繩驛。前往回音塔 Boss 廳！';$('hud').textContent=`HP ${hp}　Col ${save.col}　Flags ${save.flags.length}`}
function interact(){audio.start();const n=npcs.find(n=>player.position.distanceTo(n.mesh.position)<4);if(!n){toast('附近沒有 NPC');return}
 const q=QUESTS[questIdx];if(q&&q.npc===n.name){save.done.push(q.id);save.flags.push(q.flag);save.col+=q.reward;questIdx++;if(questIdx>=QUESTS.length&&!save.flags.includes('flag_f017_echo_ledger_to_f018'))save.flags.push('flag_f017_echo_ledger_to_f018');persist();toast(`完成《${q.title}》+${q.reward} Col，寫入 ${q.flag}`)}
 else toast(`${n.name}：${n.lines[Math.floor(Math.random()*n.lines.length)]}（${n.boundary}）`);questText()}
let attacking=false;function attack(){if(attacking)return;attacking=true;audio.start();
 SKILL.hits.forEach(h=>setTimeout(()=>{audio.hit();const m=mobs.find(m=>m.hp>0&&player.position.distanceTo(m.mesh.position)<4.5);if(m){m.hp-=Math.round(420*h.damage_mult);toast(`${SKILL.name} ${h.damage_type} 命中 ${m.name} HP ${Math.max(0,m.hp)}/${m.max}`);if(m.hp<=0){m.mesh.visible=false;save.col+=m.col;persist();toast(`擊破 ${m.name} +${m.col} Col`);questText()}}},SKILL.pre_motion_ms+h.at_ms));
 setTimeout(()=>attacking=false,SKILL.pre_motion_ms+SKILL.post_motion_delay_ms)}
$('btn-attack').onclick=attack;$('btn-talk').onclick=interact;
let last=performance.now(),fpsT=0,frames=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;frames++;fpsT+=dt;if(fpsT>1){$('fps').textContent=Math.round(frames/fpsT)+' fps';frames=0;fpsT=0}
 const sp=(keys['shift']?14:7)*dt,f=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),r=new THREE.Vector3(-f.z,0,f.x);
 if(keys['w'])player.position.addScaledVector(f,sp);if(keys['s'])player.position.addScaledVector(f,-sp);if(keys['a'])player.position.addScaledVector(r,-sp);if(keys['d'])player.position.addScaledVector(r,sp);
 player.position.x=Math.max(-140,Math.min(140,player.position.x));player.position.z=Math.max(-140,Math.min(140,player.position.z));
 if(window.__playerModel)window.__playerModel.position.copy(player.position).y=0;
 const camH=camera.position.y>30?55:9;camera.position.set(player.position.x+Math.sin(yaw)*16*Math.cos(pitch),camH,player.position.z+Math.cos(yaw)*16*Math.cos(pitch));camera.lookAt(player.position.x,2,player.position.z);
 steam.rotation.y+=dt*.01;mobs.forEach((m,i)=>{if(m.hp>0)m.mesh.position.y=.8+Math.sin(now/400+i)*.08});render()}
questText();requestAnimationFrame(loop);
