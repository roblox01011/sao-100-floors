// Floor 23 world data — from floors/floor-023 docs【原創/IF非正典標註見 README】
export const WORLD={floor:23,name:"鍛冶橫丁與山茶花原",diameter_km:7.8,level:"37-40",
flags_in:["flag_f022_cloudsail_order_fulfilled"],flags_out:["flag_f023_forge_order_to_f024"],
npcs:[
 {name:"鍛冶師・源三",role:"刃物段師父",line:"刀不會騙人，交期會。"},
 {name:"炭窯頭・阿松",role:"炭窯村窯頭",line:"炭分三級，趕工的刀先問炭。"},
 {name:"商隊交接人・玲",role:"花原驛交接人",line:"22 層的針葉木到了，24 層的訂單等著。"},
 {name:"研磨學徒・小椿",role:"研磨段學徒",line:"砥石角度差一度，刃口就差一命。"}],
quests:[{title:"錘聲停下來的那天",chain:["查停錘原因","抉擇：趕工/慢工","開血眼塔"],flag:"flag_f023_forge_order_to_f024"}],
boss:{name:"The Bloody Eyes",hp_bars:5,phases:["睜眼","血眼","閉眼狂怒"]}};
