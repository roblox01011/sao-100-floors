---
quest_id: "quest-f024-unfinished-chart"
floor: 24
strata_act: 3
title_zh: "測繪師的未完地圖"
title_en: "The Surveyor's Unfinished Chart"
quest_type: "支線任務"
estimated_duration_min: 40
cross_floor_thread: "承接 023 測繪接口（同步製作中）"
prerequisites: []
world_flags_set:
  - "flag_f024_survey_interface_from_f023"
ai_assisted: true
ai_role: "AI 依原作考據與計畫規範原創任務（分支與 World Flags），待人類層主審校；原作事件僅作背景、不改寫結局"
human_curator: "@roblox01011"
ai_workflow: "AI 依原作考據與計畫規範輔助擴寫，待人類層主審校"
---

# 📜 劇本與任務：測繪師的未完地圖

> **考據聲明**：【本計畫原創】任務。原作未描寫第 24 層 SAO 時期事件；正典錨點僅為 Panareze 人工島與浮橋群島地貌，劇情、NPC 與獎勵均為原創，不改寫原作事件。

## 1. 劇情核心
測繪師伊恩帶著一張從下層一路畫上來的未完地圖（承接 023 層測繪接口，023 同步製作中，本任務以 flag 留接口、不定義 023 內容），霧島群航道是最後空白。玩家護送測繪，在霧中以錨鏈聲與水位判讀定位。

## 2. 觸發與感官開場
橋守所旁，伊恩攤開被湖水打濕的地圖，霧島方向只剩一片空白與問號。

## 3. 分支
- **第一幕**：校準測繪工具，學習以浮橋段編號定位。
- **第二幕**：霧島群索敵受限，霧行鷺襲擾。
  - **分支 A（完整測繪）**：逐島登陸記錄，耗時但地圖完整，解鎖霧島捷徑。
  - **分支 B（航道優先）**：只測主航道，快速完成，霧島深處仍為未知（保留後續探索）。
- **第三幕**：地圖補完一角，伊恩說下一張空白在更上面——把筆遞給玩家看了一眼，又收回去。

## 4. World Flags 與獎勵
寫入 `flag_f024_survey_interface_from_f023` 與 `flag_f024_mist_isles_charted`（分支 A）／`flag_f024_mist_channel_only`（分支 B）。獎勵測繪工具與航道情報。
