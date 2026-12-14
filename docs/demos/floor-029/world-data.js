// World data for Floor 029 — values follow floors/floor-029 documents; original content annotated in floor README.
export const FLOOR = {
  "floor": 29,
  "title": "灰燼峽與回聲驛",
  "subtitle": "FLOOR 29 // ECHOVAR",
  "level": 45,
  "playerHp": 8236,
  "playerAtk": 420,
  "startCol": 1200,
  "radius": 150,
  "sky": 11057348,
  "fog": 10134700,
  "sunColor": 16771276,
  "sunIntensity": 2.2,
  "mood": "dusk",
  "groundTex": "castle_stone_diff.webp",
  "groundTint": 6972766,
  "accent": 9090248,
  "treeColor": 3033658,
  "echo": true,
  "audioBase": 330,
  "audioMotif": [
    0,
    3,
    7,
    10,
    7,
    3
  ],
  "landmarks": [
    {
      "type": "bell",
      "x": 0,
      "z": -24
    },
    {
      "type": "canyon",
      "x": 40,
      "z": -70
    },
    {
      "type": "tower",
      "x": 86,
      "z": -84,
      "r": 8,
      "h": 30
    },
    {
      "type": "camp",
      "x": -58,
      "z": -30
    },
    {
      "type": "temple",
      "x": -44,
      "z": 30
    }
  ],
  "bossGate": {
    "x": 86,
    "z": -72
  },
  "npcs": [
    {
      "id": "wina",
      "name": "葦娜",
      "role": "驛站鐘守",
      "x": -6,
      "z": -18,
      "color": 6978186,
      "lines": [
        "回聲慢了一拍……峽谷的回答遲到了。",
        "聽見了嗎？鐘聲之後，還有第二聲。"
      ]
    },
    {
      "id": "baso",
      "name": "巴索",
      "role": "聽聲礦工",
      "x": -52,
      "z": -24,
      "color": 9071162,
      "lines": [
        "敲岩先聽聲。聽不懂，就不要敲。",
        "岩層後面有敲擊聲：三下、停、三下。"
      ]
    },
    {
      "id": "rin",
      "name": "凜",
      "role": "靜默嚮導",
      "x": 16,
      "z": 22,
      "color": 3820122,
      "lines": [
        "（她比了個「安靜」的手勢，指向峽谷。）",
        "話要省著說。說出口的，都會被岩壁送回來。"
      ]
    },
    {
      "id": "omu",
      "name": "奧姆",
      "role": "傳聞收集者",
      "x": 24,
      "z": -8,
      "color": 5917290,
      "lines": [
        "這是你親眼看見的，還是聽來的？",
        "上層的雨聲——那是聽雨驛的方向。不知道的，我寫未明。"
      ]
    }
  ],
  "mobs": [
    {
      "id": "ash_bat",
      "name": "灰燼蝠",
      "x": 36,
      "z": -64,
      "color": 4866632,
      "hp": 1100,
      "dmg": 180,
      "col": 79,
      "speed": 6.5,
      "h": 1.0
    },
    {
      "id": "rock_wolf",
      "name": "岩縫狼",
      "x": -84,
      "z": 10,
      "color": 6183506,
      "hp": 1600,
      "dmg": 260,
      "col": 120,
      "speed": 6.0,
      "h": 1.2
    },
    {
      "id": "resonance_statue",
      "name": "共振石像",
      "x": 70,
      "z": -40,
      "color": 8027780,
      "hp": 2600,
      "dmg": 380,
      "col": 300,
      "speed": 3.2,
      "h": 2.4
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
      "title": "第二聲鐘",
      "hint": "找鐘守葦娜",
      "npc": "wina",
      "text": "校準三處聽聲點，讓回聲準時回來。flag_f029_echo_bell_rung。",
      "flags": [
        "flag_f029_echo_bell_rung",
        "flag_f029_echo_bell_calibrated"
      ],
      "rewardCol": 900
    },
    {
      "title": "敲岩的人",
      "hint": "找聽聲礦工巴索",
      "npc": "baso",
      "text": "岩層後有人敲擊求救。定位他，救他出來。",
      "flags": [
        "flag_f029_miner_rescued"
      ],
      "rewardCol": 800
    },
    {
      "title": "商隊靜默行",
      "hint": "擊破灰燼蝠清路，再找凜",
      "kill": "ash_bat",
      "flags": [],
      "rewardCol": 600
    },
    {
      "title": "靜默過峽",
      "hint": "找靜默嚮導凜",
      "npc": "rin",
      "text": "（她點頭，商隊無聲出發。抵達採集營。）",
      "flags": [
        "flag_f029_caravan_escorted"
      ],
      "rewardCol": 1100
    },
    {
      "title": "無聲洞的信",
      "hint": "找傳聞收集者奧姆",
      "npc": "omu",
      "text": "信在無聲洞裡。看或不看，你決定。路線向聽雨驛延伸：flag_f029_unfinished_route_to_f030。",
      "flags": [
        "flag_f029_silent_letter_resolved",
        "flag_f029_unfinished_route_to_f030"
      ],
      "rewardCol": 700
    },
    {
      "title": "回聲巨像・坎農",
      "hint": "前往迷宮塔 Boss 廳（東北塔）",
      "flags": []
    }
  ],
  "boss": {
    "name": "回聲巨像・坎農 Canon the Echo Colossus",
    "hpBars": 6,
    "height": 3.8,
    "color": 7238264,
    "speed": 4.2,
    "telegraph": 1.2,
    "moveName": "敲擊震波",
    "dmgPct": 0.38,
    "col": 9000,
    "la": "回聲之核（鍛造素材）【原創】",
    "clearFlag": "flag_f029_boss_cleared",
    "note": "全原創 Boss",
    "intro": "任何腳步聲都被放大回傳。振片開始嗡鳴——它不是被看見喚醒的，是被聽見喚醒的。"
  }
};
export const SAVE_KEY = 'sao_floor_029_save_v1';
export function loadSave(){ try{ return JSON.parse(localStorage.getItem(SAVE_KEY))||{} }catch{ return {} } }
export function persistSave(s){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(s)) }catch{} }
