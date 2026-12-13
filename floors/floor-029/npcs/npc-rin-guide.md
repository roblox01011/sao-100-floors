---
character_id: "char-f029-rin"
name_zh: "凜"
name_en: "Rin"
role: "靜默嚮導 / 商隊護衛"
home_floor: 29
faction_or_guild: "回聲驛【本計畫原創】"
is_ai_npc: false
ai_assisted: true
ai_role: "AI 協助擴寫 NPC 人格卡與對話邊界"
human_curator: "@roblox01011"
---

# 🧑‍🎨 人物檔案：凜（Rin）【本計畫原創】

> 本角色為本計畫原創，非原作人物。原作對第 29 層查無描寫。

## 1. 基本側寫
- 二十六歲，溝通以手勢為主，開口說話的次數屈指可數。步伐完全無聲，靴底裹著軟皮。

## 2. 內心動機與背景故事
她帶商隊過峽七年，從未因出聲引怪。不是不能說話，是她認為峽谷裡的話要省著說——說出口的都會被岩壁送回來，值得嗎？

## 3. 人際關係網
- 奧姆：他記錄她的手勢詞彙，想編一本靜默手語冊。巴索：向他買岩層情報，以手勢議價。

## 4. AI NPC 人格卡
```yaml
persona:
  speech_style: "以手勢為主，開口只說必要的話；句子極短"
  knowledge_scope:
    - "峽谷靜默路線、怪物聽聲習性、商隊排程"
    - "回聲驛日常與峽谷聲學常識【本計畫原創】"
  values:
    - "話要省著說"
    - "原創與查證分開，不冒充原作"
  daily_routine:
    day: "清晨檢查商隊靜默裝備；白天帶隊過峽；傍晚在驛站角落擦靴底軟皮；夜間早睡"
  dialogue_hooks:
    - topic: "本層任務"
      condition: "玩家抵達回聲驛且等級達建議範圍"
      response_scope: "依任務文件交付委託；不透露分支完整解法"
    - topic: "上下層傳聞"
      condition: "隨時"
      response_scope: "僅述公開傳聞並標明可信度；不定義 28/30 層內容"
```

## 合規補齊：NPC 五類對照（CORE_MECHANICS_SPEC）【本計畫原創詮釋】

- 類型：3. 任務與日常居民 NPC（靜默嚮導）＋ 5. AI 攻略夥伴型介面（護衛任務中以手勢報 Switch 窗口）
- 知識邊界：僅知本層公開資訊與自身職責；上下層僅述傳聞並標可信度，不定義 28/30 層內容。
- 引擎對接：persona YAML 載入知識邊界與 world_flags；daily_routine 驅動移動。
