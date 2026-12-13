---
floor: 29
boss_id: "boss-floor-029"
name_zh: "回聲巨像・坎農"
name_en: "Canon the Echo Colossus"
hp_bars: 6
archetype: "機關造物 / 黑岩巨像與共振腔壓制"
recommended_raid_size: 36
weaknesses: ["胸口共振腔核心", "膝部配重關節", "背部吸音石板（擊碎後回聲增幅失效）"]
last_attack_bonus: "回聲之核（Echo Core，鍛造素材）【本計畫原創】"
ai_assisted: true
ai_role: "AI 協助設計 Boss 機制與前搖規格"
human_curator: "@roblox01011"
---

# 👹 Boss 檔案：回聲巨像・坎農【本計畫原創】

> 原作對第 29 層 Boss 查無描寫，本 Boss 全為本計畫原創。數值依 Act III 曲線：HP 6 條（基準 5–6）、攻略 36 人（基準 30–48）、素材黑岩鋼／銀紋合金階梯。禮讓條款：如其他人需要這一層，優先給他們；我們這份當作幫他們提供其他方面的想法，歡迎取用整合並註明出處即可。

## 1. 外觀與登場演出【本計畫原創】

- **體型**：站立高約 8.5 m，黑岩與鉚接鋼骨拼合，胸口有一個敞開的共振腔，腔內懸著銀紋合金振片；雙臂末端是敲擊錘，背部覆吸音石板。
- **登場**：Boss 房是圓形聲學廳，牆面全是弧形反射岩。隊伍進門時巨像靜止，任何腳步聲都被放大回傳；第一名玩家出聲或奔跑，振片開始嗡鳴，巨像才緩緩抬頭——它不是被看見喚醒的，是被聽見喚醒的。

## 2. 戰鬥場地與環境互動【本計畫原創】

- **回聲增幅**：廳內所有聲音延遲約 0.4 秒回傳並放大。劍技光效嗡鳴、敲擊、吶喊都會累積「共振值」；共振值滿時巨像釋放全場震波。攻略組必須控制出聲節奏——這是本戰的核心資源管理。
- **吸音石板**：場地四周立有吸音石板，站在石板後方出聲不累積共振；石板可被巨像擊碎，安全區隨戰鬥推進減少。
- **無魔法**：所有效果皆為聲學共振與機關配重，不使用任何超自然能力。

## 3. 階段機制與技能表【本計畫原創】

### Phase 1（HP 100%～60%：聽聲辨位）
| 招式 | 前搖 | 應對 |
| :--- | :--- | :--- |
| 敲擊震波 | 錘臂高舉＋振片低鳴，≥1.0 秒 | 離開落點扇形；震波沿地面擴散，跳躍或站上石板基座 |
| 回聲定位 | 巨像側頭、振片逐片亮起，≥0.8 秒 | 全員靜止靜默 2 秒；移動或出聲者被鎖定追擊 |
| 側掃錘 | 肩部配重滑動聲，≥0.8 秒 | 盾衛格擋後 Switch，輸出膝部關節 |

### Phase 2（HP 60%～25%：共振失控）
- 共振值累積速度加倍，吸音石板開始被逐一擊碎（有明確落點預警）。
- 新增「假回聲」：巨像模仿隊伍的敲擊訊號製造假前搖，情報員須以振片亮度真偽辨別——情報差殺機，但永遠有可辨識的視覺差異，不做無預警秒殺。

### Phase 3（HP 25%～0%：最後一聲）
- 共振腔完全敞開，核心暴露，輸出窗口與震波頻率同時最高。Switch 輪替節奏由情報員以手勢指揮（出聲指揮會餵共振值）——全隊在沉默中打完最後一條血。

## 4. 攻略組經典戰術與翻車點【本計畫原創】

- **陣型**：坦組貼身牽制、Switch 組打膝部與核心、情報員站吸音石板後以手勢報招、補給組管共振值讀數。
- **翻車點**：① 開場奔跑集結，共振值瞬間爆滿；② 用喊聲指揮，越喊越危險；③ 假回聲階段全員被騙出格擋，硬直被真招收割。

## 5. 掉落物與 LA 獎勵【本計畫原創】

- 常規掉落：黑岩重鐵、銀紋合金片、共振振片。
- LA 獎勵：「回聲之核」鍛造素材，成品不超過黑岩鋼／銀紋合金階梯（遵守曲線 max_weapon_tier_leap: 1）。

## 合規補齊：幀數據 JSON【本計畫原創規格】

> 場地：聲學廳直徑 42 m、挑高 19 m（≥40 m / ≥18 m 基準），zone tag `labyrinth`；不設 anti_crystal（該為 75 層正典特例）。所有大招前搖 ≥0.8 秒；Switch 窗口為敲擊錘格擋後僵直。

```json
{
  "boss_id": "boss-floor-029",
  "hp_bars": 6,
  "raid_size": 36,
  "zone_tags": ["labyrinth"],
  "arena": { "diameter_m": 42, "ceiling_height_m": 19 },
  "moves": [
    {
      "move_id": "canon-hammer-slam",
      "pre_motion_ms": 1000,
      "post_motion_delay_ms": 1200,
      "switch_window_ms": 1200,
      "hits": [
        { "at_ms": 1050, "damage_mult": 2.4, "damage_type": "blunt", "root_impulse": [0, 0, 2.8], "hitbox": "sector_front_120", "hitstop_ms": 65 }
      ]
    },
    {
      "move_id": "canon-resonance-wave",
      "pre_motion_ms": 1200,
      "post_motion_delay_ms": 1500,
      "switch_window_ms": 1500,
      "hits": [
        { "at_ms": 1250, "damage_mult": 2.0, "damage_type": "blunt", "root_impulse": [0, 1.2, 0], "hitbox": "ring_full_arena", "hitstop_ms": 80 }
      ]
    }
  ],
  "sword_skill_reference": {
    "skill_id": "sword-vertical-square",
    "weapon_type": "one_handed_sword",
    "required_proficiency": 200,
    "trail_color": "#60C8FF",
    "pre_motion_ms": 220,
    "post_motion_delay_ms": 620,
    "hits": [
      { "at_ms": 260, "damage_mult": 1.15, "damage_type": "slash", "root_impulse": [0, 0, 1.8], "hitbox": "arc_vertical_up", "hitstop_ms": 35 },
      { "at_ms": 610, "damage_mult": 1.25, "damage_type": "slash", "root_impulse": [0, 0, 1.2], "hitbox": "arc_vertical_dn", "hitstop_ms": 40 },
      { "at_ms": 820, "damage_mult": 1.65, "damage_type": "slash", "root_impulse": [0, 0, 2.4], "hitbox": "arc_horizontal_l", "hitstop_ms": 65 }
    ]
  }
}
```
