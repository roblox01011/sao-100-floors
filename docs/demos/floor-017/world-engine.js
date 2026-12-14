import * as THREE from 'three';
import { createAincradCinemaPipeline } from '../floor-001/aincrad-lighting.js';
export function createEngine(canvas){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x9db4c0);scene.fog=new THREE.FogExp2(0xb8c4c6,.0045);
 const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,600);camera.position.set(0,9,22);
 // environment.yaml: noon 5800K warm sun, sunset 2700K, steam shadow 6500K ambient
 const sun=new THREE.DirectionalLight(0xfff1dd,2.6);sun.position.set(60,90,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;scene.add(sun);
 scene.add(new THREE.HemisphereLight(0xdfeaf2,0x2e2620,.85));
 let pipeline=null;try{pipeline=createAincradCinemaPipeline(renderer,camera)}catch(e){console.warn('lighting pipeline fallback',e)}
 function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}addEventListener('resize',resize);resize();
 return {renderer,scene,camera,sun,pipeline,render(){if(pipeline&&pipeline.render)pipeline.render();else renderer.render(scene,camera)}};
}
