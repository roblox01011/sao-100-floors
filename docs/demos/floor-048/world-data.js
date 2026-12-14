/**
* SAO 100 Floors — Floor 048「琳達斯水車與工匠之街（Lindarth）」world data.
* All numbers/names come from floors/floor-048/ (README/boss.md/design-spec.yaml/
* environment.yaml/sword-skills.json/npcs/quests) — nothing invented here.
* Canon: Lindarth canal/waterwheels, Lisbeth's shop (south, 1 wheel), Ashley's
* shop (north, 2 wheels, ~3x), Hanna Heinemann, 3,000,000 Col house (2024-03).
* Original [本計畫原創]: water-schedule system, Tomas, Mira, sluice tower, boss Galat,
* all quests and every numeric spec. Demo map is a compressed playable scale of
* design-spec coordinates (origin = teleport plaza, x east, z south).
* AI-assisted (AI 輔助), human curator @roblox01011.
*/
export const LANG = new URLSearchParams(location.search).get('lang') === 'en'? 'en': 'zh';
export const t = (zh, en) => (LANG === 'en'? en: zh);

export const FLOOR = {
number: 48, nameZh: '琳達斯——水車與工匠之街', nameEn: 'Lindarth, Town of Waterwheels and Artisans',
diameterKm: 5.3, levelBand: [62, 66], playerLevel: 64, hpMax: 12221, // design-spec level_table Lv64
expToNext: 263399, raidSize: 36, steelVisibility: 0.35,
innNightCol: [900, 2200], innMedianCol: 1550, honingCol: 100, // honing 100 Col canon anchor
housingAnchorCol: 3000000, // 莉茲貝特購屋 300 萬 Col, do not change
baseCol: 151, // 30 * 1.035^(48-1)
renameNote: 'Lindas→Lindarth：計畫 INDEX 舊稱 Lindas，依原作正典改 Lindarth（リンダース）',
};

// environment.yaml
export const ENV = {
tempDay: 22.0, tempNight: 14.0, humidity: 62, windDir: 'NW', windSpeed: [1.5, 5.0],
weather: [{ state: 'clear', p: 0.60}, { state: 'light_rain', p: 0.25}, { state: 'canal_mist', p: 0.15}],
sunKelvinNoon: 5600, sunsetKelvin: 2900, skyCeilingM: 340, quenchPoolC: 41.0, forgeInteriorC: 34.0,
visibilityM: { clear: 800, canal_mist: 120, labyrinth: 60},
scents: ['運河河水', '南區木炭與熱鋼', '北區羊毛皮革染料', '麵包坊與市集', '淬火場礦物蒸汽'],
soundscape: '運河流水與水車群吱呀合唱；南區鐵錘、北區織機、教堂整點鐘聲',
};
// water_schedule_system: 晨水 north / 午水 south / 暮水 balanced
export const WATER_PERIODS = [
{ id: 'morning', zh: '晨水', en: 'Morning Water', priority: 'north', noteZh: '北區織機全速，南區風箱半速', noteEn: 'North looms full speed, south bellows half'},
{ id: 'noon', zh: '午水', en: 'Noon Water', priority: 'south', noteZh: '南區鍛造全速，訂劍的最佳時段', noteEn: 'South forges full speed — best time to order a sword'},
{ id: 'dusk', zh: '暮水', en: 'Dusk Water', priority: 'balanced', noteZh: '南北均衡，市集最熱鬧', noteEn: 'Balanced flow, market at its busiest'},
];

// design-spec map nodes, compressed ~1:4 for a playable demo (relative layout kept)
export const NODES = [
{ id: 'teleport_plaza', zh: '傳送門廣場／中央教堂', en: 'Teleport Plaza / Central Church', pos: [0, 0], tag: 'safe_zone'},
{ id: 'lisbeth_shop', zh: '莉茲貝特武器店（南區・一座水車）', en: "Lisbeth's Smith Shop (south, 1 wheel)", pos: [-35, 65], tag: 'safe_zone'},
{ id: 'ashley_shop', zh: 'Ashley 裁縫店（北區・兩座水車）', en: "Ashley's Tailor Shop (north, 2 wheels)", pos: [40, -75], tag: 'safe_zone'},
{ id: 'sluice_office', zh: '水閘管理所', en: 'Sluice Office [original]', pos: [-105, -45], tag: 'safe_zone'},
{ id: 'caravan_station', zh: '商隊驛站', en: 'Caravan Station [original]', pos: [0, -165], tag: 'safe_zone'},
{ id: 'quench_yard', zh: '淬火場聚落', en: 'Quench Yard [original]', pos: [165, 165], tag: 'safe_zone'},
{ id: 'gentle_hills', zh: '緩丘草地／河灘', en: 'Gentle Hills / Riverbank', pos: [125, 135], tag: 'field'},
{ id: 'upstream_forest', zh: '上游水源林／第一水閘', en: 'Upstream Forest / First Sluice', pos: [-215, -215], tag: 'field'},
{ id: 'sluice_tower', zh: '水閘迷宮塔', en: 'Sluice Labyrinth Tower [original]', pos: [235, -235], tag: 'labyrinth'},
];
export const nodePos = (id) => NODES.find((n) => n.id === id).pos;

// npcs/*.md — persona/boundaries condensed faithfully; dialogue lines are
// demo lines in each persona's voice, not canon quotes.
export const NPCS = [
{ id: 'lisbeth', nameZh: '莉茲貝特', nameEn: 'Lisbeth', roleZh: '武器鍛造師／店主', roleEn: 'Weaponsmith / shop owner',
model: 'npc_blacksmith.glb', rigRole: 'npc_blacksmith', pos: [-33, 60], color: 0xe77aa2, canon: true,
persona: '爽朗直接，談武器品質時嚴肅專業；用鍛造術語比喻事情',
boundaries: ['不改寫《心之溫度》結局', '不販售或贈送 Crystallite Ingot、逐暗者', '價格只在 Act V 經濟帶內'],
lines: [
{ zh: '歡迎光臨。先說好——「隨便打一把就好」的客人，我可不接。武器是把命交出去的東西。', en: "Welcome. Fair warning — I don't take 'just make anything' orders. A weapon is something you trust your life to."},
{ zh: '這間附水車的房子？2024 年 1 月看中、3 月買下的，300 萬 Col。我從街邊攤一步步攢出來的，自己的地方。', en: 'This house with the waterwheel? Spotted it in Jan 2024, bought it in March — 3,000,000 Col, saved up from a street stall. My own place.'},
{ zh: '逐暗者的素材在 55 層西山，那是已經寫完的故事。你的劍，要用你的素材、你的時間來換——去找 Hanna 看訂單簿和水位表。', en: "Dark Repulser's material came from Floor 55's west mountain — that story's finished. Your sword takes your materials and your time. See Hanna for the order book and water chart."},
]},
{ id: 'hanna', nameZh: 'Hanna Heinemann', nameEn: 'Hanna Heinemann', roleZh: '武器店 NPC 店員', roleEn: 'Smith shop NPC clerk',
model: 'npc_argo.glb', rigRole: 'npc_argo', pos: [-38, 62], color: 0x9db8d2, canon: true,
persona: '禮貌、條理分明，報排程精確；口頭禪「先看水位表，再談訂單」',
boundaries: ['不戰鬥、不離開櫃檯職責', '不編造原作未描寫的背景'],
lines: [
{ zh: '先看水位表，再談訂單。南區午水全速——想訂劍，挑對時段比趕工重要。', en: 'Water chart first, orders second. The south runs full at noon water — timing beats rushing.'},
{ zh: '研磨保養 100 Col。誰的劍趕工、誰的劍等了午水，我都記在訂單簿裡。', en: 'Honing is 100 Col. Whose sword is rushed, whose waited for noon water — it is all in my order book.'},
]},
{ id: 'ashley', nameZh: 'Ashley', nameEn: 'Ashley', roleZh: '裁縫師／裁縫店店主', roleEn: 'Tailor / shop owner',
model: 'ally_rapier_fencer.glb', rigRole: 'ally', pos: [40, -70], color: 0x7a5fa0, canon: true,
persona: '從容優雅，用布料與剪裁比喻事情；拒絕客人時也保持微笑',
boundaries: ['原作未描寫的來歷不編造', '「隨便縫縫就好」者請出門'],
lines: [
{ zh: '北區兩座水車、店面約南區那間的三倍——不是炫耀，是訂單真的排到下個月。晨水時織機全速，你聽得出來。', en: 'Two waterwheels, a shop three times the south one — not showing off, orders really run a month out. Morning water, the looms sing.'},
{ zh: '黑龍皮那種高階素材，整個艾恩葛朗特只有我處理得來。量身要精確，像量水位一樣。', en: 'Black-dragon leather? I am the only one in Aincrad who can work it. Measuring must be exact — like reading a water gauge.'},
]},
{ id: 'tomas', nameZh: '托馬斯・閘門人', nameEn: 'Tomas the Sluicekeeper', roleZh: '水閘管理所管理人', roleEn: 'Sluice keeper [original]',
model: 'npc_blacksmith.glb', rigRole: 'npc_blacksmith', pos: [-103, -42], color: 0x5f7a6a, canon: false,
persona: '沉穩、句子短，愛用河與水位比喻；口頭禪「河就這麼寬」',
boundaries: ['塔內水道與城內水閘同源一事，主線後段才完整透露', '不輕易承諾，承諾了就寫進排程牌'],
lines: [
{ zh: '河就這麼寬。南北兩區幾百戶的生計，全在這張水位表上。爭之前，先看數字。', en: 'The river is only so wide. Hundreds of livelihoods hang on this chart. Look at the numbers before you argue.'},
{ zh: '我最怕的不是低水位，是人們恐慌中先搶水、後查因。上游第一水閘的舊紀錄，我整理得比誰都齊。', en: 'Low water does not scare me — panic does: grabbing water before checking why. My upstream records are the most complete in town.'},
]},
{ id: 'mira', nameZh: '米拉', nameEn: 'Mira', roleZh: '雲帆商隊聯絡人', roleEn: 'Yunfan Caravan contact [original]',
model: 'npc_argo.glb', rigRole: 'npc_argo', pos: [3, -160], color: 0xc98a3d, canon: false,
persona: '俐落、帶商隊行話；口頭禪「貨可以慢，不能少；人可以傷，不能死」',
boundaries: ['只到本層邊界交貨，不描寫 50 層內部', '記帳式好惡分明：為救人損貨與為貪快損貨區別對待'],
lines: [
{ zh: '貨可以慢，不能少；人可以傷，不能死。琳達斯鍛的劍、織的甲，要運到阿爾格特才變成前線補給。', en: "Cargo can be late, never short; people can be hurt, never dead. Lindarth's swords and armor become front-line supply only once they reach Algade."},
{ zh: '我最怕的不是野怪，是工匠街停工——水一停，整條工藝走廊都停。', en: 'Monsters do not scare me. The artisan street stopping does — when the water stops, the whole craft corridor stops.'},
]},
];

// quests/*.md state machines (flow/states/flags/rewards verbatim); steps are the
// playable demo reduction of each flow. Branch choices write the documented flags.
export const QUESTS = [
{ id: 'quest-f048-order-of-water-and-hammer', zh: '水聲與錘聲的訂單', en: 'An Order of Water and Hammer', giver: 'hanna', rewardCol: 3000,
flow: 'available -> accepted -> material_choice -> quench_branch(rushed|patient) -> delivery -> complete',
steps: [
{ kind: 'talk', npc: 'hanna', zh: '與 Hanna 對話，看訂單簿與水位表', en: 'Talk to Hanna; check the order book and water chart'},
{ kind: 'goto', node: 'quench_yard', zh: '到淬火場聚落取淬火鋼半成品', en: 'Fetch quench-steel stock at the Quench Yard [original]'},
{ kind: 'branch', npc: 'lisbeth', zh: '回莉茲貝特店決定淬火方式', en: 'Return to Lisbeth and choose the quench',
choices: [
{ zh: '趕工淬火（早一天，韌性打折）', en: 'Rushed quench (a day early, less tough)', flags: ['flag_f048_custom_sword_commissioned', 'flag_f048_sword_rushed_quench']},
{ zh: '耐心淬火（等午水，多敲一千錘）', en: 'Patient quench (wait for noon water, a thousand extra strikes)', flags: ['flag_f048_custom_sword_commissioned', 'flag_f048_sword_patient_quench']},
]},
]},
{ id: 'quest-f048-testimony-at-the-gate', zh: '傳送門前的證言', en: 'Testimony at the Gate', giver: 'tomas', rewardCol: 2500,
flow: 'available -> investigation -> testimony_compiled -> disposition(protected|shared|sold) -> complete',
steps: [
{ kind: 'goto', node: 'teleport_plaza', zh: '在傳送門廣場聽居民議論圈內事件餘波', en: 'Hear residents discuss the in-town incident aftermath at the plaza'},
{ kind: 'talk', npc: 'ashley', zh: '向 Ashley 查證當日北區所見', en: "Cross-check Ashley's account from the north district"},
{ kind: 'branch', npc: 'tomas', zh: '決定證言的處置（不改寫原作事件）', en: 'Decide the testimony disposition (canon event unchanged)',
choices: [
{ zh: '保護證人，封存證言', en: 'Protect the witness, seal it', flags: ['flag_f048_gate_testimony_protected']},
{ zh: '公開分享，平息謠言', en: 'Share it publicly to calm rumors', flags: ['flag_f048_gate_testimony_shared']},
{ zh: '賣給情報販子', en: 'Sell it to an info broker', flags: ['flag_f048_gate_rumor_sold']},
]},
]},
{ id: 'quest-f048-north-south-water', zh: '南北水輪之爭', en: 'The North–South Waterwheel Dispute', giver: 'tomas', rewardCol: 4500,
flow: 'available -> low_water_survey -> upstream_choice -> schedule_decision(balanced|south|north) -> complete',
steps: [
{ kind: 'talk', npc: 'tomas', zh: '在水閘管理所接下中立調查', en: 'Accept the neutral investigation at the Sluice Office'},
{ kind: 'kill', mob: 'waterway_eel', count: 3, zh: '到上游水源林清除堵閘的水道伏鰻（Lv63–65）×3', en: 'Clear 3 waterway eels (Lv63–65) blocking the upstream sluice'},
{ kind: 'branch', npc: 'tomas', zh: '回報並決定水量排程', en: 'Report back and set the water schedule',
choices: [
{ zh: '均衡排程', en: 'Balanced schedule', flags: ['flag_f048_water_schedule_balanced', 'flag_f048_upstream_sluice_cleared']},
{ zh: '南區優先（鍛造）', en: 'South priority (forging)', flags: ['flag_f048_water_priority_south', 'flag_f048_upstream_sluice_cleared']},
{ zh: '北區優先（織品）', en: 'North priority (textiles)', flags: ['flag_f048_water_priority_north', 'flag_f048_upstream_sluice_cleared']},
]},
]},
{ id: 'quest-f048-craft-corridor-caravan', zh: '工藝走廊的商隊', en: 'Caravan of the Craft Corridor', giver: 'mira', rewardCol: 5500,
flow: 'available -> loading -> escort_route -> ambush_or_offer -> delivery(intact|damaged) -> complete',
crossFloor: '雲帆商隊 F048↔F050（經 F049 長昏峽谷，flag_f049_ledger_published 決定擔保條款）',
steps: [
{ kind: 'talk', npc: 'mira', zh: '在商隊驛站點貨（逐箱敲三下聽聲音）', en: 'Check cargo with Mira (three knocks per crate)'},
{ kind: 'kill', mob: 'hill_longhorn_deer', count: 2, zh: '護送途中擊退緩丘長角鹿（Lv61–63）×2', en: 'Drive off 2 hill longhorn deer (Lv61–63) on the route'},
{ kind: 'branch', npc: 'mira', zh: '在本層北界交貨（不描寫 50 層內部）', en: 'Deliver at the north border (Floor 50 interior untouched)',
choices: [
{ zh: '貨物完整送達', en: 'Delivered intact', flags: ['flag_f048_caravan_delivered_intact', 'flag_f048_caravan_route_scouted']},
{ zh: '貨物受損但人平安', en: 'Damaged cargo, everyone safe', flags: ['flag_f048_caravan_delivered_damaged', 'flag_f048_caravan_route_scouted']},
]},
]},
{ id: 'quest-f048-open-the-sluice', zh: '開閘（主線）', en: 'Open the Sluice (main)', giver: 'tomas', rewardCol: 7750,
flow: 'available -> read_schedule -> borrow_water(compensate|labor|force) -> labyrinth_ascent -> boss_gate -> cleared -> water_restored',
requires: 'quest-f048-north-south-water',
steps: [
{ kind: 'talk', npc: 'tomas', zh: '讀水位表：借走工匠街半天的水——「打完之後，水還回得來嗎？」', en: 'Read the chart: borrow half a day of the town water — "Will it come back?"'},
{ kind: 'goto', node: 'sluice_tower', zh: '前往水閘迷宮塔塔頂青銅門', en: 'Reach the bronze gate of the Sluice Labyrinth Tower [original]'},
{ kind: 'boss', zh: '進入 Boss 廳，擊敗水閘騎士・加拉特', en: 'Enter the boss hall and defeat Galat, the Sluice Knight [original]'},
]},
];

// design-spec spawn_policy
export const MONSTERS = [
{ id: 'riverbank_crab', zh: '河灘蟹鉗獸', en: 'Riverbank Crab', level: [60, 62], zone: 'gentle_hills', respawnS: 240, hp: 4200, atkPct: 0.06, col: 151, dropZh: '河磨石', dropEn: 'River whetstone'},
{ id: 'hill_longhorn_deer', zh: '緩丘長角鹿', en: 'Hill Longhorn Deer', level: [61, 63], zone: 'gentle_hills', respawnS: 300, hp: 5200, atkPct: 0.08, col: 196, dropZh: '鹿角素材', dropEn: 'Antlers'},
{ id: 'waterway_eel', zh: '水道伏鰻', en: 'Waterway Eel', level: [63, 65], zone: 'upstream_forest', respawnS: 360, hp: 6800, atkPct: 0.11, col: 302, dropZh: '純淨晶核碎片', dropEn: 'Pure crystal shard'},
{ id: 'sluice_statue', zh: '閘門石像兵（菁英）', en: 'Sluice Statue (elite)', level: [64, 66], zone: 'sluice_tower', respawnS: 180, hp: 15000, atkPct: 0.16, col: 604, dropZh: '閘門齒輪碎片', dropEn: 'Gate gear fragment'},
];

// sword-skills.json (frame data, 60fps basis; ms values)
export const SKILLS = [
{ id: 'skill-f048-mace-silent-blow', zh: '寂靜打擊', en: 'Silent Blow', key: '1', preMs: 150, postMs: 380, hits: [1.35], color: '#ffb454'},
{ id: 'skill-f048-mace-upper-swing', zh: '上挑揮擊', en: 'Upper Swing', key: '2', preMs: 220, postMs: 620, hits: [0.9, 1.15], color: '#f5d98b'},
{ id: 'skill-f048-mace-strike-heart', zh: '穿心打擊', en: 'Strike Heart', key: '3', preMs: 340, postMs: 1450, hits: [2.6], color: '#ff8a3d'},
{ id: 'skill-f048-mace-variable-blow', zh: '變奏打擊', en: 'Variable Blow', key: '4', preMs: 280, postMs: 980, hits: [0.8, 0.95, 1.25], color: '#e08a5a'},
];

// boss.md / design-spec boss— canon has no Floor 48 boss
export const BOSS = {
id: 'boss-floor-048', zh: '水閘騎士・加拉特', en: 'Galat, the Sluice Knight', hpBars: 6, raidSize: 36,
arenaDiameterM: 40, ceilingM: 20, poolDiameterM: 16, heightM: 3,
weaknesses: ['突刺', '背部傳動齒輪', '低水位時的膝部關節'],
phases: [
{ until: 0.60, zh: 'Phase 1 水輪全速（100%–60%）', en: 'Phase 1 Full Wheel (100%–60%)', cycleS: 90},
{ until: 0.25, zh: 'Phase 2 閘門失衡（60%–25%）', en: 'Phase 2 Unbalanced Gates (60%–25%)', cycleS: 60},
{ until: 0.0, zh: 'Phase 3 乾涸狂暴（25%–0%）', en: 'Phase 3 Dry Frenzy (25%–0%)', cycleS: 0},
],
moves: [
{ id: 'sweep', zh: '閘板橫掃', en: 'Gate Sweep', telegraphS: 0.9, pctNonTank: [0.15, 0.30], kind: 'fan'},
{ id: 'chop', zh: '絞盤重劈', en: 'Winch Chop', telegraphS: 1.0, pctNonTank: [0.35, 0.60], kind: 'line', stuckS: 2},
{ id: 'wave', zh: '水輪衝擊波', en: 'Wheel Shockwave', telegraphS: 0.8, pctNonTank: [0.25, 0.40], kind: 'ring'},
{ id: 'rush', zh: '開閘突進', en: 'Sluice Rush', telegraphS: 1.0, pctNonTank: [1.0, 1.0], kind: 'rush', phase: 2},
],
waterWarnS: 5, telegraphFloorS: 0.8, // 前搖下限 0.8s 護欄
la: { id: 'item-f048-waterwheel-damascus-ingot', zh: '水輪紋大馬士革鋼錠', en: 'Waterwheel Damascus Ingot', weightKg: 2.4, durability: 1000},
drops: ['琳達斯溫泉淬火鋼', '純淨晶核', '閘門齒輪碎片'],
colPool: [15100, 45300],
};

// cross-floor flags (design-spec cross_floor + CROSS_FLOOR_THREADS)
export const CROSS_FLOOR = {
reads: ['flag_f047_giant_forest_route_open', 'flag_f047_water_channel_tactic_known', 'flag_f047_escort_route_trusted'],
writes: ['flag_f048_caravan_delivered_intact', 'flag_f048_boss_cleared', 'flag_f048_town_water_restored'],
seed49: '49 層僅傳聞伏筆（邁延山丘長昏峽谷、燈籍濾片），不定義內容',
longThread: '雲帆商隊 F048↔F050 工藝走廊',
};

// economy (design-spec economy; service prices fluctuate inside the Act V band
// with the water schedule)
export const SHOP = [
{ id: 'honing', zh: '研磨保養（Hanna）', en: 'Honing (Hanna)', baseCol: 100, district: 'south', canon: true},
{ id: 'damascus_blade', zh: '大馬士革疊鋼劍（訂製）', en: 'Damascus blade (commission)', baseCol: 18500, district: 'south'},
{ id: 'quench_steel', zh: '琳達斯溫泉淬火鋼', en: 'Lindarth quench steel [original]', baseCol: 2400, district: 'south'},
{ id: 'leather_coat', zh: '皮革大衣（Ashley）', en: 'Leather coat (Ashley)', baseCol: 12800, district: 'north'},
{ id: 'cloth_armor', zh: '織品防具（北區）', en: 'Cloth armor (north)', baseCol: 4600, district: 'north'},
{ id: 'inn', zh: '旅店一晚', en: 'Inn, one night', baseCol: FLOOR.innMedianCol, district: 'balanced'},
{ id: 'heal_crystal', zh: '回復結晶', en: 'Healing crystal', baseCol: 900, district: 'balanced'},
];
export const priceFor = (item, period) => {
const mult = period.priority === item.district? 0.9: period.priority === 'balanced' || item.district === 'balanced'? 1.0: 1.15;
return Math.round(item.baseCol * mult);
};

// save-schema.json v1.0 compatible persistence (localStorage)
export const SAVE_KEY = 'sao_save_v1';
export function defaultSave(handle = 'KIRITO') {
return {
schema_version: '1.0', saved_at_iso: new Date().toISOString(),
player: { handle, level: FLOOR.playerLevel, exp: 0, hp: FLOOR.hpMax, hp_max: FLOOR.hpMax, col: 12000, cursor_color: 'Green', guild_id: null,
skill_slots: SKILLS.map((s) => ({ skill_id: s.id, proficiency: 700}))},
progression: { current_floor: 48, unlocked_floors: [47, 48], cleared_bosses: [], last_attack_bonuses: []},
inventory: { equipped: {}, items: [], crystals: { healing: 3}},
world_flags: {}, quest_stage_branch: {}, water_schedule_state: { period: 'morning'}, unlocked_map_chunks: ['lindarth_town'],
};
}
export function loadSave() {
try {
const raw = localStorage.getItem(SAVE_KEY);
if (!raw) return defaultSave(localStorage.getItem('sao_player_id') || 'KIRITO');
const s = JSON.parse(raw);
if (s.schema_version!== '1.0' ||!s.player ||!s.progression ||!s.inventory ||!s.world_flags) return defaultSave();
s.quest_stage_branch ||= {}; s.water_schedule_state ||= { period: 'morning'}; s.unlocked_map_chunks ||= [];
return s;
} catch { return defaultSave();}
}
export function persistSave(save) {
save.saved_at_iso = new Date().toISOString();
try { localStorage.setItem(SAVE_KEY, JSON.stringify(save));} catch {}
}
