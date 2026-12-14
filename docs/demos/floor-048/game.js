/**
* Floor 048 game logic: HUD, NPC dialogue (persona/boundaries), 5 quest state
* machines (flag_rules from quests/*.md), sword-skill combat (sword-skills.json
* frame data), economy/shop (water-schedule pricing), save-schema v1.0.
* AI-assisted (AI 輔助), curator @roblox01011.
*/
import { WorldEngine} from './world-engine.js';
import { WorldAudio} from './world-audio.js';
import { FLOOR, NPCS, QUESTS, SKILLS, SHOP, priceFor, nodePos, CROSS_FLOOR, loadSave, persistSave, t, LANG} from './world-data.js';

const $ = (id) => document.getElementById(id);
export class Game {
constructor(vfx) {
this.vfx = vfx;
this.save = loadSave();
this.audio = new WorldAudio();
this.engine = new WorldEngine($('world-canvas'), {
onPeriod: (p) => { this.audio.bell(); this.toast(t(`水閘排程切換：${p.zh} — ${p.noteZh}`, `Water schedule: ${p.en} — ${p.noteEn} [original]`)); this.save.water_schedule_state.period = p.id; this._persist(); this._hud();},
onPlayerHit: (m) => this._playerHit(m),
onMonsterKilled: (m) => this._monsterKilled(m),
});
this.skillReadyAt = {}; this.postDelayUntil = 0; this.dialogue = null;
this._bindUi(); this._hud(); this._questPanel();
const reads = CROSS_FLOOR.reads.filter((f) => this.save.world_flags[f]);
if (reads.length) this.toast(t(`承接 47 層旗標：${reads.join('、')}`, `F047 flags carried: ${reads.join(', ')}`));
if (this.save.world_flags.flag_f048_boss_cleared)
this.toast(t('水已還回工匠街——49 層傳聞：長昏峽谷的燈籍濾片（僅伏筆）', 'Water restored — F049 rumor: lantern filters of the Long Dusk (seed only)'));
this.last = performance.now();
const loop = (now) => {
const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
this.engine.update(dt);
this._frameUi();
requestAnimationFrame(loop);
};
requestAnimationFrame(loop);
// test/debug handle (also used by headless verification)
window.__f048 = { game: this, engine: this.engine, save: this.save};
}
_persist() { persistSave(this.save);}
toast(msg) { this.vfx?.showSaoToast?.(msg); const el = $('toast'); if (el) { el.textContent = msg; el.classList.add('show'); clearTimeout(this._tt); this._tt = setTimeout(() => el.classList.remove('show'), 3600);}}
log(msg) { const el = $('log'); if (!el) return; const d = document.createElement('div'); d.textContent = msg; el.prepend(d); while (el.children.length > 6) el.lastChild.remove();}
_bindUi() {
addEventListener('keydown', (e) => {
if (e.code === 'KeyE') this._interact();
if (e.code === 'KeyQ') this._switch();
if (e.code === 'KeyH') this._useCrystal();
const skill = SKILLS.find((s) => 'Digit' + s.key === e.code);
if (skill) this._skill(skill);
});
$('btn-interact')?.addEventListener('click', () => this._interact());
$('btn-attack')?.addEventListener('click', () => this._skill(SKILLS[0]));
$('quality')?.addEventListener('change', (e) => this.engine.setQuality(e.target.value));
$('btn-audio')?.addEventListener('click', () => { this.audio.ensure(); this.toast(t('聲景開啟：水聲托著錘聲', 'Soundscape on: water carrying hammerbeats [original]'));});
$('btn-reset')?.addEventListener('click', () => { localStorage.removeItem('sao_save_v1'); location.reload();});
// touch joystick
const joy = $('joy'), knob = $('joy-knob');
if (joy) {
let id = null;
const move = (e) => {
const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2);
const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m;}
this.engine.joy = { x: dx, y: dy};
knob.style.transform = `translate(${dx * 34}px, ${dy * 34}px)`;
};
joy.addEventListener('pointerdown', (e) => { id = e.pointerId; joy.setPointerCapture(id); move(e);});
joy.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e);});
const end = () => { id = null; this.engine.joy = { x: 0, y: 0}; knob.style.transform = '';};
joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);
}
}
_frameUi() {
const near = this.engine.nearestInteractable();
const prompt = $('interact-prompt');
if (prompt) {
prompt.style.display = near &&!this.dialogue? 'block': 'none';
if (near) prompt.textContent = `E · ${near.label}`;
}
this._near = near;
const fps = $('fps'); if (fps) fps.textContent = `${this.engine.fps} FPS`;
const district = this.engine.districtAt(this.engine.playerPos);
this.audio.setDistrict(district, this.engine.period.id);
this.audio.setMode(district === 'balanced' && Math.hypot(this.engine.playerPos.x, this.engine.playerPos.z) < 40? 'town': 'field');
// goto quest steps auto-advance on arrival
for (const q of QUESTS) {
const st = this.save.quest_stage_branch[q.id];
if (!st || st.state!== 'in_progress') continue;
const step = q.steps[st.step];
if (step?.kind === 'goto') {
const [x, z] = nodePos(step.node);
if (Math.hypot(this.engine.playerPos.x - x, this.engine.playerPos.z - z) < 16) this._advanceQuest(q);
}
}
}
_hud() {
const p = this.save.player, period = this.engine.period;
$('hud-name').textContent = `${p.handle} · Lv${p.level}`;
$('hud-hp').style.width = `${Math.max(0, p.hp / p.hp_max * 100)}%`;
$('hud-hp-text').textContent = `${Math.ceil(p.hp)} / ${p.hp_max}`;
$('hud-col').textContent = `${p.col.toLocaleString()} Col`;
$('hud-crystal').textContent = `◆ ${this.save.inventory.crystals.healing || 0}`;
$('hud-period').textContent = t(`${period.zh}（${period.noteZh}）`, `${period.en} (${period.noteEn})`);
$('hud-flags').textContent = Object.keys(this.save.world_flags).filter((f) => this.save.world_flags[f]).length + t(' 面世界旗標', ' world flags');
}
_questState(q) { return this.save.quest_stage_branch[q.id] || { state: 'available', step: 0, kills: 0};}
_questPanel() {
const el = $('quest-list'); if (!el) return;
el.innerHTML = QUESTS.map((q) => {
const st = this._questState(q);
const locked = q.requires && this._questState(QUESTS.find((x) => x.id === q.requires)).state!== 'complete';
let detail = '';
if (st.state === 'complete') detail = t('✓ 完成', '✓ Complete');
else if (locked) detail = t('（需先完成《南北水輪之爭》）', '(finish the water dispute first)');
else if (st.state === 'in_progress') {
const step = q.steps[st.step];
detail = step? t(step.zh, step.en) + (step.kind === 'kill'? ` (${st.kills || 0}/${step.count})`: ''): '';
} else detail = t(`找 ${NPCS.find((n) => n.id === q.giver).nameZh} 接取 · ${q.rewardCol} Col`, `See ${q.giver} · ${q.rewardCol} Col`);
return `<div class="quest ${st.state}"><b>${t(q.zh, q.en)}</b><span>${detail}</span></div>`;
}).join('');
}
_interact() {
this.audio.ensure();
const near = this._near || this.engine.nearestInteractable();
if (!near) return;
if (near.kind === 'npc') this._talk(near.npc);
else if (near.kind === 'bossGate') {
const main = QUESTS.find((q) => q.id === 'quest-f048-open-the-sluice');
const st = this._questState(main);
if (st.state === 'in_progress' && main.steps[st.step]?.kind === 'boss') { this._persist(); location.href = 'boss.html' + (LANG === 'en'? '?lang=en': '');}
else this.toast(t('青銅門後是水閘騎士・加拉特。先接主線《開閘》並借到水，門才會開。', 'Galat waits beyond [original]. Take the main quest and borrow the water first.'));
} else if (near.kind === 'gate47') {
this.toast(t('傳送門：下行承接 47 層巨森水道戰術；上行 49 層僅傳聞伏筆——長昏峽谷與燈籍濾片，內容留給該層層主。雲帆商隊走廊通往 50 層阿爾格特。',
'Gate: down to F047 giant-forest waterways; up to F049 is rumor only — Long Dusk canyon, lantern filters. The Yunfan corridor leads to F050 Algade.'));
} else if (near.kind === 'firstSluice') {
this.toast(t('第一水閘：閘門與城內水閘、迷宮塔水道同源。', 'First Sluice [original]: same system as the town gates and tower waterways.'));
}
}
_talk(npc) {
this.dialogue = npc;
const box = $('dialogue'); box.style.display = 'block';
$('dlg-name').textContent = `${t(npc.nameZh, npc.nameEn)} · ${t(npc.roleZh, npc.roleEn)}`;
$('dlg-persona').textContent = t(`人格：${npc.persona}｜邊界：${npc.boundaries.join('；')}`, `Persona/boundaries: ${npc.persona}`);
const quest = QUESTS.find((q) => q.giver === npc.id && this._questState(q).state === 'available'
&&!(q.requires && this._questState(QUESTS.find((x) => x.id === q.requires)).state!== 'complete'));
const active = QUESTS.find((q) => {
const st = this._questState(q);
return st.state === 'in_progress' && q.steps[st.step]?.npc === npc.id;
});
const line = npc.lines[Math.floor(Math.random() * npc.lines.length)];
$('dlg-text').textContent = t(line.zh, line.en);
const actions = $('dlg-actions'); actions.innerHTML = '';
const btn = (label, fn) => { const b = document.createElement('button'); b.textContent = label; b.onclick = fn; actions.appendChild(b);};
if (quest) btn(t(`接取《${quest.zh}》`, `Accept "${quest.en}"`), () => {
this.save.quest_stage_branch[quest.id] = { state: 'in_progress', step: 0, kills: 0};
this._persist(); this._questPanel(); this.audio.chime();
this.toast(t(`已接取《${quest.zh}》`, `Quest accepted: ${quest.en}`));
this._closeDialogue();
});
if (active) {
const st = this._questState(active), step = active.steps[st.step];
if (step.kind === 'branch') for (const c of step.choices)
btn(t(c.zh, c.en), () => { for (const f of c.flags) this.save.world_flags[f] = true; this._advanceQuest(active); this._closeDialogue();});
else if (step.kind === 'talk') btn(t('（繼續）', '(Continue)'), () => { this._advanceQuest(active); this._closeDialogue();});
}
if (npc.id === 'hanna' || npc.id === 'ashley' || npc.id === 'lisbeth')
btn(t('看商店（水量排程價格）', 'Shop (water-schedule prices)'), () => this._shop(npc));
btn(t('離開', 'Leave'), () => this._closeDialogue());
}
_closeDialogue() { this.dialogue = null; $('dialogue').style.display = 'none'; $('shop').style.display = 'none';}
_shop(npc) {
const district = npc.id === 'ashley'? 'north': 'south';
const items = SHOP.filter((i) => i.district === district || i.district === 'balanced');
const el = $('shop'); el.style.display = 'block';
el.innerHTML = `<h3>${t('商店', 'Shop')} · ${t(this.engine.period.zh, this.engine.period.en)}</h3>` + items.map((i) => {
const price = priceFor(i, this.engine.period);
return `<div class="shop-row"><span>${t(i.zh, i.en)}${i.canon? '': ''}</span><button data-buy="${i.id}">${price.toLocaleString()} Col</button></div>`;
}).join('') + `<p class="note">${t('優先供水區價格 -10%，非優先 +15%（Act V 經濟帶內）；莉茲貝特購屋 300 萬 Col 為正典物價天花板錨。', 'Priority district -10%, other +15% (within Act V band) [original]; Lisbeth\u2019s 3,000,000 Col house is the canon price ceiling.')}</p>`;
el.querySelectorAll('[data-buy]').forEach((b) => b.onclick = () => {
const item = SHOP.find((i) => i.id === b.dataset.buy);
const price = priceFor(item, this.engine.period);
if (this.save.player.col < price) { this.toast(t('Col 不足', 'Not enough Col')); return;}
this.save.player.col -= price;
if (item.id === 'heal_crystal') this.save.inventory.crystals.healing = (this.save.inventory.crystals.healing || 0) + 1;
else if (item.id === 'inn') this.save.player.hp = this.save.player.hp_max;
else this.save.inventory.items.push({ item_id: item.id, name: t(item.zh, item.en)});
this._persist(); this._hud(); this.audio.chime();
this.log(t(`購入 ${item.zh}（-${price} Col）`, `Bought ${item.en} (-${price} Col)`));
});
}
_advanceQuest(q) {
const st = this._questState(q);
st.step++; st.kills = 0;
if (st.step >= q.steps.length) {
st.state = 'complete';
this.save.player.col += q.rewardCol;
this.save.player.exp += Math.round(FLOOR.expToNext * (q.id.includes('open-the-sluice')? 0.04: 0.02));
this.audio.chime();
this.toast(t(`《${q.zh}》完成！+${q.rewardCol} Col`, `"${q.en}" complete! +${q.rewardCol} Col`));
this.log(t(`任務完成《${q.zh}》`, `Quest complete: ${q.en}`));
}
this.save.quest_stage_branch[q.id] = st;
this._persist(); this._hud(); this._questPanel();
}
_monsterKilled(m) {
this.audio.shatter();
const col = m.def.col;
this.save.player.col += col;
this.save.inventory.items.push({ item_id: `drop-${m.def.id}`, name: t(m.def.dropZh, m.def.dropEn)});
this.log(t(`擊破 ${m.def.zh}，+${col} Col，掉落 ${m.def.dropZh}`, `Defeated ${m.def.en}, +${col} Col, drop ${m.def.dropEn}`));
for (const q of QUESTS) {
const st = this._questState(q);
if (st.state!== 'in_progress') continue;
const step = q.steps[st.step];
if (step?.kind === 'kill' && step.mob === m.def.id) {
st.kills = (st.kills || 0) + 1;
this.save.quest_stage_branch[q.id] = st;
if (st.kills >= step.count) this._advanceQuest(q); else this._questPanel();
}
}
this._persist(); this._hud();
}
_playerHit(m) {
const dmg = Math.round(FLOOR.hpMax * m.def.atkPct * (0.8 + Math.random() * 0.4));
this.save.player.hp = Math.max(1, this.save.player.hp - dmg); // demo: no permadeath
this.audio.hit(); this._hud();
this.log(t(`${m.def.zh} 命中 -${dmg} HP`, `${m.def.en} hits for ${dmg}`));
}
_skill(skill) {
this.audio.ensure();
const now = performance.now();
if (now < this.postDelayUntil) return; // post-delay 硬直 (sword-skills.json)
this.postDelayUntil = now + skill.preMs + skill.postMs;
this.engine.attackAnim = 0.45;
const target = this.engine.nearestMonster();
setTimeout(() => {
if (!target || target.dead) { this.log(t(`${skill.zh} 揮空`, `${skill.en} misses`)); return;}
const base = 1450; // demo calibration vs monster HP; multipliers from sword-skills.json
let total = 0;
for (const mult of skill.hits) total += Math.round(base * mult * (0.9 + Math.random() * 0.2));
this.audio.hit();
this.log(t(`${skill.zh}（${skill.hits.length} 連）→ ${target.def.zh} -${total}`, `${skill.en} (${skill.hits.length} hits) → ${target.def.en} -${total}`));
this.engine.damageMonster(target, total);
}, skill.preMs);
}
_switch() { // Q: Switch with ally — brief aggro relief + heal tick (canon Switch rule)
this.audio.chime();
this.save.player.hp = Math.min(this.save.player.hp_max, this.save.player.hp + Math.round(FLOOR.hpMax * 0.04));
for (const m of this.engine.monsters) if (!m.dead) m.atkT = Math.max(m.atkT, 2.2);
this.toast(t('Switch！隊友接手仇恨，回復少量 HP', 'Switch! Ally takes aggro, small heal'));
this._hud(); this._persist();
}
_useCrystal() {
const c = this.save.inventory.crystals;
if (!c.healing) { this.toast(t('沒有回復結晶', 'No healing crystals')); return;}
c.healing--;
this.save.player.hp = Math.min(this.save.player.hp_max, this.save.player.hp + Math.round(FLOOR.hpMax * 0.35));
this.audio.chime(); this._hud(); this._persist();
}
}
