---
floor: 26
quest_id: "quest_f026_oathbell_roster"
title_en: "The Empty Slots on the Roster Wall"
quest_type: "支線任務"
estimated_duration_min: 45
prerequisites: []
world_flags_set: ["flag_f026_oathbell_rung"]
strata_act: 3
title_zh: "名冊牆上的空位"
canon_status: "本計畫原創"
giver: "尤娜・名冊管理員【本計畫原創 NPC】"
ai_assisted: true
---

# 任務：名冊牆上的空位【本計畫原創】

## 概要
核對失聯者名單，尋找 25 層後未歸隊玩家的下落線索。本任務全為【本計畫原創】，不改寫原作事件；涉及 25 層慘案與 27 層傳聞處僅作餘波／接口。

## 流程（狀態機）
`unavailable → available → active(stage1 調查) → active(stage2 驗證) → ready_to_turn_in → completed`
- Stage 1 調查：與委託人對話，取得線索（情報標記信心度：目擊 0.9／轉述 0.6／傳聞 0.3）。
- Stage 2 驗證：實地核對至少兩條線索；只信傳聞直接行動會觸發 Soft Fail（繞路／遇伏），可回復，不鎖死。
- 分支：公開真相（名冊牆公告，情報所聲望+）或私下處理（委託人好感+）；兩分支匯合，World Flag 保留差異。

## 獎勵【原創數值】
經驗與 1,200 Col；情報驗證所折扣或誓鐘鎮聲望。

## World Flag
`flag_f026_oathbell_rung`

## 禮讓條款
如其他人需要這一層，優先給他們；我們這份當作幫他們提供其他方面的想法，歡迎取用整合並註明出處即可。
