/**
* SAO 100 Floors — Floor 013「熔火荒原與灰窯鎮」world data.
* Numbers/names/flags verbatim from floors/floor-013/ (README, boss.md,
* design-spec.yaml, environment.yaml, audio.md, npcs/*.md, quests/*.md,
* data/frame-data.json). Canon tiering: the original work never depicts
* Floor 13; Integral Factor 13F volcanic theme / Alaz / blunt+water
* weakness are NON-CANON game anchors; Ashkiln, NPCs, quests, mechanics
* and all numbers are this project's original creation.
* AI-assisted (ai_assisted: true), human curator @roblox01011.
*/
export const FLOOR013 = {
floor: 13, nameZh: '第 13 層：熔火荒原與灰窯鎮',
nameEn: 'Floor 13: Cinder Wastes and Ashkiln',
diameterKm: 8.8, recommendedLevel: [24, 28], levelCenter: 26,
fieldLevel: [23, 27], labyrinthLevel: [25, 29], bossRaidSafe: [26, 30],
raidSize: [24, 36], innColPerNight: 240, innBandAct2: [180, 380],
baseCol: 45.3, // 30 * 1.035^(13-1)
expectedIncomePerFloorCol: 12000, // inn median 240 x 50
// design-spec exp_hp_table (Lv26 HP 4523 = boss damage denominator)
expHpTable: [
{ level: 24, expToNext: 42911, hpMax: 4151},
{ level: 25, expToNext: 46278, hpMax: 4337},
{ level: 26, expToNext: 49760, hpMax: 4523},
{ level: 27, expToNext: 53359, hpMax: 4711},
{ level: 28, expToNext: 57072, hpMax: 4899}
],
playerLevel: 26, playerHpMax: 4523,
steelVisibilityPct: 20, sunlightKelvinNoon: 5800, sunsetKelvin: 2700,
tempDayC: 31.0, tempNightC: 17.5, humidityPercent: 34,
materialsAct2: ['風蝕精鋼', '高空水晶砂', '沼澤韌革'],
zones: [
{ id: 'z_f013_ashkiln', tag: 'safe_zone', nameZh: '灰窯鎮'},
{ id: 'z_f013_sieve_village', tag: 'safe_zone', nameZh: '篩灰村'},
{ id: 'z_f013_cooling_station', tag: 'safe_zone', nameZh: '冷卻站'},
{ id: 'z_f013_drifting_wastes', tag: 'field', nameZh: '漂移荒原'},
{ id: 'z_f013_distant_wastes', tag: 'field', nameZh: '遠荒原'},
{ id: 'z_f013_scorched_grotto', tag: 'labyrinth', nameZh: '焦岩洞窟'},
{ id: 'z_f013_cooling_tower', tag: 'labyrinth', nameZh: '冷卻水道塔'},
{ id: 'z_f013_boss_room', tag: 'anti_crystal', nameZh: 'Boss房', diameterM: 60, ceilingM: 22},
{ id: 'z_f013_kiln_layer', tag: 'field', nameZh: '窯心夾層（隱藏，靜默期開放）'}
]
};

/**
* Geothermal cycle: 90 minutes in the docs (vent rotation + ~8 min silent
* period when the Kiln-Heart Layer is passable). Demo accelerates one full
* cycle to 270 s (90 min -> 270 s, x20); the 8-min silence scales to 24 s.
*/
export const DEMO_CYCLE_SECONDS = 270;
export const GEOTHERMAL_PHASES = [
{ id: 'rotation', nameZh: '噴口輪轉期', minutes: 82, note: '汽柱依序升起、裂紋亮紋輪換——讀汽柱順序與裂紋亮度判時'},
{ id: 'silent', nameZh: '靜默期', minutes: 8, note: '汽柱熄聲、裂紋轉暗：窯心夾層可通行，搶修窗口'}
];

/** NPCs — all four from floors/floor-013/npcs/ */
export const NPCS = [
{ id: 'oldkiln', nameZh: '測溫師・老窯', nameEn: 'Old Kiln, the Heat-Reader',
role: '灰窯鎮測溫師 / 冷卻水道守護者（系統 NPC）', model: 'npc_blacksmith.glb', height: 1.72,
pos: [5, 7], color: 0x8a6a4a, catchphrase: '窯喘氣的時候，別跟它搶路。',
lines: [
'（先看測溫柱，再看你）……嗯，下層上來的。第 12 層教你聽音判路，這層換個讀法：讀汽柱的順序、裂紋的亮度——讀熱，判時。',
'三號閘卡死了。水在牆後面敲門，迷宮下層熱得進不去。攻略組想拆閘，我說等靜默期搶修。',
'我守的不是閘門，是這鎮子往後兩年的日常。拆了今晚能進迷宮，往後每個循環，鎮子都要多熱三分。',
'窯喘氣的時候，別跟它搶路。汽鳥先飛、汽柱後到——順序記住了，路就記住了。'
],
boundaries: '不戰鬥；不替玩家開閘；知識限地熱循環/閘門/鎮上日常，不知第14層劍的位置。'},
{ id: 'greyfeather', nameZh: '灰羽', nameEn: 'Greyfeather',
role: '鍛造玩家 / 灰窯鎮鍛造鋪主（被困玩家）', model: 'npc_argo.glb', height: 1.66,
pos: [18, -6], color: 0x9a4a3a, catchphrase: '手套比劍先到，人才回得來。',
lines: [
'（圍裙口袋塞著隔熱手套與帳本）手套比劍先到，人才回得來——這句話在這層不是口號，是採集隊的命。',
'我在第 12 層學會看旗判風，到這層把同一套判讀用在窯溫上。風與熱，都是看不見的路。',
'商隊漲價、有人囤貨，篩灰村快買不起手套了。生活玩家不是攻略的附屬品——窯火不熄，靠的是平價，不是囤貨。',
'夾層那行銘文我有興趣，但那把劍的傳說在上一層，我不搶。'
],
boundaries: '不宣稱鑄造過原作武器；素材限 Act II 階梯；不知第14層劍的位置。'},
{ id: 'sanqi', nameZh: '三汽', nameEn: 'Sanqi',
role: '情報商 / 噴口輪轉表販售（被困玩家）', model: 'npc_argo.glb', height: 1.62,
pos: [-9, 10], color: 0x3a6a7a, catchphrase: '情報的價值不是多準，是它錯的時候誰付帳。',
lines: [
'（防灰面巾後笑）三張輪轉表，三個價：便宜的只寫順序、貴的寫誤差範圍、最貴的那張寫夾層。每張都附「錯了怎麼退」。',
'情報的價值不是多準，是它錯的時候誰付帳。老窯的公開刻度我抄了，他睜一隻眼閉一隻眼——表賣得出去，人才不會亂走。',
'夾層銘文我只賣進出窗口，不賣拓本內容。字是上一層的事，我只賣路。',
'靜默期約八分鐘。算錯了，就在夾層口等下一個循環——別硬闖，補給比面子貴。'
],
boundaries: '不賣銘文拓本內容、不賣別人的傳說；誤差必明說；不知第14層劍的位置。'},
{ id: 'ashuo', nameZh: '篩灰的阿朔', nameEn: 'Ashuo the Ash-Sifter',
role: '採集護衛 / 篩灰村帶隊者（被困玩家）', model: 'player_swordsman.glb', height: 1.78,
pos: [-78, 46], color: 0x6a5a3a, catchphrase: '灰會埋路，也會替人保管東西。',
lines: [
'（踩著灰丘背風面走來）灰會埋路，也會替人保管東西——只要你知道風往哪邊吹。',
'我是村裡唯一能帶隊的人，走不開。商隊護衛沒回來，信還在我手裡……這次，我把選擇交給你。',
'灰丘迎風面陡、背風面緩，腳印在背風面留得久。第 12 層看草尖判獸群，這層看灰紋判路，同一套功夫。',
'帶隊的人，要培養下一個帶隊的人。等這事了了，我開始教村民讀灰。'
],
boundaries: '現金結清不欠人情；知識限灰丘判讀/採集路線/焦岩蜥習性；不知第14層劍的位置。'}
];

/** Monsters (README ecology chain; IF names adapted, moves original) */
export const MONSTERS = [
{ id: 'ash_rat', nameZh: '灰原鼠', level: 24, hp: 950, dmgPct: 0.045, speed: 3.4, aggro: 13, range: 1.7, col: 68, exp: 1450, scale: 0.55, color: 0x7a6a58, note: '啃食耐熱草籽'},
{ id: 'scorched_lizard', nameZh: '焦岩蜥', level: 26, hp: 1750, dmgPct: 0.075, speed: 2.7, aggro: 15, range: 2.1, col: 113, exp: 2300, scale: 1.0, color: 0x6a3a2a, note: '伏擊鼠群與採集者'},
{ id: 'flame_lizard_warrior', nameZh: '焰蜥戰士（菁英）', level: 28, hp: 4200, dmgPct: 0.11, speed: 2.4, aggro: 18, range: 2.6, col: 340, exp: 6100, scale: 1.55, color: 0x8a2a1a, elite: true,
note: 'Flame Lizard Warrior 遊戲版名改編（非正典），招式本計畫原創；掉落冷卻閘門備用齒輪'}
];

/** Player sword skills — frame data verbatim from data/frame-data.json */
export const PLAYER_SKILLS = [
{ skillId: 'skill-f013-silent-blow', id: 'mace_silent_blow_ref', nameZh: 'Silent Blow（鈍擊）', weapon: 'one_hand_mace',
preMotionMs: 450, activeS: 0.35, postMotionDelayMs: 700, damageMult: 1.8, hits: 1, hitstopS: 0.10,
glow: 'amber', proficiencyMin: 200, range: 3.2, note: '單手棍 Silent Blow（正典技能名，幀數據本計畫設計）；鈍擊碎熔渣甲殼'},
{ skillId: 'skill-f013-thrown-blade-quench', id: 'thrown_blade_quench', nameZh: '投擲刃・淬火點射', weapon: 'throwing_blade',
preMotionMs: 350, activeS: 0.20, postMotionDelayMs: 500, damageMult: 0.9, hits: 1, hitstopS: 0.03,
glow: 'pale_cyan', proficiencyMin: 150, range: 22, note: '命中水槽閘門機關或喉囊；遠程僅投擲刃，無弓箭'},
{ skillId: 'skill-f013-shield-switch-brace', id: 'shield_switch_brace', nameZh: '盾衛 Switch 頂盾', weapon: 'shield',
preMotionMs: 300, activeS: 0.50, postMotionDelayMs: 600, damageMult: 0, hits: 0, hitstopS: 0.05,
glow: 'white', proficiencyMin: 100, switchWindowS: 0.6, range: 0, note: '格擋熔渣彈後交棒近戰組推進'}
];

/** Boss — Alaz is an Integral Factor NON-CANON anchor; all mechanics original */
export const BOSS = {
bossId: 'boss-floor-013', nameZh: '熔渣射手・阿拉茲', nameEn: 'Alaz the Blaze Shooter',
hpBars: 4, totalHp: 52000, phases: [[100, 60], [60, 25], [25, 0]],
weaknesses: ['blunt_crack_slag_shell', 'cooling_water_quench_physical', 'throat_sac_charge_window'],
arenaDiameterM: 60, ceilingM: 22,
// LA disclosure: docs name a slag longbow「窯火」, which conflicts with the
// no-bows rule; design-spec proposes thrown-blade form pending maintainer
// confirmation. Demo implements that form WITHOUT renaming as final.
la: { nameZh: '熔渣投刃・窯火（暫定形態）', docNameZh: '熔渣長弓「窯火」',
note: '文件揭露弓箭衝突；demo 實作投擲刃形態「熔渣投刃・窯火」，待維護者確認，不擅自改名定案'},
skills: [ // frame-data.json boss_skills verbatim
{ id: 'alaz_slag_bolt', nameZh: '熔渣彈', phase: [1, 2, 3], preMotionMs: 1200, activeS: 0.3, postMotionDelayMs: 800,
damageMult: 1.6, hits: 1, hitstopS: 0.08, switchWindowS: 0.8, dmgTank: 0.18, dmgNonTank: 0.32,
telegraph: '喉囊鼓起、甲縫由尾至頭亮起、吸氣聲', counter: '石柱掩體或橫向走位；盾衛格擋後 Switch'},
{ id: 'alaz_sweep_spray', nameZh: '掃射噴吐', phase: [1, 2, 3], preMotionMs: 1000, activeS: 2.4, postMotionDelayMs: 1200,
damageMult: 0.55, hits: 6, hitstopS: 0.04, switchWindowS: 1.2, dmgRaidwide: [0.25, 0.40],
telegraph: '頭部壓低、吸氣聲拉長', counter: '退入冷卻水槽或柱後；收縮期集火喉囊'},
{ id: 'alaz_stomp', nameZh: '跺地震波', phase: [1, 2, 3], preMotionMs: 800, activeS: 0.25, postMotionDelayMs: 600,
damageMult: 1.1, hits: 1, hitstopS: 0.06, switchWindowS: 0.6, dmgTank: 0.12, dmgNonTank: 0.22,
telegraph: '前足抬起', counter: '後跳或盾衛頂住，Switch 換位'},
{ id: 'alaz_triple_shot', nameZh: '蓄壓連射', phase: [2, 3], preMotionMs: 1000, activeS: 1.5, postMotionDelayMs: 1000,
damageMult: 1.3, hits: 3, hitstopS: 0.08, switchWindowS: 1.0, dmgTank: 0.28, dmgNonTank: 0.45,
telegraph: '甲縫脈動三次、鎖定仇恨最高者', counter: '坦組繞柱；輸出組 Switch 打喉囊'},
{ id: 'alaz_final_blast', nameZh: '全場蓄壓噴吐', phase: [3], preMotionMs: 2000, activeS: 1.0, postMotionDelayMs: 6000,
damageMult: 3.2, hits: 1, hitstopS: 0.12, switchWindowS: 6.0, dmgTank: [0.70, 0.95], dmgNonTank: '>=1.0',
telegraph: '甲縫全亮、音樂抽空、只剩吸氣聲', counter: '水槽/柱後躲避，或集火喉囊打斷→6秒癱瘓（LA窗口）'}
]
};

export const QUESTS = [
{ id: 'quest-f013-cooling-channel', titleZh: '冷卻水道守夜人／等窯喘一口氣', type: '主線',
steps: ['與測溫師老窯對話（測溫柱前）', '查三號閘（冷卻站）確認卡死', '焦岩洞窟擊敗焰蜥戰士取得備用齒輪',
'依噴口輪轉順序開三道冷卻閘（靜默期最佳）', '回報老窯：搶修或拆閘抉擇'],
rewardCol: 240, flags: ['flag_f013_sluice_repaired', 'flag_f013_sluice_bypassed']},
{ id: 'quest-f013-letter-in-ash', titleZh: '灰裡的信', type: '支線',
steps: ['與篩灰村阿朔對話', '漂移荒原讀灰找到信與腳印', '救出被灰埋住的護衛', '把信送到冷卻站'],
rewardCol: 180, flags: ['flag_f013_letter_delivered', 'flag_f013_escort_found']},
{ id: 'quest-f013-kiln-fire', titleZh: '窯火不熄', type: '支線',
steps: ['與灰羽對話', '蒐集三方帳目（三汽／阿朔／灰羽）', '促成合作社平價方案'],
rewardCol: 200, flags: ['flag_f013_supply_fair_price', 'flag_f013_kiln_cooperative']},
{ id: 'quest-f013-inscription-next-line', titleZh: '銘文的下一行', type: '隱藏支線',
steps: ['向三汽打聽夾層窗口', '靜默期進入窯心夾層', '拓下半行銘文（指向第14層「風切」）'],
rewardCol: 260, flags: ['flag_f013_inscription_read', 'flag_f013_kiln_layer_visited']}
];

export const FLAG_KEYS = {
reads: ['flag_f012_middle_pipe_open'],
sets: ['flag_f013_sluice_repaired', 'flag_f013_sluice_bypassed', 'flag_f013_letter_delivered',
'flag_f013_escort_found', 'flag_f013_supply_fair_price', 'flag_f013_inscription_read',
'flag_f013_kiln_layer_visited', 'flag_f013_boss_cleared']
};
