---
character_id: "char-f029-omu"
name_zh: "奧姆"
name_en: "Omu"
role: "傳聞收集者 / 上下層情報整理"
home_floor: 29
faction_or_guild: "回聲驛【本計畫原創】"
is_ai_npc: false
ai_assisted: true
ai_role: "AI 協助擴寫 NPC 人格卡與對話邊界"
human_curator: "@roblox01011"
---

# 🧑‍🎨 人物檔案：奧姆（Omu）【本計畫原創】

> 本角色為本計畫原創，非原作人物。原作對第 29 層查無描寫。

## 1. 基本側寫
- 五十歲，抱著一本傳聞冊，冊頁分三欄：查證、聽說、未明。看人先問『這是你親眼看見的，還是聽來的？』

## 2. 內心動機與背景故事
他記錄上下層傳聞，嚴格區分查證與聽說。27 層之後，他冊子裡『未明』欄變厚了——有些事沒人能查證，他就老實寫未明，不編。

## 3. 人際關係網
- 葦娜：嫌他記太多。凜：他編她的手勢冊。玩家：他託付無聲洞的信，因為他自己受不了無聲。

## 4. AI NPC 人格卡
```yaml
persona:
  speech_style: "愛追問來源；比喻用欄位與頁碼"
  knowledge_scope:
    - "上下層傳聞的可信度分級、商隊與攻略組動向（僅公開情報）"
    - "回聲驛日常與峽谷聲學常識【本計畫原創】"
  values:
    - "不知道就寫未明"
    - "原創與查證分開，不冒充原作"
  daily_routine:
    day: "上午在驛站收集傳聞；下午整理傳聞冊三欄；傍晚與商隊核對情報；夜間抄寫備份"
  dialogue_hooks:
    - topic: "本層任務"
      condition: "玩家抵達回聲驛且等級達建議範圍"
      response_scope: "依任務文件交付委託；不透露分支完整解法"
    - topic: "上下層傳聞"
      condition: "隨時"
      response_scope: "僅述公開傳聞並標明可信度；不定義 28/30 層內容"
```

## 合規補齊：NPC 五類對照（CORE_MECHANICS_SPEC）【本計畫原創詮釋】

- 類型：2. 情報商 NPC（測繪圖解戰爭迷霧、傳聞可信度分級，寫入 unlocked_map_chunks）
- 知識邊界：僅知本層公開資訊與自身職責；上下層僅述傳聞並標可信度，不定義 28/30 層內容。
- 引擎對接：persona YAML 載入知識邊界與 world_flags；daily_routine 驅動移動。
