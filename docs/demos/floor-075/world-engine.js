// Engine: renderer + Aincrad cinema lighting (shared) + controls + quality tiers + FPS.
import * as THREE from 'three';
import { createAincradCinemaPipeline } from '../floor-001/aincrad-lighting.js';
import { buildWorld, makeFigure } from './world-assets.js';
import { loadSmartGlb } from '../floor-001/glb-rig-loader.js';
export class WorldEngine{
  constructor(canvas,F){
    this.F=F; this.keys={}; this.yaw=0; this.pitch=-.32; this.overview=false; this.paused=false;
    this.renderer=new THREE.WebGLRenderer({canvas,antialias:true});
    this.renderer.shadowMap.enabled=true; this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    this.renderer.toneMapping=THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure=1.05;
    this.scene=new THREE.Scene(); this.camera=new THREE.PerspectiveCamera(58,1,.1,900);
    const sun=new THREE.DirectionalLight(F.sunColor,F.sunIntensity); sun.position.set(80,120,40); sun.castShadow=true;
    sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-160;sun.shadow.camera.right=160;sun.shadow.camera.top=160;sun.shadow.camera.bottom=-160;
    this.scene.add(sun); this.scene.add(new THREE.HemisphereLight(F.sky,0x3a332a,.85));
    const built=buildWorld(this.scene,F); this.colliders=built.colliders;
    this.player=makeFigure(0x2b4c7e); this.player.position.set(0,0,16); this.scene.add(this.player);
    loadSmartGlb('player_swordsman.glb',{targetHeight:1.72,role:'player'}).then(m=>{ const o=m&&(m.group||m.scene); if(o&&o.isObject3D){ o.position.copy(this.player.position); this.scene.add(o); this.player.visible=false; this.glb=o; } }).catch(()=>{});
    try{ this.pipeline=createAincradCinemaPipeline(this.renderer,this.camera); this.pipeline?.setMood(F.mood||'afternoon'); }catch{ this.pipeline=null; }
    this.quality=1; this.frames=0; this.fpsT=performance.now(); this.fps=60;
    this.bind(canvas); this.resize();
  }
  bind(canvas){
    addEventListener('resize',()=>this.resize());
    addEventListener('keydown',e=>{this.keys[e.code]=true; if(e.code==='KeyV')this.overview=!this.overview;});
    addEventListener('keyup',e=>this.keys[e.code]=false);
    let drag=null;
    canvas.addEventListener('pointerdown',e=>drag={x:e.clientX,y:e.clientY});
    addEventListener('pointerup',()=>drag=null);
    addEventListener('pointermove',e=>{ if(!drag)return; this.yaw-=(e.clientX-drag.x)*.005; this.pitch=Math.max(-1.1,Math.min(.4,this.pitch-(e.clientY-drag.y)*.004)); drag={x:e.clientX,y:e.clientY}; });
    this.joy={x:0,y:0};
    const joy=document.getElementById('joystick');
    if(joy){ let id=null; joy.addEventListener('pointerdown',e=>id=e.pointerId);
      joy.addEventListener('pointermove',e=>{ if(e.pointerId!==id)return; const r=joy.getBoundingClientRect();
        this.joy.x=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/40)); this.joy.y=Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/40)); });
      const end=()=>{id=null;this.joy={x:0,y:0};}; joy.addEventListener('pointerup',end); joy.addEventListener('pointercancel',end); }
  }
  resize(){ const w=innerWidth,h=innerHeight; this.renderer.setSize(w,h,false); this.camera.aspect=w/h; this.camera.updateProjectionMatrix(); this.applyQuality(); }
  applyQuality(){ const dpr=[Math.min(devicePixelRatio,2),Math.min(devicePixelRatio,1.5),1][this.quality]; this.renderer.setPixelRatio(dpr); this.usePipeline=this.quality===0&&!!this.pipeline; }
  setQuality(q){ this.quality=q; this.applyQuality(); }
  step(dt){
    if(this.paused)return;
    const sp=(this.keys.ShiftLeft||this.keys.ShiftRight)?17:8.5;
    let fx=(this.keys.KeyD?1:0)-(this.keys.KeyA?1:0)+this.joy.x;
    let fz=(this.keys.KeyS?1:0)-(this.keys.KeyW?1:0)+this.joy.y;
    const len=Math.hypot(fx,fz)||1; fx/=len; fz/=len;
    const sin=Math.sin(this.yaw),cos=Math.cos(this.yaw);
    const dx=(fx*cos-fz*sin)*sp*dt, dz=(-fx*sin-fz*cos)*sp*dt;
    const p=this.player.position; p.x+=dx; p.z+=dz;
    const rr=Math.hypot(p.x,p.z), max=this.F.radius-6; if(rr>max){p.x*=max/rr;p.z*=max/rr;}
    for(const c of this.colliders){ const ddx=p.x-c.x,ddz=p.z-c.z,d=Math.hypot(ddx,ddz),min=c.r+.7;
      if(d<min&&d>.001){p.x=c.x+ddx/d*min;p.z=c.z+ddz/d*min;} }
    if(fx||fz){ this.player.rotation.y=Math.atan2(dx,dz); }
    if(this.glb){ this.glb.position.copy(p); this.glb.rotation.y=this.player.rotation.y; }
    const dist=this.overview?95:15, height=this.overview?80:6.5;
    const cx=p.x-Math.sin(this.yaw)*Math.cos(this.pitch)*dist, cz=p.z-Math.cos(this.yaw)*Math.cos(this.pitch)*dist;
    this.camera.position.set(cx,height-Math.sin(this.pitch)*dist*.4,cz);
    this.camera.lookAt(p.x,2,p.z);
  }
  render(){
    if(this.usePipeline&&this.pipeline) this.pipeline.render(this.scene);
    else this.renderer.render(this.scene,this.camera);
    this.frames++; const now=performance.now();
    if(now-this.fpsT>500){ this.fps=Math.round(this.frames*1000/(now-this.fpsT)); this.frames=0; this.fpsT=now;
      const el=document.getElementById('fps'); if(el)el.textContent=this.fps+' FPS'; }
  }
}
