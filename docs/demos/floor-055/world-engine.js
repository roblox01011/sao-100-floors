// Renderer + Aincrad cinema lighting pipeline (floor-001) + quality tiers + FPS.
import * as THREE from 'three';
import { createAincradCinemaPipeline } from '../floor-001/aincrad-lighting.js';

export class WorldEngine {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xbfe0f2);
    this.scene.fog = new THREE.Fog(0xc8d4e2, 70, 240); // cold wind / canyon dust visibility
    this.camera = new THREE.PerspectiveCamera(58, 1, 0.1, 600);
    // 5600K noon key light (environment.yaml) + sky fill
    const sun = new THREE.DirectionalLight(0xfff2dd, 2.6);
    sun.position.set(60, 90, 30); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -70; sun.shadow.camera.right = 70;
    sun.shadow.camera.top = 70; sun.shadow.camera.bottom = -70;
    this.scene.add(sun); this.sun = sun;
    this.scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x7a9a5a, 0.85));
    try { this.pipeline = createAincradCinemaPipeline(this.renderer, this.camera); }
    catch { this.pipeline = null; }
    this.quality = 'balanced'; this.fps = 0; this._frames = 0; this._fpsT = performance.now();
    this.resize(); addEventListener('resize', () => this.resize());
  }
  resize() {
    const w = innerWidth, h = innerHeight;
    const dpr = this.quality === 'cinema' ? Math.min(devicePixelRatio, 2)
      : this.quality === 'balanced' ? Math.min(devicePixelRatio, 1.5) : 1;
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }
  setQuality(q) { // cinema / balanced(60fps) / eco
    this.quality = q;
    this.renderer.shadowMap.enabled = q !== 'eco';
    this.sun.castShadow = q !== 'eco';
    this.sun.shadow.mapSize.set(q === 'cinema' ? 2048 : 1024, q === 'cinema' ? 2048 : 1024);
    if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; }
    this.resize();
  }
  render() {
    if (this.pipeline && this.quality !== 'eco') this.pipeline.render(this.scene);
    else this.renderer.render(this.scene, this.camera);
    this._frames++;
    const now = performance.now();
    if (now - this._fpsT >= 500) { this.fps = Math.round(this._frames * 1000 / (now - this._fpsT)); this._frames = 0; this._fpsT = now; }
  }
}
