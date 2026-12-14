// Floor 047 world data — numbers/names from floors/floor-047/* (design-spec.yaml,
// sword-skills.json, npcs/, quests/). Canon/game/original tiers labeled in floor docs.
export const FLOOR = {
  floor: 47, nameZh: '回憶之丘與繁花之城', nameEn: 'Hill of Memories & Floria',
  diameterKm: 5.4, steelVisibilityPercent: 35, levelBand: [62, 66], levelCenter: 64,
  hpMax: { 62: 11790, 63: 12005, 64: 12221, 65: 12437, 66: 12654 },
  kelvinNoon: 5600, innMedianCol: 1550, baseColPerMob: 146,
};
export const SKILL = { // sword-skills.json: skill-f047-petal-heart-thrust
  id: 'skill-f047-petal-heart-thrust', nameZh: '花心一刺', nameEn: 'Petal-Heart Thrust',
  weapon: 'rapier', hitsCount: 1, proficiency: 650, preMs: 420, postMs: 900,
  postWeakMs: 450, hitAtMs: 420, damageMult: 2.4, hitstopMs: 55, trail: '#f7c8d8',
};
export const BOSS = { // boss.md / design-spec.yaml; Leia = Integral Factor non-canon
  id: 'boss-floor-047', nameZh: '萊婭・軍團蝶', nameEn: 'Leia the Legion Butterfly',
  canonTier: 'game_noncanon_integral_factor', hpBars: 7, raid: [36, 48],
  arenaDiameterM: 52, arenaHeightM: 22,
  phases: [[100, 60], [60, 25], [25, 0]],
  moves: [
    { id: 'wing_blade_low_sweep', zh: '翅刃低掠', telegraphS: 1.2, pctTank: 0.08, pctNonTank: 0.22 },
    { id: 'scale_powder_fan', zh: '鱗粉扇面', telegraphS: 2.5, pctAll: 0.30 },
    { id: 'shadow_glide', zh: '陰影滑翔', telegraphS: 1.5, pctTank: 0.80, pctNonTank: 1.0 },
    { id: 'withering_dive', zh: '凋謝俯衝', telegraphS: 2.0, pctAll: 0.65 },
  ],
  laZh: '七瓣誓約', laEn: 'Seven-Petal Oath',
};
export const NPCS = [ // npcs/*.md persona summaries (original characters)
  { id: 'npc-f047-mira-fenn', zh: '米菈・芬恩', en: 'Mira Fenn', roleZh: '花壇管理人', pos: [6, 0, 4], color: 0xe88ca0,
    lines: ['花可以換，人說過的話不要替他存檔。', '廣場花壇輪替表在管理所；南門花拱的藤蔓我黃昏會去修剪。', '馴獸師的事我不問。花壇不說話，我也不說。'],
    boundaryZh: '不知 Boss 房機制；不透露花壇埋藏物。' },
  { id: 'npc-f047-seren-voss', zh: '賽蓮・沃斯', en: 'Seren Voss', roleZh: '馴獸師護送人', pos: [-7, 0, 10], color: 0x7fb2d9,
    lines: ['我們現在出發。先檢查水壺、轉移結晶、鞋帶。', '花只認失去它的人。我能做的，是陪本人走到。', '不販售保證。來不及也算走到了。'],
    boundaryZh: '不保證期限；不販售路線。', quest: 'three-days' },
  { id: 'npc-f047-otto-glynn', zh: '奧托・格林', en: 'Otto Glynn', roleZh: '花市經紀／情報商', pos: [12, 0, -6], color: 0xd6a85a,
    lines: ['情報的價值，等於省下的等待。南行路線情報，要一份嗎？', '軍團蝶「弱水」？市場版本是這麼說的。價格越便宜，越可疑——這句免費。', '定價不是犯罪。我從不親自搶奪。'],
    boundaryZh: '情報真假混雜；不透露貨籤來源。' },
  { id: 'npc-f047-iris-kahn', zh: '伊莉絲・卡恩', en: 'Iris Kahn', roleZh: '南門巡邏隊長', pos: [0, 0, 26], color: 0x9fd8b4,
    lines: ['我們陪你走，不問你帶回什麼。', '跨溪橋邊是埋伏熱區。巡邏同行，不盤問回程者。', '補給可以等三分鐘，期限不能。'],
    boundaryZh: '不記錄回程者名單；不知花壇私人埋藏物。' },
];
export const MONSTERS = [ // canon plant monsters; stats original demo tuning
  { id: 'land-anemone', zh: '陸生海葵', en: 'Land Anemone', hp: 900, atk: 140, col: 146, color: 0x9b7ed9 },
  { id: 'giant-venus-fly-trap', zh: '巨型捕蠅草', en: 'Giant Venus Fly Trap', hp: 1400, atk: 190, col: 190, color: 0x5da85d },
  { id: 'garish-gerbera', zh: '艷麗大丁草', en: 'Garish Gerbera', hp: 1100, atk: 165, col: 165, color: 0xe86a92 },
];
export const QUEST = {
  id: 'quest-f047-three-days', zh: '三日之內', en: 'Within Three Days',
  states: ['available', 'escorting', 'hill_reached', 'returning', 'completed', 'expired'],
  flags: ['flag_f047_three_days_resolved', 'flag_f047_escort_route_trusted',
          'flag_f047_giant_forest_route_open', 'flag_f047_water_channel_tactic_known'],
};
export const ZONES = [
  { id: 'floria', zh: '芙洛莉亞轉移門廣場', tag: 'safe_zone', pos: [0, 0, 0] },
  { id: 'south-arch', zh: '南門銀白花拱', tag: 'safe_zone', pos: [0, 0, 30] },
  { id: 'hill', zh: '回憶之丘', tag: 'field', pos: [0, 6, 78] },
  { id: 'forest', zh: '巨大花之森', tag: 'field', pos: [-38, 0, -52] },
  { id: 'labyrinth', zh: '花冠迷宮塔', tag: 'labyrinth', pos: [42, 0, -58] },
];
