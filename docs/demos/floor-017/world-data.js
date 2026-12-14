// Floor 17 world data — values from floors/floor-017 design-spec.yaml (original project design)
export const FLOOR = { id:17, nameZh:'熔潮林與回音驛站', nameEn:'Eruptide Volcanic Forest and the Echo Post', diameterKm:8.4, steelVisibility:20, level:[29,33], raid:36, innMedian:330, income:16500, baseCol:52 };
export const ZONES = [
 {id:'cinderpost',name:'燼風驛 Cinderpost',tag:'safe_zone',spawn:true,pos:[0,0,0]},
 {id:'steam_nursery',name:'蒸汽苗圃',tag:'safe_zone',pos:[-38,0,30]},
 {id:'obsidian_watch',name:'黑曜觀測台',tag:'safe_zone',pos:[55,0,-38]},
 {id:'eruptide_grove',name:'熔潮林苑',tag:'field',pos:[-25,0,-30]},
 {id:'eruptide_forest',name:'熔潮林',tag:'field',pos:[70,0,-60]},
 {id:'echo_tower',name:'熔潮回音塔',tag:'labyrinth',pos:[95,0,-85]},
];
export const NPCS = [
 {id:'char-f017-mira-ashledger',name:'米拉·灰帳',role:'冷凝與商隊帳務官',pos:[4,0,3],color:0xd6a85a,lines:['水、灰、種子，帳上少一樣，上層就少一頓飯。','第16層水位帳本到了？把地下水位欄改成蒸汽壓力。','灰肥送往18層結繩驛的班次在回音廣場公告。'],boundary:'不知道守層 Boss 內部機制與 LA 獎勵'},
 {id:'char-f017-thorn-echo',name:'索恩·回音',role:'玄武岩聽音測繪師',pos:[-6,0,-4],color:0x4cc9f0,lines:['聽管鳴：低壓利斬散熱褶，高壓先退低地。','脈動表要公開，情報才有價值。'],boundary:'只懂本層測繪與脈動'},
 {id:'char-f017-sera-seedkeeper',name:'賽菈·守苗',role:'蒸汽苗圃負責人',pos:[-36,0,28],color:0x34e0a1,lines:['灰肥不是廢物，是下層的飯。','獸道改道後，苗圃要補植。'],boundary:'不知道高層 Boss 機制'},
 {id:'char-f017-glen-obsidian',name:'葛倫·黑曜',role:'黑曜工坊匠人',pos:[8,0,-6],color:0xf43f5e,lines:['鱗縫用突刺，鱗面別硬砍。','貨車改裝好了，灰肥商隊能走高地棧道。'],boundary:'只懂鍛造與維修'},
];
export const QUESTS = [
 {id:'quest-f017-steam-ledger',title:'第一本回音帳本',npc:'米拉·灰帳',flag:'flag_f017_steam_ledger_calibrated',reward:5600,desc:'把16層水位帳本改寫為回音帳本，校準冷凝棚。'},
 {id:'quest-f017-listening-basalt',title:'聽玄武岩的人',npc:'索恩·回音',flag:'flag_f017_echo_calibration_shared',reward:4200,desc:'校準回音管群，公開脈動表。'},
 {id:'quest-f017-ash-fertilizer-convoy',title:'灰肥商隊的第一班車',npc:'葛倫·黑曜',flag:'flag_f017_caravan_ash_fertilizer',reward:4600,desc:'護送灰肥貨車，送往18層結繩驛。'},
 {id:'quest-f017-tyrant-tusk',title:'暴牙獸道',npc:'賽菈·守苗',flag:'flag_f017_trap_trail_restored',reward:4800,desc:'恢復獸道警鈴，留下陷阱材料清單。'},
];
export const MONSTERS = [
 {name:'熔潮林狼',level:31,hp:900,col:52,pos:[-20,-24]},{name:'灰土掘鼠',level:29,hp:650,col:45,pos:[-30,-36]},
 {name:'蒸汽林蛙',level:30,hp:720,col:48,pos:[62,-52]},{name:'黑曜甲蟲',level:32,hp:1100,col:60,pos:[78,-68]},
];
export const SKILL = {skill_id:'skill-f017-echo-tide',name:'回音三連・聽潮',pre_motion_ms:420,post_motion_delay_ms:900,hits:[{at_ms:0,damage_mult:1.0,damage_type:'slash',hitstop_ms:55},{at_ms:260,damage_mult:1.15,damage_type:'slash',hitstop_ms:55},{at_ms:540,damage_mult:1.5,damage_type:'thrust',hitstop_ms:70}]};
export const BOSS = {name:'極龍韋克斯 Wex the Extreme Wyrm',bars:5,raid:36,phases:['100-60% 靜息巨龍','60-25% 升壓散熱','25-0% 極龍狂奔'],la:'回音直劍・聽潮',source:'Integral Factor 非正典名稱錨點，機制為本計畫原創'};
export const FLAGS = ['flag_f016_water_ledger_to_f017','flag_f017_steam_ledger_calibrated','flag_f017_echo_calibration_shared','flag_f017_caravan_ash_fertilizer','flag_f017_trap_trail_restored','flag_f017_echo_ledger_to_f018'];
