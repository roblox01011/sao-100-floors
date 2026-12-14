---
floor: 24
name_zh: "第 24 層：帕納雷澤與浮橋群島"
name_en: "Floor 24: Panareze and the Pontoon Archipelago"
status: "review"
floor_keeper: "@roblox01011"
canon_anchor: true
diameter_km: 7.7
recommended_level: "38-42"
biome: "大湖湖沼、人工島主城、浮橋連接的群島與北島迷宮塔"
ai_assisted: true
ai_role: "AI 依原作考據與計畫規範輔助擴寫整層（地圖拓撲、劇本、NPC、生態、Boss、環境與音樂規格），待人類層主審校；原創內容均已就地標註"
human_curator: "@roblox01011"
---

# 第 24 層：帕納雷澤與浮橋群島（Floor 24: Panareze）

> 踏出轉移門，腳下不是街道，是一座浮在湖心的人工島。晨霧還沒散，整座湖像一面被風輕輕推皺的銀鏡，無數小島散在水面上，浮橋一段一段把牠們串起來，橋板隨水波起伏，踩上去先聽見木頭與鐵鏈的輕響，鼻尖是湖水、蘆葦與烤魚的味道。遠處北島的迷宮塔影子壓在霧裡——而通往那裡的橋，今早剛被橋守人換了方向。

> **🌐 Languages / Playable Demo**：繁體中文（本頁） · **[English Edition (`README.en.md`)](./README.en.md)** · **[3D 完整世界試玩 ↗](https://waterdolphinkiller.github.io/sao-100-floors/demos/floor-024/)** · **[Boss 決戰廳 ↗](https://waterdolphinkiller.github.io/sao-100-floors/demos/floor-024/boss.html)** · **[Play in English ↗](https://waterdolphinkiller.github.io/sao-100-floors/demos/floor-024/?lang=en)**
>
> **可玩 Demo**（[`docs/demos/floor-024/`](../../docs/demos/floor-024/index.html)）：Panareze 湖心人工島與浮橋群島 3D 可探索世界＋北島迷宮塔 Boss 廳；接全站共用 `link-start-login.js`、`aincrad-lighting.js`（4× MSAA Contact AO＋Bloom）、GLB 綁骨載入器與 `sao-vfx.js`，模型/PBR 引用 `../floor-001/` 零重複二進位。4 位 NPC 全登場、4 條任務鏈（flag 狀態機，消費 `flag_f023_forge_order_to_f024`、埋 `flag_f024_info_verification_to_f025`）、怪物即時戰鬥、換橋時刻、渡船/商店/旅店經濟、存檔相容、三段畫質與手機觸控。內容照本層文件，原創部分均已註明。

## 0. 考據分層（Canon / Game / Original）

> 本層有原作正典錨點（主城與地貌），但 SAO 時期事件、NPC 與 Boss 原作未描寫。以下嚴格分層；未標註者不得視為原作設定，查無之處寫「原作未描寫」。

| 項目 | 原作正典（小說／動畫） | 遊戲非正典 | 本計畫原創 |
|:--- |:--- |:--- |:--- |
| 主城 | Panareze（パナレーゼ），大湖中央的人工島主聚落 | 《關鍵鬥士》主城為 Lacustris Lake Town，另有 Arboris Island——與正典 Panareze 不同，勿混用 | 城內分區、橋守所、漁市與衛星島聚落【本計畫原創】 |
| 地貌 | 本層大部分被水覆蓋的湖沼層，無數小島以浮橋相連，風格近似第 61 層 | 《關鍵鬥士》為小島長橋地形 | 換橋時刻系統、島嶼分區與生態【本計畫原創】 |
| 時間 | 攻略組約於 2023 年 1–2 月抵達本層；本層 Boss 遠比第 25 層（四分之一層）容易 | — | SAO 時期本層事件與任務【本計畫原創】 |
| 樓層 Boss／迷宮 | **原作未描寫** Boss 名稱與迷宮細節 | 《關鍵鬥士》樓層 Boss Brug the Brutal Brancher、副本 Boss Phad the Dragonian Pugilist | Boss「錨鏈巨蟹・卡爾加斯」與北島浮橋迷宮塔【本計畫原創】，見 `boss.md` |
| 2026 年事件 | 2026 年 1 月（New ALO、非死亡遊戲時期）亞絲娜經 Panareze 前往北方小島與絕劍優紀決鬥（Mother's Rosario） | — | 本層文件僅在異聞錄註明此時代差異，不寫成 SAO 時期事件 |
| NPC／商店 | **原作未描寫**本層具名 NPC 與商店 | — | 全部 NPC、商店與物價【本計畫原創】 |

**名稱說明（命名註記）**：計畫 INDEX 原將本層列為「自由創作區／✨ 自由原創」未命名；查證原作有正典主城 Panareze，故本層命名為「帕納雷澤與浮橋群島（Panareze）」、類型改列 ⭐ 原著錨點。浮橋群島為正典地貌的中文概括；換橋系統等玩法為【本計畫原創】。Panareze 語源官方查無、無官方中文譯名，「帕納雷澤」為本計畫音譯選擇，不得引述為官方譯名。

**考據來源**（查證日期：2026-12-14）：
- SAO Wiki「24th Floor (Aincrad)」：https://swordartonline.fandom.com/wiki/24th_Floor_(Aincrad)
- SAO Wiki「Panareze」：https://swordartonline.fandom.com/wiki/Panareze
- Integral Factor Wiki「World Map」（遊戲非正典對照）：https://saointegralfactor.fandom.com/wiki/World_Map

## 1. 空間結構與地圖拓撲【本計畫原創分區】

- **帕納雷澤（主城，人工島）**：轉移門廣場在島心高台；東岸漁市與渡船碼頭、南岸旅店與工匠鋪、西岸橋守所與換橋絞盤場、北岸出橋口。建築以木樁石基、斜屋頂與防潮高腳倉庫為主【本計畫原創】。
- **衛星聚落**【本計畫原創】：蘆葦島（採集與釣魚）、鍛島（湖底銀沙淘洗與黑岩鋼小鍛冶）、驛島（雲帆商隊轉運站，承接 22 層淡水魚與針葉木材）。
- **野外群島**【本計畫原創】：淺灘島鏈（低階怪）、霧島群（索敵與測繪）、沉船礁（菁英怪與湖底銀沙採集點）。
- **北島迷宮塔**【本計畫原創】：湖最北端大島上的迷宮塔，塔基半沉入水，內部水道與浮橋機關相連；Boss 房在塔頂，通往 25 層的樓梯在其後。
- **鋼鐵錨點**【本計畫原創】：湖心深處可見貫穿湖床的巨型鉚接鋼柱群——人工島與浮橋錨鏈都扣在這些鋼柱上，提醒玩家整片湖都架在鋼鐵之城的骨架上（Act III 鋼鐵可見度約 25%）。

```text
[帕納雷澤主城] ──浮橋(換橋時刻輪替)──> [蘆葦島/鍛島/驛島]
       │                                      │
       └──渡船──> [淺灘島鏈] ──> [霧島群] ──> [北島迷宮塔] ──> [Boss 房] ──> 25F
```

## 2. 核心系統：換橋時刻【本計畫原創】

本層的記憶點是**橋會換方向**。浮橋由一段段浮筒橋板與錨鏈組成，橋守人每日清晨與黃昏以絞盤船拖曳橋段，依水位表輪替連接的島嶼：晨橋通蘆葦島與驛島、暮橋通鍛島與霧島群，北島航道只在特定水位開啟。玩家必須讀橋守所的「換橋牌」規劃路線，或付費搭渡船繞行；錯過時刻不是懲罰，而是改走水路、遇見不同生態與任務的機會。攻略主線即是取得北島航道的穩定開啟方法。

## 3. 商店與經濟【本計畫原創，依 Act III 帶】

等級帶 38–42（Act III 帶 34–48）、旅店 350–650 Col／晚、素材階梯黑岩鋼／銀紋合金，關鍵素材湖底銀沙、針葉硬木、黑岩重鐵。漁市收淡水魚與蘆葦纖維，鍛島收湖底銀沙；渡船費與換橋情報是本層特有支出。價格皆為本計畫原創規格，非原作價格。

**統一經濟規格【本計畫原創經濟規格】**：旅店價帶 350–650 Col／晚，中位價 500 Col；依跨層統一基準「每層預期收入 ≈ 旅館中位價 × 50」，本層單名玩家完成主線＋主要支線的預期毛收入 ≈ 500 × 50 = **25,000 Col**（以價帶上下限推導為 17,500–32,500 Col）。收入組成建議配比：野怪掉落與素材出售約 45%（≈11,250 Col）、任務獎金約 30%（≈7,500 Col）、漁市／蘆葦纖維／湖底銀沙等採集出售約 25%（≈6,250 Col）；渡船費、換橋情報與旅店住宿為主要回收端。此公式為本計畫原創經濟規格（聖經未定義收入公式），非原作價格或收入設定；掉落與獎金實作時以 25,000 Col 為錨反推，避免刷怪牆與通膨越幕。環境溫度欄位統一為 `climate.temperature`（day_c 20.0／night_c 13.0，單位 °C；alias: `base_temp_c`），見 `environment.yaml`。

**物價分層與採用口徑【本計畫原創經濟規格，第三輪統一規格核對】**：本層採「repo `systems/progression-curve.yaml` Act III 旅店帶（350–650 Col）中位價 × 50 ＝ 預期收入」口徑，**不混用**另一套以 1 層旅館 50 Col 為錨的逐層公式（服務 `50×1.018^(f-1)` 於 24 層約 75 Col、住宿佔比恆定口徑 `50×1.035^(f-1)` 約 110 Col，均與聖經 Act III 帶量級不一致；兩口徑擇一，本層以聖經帶為準，公式僅作跨層平滑檢查：相鄰層物價差 ≤6%、幕邊界跳漲 ≤15% 為目標，幕邊界帶本身的跳幅屬全域曲線議題，不在本層單獨改帶）。分層原則：基礎消耗品守正典固定價（黑麵包 1 Cor【正典錨】，不隨層漲）；服務（旅店／渡船／情報）依 Act 帶內定價；適正裝備以 +3.5%/層指數作相對檢查（24 層指數約 2.21×，絕對價依素材階梯黑岩鋼／銀紋合金帶內錨定）；房產／稀有逐件手動錨定。收入側檢查：普通怪 Col 基準 `base_col(f)=30×1.035^(f-1)` 於 24 層約 66 Col（精英 ×2.5–4、野外 Boss ×10–20、樓層 Boss 總池 ×100–300【設計參考，標原創】），野怪收入份額 11,250 Col 約當 170 隻普通怪等值，與主線＋支線流程量級相符；任務獎金以「時薪等值 × 任務時數 × 0.75–1.25」反推（查無正典任務獎金公式，標原創）；中位玩家 faucet/sink 目標 1.05–1.15（回收端：旅店 7 晚約佔收入 14%、渡船費、換橋情報、修理／強化 sink 隨財富縮放）。等級帶 38–42（中心 40）與相鄰層重疊 ≥40%、中心差 0.8–1.4 級/層為跨層驗收目標；23 層已合併（推薦等級 37–40，與本層 38–42 重疊 38–40）、25 層未建，待 25 層定帶後複核，本層不單獨改帶。

## 4. 核心劇本與任務索引【本計畫原創】

- 《換橋時刻》主線：協助橋守所校準水位表、排除錨鏈故障，開啟北島迷宮航道。
- 《浮橋下的貨》：雲帆商隊轉運（長線二節點），承接 22 層水產木材、往上層送貨的護衛與損貨抉擇。
- 《測繪師的未完地圖》：承接 23 層鍛造訂單接口（已合併，正式旗標 `flag_f023_forge_order_to_f024`；浮橋鐵件、船釘、防水工具經商隊上送），補完霧島群航道圖。
- 《北方的傳聞》：查證一則關於上層 Boss 的未驗證情報，學會情報驗證——為 25 層埋伏筆，只埋伏筆、不定義 25 層內容。

任務詳見 `quests/`，均含分支與 World Flags。

## 5. 關鍵人物【本計畫原創】

橋守人蓓拉、渡船人老周、雲帆商隊聯絡人莎蔓、測繪師伊恩，見 `npcs/`（均含 AI NPC 人格卡）。

## 6. 怪物生態與 Boss【本計畫原創】

淺灘島鏈的湖灘蟹鉗獸與蘆葦伏鰻、霧島群的霧行鷺與沉船礁的礁甲龜構成水域生態鏈；菁英怪守湖底銀沙採集點。守層 Boss「錨鏈巨蟹・卡爾加斯」（5 條血、推薦 36 人）見 [`boss.md`](./boss.md)——原作未描寫 Boss，本 Boss 為原創，且依正典定位「遠比 25 層容易」。

## 7. 系統規則

無魔法；劍技（預備動作→系統接管→技後硬直）、Switch 交換、LA（Last Attack Bonus）依原作規則。Boss 秒殺級招式前搖 ≥0.8 秒並有水面漣漪與錨鏈聲雙重預兆。落水不即死：游泳與攀橋為本層移動技能檢定，裝備過重者需卸甲或搭船【本計畫原創】。

## 8. 全感官與音樂

見 [`environment.yaml`](./environment.yaml) 與 [`audio.md`](./audio.md)【本計畫原創規格】。聲音母題：「橋板與水聲的節拍」。

## 9. 跨層連通

- 下層 023：消費端引用 023 產出的正式旗標 `flag_f023_forge_order_to_f024`（鍛造訂單送達本層的接口；舊稱 survey_interface 已廢止，不再並存雙 id），不替 023 定義內容。
- 上層 025：正典錨點為 Giltstein 與最初的慘劇；本層只以《北方的傳聞》埋「情報驗證」伏筆（`flag_f024_info_verification_to_f025`），不定義 025 的 Boss、事件或結局。
- 長線二雲帆商隊：本層為 22 層水產木材往上轉運的節點（`flag_f024_caravan_transit_open`）。

## 10. Zone Tags 與戰爭迷霧【本計畫原創規格】

依 `systems/CORE_MECHANICS_SPEC.md`，zone tag 僅用四類；新層地圖只亮轉移門主城，野外與迷宮須親踏或購買地圖卷軸解鎖（`unlocked_map_chunks`），換橋後未踏過的航道重新以霧面呈現【本計畫原創】。各區與 `environment.yaml` 的 `sub_zones` 一一對應：

| 區域 | zone_tag | 戰爭迷霧／解鎖 |
|:--- |:--- |:--- |
| 帕納雷澤主城（人工島） | `safe_zone` | 抵達即亮；圈內不可戰鬥，紫光牆彈開攻擊 |
| 蘆葦島／鍛島／驛島（衛星聚落） | `safe_zone` | 首次靠岸後亮起；驛島商隊倉庫內部須完成《浮橋下的貨》才解鎖 |
| 淺灘島鏈／霧島群／沉船礁 | `field` | 親踏或向伊恩購買航道圖；霧島群能見度低，索敵範圍縮減 |
| 北島迷宮塔（含 Boss 房） | `labyrinth` | 入塔後逐段亮起；Boss 房非抗水晶區，可用轉移結晶撤退（見 `boss.md`） |
| 沉船礁深處「錨鏈墓場」（菁英區） | `anti_crystal_zone` | 【本計畫原創】錨鏈鋼柱干擾結晶，區內轉移／回復結晶禁用，入口有系統警告；須步行撤出至礁外才能使用結晶 |

破本層 Boss 後解鎖 25 層轉移門，寫入 `progression.unlocked_floors`；舊層可返回。

## 11. NPC 五類對照【本計畫原創】

依 CORE_MECHANICS_SPEC 的 NPC 五類（商人鐵匠裁縫／情報商／任務居民／城鎮衛兵／AI 攻略夥伴），本層歸屬如下；未設專職者以兼任與系統機制補足，不另造人。其中商人／情報商／任務居民有原作實例，城鎮衛兵與 AI 攻略夥伴原作無直接對應（原作安全圈靠防犯罪代碼、夥伴是真人玩家），屬專案設計擴充【本計畫原創】，不得稱正典：

| NPC | 五類歸屬 | 系統接口 |
|:--- |:--- |:--- |
| 蓓拉・橋守人（系統 NPC） | 任務居民（兼情報窗口） | 換橋牌＝航道情報；`daily_routine` 綁換橋時刻，world_flags 決定北島航道 |
| 老周・渡船人（系統 NPC） | 商人（渡船服務） | 渡船費依 Act III 經濟帶；cursor 檢查由碼頭系統執行 |
| 莎蔓・雲帆商隊聯絡人（生活玩家） | 商人（商隊轉運） | 貨單與損貨旗標影響物價與委託費（Cardinal 動態經濟） |
| 伊恩・測繪師（生活玩家） | 情報商 | 出售航道圖，寫入 `unlocked_map_chunks`；空白處不賣猜測情報 |
| 城鎮衛兵 | 系統衛兵（無具名卡）【本計畫原創】 | 依 `player.cursor_color` 執法：橘／紅名入城遭攻擊，安全圈內彈開攻擊 |
| AI 攻略夥伴 | 無常駐具名夥伴 | 單人玩家可由橋守所借調「橋守學徒」行為樹夥伴（硬直／黃血自動 Switch 拉仇恨）【本計畫原創】，不佔 NPC 人格卡名額 |

## 12. 美術尺規與資產規格【本計畫原創規格，依 ART_DIRECTION_BIBLE】

- 畫風：日系半寫實電影級 3D，環境建築寫實 PBR（濕木、拉絲鍛鐵鉚釘、青苔石基、湖面大氣散射），禁 Low-Poly／卡通／螢光；UI 曜石黑半透＋象牙白＋香檳金 1px 細線。
- 尺規：1 unit = 1 m、Y-up；角色 7.2–7.5 頭身（男 1.72 m／女 1.62 m、眼高 1.58 m）；門框 2.3 × 1.3 m；迷宮塔走廊寬 ≥ 3.6 m（Switch 交錯）；Boss 房圓形水池競技場直徑 44 m、挑高 20 m（≥ 40 m／≥ 18 m 標準）。
- PBR：Albedo 禁純黑 #000000／純白 #FFFFFF（建議 #14161A–#EBE7DF）；Act III 主光色溫約 5600K（正午日光），輔光：橋頭燈籠／絞盤場工作燈 1800–2700K、黃昏湖面 3000K、霧島陰影 6500K，禁螢光紫賽博跳色；Metallic-Roughness（ORM：R=AO、G=Roughness、B=Metalness，linear）、BaseColor（sRGB）+Normal+ORM、KTX2/WebP、ACES 色調映射。材質參數【本計畫原創規格】：濕橋板 roughness 0.10–0.30／metalness 0、乾木樑 0.55–0.70／0、風化木與樹皮 0.70–0.90／0、石基與石灰岩 0.80–0.95／0、拉絲鍛鐵錨鏈 0.25–0.45／1.0、鏽蝕鐵件 0.55–0.80／0.85–1.0（鏽斑處降至 0–0.3）、水面 0.02–0.10／0。
- AI 資產 Prompt 鎖定詞（場景／怪物）：`semi-realistic cinematic 3D, photorealistic PBR materials, weathered wood and riveted steel, volumetric lake mist, no cartoon cel-shading, no low-poly, no neon`；角色另加 `7.3 heads tall, Mixamo humanoid rig, subsurface skin`【依美術聖經】。
- 預算：單層 Draw Calls < 120、60 fps；概念圖 WebP/JPG 單檔 ≤ 500 KB；Boss 模型 .glb 壓縮 2–5 MB，大型模型外部託管並登記 manifest，不直接 commit。

## 13. 數值對照：等級／EXP／HP【依 CORE_MECHANICS_SPEC 公式】

本層推薦等級 38–42（Act III 帶 34–48）。公式：`EXP_to_Next(Lv) = round(120 × Lv^1.85)`；`HP_Max(Lv) = round(250 + (Lv-1)×140 + (Lv-1)^1.52 × 5.8)`；每級 3 點自由屬性，僅 STR/AGI，無 INT、無 MP。

| Lv | EXP_to_Next | HP_Max |
|---:|---:|---:|
| 38 | 100,411 | 6,833 |
| 40 | 110,406 | 7,230 |
| 42 | 120,835 | 7,630 |

野怪經驗衰減：怪低於玩家 8 級以上經驗 10%、低 12 級為 0；組隊依貢獻分配，LA +15% EXP＋專屬掉落。素材黑岩鋼／銀紋合金、旅店 350–650 Col／晚均在 Act III 帶內，不越幕。回復靠藥水（緩慢）與回復結晶（瞬間、珍貴），無治癒魔法。

劍技幀數據範例【本計畫原創數值】：原作未公開任何劍技毫秒級幀數據，以下 ms 均為深化原創、不得引述為原作設定。依 repo CORE_MECHANICS_SPEC 範例與本層突刺弱點，代表技 Vertical Square（單手劍 4 連擊，正典幾何命名；本計畫劍技 id `skill-f024-vertical-square`）：`pre_motion_ms: 220`、hits 於 260／430／610／820 ms（倍率 0.9／0.9／1.0／1.2、hitstop 55 ms）、`post_motion_delay_ms: 620`（硬直 0.4–1.8 s 帶內）、trail_color `#60C8FF`。分級基準：基礎 1 連擊 pre 120–180 ms／post 250–400 ms；中段 2–4 連擊 pre 180–260 ms／post 500–750 ms；高段 7–8 連擊 post 900–1300 ms；重單發（如 Vorpal Strike 級）post 1200–1800 ms 須為最長，呼應正典長硬直描寫。

## 14. 技術段（Tech）【依 TECH_STACK_AND_ENGINE_MANUAL】

- 引擎：Three.js `WebGPURenderer` + TSL（降級 WebGL2）；入口 `import * as THREE from 'three/webgpu'`，`await renderer.init()` 後才首幀渲染；材質用 NodeMaterial 系（`MeshStandardNodeMaterial` 等，掛 `colorNode`／`emissiveNode`／`roughnessNode`／`positionNode`），`ShaderMaterial`／`onBeforeCompile`／`EffectComposer` 在 WebGPURenderer 不支援、須改寫 TSL／PostProcessing 節點鏈；鎖定 three 版本號。TypeScript + Vite；單殼引擎按需串流，常駐 1 引擎＋1 樓層，換層 dispose，目標 60 fps。
- 物理：Rapier3D WASM（`@dimforge/rapier3d-compat`，`await RAPIER.init()`、重力 -9.81、timestep 1/60），摩擦係數對接 `environment.yaml` 的 `friction`（濕滑橋板 0.35、石基 0.75、蘆葦泥灘 0.45）；角色移動用 Kinematic Character Controller（offset 0.01、autostep／snapToGround、capsule 形狀）；劍技命中以劍柄→劍尖膠囊掃掠防漏判，突進技開 CCD；浮橋段以剛體＋錨鏈約束模擬起伏，Boss 夾橋以約束釋放呈現沉段；換層卸載須 `world.free()` 釋放 WASM 物件防逐層洩漏。
- 資產管線：Tripo3D／Meshy／Rodin 生成 → 減面 → Mixamo 綁骨 → gltf-transform → `.glb`；核心 NPC 15k–30k 面、群眾 5k–10k 面。
- 特效：劍技光軌（色票同 combat）、Hitstop 45–70 ms、Boss 紅光前搖 ≥ 0.8 s＋水面漣漪危區、Switch 0.25 s 殘影、ACES + Selective Bloom + 2% Film Grain、環境光風霧讀 `lighting.sunlight_kelvin_noon`／`wind.speed_m_s_range`／`mist_system`。
- 音訊：Web Audio HRTF 讀 `spatial_acoustics`（霧島群濃霧雙倍衰減）；NPC Persona YAML + LLM／本地小模型讀知識邊界與 world_flags；存檔 save-schema.json（IndexedDB＋.sao.json）含轉移門與 flags。
- 雙語鍵值：`name_zh`／`name_en` 全檔齊備；禁弓箭、魔法、職業介面。

## 15. 六維自評（依 NARRATIVE_CRAFT_STANDARD，滿分 100）

| 維度 | 自評 | 依據 |
|:--- |---:|:--- |
| 世界觀十幕契合（20） | 17 | Act III 日常與慘劇前夕反差、鋼鐵可見度 25%、正典 Panareze 錨點嚴格分層 |
| 五感物理（20） | 17 | 浮橋起伏、霧、濕滑摩擦、烤魚與蘆葦氣味、橋板節拍聲景；environment.yaml 溫度欄位統一為 temperature（°C，alias: base_temp_c）利引擎載入（+1） |
| 劇情張力人性（20） | 15 | 情報驗證主題、損貨抉擇、換橋排程的生活壓力；人物深度仍可再挖 |
| 互動可玩（15） | 14 | 換橋時刻路線規劃、雙解法分支、Boss 錨鏈破壞與平台機關；Boss 傷害改以玩家 HP% 表述、經濟收入錨 25,000 Col 可實作反推（+1） |
| 跨層伏筆生態（15） | 14 | 023 鍛造訂單接口、025 情報驗證伏筆、雲帆商隊長線二節點 |
| 零水文密度（10） | 9 | 每節皆有系統或考據功能；數值段補公式推導與對照表，無罐頭套話（+1） |
| **合計** | **86** | 本輪品質修正（temperature 統一、經濟公式、Boss HP%）後由 83 調整為 86，依據見上三列 +1 註記；朝 95+ 仍差劇情人物深度與生態細節，不灌水。自評供維護者與社群對照，非官方評分 |
