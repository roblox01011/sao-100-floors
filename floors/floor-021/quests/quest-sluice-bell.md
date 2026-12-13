---
quest_id: "quest-f021-sluice-bell"
floor: 21
strata_act: 3
title_zh: "水鐘停擺的那一格"
title_en: "The Stuck Tick of the Water Clock"
quest_type: "主線任務 / 調查與開閘"
estimated_duration_min: 90
cross_floor_thread: "承接第 20 層讀影判時（已合併 floors/floor-020/）"
prerequisites:
- "抵達歸水鎮並與水鐘師奧蕾對話"
- "建議等級 Lv.34–38"
world_flags_set:
- "flag_f021_sluice_schedule_public"
- "flag_f021_dam_discovered"
ai_assisted: true
ai_workflow: "全為本計畫原創；數值對齊 Act III progression curve"
human_curator: "@roblox01011"
---

# 📜 劇本與任務：水鐘停擺的那一格

> 鎮民要的是明天還有水，攻略組要的是今天就上樓。兩邊共用同一格時間，才不用互相偷。

## 1. 劇情核心與情感張力
主閘門配重鏈卡死，水鐘停在一格：歸水鎮分水道乾涸、迷宮下層淹水。鎮民指責攻略組偷開閘搶水，攻略組指責鎮民藏著時刻表不公開。玩家要證明停擺不是任何一邊的錯——是閘守巨獺築壩堵住了主水道。Act III「日常與前線摩擦」的開幕主線。

## 2. 分幕與分支
- **第一幕：對錶**——借第 20 層影線校準法（承接已合併第 20 層測繪智慧）核對水鐘漂移，發現停擺是外力卡住配重，非排程誤差。完成寫入 `flag_f021_dam_discovered` 的前置線索。
- **第二幕：查閘**——沿水道逆流追查，在主水道發現三層壩體與巨獺巢，沿途清閘口守衛蟹（Lv.37）。
- **第三幕：開閘**——放水期窗口內分工守三道閘門、引水沖壩，逼 Boss 現身（銜接 boss.md 決戰）。
- **分支 A（公開時刻表）**：說服奧蕾把水鐘時刻表刻上廣場石板，鎮民與攻略組共用排程，寫入 `flag_f021_sluice_schedule_public`；閘口站補給價格下降一成。
- **分支 B（前線優先）**：先開閘通迷宮、鎮子晚一個循環供水；攻略速度快，但歸水鎮旅店與市集價格上漲，記名牆邊會有人低聲抱怨。

## 3. 世界狀態、獎勵與伏筆
- **獎勵**：6,000 Col、黑岩重鐵 ×3；分支 A 另解鎖水鐘時刻表查詢（查當前循環剩餘時間）。
- **伏筆**：壩體原木上刻著往上游的箭頭與魚形記號，指向第 22 層湖畔方向（銜接〈松苗上樓〉）。
