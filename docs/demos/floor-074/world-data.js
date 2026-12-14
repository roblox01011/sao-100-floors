// Floor 074 world data — numbers/names from floors/floor-074/* (README/boss/design-spec/sword-skills).
// Canon anchors: Kamdet, The Gleam Eyes, anti-crystal boss room first appears here, Army 12 / 3 dead,
// Dual Blades revealed (not player-obtainable), Starburst Stream novel 16 hits, LA name unpublished.
// NPCs Maren/Ian/Bruno/Sera, retreat board, quests, prices and all demo values: [Original to this project].
export const DATA = {
  floor: 74, pad: '074',
  titleZh: '卡姆戴特與閃耀魔眼', titleEn: 'Kamdet & The Gleam Eyes',
  subtitle: 'FLOOR 074 // KAMDET & THE GLEAM EYES',
  diameterKm: 2.7, levelBand: [82, 88], playerLevel: 85, playerHp: 16889,
  kelvinNoon: 5400, kelvinSunset: 2800, steelVisibility: 65,
  palette: { sky: 0x9fc3e8, fog: 0xb8c9d8, ground: 0x8a6f4d, accent: 0x4cc9f0, danger: 0x8b5cf6, foliage: 0x3f6b3a, flower: 0x5b8def, stone: 0x2b2f36 },
  weather: 'dry', motif: [293.66, 440.0], // two-note "dual blades" motif [Original]
  innCol: [3200, 6500], potionCol: 900,
  zones: [
    { id: 'kamdet', nameZh: '卡姆戴特', nameEn: 'Kamdet', pos: [0, 0], r: 34, tag: 'safe_zone' },
    { id: 'hills', nameZh: '褐色丘陵與平原', nameEn: 'Brown Hills', pos: [55, -30], r: 34, tag: 'field' },
    { id: 'meadow', nameZh: '藍花草甸', nameEn: 'Blue-Flower Meadow', pos: [95, 25], r: 30, tag: 'field' },
    { id: 'forest', nameZh: '迷宮外圍老林', nameEn: 'Old Forest', pos: [130, -25], r: 32, tag: 'field' },
    { id: 'labyrinth', nameZh: '黑曜石迷宮入口', nameEn: 'Obsidian Labyrinth', pos: [165, 10], r: 26, tag: 'labyrinth' },
  ],
  npcs: [
    { id: 'maren', nameZh: '瑪蓮・陶瓦', nameEn: 'Maren Tova', roleZh: '旅店與補給街經營者 / 退路告示板維護人【原創】', pos: [-8, 6], color: 0xb5651d,
      lines: ['帶了幾顆結晶不重要——誰開門？誰拖人？暗號是什麼？', '退路先登記，再談攻略。這是卡姆戴特的規矩。【原創NPC】'],
      boundary: '只知 74 層與已公開前線情報；不知二刀流持有者內情、不知未公開死者姓名。' },
    { id: 'ian', nameZh: '伊恩・測繩', nameEn: 'Ian Surveyline', roleZh: '已驗證退路情報員【原創】', pos: [92, 30], color: 0x2e7d6b,
      lines: ['我只賣走完的退路。未驗證的地圖，賣了是害人。', '藍花旗還在，退路就還在。跟著旗走。'],
      boundary: '只提供已驗證測繪；未驗證資料不公開、不猜測。' },
    { id: 'bruno', nameZh: '布魯諾・重鉚', nameEn: 'Bruno Heavy-Rivet', roleZh: '重甲盾牌維修師【原創】', pos: [10, -8], color: 0x6b4f2a,
      lines: ['盾面這道痕是斬馬刀。硬接第二下，盾就廢了。', '維修排程在牆上，耐久不等人。'],
      boundary: '只懂裝備損傷與維修；不懂 Boss 房內部機制。' },
    { id: 'sera', nameZh: '賽拉・名冊', nameEn: 'Sera Ledger', roleZh: '倖存者名冊與遺物返還【原創】', pos: [-14, -10], color: 0x5b5f97,
      lines: ['名冊上有兩個空白。我不會替他們編名字。', '知道死了三個人，卻只知道其中一個名字——空白也是紀錄。'],
      boundary: '不編造未公開死者姓名；只登記已確認的倖存者與遺物。' },
  ],
  monsters: [
    { id: 'lizard', nameZh: '蜥蜴人領主 Lv.82', nameEn: 'Lizardman Lord Lv.82', pos: [128, -18], hp: 5200, atkPct: 0.09, exp: 8120, col: 1000, color: 0x2f6b33, scale: 1.15, canon: true },
    { id: 'servant', nameZh: '惡魔僕從', nameEn: 'Demonic Servant', pos: [152, 22], hp: 6800, atkPct: 0.12, exp: 9600, col: 1400, color: 0x3a4a6b, scale: 1.35, canon: true },
    { id: 'lizard2', nameZh: '蜥蜴人領主 Lv.82', nameEn: 'Lizardman Lord Lv.82', pos: [60, -38], hp: 5200, atkPct: 0.09, exp: 8120, col: 1000, color: 0x2f6b33, scale: 1.15, canon: true },
  ],
  skills: [
    { id: 'skill-f074-1h-horizontal-square', nameZh: '水平四方斬', nameEn: 'Horizontal Square', preMs: 220, postMs: 620, hits: [0.9, 0.95, 1.05, 1.3], color: '#a8d8ff' },
    { id: 'skill-f074-1h-vertical-square', nameZh: '垂直四方斬', nameEn: 'Vertical Square', preMs: 220, postMs: 620, hits: [0.9, 0.95, 1.05, 1.3], color: '#cfe8ff' },
  ],
  quest: {
    id: 'quest-f074-retreat-board', titleZh: '退路告示板（原創任務鏈）', titleEn: 'The Retreat Board (original quest chain)',
    steps: [
      { type: 'npc', target: 'maren', textZh: '向瑪蓮登記退路（門口組／傷員組／撤退暗號）', flag: 'flag_f074_retreat_board_registered' },
      { type: 'zone', target: 'meadow', textZh: '前往藍花草甸退路營確認藍花旗' },
      { type: 'npc', target: 'ian', textZh: '向伊恩確認已驗證退路' },
      { type: 'npc', target: 'maren', textZh: '回報瑪蓮，更新退路告示板', flag: 'flag_f074_retreat_board_updated' },
      { type: 'npc', target: 'sera', textZh: '與賽拉確認名冊空白欄保留', flag: 'flag_f074_blank_names_preserved' },
      { type: 'zone', target: 'labyrinth', textZh: '前往黑曜石迷宮入口，準備挑戰閃耀魔眼（boss.html）', flag: 'flag_f074_ledger_blank_preserved' },
    ],
    rewardCol: 6000,
  },
  crossFlagsIn: [], crossFlagsOut: ['flag_f074_ledger_blank_preserved'],
  boss: {
    id: 'boss-floor-074', nameZh: '閃耀魔眼', nameEn: 'The Gleam Eyes', bars: 8, barHp: 42000,
    antiCrystal: true, mechanic: 'anti-crystal',
    laZh: '青目退路戒指（原創提案；正典 LA 品名未公開）', laEn: 'Ring of the Gleam-Eyed Retreat (original proposal; canon LA name unpublished)',
    attacks: [
      { nameZh: '斬馬橫掃', telegraphS: 1.1, pctTank: 0.45, pctDps: 0.75, radius: 14 },
      { nameZh: '魔眼重拳', telegraphS: 0.9, pctTank: 0.38, pctDps: 0.65, radius: 8 },
      { nameZh: '紫焰吐息球', telegraphS: 1.4, pctTank: 0.32, pctDps: 0.4, radius: 18 },
      { nameZh: '鎖定躍斬', telegraphS: 1.2, pctTank: 0.55, pctDps: 0.9, radius: 11 },
    ],
  },
};
export const SAVE_KEY = 'sao_floor074_save';
export function loadState() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch { return {}; } }
export function saveState(s) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch {} }
