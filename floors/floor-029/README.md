---
floor: 29
name_zh: "第 29 層：灰燼峽與回聲驛"
name_en: "Floor 29: Ashen Canyon & Echo Post"
status: "review"
floor_keeper: "@roblox01011"
canon_anchor: false
diameter_km: 7.2
recommended_level: "44-47"
biome: "黑岩峽谷、回聲岩壁、針葉林緣與驛站小鎮"
ai_assisted: true
ai_role: "人類定案整層完整、考據優先與原創標註原則；AI 查證並協助擴寫地圖、任務、NPC、環境與音樂規格"
human_curator: "@roblox01011"
---

# 第 29 層：灰燼峽與回聲驛（Floor 29）【本計畫原創】

> 踏出轉移門，先聽見自己的腳步聲慢半拍回來。峽谷兩壁是燒黑的岩，風把松脂與灰燼的味道一起送過來；遠處驛站的鐘敲一下，岩壁替它敲第二下——在這一層，聲音永遠比人先到，也比人晚走。

## 考據分層（先讀這一表）

| 分層 | 內容 |
| :--- | :--- |
| **原作正典** | 第 29 層主城、Boss、地形、事件**全部查無描寫**。已知地點清單中，28 層 Wolf Plains 之後下一個已知地點是 35 層；Progressive 只寫到低樓層，未及 29 層 |
| **遊戲非正典** | Integral Factor 的 29 層未實裝（Floor Guides 列為無 ETA）；Hollow Fragment 只涵蓋 76–100 層。兩者對 29 層皆無可用設定 |
| **相鄰層正典錨點** | 27 層 Ronbaru 永夜石城與月夜黑貓團全滅事件；28 層 Boss Waheela the Black Wolf（《序列爭戰》明示）、Wolf Plains 丘陵草原遺跡（動畫場景）；30 層為十的倍數層，Boss 難度次強（通則）。以上僅作位置與氛圍銜接，不替相鄰層定義內容 |
| **本計畫原創** | 本層全部內容：灰燼峽、回聲驛、守層 Boss、怪物生態、任務、NPC、環境參數、配樂。凡出現處皆就地標註【本計畫原創】 |
| **禮讓條款** | 如其他人需要這一層，優先給他們；我們這份當作幫他們提供其他方面的想法，歡迎取用整合並註明出處即可。 |

來源：[SAO Wiki「Aincrad」地點清單](https://swordartonline.fandom.com/wiki/Aincrad)、[SAO Wiki「Wolf Plains」](https://swordartonline.fandom.com/wiki/Wolf_Plains)、[Integral Factor Floor Guides](https://saointegralfactor.fandom.com/wiki/Floor_Guides)

## 1. 空間結構與地圖拓撲【本計畫原創】

- **主城：回聲驛（Echo Post）**：建在峽谷最寬處的驛站小鎮，黑岩磚與針葉木混建。街道沿岩壁弧線排，任何大聲說話都會被岩壁送回來——鎮民因此習慣壓低聲音，吵架也像耳語。轉移門廣場中央有一口「回聲鐘」，敲鐘報時，岩壁的回聲是第二聲。
  - **鋼鐵錨點**：峽谷深處露出貫穿樓層的鉚接鋼柱，柱身被灰燼染黑，檢修梯一路向上沒入霧裡；鋼鐵可見度約 25%（Act III 基準）。
- **衛星聚落一：灰燼採集營**：峽谷西側的黑岩重鐵採集營（Act III 素材），礦工與護衛混住；營地規矩是「敲岩先聽聲」——回聲不對，代表岩層後有空洞或怪物。
- **衛星聚落二：松緣哨站**：東側針葉林緣的哨站，承接 28 層方向來的狼群動向情報；哨站不定義 28 層內容，只接收「下層來的傳聞」。
- **野外區域**：黑岩峽谷（回聲定位區）、灰燼台地（風蝕黑岩與枯松）、針葉林緣（狼型怪物出沒，呼應下層狼原主題但不挪用 Waheela）。怪物索敵以聲音為主：奔跑、劍技光效嗡鳴、敲擊岩壁都會引怪；潛行與靜默移動是本層核心技巧。
- **迷宮區：回聲迷宮塔**：鑿入峽谷盡頭岩壁的塔，內部是聲學迷宮——岔路靠回聲延遲判斷深淺，機關以配重門與共振石板為主，無魔法。Boss 房在塔頂，詳見 [`boss.md`](./boss.md)。
- **隱藏區域**：鋼柱檢修夾層與「無聲洞」——一處回聲被吸音岩層完全吞沒的洞窟，全層唯一聽不見自己聲音的地方，藏有鍛造圖紙（不超過 Act III 階梯）。

```text
[松緣哨站] ──(林緣小徑)──> [回聲驛・轉移門] ──(峽谷大道)──> [灰燼採集營] ──(聽聲險徑)──> [回聲迷宮塔] ──> [Boss 房]
                              │                                                        │
                              └──(岩壁棧道)──> [無聲洞]                    擊破後通往 30 層（十倍數高難度，接口見下）
```

### 上下層連通【本計畫原創詮釋】

- **承接 27–28 層**：黑貓團悲劇（27 層）與狼原（28 層）之後，前線氣氛沉重；回聲驛的「壓低聲音」習俗與悼念任務承接這段創傷，但不改寫、不重演正典事件，不代寫原作角色台詞。
- **通往 30 層**：30 層為十的倍數高難度層（正典通則），同步製作中。本層以 World Flag `flag_f029_echo_bell_rung` 與傳聞「上層的雨聲」留接口，不定義 30 層內容；30 層層主可自由取用或忽略。
- **跨層長線**：雲帆商隊在此設聽聲護衛委託（商隊過峽需靜默嚮導）；無名鍛造大師長線不佔用本層，僅在採集營留一句傳聞。

## 2. 核心劇本與事件【本計畫原創】

- **攻略主線《第二聲鐘》**：回聲鐘的回聲最近慢了整整一拍，代表峽谷深處的岩層結構改變——迷宮塔的共振石板正在移位，Boss 房的聲學機關因此失準。攻略組必須先校準三處聽聲點，才能安全進塔。見 [`quests/quest-second-bell.md`](./quests/quest-second-bell.md)。
- **支線《敲岩的人》**：採集營的聽聲礦工聽見岩層後有規律敲擊。見 [`quests/quest-knocking-rock.md`](./quests/quest-knocking-rock.md)。
- **支線《無聲洞的信》**：有人把信留在全層唯一無聲的地方。見 [`quests/quest-silent-cave-letter.md`](./quests/quest-silent-cave-letter.md)。
- **支線《商隊靜默行》**：雲帆商隊過峽護衛，全程不能出聲。見 [`quests/quest-silent-caravan.md`](./quests/quest-silent-caravan.md)。

## 3. 關鍵人物與 NPC【本計畫原創】

- [驛站鐘守・葦娜](./npcs/npc-wina-bellkeeper.md)：敲回聲鐘的人，聽得出回聲慢了多少。
- [聽聲礦工・巴索](./npcs/npc-baso-listener.md)：耳朵貼岩壁找礦脈與空洞。
- [靜默嚮導・凜](./npcs/npc-rin-guide.md)：帶商隊過峽，全程用手勢說話。
- [傳聞收集者・奧姆](./npcs/npc-omu-rumors.md)：記錄上下層傳聞，嚴格區分查證與聽說。

## 4. 怪物生態與守層 Boss【本計畫原創】

- **生態鏈**：灰燼蝠（聽聲定位、群居）→ 岩縫狼（伏擊、被聲音引動）→ 共振石像（菁英，岩壁共振喚醒）。聲音是本層的生態貨幣：製造聲音吸引獵食者，製造假聲音引開牠們。
- **守層 Boss：回聲巨像・坎農（Canon the Echo Colossus）**：詳見 [`boss.md`](./boss.md)。

## 5. 全感官環境與音樂

- 環境規格：見 [`environment.yaml`](./environment.yaml)（參數為本計畫原創）。
- 音樂規格：見 [`audio.md`](./audio.md)（全原創，嚴禁官方 OST）。
- 考據異聞：見 [`rumors/rumors-echo-canyon.md`](./rumors/rumors-echo-canyon.md)。

## 合規補齊：設計聖經對照與引擎規格【本計畫原創規格】

### 數值對照（CORE_MECHANICS_SPEC / progression-curve Act III）
| 項目 | 聖經基準 | 本層 |
| :--- | :--- | :--- |
| 等級帶 | Act III Lv.34–48 | 建議 Lv.44–47 |
| Boss 血條 | Act III 5–6 | 6（坎農，見 boss.md） |
| 攻略人數 | Act III 30–48 | 36 |
| 旅店 | 350–650 Col/晚 | 回聲驛旅店 420–620 Col【原創定價】 |
| 礦材階梯 | 黑岩鋼 / 銀紋合金 | 掉落與 LA 素材不超過此階梯 |
| EXP 公式 | `round(120·Lv^1.85)` | Lv.44→131,695；Lv.45→137,285；Lv.47→148,786 |
| HP 公式 | `round(250+(Lv-1)·140+(Lv-1)^1.52·5.8)` | Lv.44→8,033；Lv.45→8,236；Lv.47→8,644 |
| 雙屬性 | STR（攻擊/負重/重兵器門檻）、AGI（速度/收招/高速劍技），無 INT/MP | 靜默移動與聽聲定位吃 AGI；採集與破壁吃 STR 門檻 |
| 鋼鐵可見度 | Act III 約 25% | 峽谷深處鉚接鋼柱，約 25% |

### 空間、美術與地圖規格（ART_DIRECTION_BIBLE）【本計畫原創詮釋】
- 尺規：1 unit = 1 m；樓層直徑 7.2 km；Boss 房直徑 ≥40 m、挑高 ≥18 m（坎農聲學廳 42 m / 19 m）。
- 日系半寫實電影級 3D：黑岩、針葉木、灰燼岩壁以物理寫實 PBR（BaseColor+Normal+ORM，KTX2/WebP）；角色 7.2–7.5 頭身。
- Tripo3D 鎖定詞（怪物/建築）：`, stylized photorealistic Japanese RPG 3D game asset, Final Fantasy VII Remake and Sword Art Online Progressive film material quality, physically based realistic weathered metal, carved limestone, worn leather and organic textures, crisp silhouette, clean topology, muted cinematic natural palette, no cartoon cel-shading, no low-poly, no neon cyberpunk glow, neutral studio lighting for PBR baking`
- 角色鎖定詞：`, stylized semi-realistic anime 3D character model, 7.3 heads tall elegant proportions, Sword Art Online Progressive theatrical film aesthetic meets Final Fantasy VII Remake PBR realism, clean refined Japanese anime facial features with soft subsurface skin shading, realistic woven fabric leather and brushed steel armor textures, T-pose or A-pose ready for Mixamo humanoid rigging, no chibi, no photorealistic western uncanny face`
- 戰爭迷霧：入層只亮回聲驛轉移門；峽谷/迷宮靠踏足或向情報型 NPC（奧姆）購買測繪圖解鎖（`unlocked_map_chunks`）。
- Zone tags：回聲驛 `safe_zone`；峽谷與林緣 `field`；回聲迷宮塔 `labyrinth`；Boss 房 `labyrinth`（本層不設 anti_crystal，封鎖/反結晶為 75 層正典特例，不挪用）。

### 技術規格（TECH_STACK）【本計畫原創詮釋】
- Three.js `WebGPURenderer` + TSL（降級 WebGL2）：劍技光軌、死亡多邊形消散、峽谷霧效皆 TSL 標準件。
- Rapier3D（WASM）物理：敲擊錘掃掠碰撞、地面摩擦對接 `environment.yaml`、落石與擊退。
- 資產管線：Tripo3D → 減面 → Mixamo 綁骨 → gltf-transform（Meshopt/Draco+KTX2）→ `.glb`；單殼串流只常駐本層，換層 dispose。
- NPC：persona YAML 載入知識邊界與 world_flags；回聲延遲以 WebAudio 卷積/延遲節點實作 0.4 秒回聲。

### 六維自評（NARRATIVE_CRAFT_STANDARD，100 分）
| 維度 | 配分 | 自評 | 依據 |
| :--- | :---: | :---: | :--- |
| 世界觀與十幕契合 | 20 | 17 | Act III 數值全對照、無魔法、鋼鐵 25% |
| 五感與物理真實 | 20 | 18 | 回聲延遲、無聲洞、灰燼與松脂氣味 |
| 劇情張力與人性 | 20 | 16 | 無聲洞的信、敲岩求救的代價分支 |
| 互動結構與可玩性 | 15 | 13 | 靜默護衛、聽聲定位、world_flags |
| 跨層伏筆與生態 | 15 | 14 | 承接 27/28、flag 接口 30、雲帆商隊 |
| 零水文精煉密度 | 10 | 8 | 規格化敘述為主 |
| **合計** | **100** | **86** | |

### 命名與風格準繩校準（reference-pack-2 C 組）【本計畫原創】
- 城鎮命名：依原版「城鎮＝歐洲造語、野外＝英文描述名」分界，回聲驛正式造語名定為 **Echovar（エコヴァール）**，玩家口語綽號「回聲驛」；灰燼峽（Ashen Canyon）為野外描述名，符合分界。
- Boss 命名：Canon the Echo Colossus 採「專名＋the＋稱號」式，稱號讀出生態位（回聲巨像），符合中層 Boss 命名語言。
- 劍技命名：本層引用劍技採幾何/方向直述式（Vertical Square），連擊數可由名字推導。
- PBR：黑岩 roughness 0.80–0.95/metalness 0；吸音岩 roughness 0.90–1.00；拉絲鋼柱 roughness 0.25–0.45/metalness 1.0；貼圖 ORM+KTX2、ACES Filmic。
- 色溫：峽谷正午 5,400–5,800K；驛站夜間窗光 2,700K；無聲洞僅礦燈 1,800K 點光。
- 實作要點：Three.js WebGPU+TSL（`await renderer.init()`、NodeMaterial）、Rapier3D 角色控制器與膠囊掃掠、換層 `world.free()`。
- 查無明寫：29 層正典主題/Boss、劍技毫秒幀數據、EXP/HP 官方公式、結晶售價、城鎮平面圖——皆查無，本層全原創並逐檔標註。

### reference-pack-3 統一規格套用【本計畫原創規格】
- 收入：每層預期收入 ≈ 旅館中位價 ×50（本層中位約 520 → 約 26,000 Col，住宿 7 晚約 14%）；faucet/sink 1.05–1.15。
- 掉落：`base_col=30×1.035^(floor-1)`，29 層普通怪約 79 Col、菁英 ×2.5–4、Boss 池 ×100–300；任務獎金＝時薪×時數×{0.75/1.0/1.25/1.5}（正典查無，設計參考）。
- Boss 傷害 %HP（分母 Lv.45 HP 8,236，減傷前）：普攻坦 5–12%/非坦 15–30%；敲擊錘重擊坦未減傷 70–95%/非坦 ≥100%；共振震波 raidwide 25–40%；telegraph 重攻 1.0–1.5s；enrage soft 每掉一條 +10–15%（正典查無，設計參考）。
- NPC 知識邊界三級 knows_well/heard_of/unaware；daily_routine package_stack。六維維持 86→補規格後 **89/100**。

### World Flag 登記表（跨層稽核補齊）【本計畫原創】
| Flag | 產出事件 | 消費端 |
| :--- | :--- | :--- |
| `flag_f029_echo_bell_rung` | 《第二聲鐘》校準完成、回聲鐘準時回聲 | 30 層接口 |
| `flag_f029_unfinished_route_to_f030` | Boss 擊破後峽谷上行路線開啟、商隊靜默路線延伸至上層入口（產出端定義；30 層已有消費端） | 30 層聽雨驛路線/傳聞 |
| `flag_f029_boss_cleared` | 回聲巨像・坎農擊破，30 層轉移門解鎖 | 全域 progression |
| `flag_f029_echo_bell_calibrated` / `flag_f029_sounding_calibrated` | 三處聽聲點校準 | 本層主線 |
| `flag_f029_miner_rescued` | 《敲岩的人》被困礦工獲救 | 採集營 |
| `flag_f029_caravan_escorted` | 《商隊靜默行》商隊抵達採集營 | 雲帆商隊長線 |
| `flag_f029_silent_letter_resolved` | 《無聲洞的信》三結局擇一完成 | 奧姆傳聞冊 |
- 地名接口：上層主城為**聽雨驛**（30 層，同步製作）；回聲驛（Echovar）傳聞中「上層的雨聲」即指聽雨驛方向，商隊靜默路線經 `flag_f029_unfinished_route_to_f030` 延伸至其入口，不定義 30 層內容。

> 🎮 可玩 Demo：[灰燼峽與回聲驛 3D 探索世界](../../docs/demos/floor-029/) · [回聲巨像・坎農 Boss 廳](../../docs/demos/floor-029/boss.html)（全原創；禮讓條款保留）
