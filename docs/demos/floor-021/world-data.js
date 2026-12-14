/**
* SAO 100 Floors — Floor 021「引水台地與歸水鎮」world data.
*
* ALL numbers / names / flags below are taken verbatim from the floor docs
* (floors/floor-021/README.md, boss.md, design-spec.yaml, environment.yaml,
* audio.md, npcs/*.md, quests/*.md, data/frame-data.json) — nothing invented.
* Floor 21 has NO canon / game depiction (Integral Factor never implemented
* it); the whole floor is this project's original creation. The New Aincrad
* (ALO) Floor 21 stone golem must NOT be reused here (see README 考據分層表).
* AI-assisted (ai_assisted: true), human curator @roblox01011.
*/

export const FLOOR021 = {
floor: 21,
nameZh: '第 21 層：引水台地與歸水鎮',
nameEn: 'Floor 21: Aqueduct Terrace and Homewater',
diameterKm: 8.0,
recommendedLevel: [34, 37], // design-spec level_band (center 34)
fieldLevel: [28, 36],
labyrinthLevel: [32, 38],
bossRaidSafe: [34, 40],
raidSize: [30, 42],
innColPerNight: 420, // 旅店「橋洞下」
baseCol: 59.7, // 30 * 1.035^(21-1)
expectedIncomePerFloorCol: 21000, // inn_median * 50
// design-spec exp_hp table (Lv35 is the boss-damage denominator)
hpTable: { 34: 6049, 35: 6244, 36: 6439, 37: 6636, 38: 6833},
playerLevel: 35,
playerHpMax: 6244,
steelVisibility: '約 25%',
sunlightKelvinNoon: 5600,
sunsetKelvin: 2800,
humidityPercent: 68,
tempDayC: 21.0,
tempNightC: 12.5,
weather: [
{ state: 'clear_pine_breeze', probability: 0.55},
{ state: 'mist_over_channel', probability: 0.30},
{ state: 'sudden_shower', probability: 0.15}
]
};

/**
* Water-clock cycle: 100 minutes in the docs
* （蓄水25 → 放水30 → 退水25 → 靜水20). The demo accelerates one full cycle
* to DEMO_CYCLE_SECONDS while keeping the documented proportions.
*/
export const DEMO_CYCLE_SECONDS = 240; // demo 加速：100 分鐘 → 240 秒（比例照文件）
export const WATER_CLOCK_PHASES = [
{ id: 'fill', nameZh: '蓄水期', minutes: 25, level: 0.85, note: '水位上升、梯田灌溉、水車全開'},
{ id: 'release', nameZh: '放水期', minutes: 30, level: 0.62, note: '主水道可通行小舟與木筏、迷宮下層退水'},
{ id: 'ebb', nameZh: '退水期', minutes: 25, level: 0.30, note: '水道露出石階與沉砂、採集窗口'},
{ id: 'still', nameZh: '靜水期', minutes: 20, level: 0.16, note: '水面如鏡、夜行怪接管水道、閘門維修窗口'}
];

/** NPCs — all four from floors/floor-021/npcs/ */
export const NPCS = [
{
id: 'aolei', nameZh: '水鐘師・奧蕾', nameEn: 'Aolei the Water-Clock Keeper',
role: '歸水鎮水鐘師 / 主閘門守護者（系統 NPC）', model: 'npc_argo.glb', height: 1.66,
pos: [4.6, 5.6], color: 0x2b4c7e,
catchphrase: '水不會遲到，遲到的是搶水的人。',
lines: [
'（先看水鐘柱，再看你）……嗯，你從下層上來的。影子讀得慣，水位也讀得慣——同一套功夫，只是換成水。',
'主閘門的配重鏈卡死了，水鐘停在一格。鎮子沒水、迷宮淹水，兩邊都說是對方偷開了閘。',
'我守的不是閘門，是這鎮子往後兩年的日常。你們走得比水快——開完閘，別留下一個乾掉的鎮子。',
'時刻表應該公開。公開了，誰都不用偷。'
],
boundaries: '不替玩家開主閘門；不透露水鐘夾層入口。'
},
{
id: 'sugihara', nameZh: '木匠玩家・杉原', nameEn: 'Sugihara the Carpenter',
role: '長住木屋街木匠（玩家型 NPC）', model: 'npc_blacksmith.glb', height: 1.78,
pos: [20, 10], color: 0x8a5a33,
catchphrase: '劍會鈍，樑不會。樑歪了，人就住不安。',
lines: [
'（刨花沾滿袖口）看房子先看樑，看人先看手。你的手，是前線的手。',
'這排長住木屋，是我賭「攻略還要很多年，人得有地方回來」蓋的。公告板前那些算帳的人，算的是能不能住下來。',
'雲帆的訂單一來，木價就被囤貨炒高。建材不該被囤貨炒高——住得下來，比打得上去重要。',
'奧蕾核我的水道配額，我跟她吵了三年。吵歸吵，橋洞下的熱湯照樣一起喝。'
],
boundaries: '不接紅名玩家的訂單；不賣未乾透的木材。'
},
{
id: 'baifan', nameZh: '雲帆商隊帳房・白帆', nameEn: 'Baifan the Caravan Accountant',
role: '雲帆商隊帳房（跨層長線二接力）', model: 'ally_rapier_fencer.glb', height: 1.72,
pos: [56, -4], color: 0xd6a85a,
catchphrase: '湖還沒開，訂單先到——賭的就是上面真的有湖。',
lines: [
'（笑起來先報價再寒暄）上一層若真是針葉林與大湖，淡水魚、針葉木材，商隊先下訂。流通比囤積重要。',
'訂單是對未來的承諾。別人笑我賭，我說商隊的歷史就是一張張賭對的訂單。',
'貨物分級借下層結繩驛鎮的慣例：三結上行、雙結暫存、單結退回。歸水鎮是這條商路的水位中繼站。',
'水運排程要奧蕾點頭。我學會了：先看時刻表，再開口。'
],
boundaries: '不賣假情報；不接劫鏢風險未評估的單。'
},
{
id: 'minobaa', nameZh: '育苗人・蓑婆婆', nameEn: 'Granny Mino the Seedling Keeper',
role: '苗圃村育苗人（系統 NPC）', model: 'npc_argo.glb', height: 1.52,
pos: [-50, -48], color: 0x4a6b3a,
catchphrase: '門開了，苗不能等。先養好，路自然通。',
lines: [
'（看苗先看根，看人先看鞋底的泥）……嗯，林緣的泥。你走過針葉林了。',
'松苗要耐寒，魚苗要活水。沒人知道湖畔長什麼樣，我只知道要先把苗養好。',
'暫存池邊那塊木牌寫著「往湖畔」。水往上走的地方，魚先知道。',
'根好，樹才站得住。活的東西不能等。'
],
boundaries: '不賣未護根的苗；不透露暫存池的魚苗數量給囤貨者。'
}
];

/** Monsters — README §4 生態鏈 */
export const MONSTERS = [
{ id: 'mantis', nameZh: '針葉螳螂', level: 35, hp: 2600, atkPct: 0.10, zone: '陽光林隙', pos: [-45, 30],
note: '呼應正典第 20 層 Killer Mantis 的練級記憶，本怪為原創'},
{ id: 'loach', nameZh: '退水灘泥鰍獸', level: 36, hp: 3100, atkPct: 0.11, zone: '退水灘', pos: [18, 44],
note: '退水期鑽出沉砂'},
{ id: 'crab', nameZh: '閘口守衛蟹', level: 37, hp: 3900, atkPct: 0.13, zone: '主閘門（菁英）', pos: [72, -14], elite: true,
note: '盤踞主閘門的菁英'},
{ id: 'owl', nameZh: '霧梟', level: 36, hp: 2800, atkPct: 0.11, zone: '靜水期水道上空', pos: [-8, -26], nightOnly: true,
note: '靜水期接管水道上空'}
];

/** Player sword skills — data/frame-data.json */
export const PLAYER_SKILLS = [
{ skillId: 'skill-f021-homewater-thrust', nameZh: '短劍・歸潮突刺', key: '1',
preMotionMs: 320, activeS: 0.3, postMotionMs: 650, hits: 2, damageMult: 1.5, hitstopS: 0.07, glow: '#bfe8dd'},
{ skillId: 'skill-f021-thrown-blade-sluice-pin', nameZh: '投擲刃・閘栓點射', key: '2',
preMotionMs: 300, activeS: 0.2, postMotionMs: 500, hits: 1, damageMult: 0.9, hitstopS: 0.03, glow: '#a8e6f0',
note: '遠程僅投擲刃，無弓箭'},
{ skillId: 'skill-f021-shield-switch-brace', nameZh: '盾衛 Switch 頂盾', key: '3',
preMotionMs: 280, activeS: 0.5, postMotionMs: 600, hits: 0, damageMult: 0, hitstopS: 0.05, glow: '#f0c46a',
note: '格擋後交棒（Switch 窗口 0.6s）'}
];

/** Boss — boss.md + frame-data.json */
export const BOSS = {
id: 'boss-floor-021',
nameZh: '閘守巨獺・巴倫',
nameEn: 'Baren the Sluice Warden',
hpBars: 5,
bodyLengthM: 8,
arenaDiameterM: 55,
arenaCeilingM: 20,
recommendedRaidSize: 36,
lastAttackBonus: '水鐘短劍「歸潮」',
drops: ['針葉硬木', '黑岩重鐵', '湖底銀沙', '巨獺防水毛皮'],
phases: [
{ phase: 1, hpRange: [1.0, 0.70], nameZh: '守壩'},
{ phase: 2, hpRange: [0.70, 0.35], nameZh: '壩破與召喚'},
{ phase: 3, hpRange: [0.35, 0.0], nameZh: '棄壩狂暴'}
],
// pre_motion_ms / damage_pct_hp verbatim from data/frame-data.json
skills: [
{ id: 'baren_tail_wave', nameZh: '尾拍浪', phases: [1, 2, 3], preMotionMs: 1000, postMotionMs: 900,
damagePctHp: { tank: 0.14, nonTank: 0.26}, telegraph: '尾巴高舉、水聲驟停',
counter: '退至石柱後或沉砂灘高處；盾衛格擋後 Switch 打尾根'},
{ id: 'baren_log_sweep', nameZh: '抱木橫掃', phases: [1, 2, 3], preMotionMs: 1200, postMotionMs: 1100,
damagePctHp: { tank: 0.18, nonTank: 0.34}, telegraph: '抱起原木、身體半轉',
counter: '近戰後跳；投擲刃集火原木可提前打斷（無弓箭）'},
{ id: 'baren_dive_charge', nameZh: '潛水突襲', phases: [1, 2, 3], preMotionMs: 800, postMotionMs: 700,
damagePctHp: { tank: 0.12, nonTank: 0.22}, telegraph: '沒入水槽、只剩水紋',
counter: '離開水道或抓扶手石柱，水紋方向即攻擊方向'},
{ id: 'baren_dam_breach', nameZh: '決堤', phases: [2, 3], preMotionMs: 1500, postMotionMs: 1800,
damagePctRaidwide: [0.25, 0.40], telegraph: '咬斷壩體、壩體裂聲',
counter: '上高處或抓石柱；沖場後巴倫短暫擱淺'},
{ id: 'baren_final_slam', nameZh: '全場蓄壓拍水', phases: [3], preMotionMs: 2000, postMotionMs: 6000,
damagePctUnmitigated: { tank: [0.70, 0.95], nonTank: '>=1.0'}, telegraph: '爬上閘門頂、水槽水位被抽低',
counter: '躲石柱後，或集火尾根打斷 → 6 秒擱淺癱瘓（LA 競逐窗口）'}
]
};

/**
* Quest chain (main line fully playable in demo) + side quests.
* Flags verbatim from quests/*.md world_flags_set.
*/
export const QUESTS = {
main: {
id: 'quest-f021-sluice-bell', titleZh: '水鐘停擺的那一格', type: '主線任務 / 調查與開閘',
reward: '6,000 Col、黑岩重鐵 ×3',
steps: [
{ id: 'talk_aolei', text: '與水鐘師・奧蕾對話（對錶：借第 20 層影線校準法核對水鐘漂移）'},
{ id: 'inspect_clock', text: '檢查水鐘柱——停擺是外力卡住配重，非排程誤差'},
{ id: 'find_dam', text: '沿拱橋水道往東查閘，在主水道發現三層壩體（清閘口守衛蟹 Lv.37）', flag: 'flag_f021_dam_discovered'},
{ id: 'open_gates', text: '依序開啟三道閘門、引水沖壩（放水期窗口）'},
{ id: 'public_schedule', text: '回廣場說服奧蕾公開水鐘時刻表（分支 A）', flag: 'flag_f021_sluice_schedule_public'},
{ id: 'enter_boss', text: '進入閘門塔 Boss 房，迎戰閘守巨獺・巴倫'}
]
},
pine: {
id: 'quest-f021-pine-seedlings', titleZh: '松苗上樓', type: '支線任務 / 護送與埋線（埋線第 22 層）',
reward: '4,500 Col、針葉硬木 ×6、蓑婆婆的護根麻布',
flag: 'flag_f021_pine_seedlings_to_f022',
steps: [
{ id: 'talk_mino', text: '與苗圃村蓑婆婆對話，領取護根松苗與銀魚苗桶'},
{ id: 'deliver_pool', text: '護送至閘口站上游暫存池（「往湖畔」木牌）'}
]
},
caravan: {
id: 'quest-f021-caravan-lake-order', titleZh: '雲帆的湖產訂單', type: '支線任務 / 商路與交涉',
reward: '5,000 Col、湖底銀沙 ×2',
flags: ['flag_f021_caravan_lake_order', 'flag_f021_timber_fair_price'],
steps: [
{ id: 'talk_baifan', text: '與雲帆商隊帳房・白帆對話（湖產預訂單）'},
{ id: 'talk_sugihara', text: '與木匠・杉原核對長住木屋街建材需求'},
{ id: 'settle_order', text: '回白帆處談成合作社條款（分支 A）'}
]
},
wall: {
id: 'quest-f021-names-on-wall', titleZh: '牆上的名字', type: '支線任務 / 情感與抉擇',
reward: '3,500 Col、記名牆拓片（紀念道具，無戰鬥數值）',
flag: 'flag_f021_memorial_wall_open',
steps: [
{ id: 'visit_wall', text: '造訪歸水鎮西側記名牆，聽牆邊三種立場'},
{ id: 'ask_aolei', text: '向奧蕾打聽失蹤者最後目擊（放水期水道）'},
{ id: 'carve_name', text: '回記名牆：名字刻上，後面留一個問號（分支 A）'}
]
}
};

/** Cross-floor flag interface (README §6) */
export const CROSS_FLOOR = {
fromBelow: '承接第 20 層：讀影判時 → 讀水位判時（Sunshine Forest / Killer Mantis 記憶、影線校準法）；背景旗標如 flag_f020_sandlight_shade_shelter',
toAbove: '埋線第 22 層：flag_f021_pine_seedlings_to_f022（松苗/魚苗，產出端在本層、消費端待第 22 層補）、flag_f021_caravan_lake_order（雲帆湖產訂單）——只給方向，不預寫珊瑚村'
};

/** Landmarks (demo-compressed layout; distances in docs are km-scale) */
export const LANDMARKS = [
{ id: 'homewater', nameZh: '歸水鎮・轉移門廣場', pos: [0, 6]},
{ id: 'clock', nameZh: '水鐘柱', pos: [0, 0]},
{ id: 'wall', nameZh: '記名牆', pos: [-16, 6]},
{ id: 'houses', nameZh: '長住木屋街', pos: [22, 10]},
{ id: 'inn', nameZh: '旅店「橋洞下」420 Col/晚', pos: [8, -8]},
{ id: 'nursery', nameZh: '苗圃村（北約 2.4 km）', pos: [-50, -48]},
{ id: 'station', nameZh: '閘口站（東約 2.8 km）', pos: [58, -6]},
{ id: 'tower', nameZh: '閘門塔・迷宮（極東約 3.2 km）', pos: [88, -18]},
{ id: 'clearing', nameZh: '陽光林隙', pos: [-45, 30]},
{ id: 'shoal', nameZh: '退水灘', pos: [16, 46]},
{ id: 'conifer', nameZh: '針葉林緣', pos: [-20, -52]}
];
