// Floor 055 world data — numbers/names from floors/floor-055/* (README, boss.md,
// environment.yaml, design-spec.yaml, frame-data.json, npcs/, quests/).
// Canon/game/original tiers labeled in floor docs; boss & NPCs are original.
export const FLOOR = {
  floor: 55, nameZh: '鋼鐵要塞格朗札姆', nameEn: 'Granzam, the Steel City',
  diameterKm: 4.6, steelVisibilityPercent: 50, levelBand: [72, 76], levelCenter: 74,
  hpMax: { 72: 13969, 76: 14857 }, kelvinNoon: 5600, innMedianCol: 2700,
};
export const SKILL = { // boss.md LA skill 開閥 (original); frame-data.json switch window
  id: 'skill-f055-open-valve', nameZh: '開閥', nameEn: 'Open Valve',
  weapon: 'one-handed sword', hitsCount: 2, preMs: 420, postMs: 900,
  postWeakMs: 450, hitAtMs: 420, damageMult: 2.4, hitstopMs: 55, trail: '#d8e6f2',
};
export const BOSS = { // boss.md: original floor boss (canon does not describe F55 boss)
  id: 'boss-floor-055', nameZh: '裂谷鑄鐵君主・巴爾幹', nameEn: 'Balkan, the Riftforge Sovereign',
  canonTier: 'original', hpBars: 7, raid: [36, 48], arenaDiameterM: 56, arenaHeightM: 26,
  phases: [[100, 65], [65, 30], [30, 0]],
  moves: [ // frame-data.json ids + boss.md telegraphs
    { id: 'garm_sweep_55', zh: '裂谷橫掃', telegraphS: 1.4, pctTank: 0.10, pctNonTank: 0.22 },
    { id: 'heat_pressure_wave', zh: '熱壓波', telegraphS: 1.2, pctAll: 0.32 },
    { id: 'cooling_slot_failure', zh: '西側冷卻槽失效', telegraphS: 1.5, pctTank: 0.82, pctNonTank: 1.0 },
    { id: 'rail_collision', zh: '軌道衝撞', telegraphS: 1.2, pctNonTank: 0.28 },
  ],
  laZh: '裂谷君主劍', laEn: 'Rift Sovereign Blade',
};
export const NPCS = [ // npcs/*.md persona summaries (all original characters)
  { id: 'char-f055-marta-ironledger', zh: '瑪爾塔·鐵帳', en: 'Marta Ironledger', roleZh: 'KoB 後勤／倉庫補給帳', pos: [6, 0, 4], color: 0xc0392b,
    lines: ['要塞不是牆，是每天有人把帳算清。', '結晶在需要時不在該在的地方，那才叫事故。', '生活玩家是攻略的一部分，帳上寫得很清楚。'],
    boundaryZh: '不透露原作角色行蹤與公會機密；不販售水晶鑄塊。' },
  { id: 'char-f055-tomas-northhamlet', zh: '托瑪斯·北麓', en: 'Tomas Northhamlet', roleZh: '北方無名小村長老／白龍任務', pos: [-52, 0, -38], color: 0xd9e6f2,
    lines: ['白龍巢穴裡沒有礦脈。年輕人，先把這句話聽完再上山。', '防寒斗篷、防滑靴套、熱湯——雪原不接受僥倖。', '鑄塊在巢裡，不在龍的掉落表裡。'],
    boundaryZh: '不保證白龍掉落；村名為本計畫原創。', quest: 'white-wyrm' },
  { id: 'char-f055-rena-coldsteel', zh: '蕾娜·冷鋼', en: 'Rena Coldsteel', roleZh: '鍛造師／要塞冷鋼與暗銀合金', pos: [10, 0, 14], color: 0x8fa3b8,
    lines: ['冷鋼要的是紀律，不是蠻力。', '水晶鑄塊不是量產商品，別在鍛爐巷找它。', '維護 1,500 Col 起，訂製依素材議價。'],
    boundaryZh: '不替代莉茲貝特；不販售鑄塊成品武器。' },
  { id: 'char-f055-sella-windreader', zh: '瑟拉·讀風者', en: 'Sella Windreader', roleZh: '峽谷測繪師／情報商', pos: [34, 0, -18], color: 0xd6a85a,
    lines: ['峽谷的風會說謊，我賣的是不確定性的價格。', '先讀風，再讀地圖。順序反了就回不來。', '情報真假我都標價，信不信是你的帳。'],
    boundaryZh: '情報帶不確定性；不透露路線來源。' },
];
export const MONSTERS = [ // README ecology (original stats; Frozen Bone canon name)
  { id: 'hill-jumping-mouse', zh: '丘陵跳鼠', en: 'Hill Jumping Mouse', hp: 1100, atk: 170, col: 180, color: 0xb8a888 },
  { id: 'canyon-dust-lizard', zh: '揚塵蜥', en: 'Canyon Dust Lizard', hp: 1600, atk: 230, col: 240, color: 0xc47b4a },
  { id: 'frozen-bone', zh: 'Frozen Bone', en: 'Frozen Bone', hp: 1900, atk: 260, col: 300, color: 0xe8f0f8 },
];
export const QUEST = {
  id: 'quest-f055-white-wyrm-nest', zh: '白龍巢穴裡沒有礦脈', en: "No Vein in the White Wyrm's Nest",
  states: ['available', 'escorting', 'hill_reached', 'returning', 'completed', 'expired'],
  flags: ['flag_f055_wyrm_nest_truth_known', 'flag_f055_crystallite_ingot_obtained',
          'flag_f055_caravan_to_f056', 'flag_f055_supply_line_secured'],
};
export const ZONES = [
  { id: 'granzam', zh: '格朗札姆轉移門廣場', tag: 'safe_zone', pos: [0, 0, 0] },
  { id: 'kob-hq', zh: '血盟騎士團總部鋼鐵塔', tag: 'safe_zone', pos: [0, 0, -22] },
  { id: 'west-mountain', zh: '西山・白龍巢穴', tag: 'field', pos: [-78, 8, -62] },
  { id: 'north-hamlet', zh: '北方無名小村', tag: 'safe_zone', pos: [-52, 0, -38] },
  { id: 'canyon-labyrinth', zh: '乾旱峽谷迷宮區', tag: 'labyrinth', pos: [58, 0, -48] },
];
