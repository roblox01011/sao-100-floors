---
quest_id: "quest-f024-northern-rumor"
floor: 24
strata_act: 3
title_zh: "北方的傳聞"
title_en: "A Rumor from the North"
quest_type: "支線任務 / 情報驗證"
estimated_duration_min: 40
cross_floor_thread: "埋伏 025 層（只埋伏筆）"
prerequisites: []
world_flags_set:
  - "flag_f024_info_verification_to_f025"
ai_assisted: true
ai_role: "AI 依原作考據與計畫規範原創任務（分支與 World Flags），待人類層主審校；原作事件僅作背景、不改寫結局"
human_curator: "@roblox01011"
ai_workflow: "AI 依原作考據與計畫規範輔助擴寫，待人類層主審校"
---

# 📜 劇本與任務：北方的傳聞

> **考據聲明**：【本計畫原創】任務。原作未描寫第 24 層 SAO 時期事件；正典錨點僅為 Panareze 人工島與浮橋群島地貌，劇情、NPC 與獎勵均為原創，不改寫原作事件。

## 1. 劇情核心
一則「上層 Boss 弱點」的情報在帕納雷澤酒館流傳，來源不明、價格不低。玩家受橋守所之託查證：情報的每一環節（誰看見、誰轉述、誰加價）都要驗證。**本任務只埋「情報驗證」伏筆，不定義第 25 層的 Boss、事件或結局**；25 層正典錨點（Giltstein、最初的慘劇）由該層層主處理。

## 2. 觸發與感官開場
暮橋時段的酒館，烤魚香與壓低的交談聲中，情報販子把一張寫滿「弱點」的紙推過桌面。

## 3. 分支
- **第一幕**：訪談三名轉述者，發現細節互相矛盾。
- **第二幕**：追溯源頭，發現情報源自封測時期的舊筆記與想像加工。
  - **分支 A（公開闢謠）**：在橋守所公告驗證結果，情報價格崩盤，玩家得城鎮信任。
  - **分支 B（私下警告攻略組）**：只通知前線聯絡人，避免恐慌，但酒館傳聞繼續流傳。
- **第三幕**：蓓拉在換橋牌背面寫下一句話：「沒驗證過的橋，不要踩。」

## 4. World Flags 與獎勵
寫入 `flag_f024_info_verification_to_f025`，分支以 `flag_f024_rumor_debunked_public`／`flag_f024_rumor_warned_private` 記錄，留給 25 層接力。獎勵情報驗證聲望與 Act III 帶內 Col。
