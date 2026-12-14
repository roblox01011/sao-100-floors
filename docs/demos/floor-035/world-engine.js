// Engine: renderer + aincrad-lighting pipeline + quality tiers + FPS.
import * as THREE from 'three';
import { createAincradCinemaPipeline } from '../floor-001/aincrad-lighting.js';
export function createEngine(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9fc4e8);
  scene.fog = new THREE.Fog(0xa8c4dc, 90, 340);
  const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 900);
  // Act IV noon ~5600K key light + hemisphere fill; steel underside shade from above
  const sun = new THREE.DirectionalLight(0xfff2dd, 2.6);
  sun.position.set(60, 110, 30); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -160; sun.shadow.camera.right = 160;
  sun.shadow.camera.top = 160; sun.shadow.camera.bottom = -160;
  scene.add(sun, new THREE.HemisphereLight(0xbdd8f2, 0x5a6a4a, 0.85));
  let pipeline = null;
  try { pipeline = createAincradCinemaPipeline(renderer, camera); } catch (e) { pipeline = null; }
  const quality = { tier: 'balanced' };
  function setQuality(tier) {
    quality.tier = tier;
    const dpr = tier === 'cinema' ? Math.min(devicePixelRatio, 2) : tier === 'fast' ? 1 : Math.min(devicePixelRatio, 1.5);
    renderer.setPixelRatio(dpr);
    sun.castShadow = tier !== 'fast';
    resize();
  }
  function resize() {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    if (pipeline && pipeline.setSize) pipeline.setSize(innerWidth, innerHeight);
  }
  addEventListener('resize', resize); resize(); setQuality('balanced');
  let frames = 0, fps = 0, last = performance.now();
  function render() {
    if (pipeline && pipeline.render) pipeline.render(scene, camera);
    else renderer.render(scene, camera);
    frames++; const now = performance.now();
    if (now - last >= 1000) { fps = frames; frames = 0; last = now; }
  }
  return { renderer, scene, camera, sun, render, setQuality, getFps: () => fps, quality };
}
