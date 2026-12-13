---
quest_id: "quest-f024-pontoon-schedule"
floor: 24
strata_act: 3
title_zh: "換橋時刻"
title_en: "The Pontoon Schedule"
quest_type: "主線戰役"
estimated_duration_min: 60
cross_floor_thread: ""
prerequisites: []
world_flags_set:
  - "flag_f024_north_isle_route_open"
ai_assisted: true
ai_role: "AI 依原作考據與計畫規範原創任務（分支與 World Flags），待人類層主審校；原作事件僅作背景、不改寫結局"
human_curator: "@roblox01011"
ai_workflow: "AI 依原作考據與計畫規範輔助擴寫，待人類層主審校"
---

# 📜 劇本與任務：換橋時刻

> **考據聲明**：【本計畫原創】任務。原作未描寫第 24 層 SAO 時期事件；正典錨點僅為 Panareze 人工島與浮橋群島地貌，劇情、NPC 與獎勵均為原創，不改寫原作事件。

## 1. 劇情核心
北島航道因錨鏈故障無法穩定開啟，攻略組被擋在迷宮塔外。橋守人蓓拉的水位表與實際水位出現落差，玩家須查明是湖床鋼柱錨點鬆動，還是有人動了絞盤。情感張力：整座城的日常（漁市、渡船、商隊）都靠換橋時刻運轉，攻略不能以癱瘓城鎮為代價。

## 2. 觸發與感官開場
清晨換橋時刻，絞盤聲中一段浮橋卡在半途，橋板傾斜、貨車停滯，玩家在漁市騷動中接取。

## 3. 分支
- **第一幕**：讀換橋牌、跟隨蓓拉巡檢錨鏈，學習水位表判讀。
- **第二幕**：潛入橋下檢修（游泳檢定）或搭渡船繞行沉船礁查錨點。
  - **分支 A（搶修）**：立即固定鬆動錨點，北島航道提早開啟，但蘆葦島航線停駛一日，漁市物價上漲。
  - **分支 B（排程協調）**：說服漁市與商隊讓出暮橋時段，航道晚一日開啟，城鎮關係提升、獲得渡船折扣。
- **第三幕**：北島航道開啟，迷宮塔入口解鎖；蓓拉提醒「橋通了，不代表對岸安全」。

## 4. World Flags 與獎勵
寫入 `flag_f024_north_isle_route_open`；分支差異以 `flag_f024_pontoon_rushed`／`flag_f024_pontoon_coordinated` 記錄。獎勵湖底銀沙與 Act III 帶內 Col，不超 progression-curve。
