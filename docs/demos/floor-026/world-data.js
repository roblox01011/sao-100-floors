// Floor 26 world data — numbers/names from floors/floor-026/* (README, boss.md,
// design-spec.yaml, frame-data.json, environment.yaml, npcs/). All original;
// canon has no Floor 26 town/boss (see floor docs 考據分層).
export const FLOOR = {
  floor: 26, nameZh: '誓鐘鎮與歸途之門傳聞', nameEn: 'Oathbell Town and the Rumored Gate Home',
  diameterKm: 7.5, steelVisibilityPercent: 25, levelBand: [40, 44], levelCenter: 40,
  hpMax: { 40: 7230, 41: 7430, 42: 7630, 43: 7830, 44: 8033 },
  kelvinNoon: 5600, innMedianCol: 450, baseColPerMob: 120,
};
export const SKILL = { // frame-data.json switch_window post 400-1800ms; demo skill original
  id: 'skill-f026-oath-check-slash', nameZh: '核對斬', nameEn: 'Oath-Check Slash',
  weapon: 'one-handed sword', hitsCount: 1, proficiency: 400, preMs: 300, postMs: 700,
  postWeakMs: 400, hitAtMs: 300, damageMult: 2.0, hitstopMs: 55, trail: '#d6a85a',
};
export const BOSS = { // boss.md: original, 5 bars, raid 36
  id: 'boss-floor-026', nameZh: '雙首誓約者・奧思貝爾', nameEn: 'Oathbell, the Twin-Headed Oathkeeper',
  canonTier: 'original', hpBars: 5, raid: [36, 36],
  arenaDiameterM: 46, arenaHeightM: 20,
  phases: [[100, 60], [60, 25], [25, 0]],
  moves: [ // frame-data: bite 36f=0.6s telegraph -> demo uses >=0.8s per spec guardrail
    { id: 'oathbell_bite_true', zh: '左首撕咬（真標記）', telegraphS: 0.9, pctTank: 0.10, pctNonTank: 0.22 },
    { id: 'oathbell_bite_false', zh: '右首撕咬（假標記，偏移）', telegraphS: 0.9, pctTank: 0.10, pctNonTank: 0.22 },
    { id: 'oathbell_shockwave', zh: '雙首震波', telegraphS: 1.5, pctAll: 0.32 },
    { id: 'oathbell_tail_sweep', zh: '尾掃', telegraphS: 1.2, pctTank: 0.12, pctNonTank: 0.28 },
  ],
  laZh: '誓鐘雙刃', laEn: 'Oathbell Twin Blades',
};
export const NPCS = [ // npcs/*.md (original)
  { id: 'npc_f026_elsa_bellkeeper', zh: '艾爾莎・守鐘人', en: 'Elsa the Bellkeeper', roleZh: '誓鐘鎮守鐘人', pos: [4, 0, 2], color: 0xd6a85a,
    lines: ['敲鐘之前，先核對名冊。名冊、情報、退路，三樣齊了再出發。', '25 層之後，沒人再敢說「情報應該沒錯」。', '讓出發的人都能回來——這是誓鐘的意義。'],
    boundaryZh: '只知本層與公開情報；27 層只知傳聞。', quest: 'oathbell-roster' },
  { id: 'npc_f026_yuna_roster', zh: '尤娜・名冊管理員', en: 'Yuna the Roster Keeper', roleZh: '名冊牆管理員', pos: [-8, 0, 6], color: 0x9fd8b4,
    lines: ['名冊牆上的每個名字我都唸得出來。空位不是忘記，是等他回來。', '尋人啟事在這裡登記。失聯者不拿來開玩笑。', '核對完了？去情報驗證所找布拉姆，他只信目擊。'],
    boundaryZh: '不知上層實際內容；不散布未驗證情報。' },
  { id: 'npc_f026_bram_verifier', zh: '布拉姆・驗證師', en: 'Bram the Verifier', roleZh: '情報驗證所負責人', pos: [12, 0, -6], color: 0x7fb2d9,
    lines: ['情報分三級：目擊、轉述、傳聞。傳聞必標信心度，聽懂了嗎？', '歸途之門？傳聞級。想驗證就親自去，別拿命替傳聞買單。', '數字重複確認：名冊齊、退路齊，才敲鐘。'],
    boundaryZh: '只信目擊；25 層慘案只知公開版本。' },
  { id: 'npc_f026_kaito_gate_seeker', zh: '海翔・尋門者', en: 'Kaito the Gate Seeker', roleZh: '相信歸途之門傳聞的生活玩家', pos: [-30, 0, 40], color: 0xe88ca0,
    lines: ['門後說不定就是現實世界……我知道是傳聞，但我想親眼確認。', '回音機關也好，維修夾層也好，確認過，我才能死心。', '真相揭曉後，我想學測繪。地圖要自己驗證。'],
    boundaryZh: '不知原作事件內幕；傳聞未驗證。' },
];
export const MONSTERS = [ // README ecology; stats from README table
  { id: 'hill-hound', zh: '丘陵野犬', en: 'Hill Hound', hp: 3200, atk: 90, col: 120, color: 0x8a7a5a },
  { id: 'blackrock-ambusher', zh: '黑岩伏擊者', en: 'Blackrock Ambusher', hp: 5800, atk: 140, col: 220, color: 0x3a3f4a },
  { id: 'oathbell-plain-warden', zh: '誓鐘原野守衛獸', en: 'Oathbell Plain Warden', hp: 12000, atk: 200, col: 900, color: 0x6a4a3a },
];
export const QUEST = {
  id: 'quest-f026-oathbell-roster', zh: '名冊牆上的空位', en: 'The Empty Slot on the Roster Wall',
  states: ['available', 'roster_checked', 'info_verified', 'completed'],
  flags: ['flag_f026_oathbell_rung', 'flag_f026_roster_wall_updated',
          'flag_f026_info_tier_system_adopted', 'flag_f026_night_city_rumor_to_f027',
          'flag_f026_caravan_seed_to_f027'],
};
export const ZONES = [
  { id: 'oathbell_town', zh: '誓鐘鎮・轉移門廣場', tag: 'safe_zone', pos: [0, 0, 0] },
  { id: 'blackrock_hills', zh: '黑石丘陵', tag: 'field', pos: [0, 0, 52] },
  { id: 'rumored_gate_ruins', zh: '傳聞之門遺跡', tag: 'labyrinth', pos: [-38, 0, 52] },
  { id: 'labyrinth_tower', zh: '黑石迷宮塔', tag: 'labyrinth', pos: [42, 0, -58] },
];
