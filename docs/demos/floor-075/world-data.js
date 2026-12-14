// World data for Floor 075 — values follow floors/floor-075 documents; original content annotated in floor README.
export const FLOOR = {
  "floor": 75,
  "title": "哥林尼亞與骸骨獵殺者",
  "subtitle": "FLOOR 75 // COLLINIA",
  "level": 95,
  "playerHp": 19199,
  "playerAtk": 900,
  "startCol": 5000,
  "radius": 150,
  "sky": 10470632,
  "fog": 12110040,
  "sunColor": 16773853,
  "sunIntensity": 2.6,
  "mood": "afternoon",
  "groundTex": "cobble_diff.webp",
  "groundTint": 14209732,
  "accent": 14067802,
  "treeColor": 5926474,
  "echo": false,
  "audioBase": 392,
  "audioMotif": [
    0,
    4,
    7,
    4,
    9,
    7,
    4,
    2
  ],
  "landmarks": [
    {
      "type": "colosseum",
      "x": 0,
      "z": -62,
      "r": 30
    },
    {
      "type": "temple",
      "x": -52,
      "z": -20
    },
    {
      "type": "waterway",
      "x": 44,
      "z": 6,
      "len": 90
    },
    {
      "type": "tower",
      "x": 78,
      "z": -78,
      "r": 9,
      "h": 34
    },
    {
      "type": "camp",
      "x": 58,
      "z": -52
    },
    {
      "type": "bell",
      "x": -30,
      "z": 34
    }
  ],
  "bossGate": {
    "x": 78,
    "z": -66
  },
  "npcs": [
    {
      "id": "sev",
      "name": "賽芙",
      "role": "競技場紀錄員",
      "x": -14,
      "z": -34,
      "color": 9067051,
      "lines": [
        "紀錄不是商品。10 月 20 日那場決鬥的票根，我一張都不賣。",
        "競技場的每一場決鬥都有紀錄——包括沒人想記的那幾場。"
      ]
    },
    {
      "id": "otto",
      "name": "奧托",
      "role": "水道守閘人",
      "x": 40,
      "z": 14,
      "color": 3829386,
      "lines": [
        "制水閘的配重是鋼的，羅馬石頭只是表皮。",
        "水道聲變了，就代表上游有人動了閘門。"
      ]
    },
    {
      "id": "maren",
      "name": "瑪蓮",
      "role": "結晶檢整師",
      "x": 52,
      "z": -46,
      "color": 10107482,
      "lines": [
        "進房前最後檢查：結晶在那裡面沒用，藥水才有用。",
        "盾衛站位、Switch 時機——比裝備更重要。"
      ]
    },
    {
      "id": "ian",
      "name": "伊恩",
      "role": "名冊抄寫員",
      "x": -24,
      "z": 26,
      "color": 4872762,
      "lines": [
        "我只寫查證過的名字。寫不下的，就留一頁空白。",
        "未完名冊第七十五頁——為無法寫下姓名的人留著。"
      ]
    }
  ],
  "mobs": [
    {
      "id": "bone_hound",
      "name": "骨甲獵犬",
      "x": 30,
      "z": -90,
      "color": 13288110,
      "hp": 2600,
      "dmg": 420,
      "col": 383,
      "speed": 5.5,
      "h": 1.2
    },
    {
      "id": "armor_wraith",
      "name": "骸骨重甲兵",
      "x": -70,
      "z": -70,
      "color": 10133672,
      "hp": 4200,
      "dmg": 650,
      "col": 700,
      "speed": 3.8,
      "h": 2.1
    },
    {
      "id": "terrace_stalker",
      "name": "台地潛獵者",
      "x": 95,
      "z": 30,
      "color": 8028010,
      "hp": 3200,
      "dmg": 520,
      "col": 460,
      "speed": 6.2,
      "h": 1.5
    }
  ],
  "swordSkill": {
    "name": "Vertical Square",
    "pre": 220,
    "post": 620,
    "hits": [
      {
        "at": 40,
        "mult": 1.15
      },
      {
        "at": 210,
        "mult": 1.15
      },
      {
        "at": 390,
        "mult": 1.25
      },
      {
        "at": 600,
        "mult": 1.65
      }
    ]
  },
  "questChain": [
    {
      "title": "五分鐘的門",
      "hint": "找競技場紀錄員賽芙",
      "npc": "sev",
      "text": "偵查隊的證詞整理好了嗎？門關上五分鐘，人和 Boss 都消失——先把紀錄做完。",
      "flags": [
        "flag_f075_scout_testimony"
      ],
      "rewardCol": 2000
    },
    {
      "title": "白石與水",
      "hint": "找水道守閘人奧托",
      "npc": "otto",
      "text": "制水閘滑軌卡住了。修好它，水道驛就能當正式補給點。",
      "flags": [
        "flag_f075_sluice_repaired"
      ],
      "rewardCol": 2500
    },
    {
      "title": "進房前檢整",
      "hint": "擊破骨甲獵犬證明身手，再找瑪蓮",
      "kill": "bone_hound",
      "flags": [],
      "rewardCol": 1500
    },
    {
      "title": "最後檢查",
      "hint": "找結晶檢整師瑪蓮",
      "npc": "maren",
      "text": "檢整完成。記住：結晶無效、房間封鎖、Switch 不要停。",
      "flags": [
        "flag_f075_gear_inspected"
      ],
      "rewardCol": 3000
    },
    {
      "title": "未完名冊・第七十五頁",
      "hint": "找名冊抄寫員伊恩，然後前往 Boss 廳",
      "npc": "ian",
      "text": "這一頁留白。帶著它上樓吧——flag_f075_roster_carried_up。",
      "flags": [
        "flag_f075_roster_carried_up"
      ],
      "rewardCol": 1000
    },
    {
      "title": "骸骨獵殺者",
      "hint": "前往迷宮塔 Boss 廳（東北塔）",
      "flags": []
    }
  ],
  "boss": {
    "name": "骸骨獵殺者 The Skull Reaper",
    "hpBars": 5,
    "height": 3.4,
    "color": 15262418,
    "speed": 6.5,
    "telegraph": 1.1,
    "moveName": "骨鐮橫掃",
    "dmgPct": 0.42,
    "col": 120000,
    "la": "骸骨鐮刃碎片（鍛造素材）【原創提案，正典 LA 未明】",
    "clearFlag": "flag_f075_boss_cleared",
    "note": "5 條 HP 為正典值",
    "intro": "門在身後消失，結晶全部失效——天花板上傳來骨節摩擦聲。它從上面掉下來了。"
  }
};
export const SAVE_KEY = 'sao_floor_075_save_v1';
export function loadSave(){ try{ return JSON.parse(localStorage.getItem(SAVE_KEY))||{} }catch{ return {} } }
export function persistSave(s){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(s)) }catch{} }
