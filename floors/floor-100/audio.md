---
floor: 100
audio_pack_id: "audio-floor-100"
composer_or_curator: "@roblox01011"
license: "CC-BY-SA-4.0"
ai_assisted: true
ai_role: "人類層主定聲音概念（靜默即配樂、回聲即前搖、最終戰抽空）；AI 協助編寫編曲規格與生成 Prompt，經人工審校整合"
human_curator: "@roblox01011"
---

# 🎵 第 100 層音樂與聲景規格（Floor 100 Audio Spec）

> 本檔案定義第 100 層原創配樂的風格藍圖（本計畫原創）。嚴禁上傳官方商業原聲帶（OST）或無授權音檔——包含《虛空斷章》《關鍵鬥士》等遊戲的原聲；歡迎音樂創作者提交原創 MIDI / OGG 連結或改進編曲方案。
>
> 聲音設計核心：**靜默即是配樂，回聲即是前搖，最後一劍不需要音樂。**
> 結構考據：紅玉宮為 100 層頂點（原作正典，內部未描寫）；天空庭園（關鍵鬥士）、王座迴廊／王座之間（虛空斷章）為地名考據；以下曲目設計皆為本計畫原創。
>
> 與第 99 層的銜接：第 99 層的聲音核心是「鐘聲即音樂、風聲即節奏」；踏上第 100 層的瞬間，風與鐘同時消失——玩家先用耳朵理解「門的另一邊是另一個世界」。

## 1. 轉移門廣場《門這邊》（Gate Plaza — This Side of the Door）

- **情緒關鍵詞**：抵達的恍惚、壓低的興奮、不敢大聲說話
- **BPM / 拍號 / 調性**：60 BPM · 4/4 拍 · C 大調，一拍一秒，與心跳同速
- **核心配器**：鋼琴單音主旋律（每小節至多三個音）、極輕的弦樂泛音、遠處若有似無的第 99 層鐘聲泛音——只在抵達後第一分鐘出現，之後永遠消失
- **結構與循環點（Loop）**：0:00–1:40 無縫循環；維修台打鐵聲與人聲作為擬音層隨玩家接近休整點增減
- **AI / 編曲參考 Prompt**：`Original sparse piano theme for arriving at the top of a floating castle, single notes at heartbeat tempo, soft string harmonics, distant fading bell overtone, hushed awe, seamless loop, 60 BPM, C major`

## 2. 天空庭園《紅花與無風》（Heavenly Garden — Red Flowers, No Wind）

- **情緒關鍵詞**：美得不真實、最後的散步、花香裡的告別
- **BPM / 拍號 / 調性**：66 BPM · 3/4 拍 · F 大調
- **核心配器**：豎琴琶音如花瓣落下、長笛主旋律、淺水池水聲與園丁剪刀聲作為節奏擬音；無打擊樂
- **動態變奏**：雲海冷霧覆蓋時抽掉長笛、只剩豎琴與水聲；完成支線《天空庭園的紅花》後加入一條大提琴副旋律，象徵花開的回應
- **結構與循環點（Loop）**：2:00 無縫循環，動態層交叉淡化
- **AI / 編曲參考 Prompt**：`Original serene garden theme above the clouds, harp arpeggios like falling petals, gentle flute melody, shallow pool water and soft pruning shears as rhythm, no percussion, eternal dawn, seamless loop, 66 BPM, 3/4 time, F major`

## 3. 紅玉宮《回聲走廊》（Ruby Palace — Corridor of Echoes）

- **情緒關鍵詞**：莊嚴、空曠、自己的腳步聲走在前面
- **設計**：幾乎沒有旋律。以殿內長殘響為樂器：玩家的腳步、衣物摩擦、劍鞘輕碰被即時採樣並以延遲回聲層層疊加，構成生成式聲景；越接近王座之間，回聲層數越少、越乾——聲音在「收束」
- **固定層**：極低音量的管風琴持續音（單音）自前廳起貫穿全程，音高隨深入緩慢上升半音，製造難以察覺的不安
- **結構**：無循環，依玩家位置即時生成；推開王座之間殿門的瞬間，所有回聲層同時切斷，只剩管風琴單音

## 4. 最終 Boss 戰《最強玩家》（The Strongest Player）

對手是一個人，不是一頭巨獸——配樂因此不用合唱與銅管轟炸，而用**室內樂的精準**對抗玩家的團隊：他的每一次彈反都落在節拍上，像節拍器；團隊的 Switch 是切分音，必須打亂他的拍子。

- **Phase 1（騎士團長）**：96 BPM · D 小調。弦樂四重奏切分與低音鋼琴，節奏嚴整如騎士團操練；他的劍擊聲即打擊樂，永遠準時。架勢崩解的 4 秒窗口，弦樂齊奏短促上行作為聽覺訊號。
- **Phase 2（設計者）**：升至 112 BPM，加入第二把小提琴模仿玩家團隊最常用的輸出節奏（讀招的聽覺化）——當模仿聲部與玩家的劍技聲重疊，即代表即將被讀招反擊，玩家可以「聽」出危險。
- **Phase 3（茅場晶彥）**：132 BPM，弦樂四重奏擴編為弦樂團，節奏全面加速但仍不使用合唱；耐久 5%「王座前的最後一劍」前，全曲抽空 2 秒，只剩呼吸與劍尖垂地的輕響；最後一擊落下後，不接勝利號角——只回到轉移門廣場的鋼琴單音，與一聲極遠的、第 99 層的鐘。
- **AI / 編曲參考 Prompt**：`Original final duel chamber music, string quartet ostinato in strict tempo like a metronome, sword parries landing exactly on the beat, a second violin imitating the player's rhythm as a warning, accelerating to full strings without choir, sudden silence before the last strike, 96 BPM rising to 132 BPM, D minor`

## 5. 通關後《登出》（Logout）

- 擊敗最終 Boss 後，天空庭園與廣場只剩生成式聲景：花瓣、水聲、雲海低鳴，與逐漸加入的人聲——不是合唱，是哭聲與笑聲混在一起的、真實的人聲層。鋼琴以《門這邊》的主旋律完整演奏一次（全層第一次完整），隨後音樂與世界一起淡出。
