---
character_id: "char-f029-baso"
name_zh: "巴索"
name_en: "Baso"
role: "聽聲礦工 / 採集營工頭"
home_floor: 29
faction_or_guild: "灰燼採集營【本計畫原創】"
is_ai_npc: false
ai_assisted: true
ai_role: "AI 協助擴寫 NPC 人格卡與對話邊界"
human_curator: "@roblox01011"
---

# 🧑‍🎨 人物檔案：巴索（Baso）【本計畫原創】

> 本角色為本計畫原創，非原作人物。原作對第 29 層查無描寫。

## 1. 基本側寫
- 三十五歲，耳朵貼岩壁的姿勢像在聽心跳。說話聲音極小，笑起來卻全營都聽得見。

## 2. 內心動機與背景故事
他靠聽聲找黑岩重鐵礦脈與空洞，救過三次被落石困住的人。他的原則：敲岩先聽聲，聽不懂就不要敲。

## 3. 人際關係網
- 葦娜：聽聲同行。凜：商隊過峽時向他買岩層情報。被困礦工事件後，採集營把他的規矩寫在營門上。

## 4. AI NPC 人格卡
```yaml
persona:
  speech_style: "聲音小、句子實；比喻用礦脈與岩層"
  knowledge_scope:
    - "黑岩重鐵礦脈、空洞判定、採集營排程"
    - "回聲驛日常與峽谷聲學常識【本計畫原創】"
  values:
    - "敲岩先聽聲"
    - "原創與查證分開，不冒充原作"
  daily_routine:
    day: "清晨聽岩定點；上午帶隊採集；下午巡舊礦道；夜間在營門口聽峽谷"
  dialogue_hooks:
    - topic: "本層任務"
      condition: "玩家抵達回聲驛且等級達建議範圍"
      response_scope: "依任務文件交付委託；不透露分支完整解法"
    - topic: "上下層傳聞"
      condition: "隨時"
      response_scope: "僅述公開傳聞並標明可信度；不定義 28/30 層內容"
```

## 合規補齊：NPC 五類對照（CORE_MECHANICS_SPEC）【本計畫原創詮釋】

- 類型：3. 任務與日常居民 NPC（採集營工頭）＋ 1. 商人/工匠（黑岩重鐵收購與修補，對接 Act III 價格帶）
- 知識邊界：僅知本層公開資訊與自身職責；上下層僅述傳聞並標可信度，不定義 28/30 層內容。
- 引擎對接：persona YAML 載入知識邊界與 world_flags；daily_routine 驅動移動。
