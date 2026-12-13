---
quest_id: "quest-f024-caravan-transit"
floor: 24
strata_act: 3
title_zh: "浮橋下的貨"
title_en: "Cargo Under the Pontoon"
quest_type: "支線任務 / 商隊護衛"
estimated_duration_min: 45
cross_floor_thread: "長線二：雲帆商隊（F022→F024→上層）"
prerequisites: []
world_flags_set:
  - "flag_f024_caravan_transit_open"
ai_assisted: true
ai_role: "AI 依原作考據與計畫規範原創任務（分支與 World Flags），待人類層主審校；原作事件僅作背景、不改寫結局"
human_curator: "@roblox01011"
ai_workflow: "AI 依原作考據與計畫規範輔助擴寫，待人類層主審校"
---

# 📜 劇本與任務：浮橋下的貨

> **考據聲明**：【本計畫原創】任務。原作未描寫第 24 層 SAO 時期事件；正典錨點僅為 Panareze 人工島與浮橋群島地貌，劇情、NPC 與獎勵均為原創，不改寫原作事件。

## 1. 劇情核心
雲帆商隊在驛島轉運 22 層的淡水魚與針葉木材，貨船在浮橋下擱淺。玩家護衛打撈與轉運，在「貨可以慢、不能少」與換橋時刻壓力之間抉擇。承接長線二雲帆商隊，22 層為供應地（見 CROSS_FLOOR_THREADS）。

## 2. 觸發與感官開場
驛島碼頭，濕木頭與魚腥味中，聯絡人莎蔓逐箱敲貨聽聲，發現三箱木材進水。

## 3. 分支
- **第一幕**：清點貨物、查擱淺原因（水位判讀教學的應用）。
- **第二幕**：打撈時湖灘蟹鉗獸群聚。
  - **分支 A（保貨）**：先轉運木材再戰鬥，貨損最低但戰鬥難度上升。
  - **分支 B（保人）**：先疏散搬運工與清怪，部分貨物損毀，商隊信譽以「人命優先」上升。
- **第三幕**：貨物上橋出發，莎蔓在貨單末尾留一行往上層的轉運註記。

## 4. World Flags 與獎勵
寫入 `flag_f024_caravan_transit_open`，損貨結果以 `flag_f024_caravan_cargo_intact`／`flag_f024_caravan_cargo_lost` 記錄。獎勵商隊折扣與 Act III 帶內 Col。
