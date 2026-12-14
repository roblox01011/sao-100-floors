// Floor 18 world data — from floors/floor-018 docs, no invented numbers【原創標註見 README】
export const WORLD={floor:18,name:"絆索濕原與結繩驛鎮",diameter_km:8.3,level:"29-32",
flags_in:["flag_f017_echo_ledger_to_f018"],flags_out:["flag_f018_trap_knot_language_learned","flag_f018_reversed_trap_warning"],
npcs:[
 {id:"npc_f018_caravan",name:"羅文·雲帆",role:"商隊領隊",routine:{morning:"驛站點貨看繩鈴",noon:"押隊過棧道",evening:"寫商路回報",night:"驛站夜值"},line:"三結是商路，繩尾反向就是被人動過。"},
 {id:"npc_f018_echo",name:"莉娜·回聲",role:"測繪信使",routine:{morning:"校聽樁",noon:"送回音帳本",evening:"整理判讀",night:"就寢"},line:"敲樁聽音：高是空心，低是實土。"},
 {id:"npc_f018_knot",name:"多瑪·結繩",role:"結繩工匠",routine:{morning:"浸繩開工",noon:"結繩製索",evening:"驗張力",night:"夜巡結繩柱"},line:"結繩是這層的語言，學會了就不會迷路。"},
 {id:"npc_f018_tracker",name:"赫魯·獵徑",role:"老獵人",routine:{morning:"巡獸道",noon:"帶路判陷阱",evening:"磨獵刀",night:"守夜哨"},line:"無風而鈴響，獵徑上有東西在動繩子。"}],
quests:[{id:"quest-f018-echo-chart",title:"回音測繪圖",chain:["接莉娜委託","敲樁判空心×3","回報結繩驛"],flag:"flag_f018_trap_knot_language_learned"}],
boss:{name:"The Dire Tusk",hp_bars:5,phases:["鎖鏈拘束衝撞","掙脫鎖鏈橫掃","斬斷狂怒"],telegraph_s:1.2}};
