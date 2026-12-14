/**
 * Floor 024 — Panareze and the Pontoon Archipelago: world data.
 * Canon anchor: Panareze, the artificial-island main settlement at the centre
 * of a great lake, countless isles linked by pontoon bridges (original work).
 * Everything else here (NPCs, quests, boss, prices, numbers) is this project's
 * original expansion, transcribed from floors/floor-024/ documents — not
 * invented for the demo. Integral Factor names (Lacustris Lake Town,
 * Brug the Brutal Brancher) are non-canon and deliberately NOT used.
 * Demo map is compressed for playability; design-spec coordinates (7.7 km
 * diameter) remain the authoritative scale in floors/floor-024/design-spec.yaml.
 */

export const LANG = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'zh';
export const t = (zh, en) => (LANG === 'en' ? en : zh);

export const FLOOR = {
  number: 24,
  nameZh: '帕納雷澤與浮橋群島',
  nameEn: 'Panareze and the Pontoon Archipelago',
  recommendedLevel: [38, 42],
  playerLevel: 40,
  playerHpMax: 7230, // design-spec level_table Lv40
  innMedianCol: 500, // Act III band 350-650
  incomeBaselineCol: 25000,
  baseCol: 66, // 30 * 1.035^23
  sunlightKelvinNoon: 5600,
  sunsetKelvin: 3000,
  lanternKelvin: 2200,
  mistVisibilityM: 45,
  morningMistVisibilityM: 120,
};

/** Sword skills transcribed from floors/floor-024/sword-skills.json (ms are original). */
export const SWORD_SKILLS = [
  { id: 'skill-f024-horizontal', key: '1', nameZh: '水平斬', nameEn: 'Horizontal', preMs: 150, postMs: 320, color: '#7FD4FF', hits: [{ mult: 1.2, hitstopMs: 55 }] },
  { id: 'skill-f024-linear', key: '2', nameZh: '直線突刺', nameEn: 'Linear', preMs: 140, postMs: 360, color: '#FFD9E8', hits: [{ mult: 1.3, hitstopMs: 50 }], thrust: true },
  { id: 'skill-f024-vertical-square', key: '3', nameZh: '垂直四方斬', nameEn: 'Vertical Square', preMs: 220, postMs: 620, color: '#60C8FF', hits: [{ atMs: 260, mult: 0.9 }, { atMs: 430, mult: 0.9 }, { atMs: 610, mult: 1.0 }, { atMs: 820, mult: 1.2 }] },
  { id: 'skill-f024-vorpal-strike', key: '4', nameZh: '幻影突刺', nameEn: 'Vorpal Strike', preMs: 340, postMs: 1500, color: '#BFE8FF', hits: [{ mult: 2.5, hitstopMs: 70 }], thrust: true },
];

/** Islands (demo-compressed layout; zone tags per environment.yaml). */
export const ISLANDS = [
  { id: 'panareze-main-island', nameZh: '帕納雷澤主城', nameEn: 'Panareze Main Island', x: 0, z: 0, r: 27, h: 1.6, zoneTag: 'safe_zone' },
  { id: 'reed-isle', nameZh: '蘆葦島', nameEn: 'Reed Isle', x: 72, z: 38, r: 15, h: 1.1, zoneTag: 'safe_zone' },
  { id: 'forge-isle', nameZh: '鍛島', nameEn: 'Forge Isle', x: 102, z: -14, r: 13, h: 1.2, zoneTag: 'safe_zone' },
  { id: 'post-isle', nameZh: '驛島', nameEn: 'Post Isle', x: 58, z: 78, r: 14, h: 1.2, zoneTag: 'safe_zone' },
  { id: 'shoals', nameZh: '淺灘島鏈', nameEn: 'Shoals', x: -78, z: 42, r: 17, h: 0.8, zoneTag: 'field' },
  { id: 'mist-isles', nameZh: '霧島群', nameEn: 'Mist Isles', x: -98, z: -52, r: 18, h: 1.0, zoneTag: 'field' },
  { id: 'wreck-reef', nameZh: '沉船礁', nameEn: 'Wreck Reef', x: -66, z: -102, r: 15, h: 0.7, zoneTag: 'field' },
  { id: 'north-isle-labyrinth', nameZh: '北島迷宮塔', nameEn: 'North Isle Labyrinth Tower', x: 0, z: -158, r: 24, h: 2.2, zoneTag: 'labyrinth' },
];

/** Pontoon bridges; morning/evening rotation per the pontoon-schedule system. */
export const BRIDGES = [
  { id: 'bridge-reed', from: [24, 12], to: [60, 32], schedule: 'morning' },
  { id: 'bridge-post', from: [16, 22], to: [48, 68], schedule: 'morning' },
  { id: 'bridge-forge', from: [82, 28], to: [94, -4], schedule: 'evening' },
  { id: 'bridge-shoals', from: [-24, 14], to: [-64, 36], schedule: 'always' },
  { id: 'bridge-mist', from: [-84, 28], to: [-94, -38], schedule: 'evening' },
  { id: 'bridge-reef', from: [-88, -66], to: [-72, -90], schedule: 'always' },
  { id: 'bridge-north', from: [-84, -60], to: [-16, -146], schedule: 'north-route' },
];

export const LANDMARKS = [
  { id: 'teleport-plaza', nameZh: '轉移門廣場', nameEn: 'Teleport Gate Plaza', x: 0, z: -2, r: 7 },
  { id: 'bridge-office', nameZh: '橋守所與換橋絞盤場', nameEn: 'Bridge Office & Winch Yard', x: -17, z: -7, r: 8 },
  { id: 'fish-market', nameZh: '東岸漁市與渡船碼頭', nameEn: 'Fish Market & Ferry Dock', x: 20, z: 9, r: 8 },
  { id: 'inn', nameZh: '南岸旅店', nameEn: 'South-shore Inn', x: 4, z: 19, r: 7 },
  { id: 'cargo-wreck', nameZh: '浮橋下擱淺的貨船', nameEn: 'Cargo Barge Under the Pontoon', x: -70, z: 30, r: 9 },
  { id: 'mist-survey', nameZh: '霧島測繪點', nameEn: 'Mist Isles Survey Point', x: -98, z: -52, r: 10 },
  { id: 'boss-gate', nameZh: '北島迷宮塔 Boss 房入口', nameEn: 'Labyrinth Tower Boss Gate', x: 0, z: -150, r: 9 },
  { id: 'anchor-graveyard', nameZh: '錨鏈墓場（抗水晶區）', nameEn: 'Anchor-Chain Graveyard (anti-crystal)', x: -66, z: -102, r: 10 },
];

/** All four NPCs from floors/floor-024/npcs/ (original characters). */
export const NPC_DEFS = [
  {
    id: 'char-f024-bella', nameZh: '蓓拉・橋守人', nameEn: 'Bella the Bridgekeeper',
    roleZh: '橋守所所長 / 系統 NPC', roleEn: 'Bridge Office chief / system NPC',
    x: -15, z: -5, color: 0x3f6d8e, model: 'npc_argo.glb', catchphraseZh: '沒驗證過的橋，不要踩。', catchphraseEn: 'Never step on an unverified bridge.',
    greetZh: '換橋牌在這裡。晨橋通蘆葦島與驛島，暮橋通鍛島與霧島群——先讀水位表，再決定路線。',
    greetEn: 'The pontoon board is here. Morning bridges serve Reed and Post Isles; evening bridges serve Forge and the Mist Isles. Read the water gauge first.',
  },
  {
    id: 'char-f024-zhou', nameZh: '老周・渡船人', nameEn: 'Old Zhou the Ferryman',
    roleZh: '渡船人 / 系統 NPC', roleEn: 'Ferryman / system NPC',
    x: 21, z: 7, color: 0x8e6d3f, model: 'npc_blacksmith.glb', catchphraseZh: '船慢一點，人穩一點。', catchphraseEn: 'Slower boat, steadier people.',
    greetZh: '錯過換橋時刻？搭船繞行就好。120 Col 一趟，載你去驛島或淺灘島鏈。',
    greetEn: 'Missed the pontoon rotation? Take the ferry — 120 Col to Post Isle or the Shoals.',
  },
  {
    id: 'char-f024-saman', nameZh: '莎蔓', nameEn: 'Saman',
    roleZh: '雲帆商隊駐驛島聯絡人 / 生活玩家', roleEn: 'Cloudsail Caravan liaison / life player',
    x: 58, z: 72, color: 0x7a4a6d, model: 'ally_rapier_fencer.glb', catchphraseZh: '貨可以慢，不能少；人可以傷，不能死。', catchphraseEn: 'Cargo may be slow, never short; people may be hurt, never dead.',
    greetZh: '22 層來的淡水魚與針葉木材在這裡轉運上層。逐箱敲三下聽聲——進水的，聲音不一樣。',
    greetEn: 'Freshwater fish and conifer timber from Floor 22 transfer upward here. Knock each crate three times; waterlogged ones sound different.',
  },
  {
    id: 'char-f024-ian', nameZh: '伊恩', nameEn: 'Ian',
    roleZh: '測繪師 / 生活玩家（與 74/75 層同名不同人）', roleEn: 'Surveyor / life player (not the Floor 74/75 Ian)',
    x: -9, z: 13, color: 0x4a7a5a, model: 'player_swordsman.glb', catchphraseZh: '空白就寫空白，不許猜。', catchphraseEn: 'Blank stays blank. No guessing.',
    greetZh: '霧島群航道是這張圖最後的空白。航道圖 400 Col——我只賣測過的，不賣猜的。',
    greetEn: 'The Mist Isles channel is the last blank on this chart. Charts are 400 Col — I sell only what was surveyed.',
  },
];

/** Monsters from design-spec spawn_policy (original ecology). */
export const MONSTER_DEFS = [
  { id: 'lake_crab', nameZh: '湖灘蟹鉗獸', nameEn: 'Lake Crab', hp: 2600, atkPct: 0.06, col: 66, exp: 420, speed: 2.2, scale: 1.0, color: 0x9a5a3a, drops: [{ id: 'lake_silver_sand', nameZh: '湖底銀沙', nameEn: 'Lake Silver Sand', chance: 0.35 }] },
  { id: 'reed_eel', nameZh: '蘆葦伏鰻', nameEn: 'Reed Eel', hp: 2100, atkPct: 0.05, col: 60, exp: 380, speed: 3.0, scale: 0.9, color: 0x4a7a4f, drops: [{ id: 'reed_fiber', nameZh: '蘆葦纖維', nameEn: 'Reed Fiber', chance: 0.5 }] },
  { id: 'mist_heron', nameZh: '霧行鷺', nameEn: 'Mist Heron', hp: 2400, atkPct: 0.07, col: 72, exp: 460, speed: 3.4, scale: 1.05, color: 0xb8c4cc, drops: [{ id: 'heron_feather', nameZh: '霧行鷺羽', nameEn: 'Mist Heron Feather', chance: 0.4 }] },
  { id: 'reef_turtle', nameZh: '礁甲龜（菁英）', nameEn: 'Reef Turtle (elite)', hp: 6800, atkPct: 0.11, col: 220, exp: 1200, speed: 1.5, scale: 1.7, color: 0x5a6d5a, elite: true, drops: [{ id: 'lake_silver_sand', nameZh: '湖底銀沙', nameEn: 'Lake Silver Sand', chance: 0.9 }, { id: 'black_iron', nameZh: '黑岩重鐵', nameEn: 'Black-rock Iron', chance: 0.5 }] },
];

export const MONSTER_SPAWNS = [
  { type: 'lake_crab', x: -72, z: 48 }, { type: 'lake_crab', x: -86, z: 36 }, { type: 'lake_crab', x: -64, z: 52 },
  { type: 'reed_eel', x: -70, z: 28 }, { type: 'reed_eel', x: 66, z: 44 },
  { type: 'mist_heron', x: -104, z: -46 }, { type: 'mist_heron', x: -90, z: -60 },
  { type: 'reef_turtle', x: -66, z: -100 },
];

export const SHOP = [
  { id: 'potion', nameZh: '回復藥水（緩慢回復）', nameEn: 'Healing Potion (slow)', price: 300 },
  { id: 'crystal', nameZh: '回復結晶（瞬間，珍貴）', nameEn: 'Healing Crystal (instant)', price: 1800 },
  { id: 'black_bread', nameZh: '黑麵包', nameEn: 'Black Bread', price: 1 },
];
export const SELL_PRICES = { lake_silver_sand: 420, reed_fiber: 90, heron_feather: 160, black_iron: 650 };

/**
 * Four quests transcribed from floors/floor-024/quests/.
 * Stage kinds: talk (npc id) / go (landmark id) / kill (monster id, count) / choice.
 */
export const QUEST_DEFS = [
  {
    id: 'quest-f024-pontoon-schedule', titleZh: '換橋時刻', titleEn: 'The Pontoon Schedule', giver: 'char-f024-bella', rewardCol: 3000,
    introZh: '北島航道因錨鏈故障無法穩定開啟。跟我巡檢錨鏈，查明水位表落差的原因——攻略不能以癱瘓城鎮為代價。',
    introEn: 'The north-isle channel will not open reliably; an anchor chain has failed. Inspect it with me — clearing must not paralyse the town.',
    stages: [
      { kind: 'go', target: 'bridge-office', textZh: '到橋守所絞盤場讀換橋牌、巡檢錨鏈', textEn: 'Read the pontoon board at the winch yard' },
      { kind: 'kill', target: 'lake_crab', count: 2, textZh: '清除淺灘島鏈纏住錨點的湖灘蟹鉗獸（2）', textEn: 'Clear lake crabs fouling the anchor at the Shoals (2)' },
      { kind: 'choice', textZh: '錨點鬆動，如何處置？', textEn: 'The anchor is loose. How do you proceed?',
        options: [
          { id: 'rushed', labelZh: '搶修：航道提早開啟，蘆葦航線停駛一日', labelEn: 'Rush repair: channel opens early, Reed route stops a day', flag: 'flag_f024_pontoon_rushed' },
          { id: 'coordinated', labelZh: '排程協調：說服漁市與商隊讓出暮橋時段', labelEn: 'Coordinate: persuade market and caravan to yield the evening slot', flag: 'flag_f024_pontoon_coordinated' },
        ] },
      { kind: 'talk', target: 'char-f024-bella', textZh: '回橋守所向蓓拉回報', textEn: 'Report back to Bella' },
    ],
    completeFlags: ['flag_f024_north_isle_route_open'],
    completeZh: '北島航道開啟，迷宮塔入口解鎖。橋通了，不代表對岸安全。',
    completeEn: 'The north channel is open and the labyrinth gate unlocked. A bridge standing does not make the far shore safe.',
  },
  {
    id: 'quest-f024-caravan-transit', titleZh: '浮橋下的貨', titleEn: 'Cargo Under the Pontoon', giver: 'char-f024-saman', rewardCol: 1500,
    introZh: '貨船在浮橋下擱淺，三箱木材進水。護衛打撈與轉運——貨可以慢，不能少。',
    introEn: 'The cargo barge grounded under the pontoon; three timber crates took water. Guard the salvage — cargo may be slow, never short.',
    stages: [
      { kind: 'go', target: 'cargo-wreck', textZh: '到淺灘島鏈擱淺的貨船清點貨物', textEn: 'Inventory the grounded barge at the Shoals' },
      { kind: 'kill', target: 'reed_eel', count: 2, textZh: '打撈時擊退群聚的蘆葦伏鰻（2）', textEn: 'Drive off reed eels during salvage (2)' },
      { kind: 'choice', textZh: '換橋時刻將至，先保什麼？', textEn: 'The rotation approaches. What comes first?',
        options: [
          { id: 'intact', labelZh: '保貨：先轉運木材再戰鬥', labelEn: 'Save cargo: move timber first', flag: 'flag_f024_caravan_cargo_intact' },
          { id: 'lost', labelZh: '保人：先疏散搬運工與清怪', labelEn: 'Save people: evacuate porters first', flag: 'flag_f024_caravan_cargo_lost' },
        ] },
      { kind: 'talk', target: 'char-f024-saman', textZh: '回驛島向莎蔓交貨單', textEn: 'Deliver the manifest to Saman' },
    ],
    completeFlags: ['flag_f024_caravan_transit_open'],
    completeZh: '貨物上橋出發。莎蔓在貨單末尾留了一行往上層的轉運註記。',
    completeEn: 'The cargo departs over the pontoon; Saman adds an upward-transfer note to the manifest.',
  },
  {
    id: 'quest-f024-unfinished-chart', titleZh: '測繪師的未完地圖', titleEn: "The Surveyor's Unfinished Chart", giver: 'char-f024-ian', rewardCol: 1500,
    requiresFlag: 'flag_f023_forge_order_to_f024',
    introZh: '23 層鍛造訂單送來的浮橋鐵件與防水工具到了。護送我測繪霧島群——以錨鏈聲與水位判讀定位，空白就寫空白。',
    introEn: 'The Floor 23 forge order — pontoon ironwork and waterproof tools — has arrived. Escort my Mist Isles survey; we navigate by chain-sound and water level.',
    stages: [
      { kind: 'go', target: 'mist-survey', textZh: '護送測繪至霧島群測繪點', textEn: 'Reach the Mist Isles survey point' },
      { kind: 'kill', target: 'mist_heron', count: 1, textZh: '擊退霧中襲擾的霧行鷺（1）', textEn: 'Drive off the mist heron (1)' },
      { kind: 'choice', textZh: '霧勢漸濃，測到什麼程度？', textEn: 'The mist thickens. How far do you survey?',
        options: [
          { id: 'charted', labelZh: '完整測繪：逐島登陸，解鎖霧島捷徑', labelEn: 'Full survey: land on each isle, unlock the shortcut', flag: 'flag_f024_mist_isles_charted' },
          { id: 'channel', labelZh: '航道優先：只測主航道', labelEn: 'Channel first: survey the main channel only', flag: 'flag_f024_mist_channel_only' },
        ] },
      { kind: 'talk', target: 'char-f024-ian', textZh: '回帕納雷澤向伊恩交圖', textEn: 'Return the chart to Ian' },
    ],
    completeFlags: [],
    completeZh: '地圖補完一角。下一張空白在更上面。',
    completeEn: 'One corner of the chart is complete. The next blank lies higher up.',
  },
  {
    id: 'quest-f024-northern-rumor', titleZh: '北方的傳聞', titleEn: 'A Rumor from the North', giver: 'char-f024-bella', rewardCol: 1500,
    introZh: '一則「上層 Boss 弱點」情報在酒館流傳，來源不明、價格不低。每一環節都要驗證：誰看見、誰轉述、誰加價。',
    introEn: 'A rumor of an upper-floor boss weakness circulates in the tavern — source unknown, price high. Verify every link: who saw it, who repeated it, who marked it up.',
    stages: [
      { kind: 'talk', target: 'char-f024-zhou', textZh: '訪談轉述者一：老周', textEn: 'Interview witness 1: Old Zhou' },
      { kind: 'talk', target: 'char-f024-saman', textZh: '訪談轉述者二：莎蔓', textEn: 'Interview witness 2: Saman' },
      { kind: 'talk', target: 'char-f024-ian', textZh: '訪談轉述者三：伊恩（細節互相矛盾）', textEn: 'Interview witness 3: Ian (details conflict)' },
      { kind: 'choice', textZh: '源頭是封測舊筆記加想像加工。如何處置？', textEn: 'The source is a beta-era notebook plus imagination. What now?',
        options: [
          { id: 'public', labelZh: '公開闢謠：橋守所公告驗證結果', labelEn: 'Debunk publicly at the Bridge Office', flag: 'flag_f024_rumor_debunked_public' },
          { id: 'private', labelZh: '私下警告攻略組聯絡人', labelEn: 'Warn the clearing-group contact privately', flag: 'flag_f024_rumor_warned_private' },
        ] },
      { kind: 'talk', target: 'char-f024-bella', textZh: '向蓓拉回報驗證結果', textEn: 'Report the verification to Bella' },
    ],
    completeFlags: ['flag_f024_info_verification_to_f025'],
    completeZh: '蓓拉在換橋牌背面寫下：「沒驗證過的橋，不要踩。」（情報驗證伏筆留給 25 層，本層不定義 25 層內容。）',
    completeEn: 'Bella writes on the board: "Never step on an unverified bridge." (The verification thread is left for Floor 25; this floor defines nothing of it.)',
  },
];

/** Boss transcribed from boss.md / design-spec (original; canon: far easier than Floor 25). */
export const BOSS = {
  id: 'boss-floor-024',
  nameZh: '錨鏈巨蟹・卡爾加斯', nameEn: 'Kargas, the Anchor-Chain Crab',
  hpBars: 5, raidSize: 36, arenaDiameterM: 44, arenaCeilingM: 20,
  weaknessesZh: ['錨鏈關節', '浮橋段傾斜硬直', '突刺'],
  laZh: '卡爾加斯的錨紋銀沙鋼', laEn: "Kargas's Anchor-Pattern Silver-Sand Steel", laType: 'material',
  moves: [
    { id: 'anchor_chain_sweep', nameZh: '錨鏈橫掃', nameEn: 'Anchor-Chain Sweep', telegraphS: 1.0, dmgPct: 0.18, phase: 1 },
    { id: 'bridge_clamp_fail', nameZh: '夾橋斷段', nameEn: 'Bridge Clamp', telegraphS: 1.2, dmgPct: 0.12, phase: 1 },
    { id: 'mist_blind', nameZh: '吐泡霧幕', nameEn: 'Bubble Mist', telegraphS: 0.9, dmgPct: 0.0, phase: 2 },
    { id: 'twin_claw', nameZh: '雙螯夾擊', nameEn: 'Twin Claw', telegraphS: 1.1, dmgPct: 0.22, phase: 2 },
    { id: 'chain_sweep_each', nameZh: '連環橫掃', nameEn: 'Chain Sweep Flurry', telegraphS: 0.8, dmgPct: 0.14, phase: 3 },
    { id: 'whirlpool_per_sec', nameZh: '沉池漩渦', nameEn: 'Sinking Whirlpool', telegraphS: 1.2, dmgPct: 0.10, phase: 3 },
  ],
};

/* ---------------- save (systems/save-schema compatible shape) ---------------- */
const SAVE_KEY = 'sao_f024_save_v1';
export function defaultSave() {
  return {
    version: 1, floor: 24,
    player: { level: FLOOR.playerLevel, hp: FLOOR.playerHpMax, hpMax: FLOOR.playerHpMax, col: 3000 },
    world_flags: {}, quests: {}, inventory: { potion: 3 },
    unlocked_map_chunks: ['panareze-main-island'],
    pontoon_schedule_state: 'morning',
    progression: { unlocked_floors: [24] },
    boss_cleared: false,
  };
}
export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultSave();
    const s = JSON.parse(raw);
    const d = defaultSave();
    return { ...d, ...s, player: { ...d.player, ...(s.player || {}) }, world_flags: s.world_flags || {}, quests: s.quests || {}, inventory: s.inventory || {} };
  } catch { return defaultSave(); }
}
export function persistSave(save) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {}
}
export function resetSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch {}
  return defaultSave();
}
