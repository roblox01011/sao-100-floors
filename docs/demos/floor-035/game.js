// Floor 35 playable logic: movement, NPC dialogue, quest chain, Drunk Ape combat,
// one-minute forest warp, save flags (localStorage, save-schema compatible keys).
import * as THREE from 'three';
import { FLOOR35, hpMax } from './world-data.js';
import { buildWorld, makeFigure, makeDrunkApe } from './world-assets.js';
import { createEngine } from './world-engine.js';
import { Floor35Audio } from './world-audio.js';
import { loadSmartGlb } from '../floor-001/glb-rig-loader.js';

const lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'zh';
const T = (zh, en) => lang === 'en' ? en : zh;
const saveKey = 'sao_floor035_save';
const save = JSON.parse(localStorage.getItem(saveKey) || '{"flags":{},"col":8500,"level":50}');
const persist = () => localStorage.setItem(saveKey, JSON.stringify(save));

export function startGame(canvas, ui) {
  const eng = createEngine(canvas);
  const { scene, camera } = eng;
  buildWorld(scene);
  const audio = new Floor35Audio();
  const player = makeFigure(0x2a2a3a); player.position.set(0, 0, 14); scene.add(player);
  // Shared GLB rig (zero duplicate binaries): swap in F001 player model if it loads.
  loadSmartGlb('player_swordsman.glb', { targetHeight: 1.72, role: 'player' })
    .then(m => { const obj = m && (m.group || m.scene || m); if (obj && obj.isObject3D) { player.clear(); player.add(obj); } }).catch(() => {});
  const npcs = FLOOR35.npcs.map(n => {
    const f = makeFigure(n.color); f.position.set(n.pos[0], 0, n.pos[2]); scene.add(f);
    return { ...n, fig: f, line: 0 };
  });
  const ape = makeDrunkApe(); ape.position.set(6, 0, -95); scene.add(ape);
  let apeHp = 100, playerHp = hpMax(save.level), questStep = save.flags.flag_f035_map_sharing_learned ? 3 : 0;
  let warpTimer = 60, warpWarned = false, yaw = Math.PI, pitch = 0.32, dist = 13, keys = {};
  addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; if (e.key.toLowerCase() === 'e') interact(); if (e.key.toLowerCase() === 'f') attack(); if (e.key.toLowerCase() === 'v') dist = dist > 20 ? 13 : 46; });
  addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
  let drag = null;
  canvas.addEventListener('pointerdown', e => drag = [e.clientX, e.clientY]);
  addEventListener('pointerup', () => drag = null);
  addEventListener('pointermove', e => { if (!drag) return; yaw -= (e.clientX - drag[0]) * 0.005; pitch = Math.max(0.05, Math.min(1.2, pitch + (e.clientY - drag[1]) * 0.004)); drag = [e.clientX, e.clientY]; });
  // touch joystick (simple halves)
  canvas.addEventListener('touchmove', e => { const t = e.touches[0]; keys['w'] = t.clientY < innerHeight * 0.6; }, { passive: true });
  canvas.addEventListener('touchend', () => keys['w'] = false);
  const say = msg => { ui.dialogue.textContent = msg; };
  const questText = () => {
    const q = FLOOR35.quests[0];
    ui.quest.textContent = questStep >= 3
      ? T('任務完成：《地圖只有一張》✓ 前往迷宮塔挑戰巴魯加（boss.html）', 'Quest complete: Only One Map ✓ Head to the labyrinth tower for Baruga (boss.html)')
      : `${lang === 'en' ? q.en : q.zh} ${questStep + 1}/3：${(lang === 'en' ? q.stepsEn : q.stepsZh)[questStep]}`;
  };
  function interact() {
    audio.ensure();
    const near = npcs.find(n => player.position.distanceTo(n.fig.position) < 4.5);
    if (!near) { say(T('附近沒有人。靠近 NPC 按 E 對話。', 'No one nearby. Approach an NPC and press E.')); return; }
    const lines = lang === 'en' ? near.linesEn : near.linesZh;
    say(`${lang === 'en' ? near.en : near.zh}：「${lines[near.line++ % lines.length]}」`);
    if (near.id.includes('jeff') && questStep === 0) {
      questStep = 1; save.flags.flag_f035_forest_map_registered = true; persist(); questText();
      say(T('老傑夫：「登記好了。地圖持有人倒下，備份接手——記住。」', 'Jeff: "Registered. If the holder falls, the backup takes over — remember."'));
    }
  }
  function attack() {
    audio.ensure();
    if (player.position.distanceTo(ape.position) > 5) { say(T('太遠了。靠近醉狂猿人按 F 攻擊。', 'Too far. Get close to the Drunk Ape and press F.')); return; }
    apeHp -= 34; audio.hit();
    say(T(`短劍劍技命中！醉狂猿人 HP ${Math.max(0, apeHp)}%`, `Dagger skill hit! Drunk Ape HP ${Math.max(0, apeHp)}%`));
    if (apeHp <= 0) {
      ape.visible = false; save.col += 850; persist(); audio.questDone();
      if (questStep === 2) {
        questStep = 3; save.flags.flag_f035_map_sharing_learned = true; persist(); questText();
        say(T('醉狂猿人化作多邊形消散。隊伍帶著地圖回到了密歇——任務完成！+850 Col', 'The Drunk Ape shatters into polygons. The party returns to Mishe with the map — quest complete! +850 Col'));
      }
    }
  }
  questText();
  say(T('歡迎來到密歇。WASD 移動、拖曳視角、Shift 疾跑、E 對話、F 攻擊、V 俯瞰。', 'Welcome to Mishe. WASD move, drag camera, Shift sprint, E talk, F attack, V overview.'));
  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const speed = (keys['shift'] ? 13 : 7) * dt;
    const fwd = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    if (keys['w']) player.position.addScaledVector(fwd, speed);
    if (keys['s']) player.position.addScaledVector(fwd, -speed);
    if (keys['a']) player.position.addScaledVector(right, -speed);
    if (keys['d']) player.position.addScaledVector(right, speed);
    player.position.x = Math.max(-150, Math.min(150, player.position.x));
    player.position.z = Math.max(-220, Math.min(40, player.position.z));
    player.rotation.y = yaw + Math.PI;
    // forest warp cycle (canon one minute)
    const inForest = player.position.z < -60;
    if (inForest) {
      if (questStep === 1) { questStep = 2; questText(); }
      warpTimer -= dt;
      if (warpTimer <= 3 && !warpWarned) { warpWarned = true; audio.warpTelegraph(); say(T('樹根摩擦聲——換位將至！', 'Roots creak — warp incoming!')); }
      if (warpTimer <= 0) {
        warpTimer = 60; warpWarned = false;
        player.position.x += (Math.random() - 0.5) * 36;
        say(T('連結重組！你被洗到另一區。地圖顯示的是「曾到過」，不是「通向哪」。', 'Links reconfigured! You are shuffled to another section.'));
      }
    }
    if (player.position.distanceTo(new THREE.Vector3(-25, 0, -150)) < 16 && !save.flags.flag_f035_giant_fir_visited) {
      save.flags.flag_f035_giant_fir_visited = true; persist();
      say(T('巨型樅樹。聖誕夜，背教者尼可拉斯在此出現（活動 Boss，非守層 Boss）。', 'The giant fir. On Christmas night, Nicholas The Renegade appears here (event boss, not floor boss).'));
    }
    // ape AI: approach player in forest
    if (ape.visible && player.position.distanceTo(ape.position) < 26) {
      const dir = player.position.clone().sub(ape.position).setY(0).normalize();
      ape.position.addScaledVector(dir, dt * 2.6); ape.rotation.y = Math.atan2(dir.x, dir.z);
    }
    camera.position.set(
      player.position.x + Math.sin(yaw) * Math.cos(pitch) * dist,
      player.position.y + Math.sin(pitch) * dist + 2,
      player.position.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(player.position.x, 2, player.position.z);
    ui.hud.textContent = `Lv.${save.level} HP ${playerHp}/${hpMax(save.level)} · ${save.col} Col · ${inForest ? T('迷路森林 換位', 'Forest warp') + ' ' + Math.ceil(warpTimer) + 's' : T('密歇（安全圈）', 'Mishe (safe zone)')} · FPS ${eng.getFps()}`;
    eng.render();
  })();
  return { eng, save };
}
