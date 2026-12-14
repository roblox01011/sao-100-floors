---
floor: 24
name_zh: "第 24 層：帕納雷澤與浮橋群島"
name_en: "Floor 24: Panareze and the Pontoon Archipelago"
status: "review"
floor_keeper: "@roblox01011"
canon_anchor: true
diameter_km: 7.7
recommended_level: "38-42"
biome: "Great-lake marshland, artificial-island main town, pontoon-linked archipelago and the north-isle labyrinth tower"
ai_assisted: true
ai_role: "AI-assisted expansion from canon research and project rules (map topology, quests, NPCs, ecology, boss, environment and audio specs), pending human keeper review; all original content is annotated in place"
human_curator: "@roblox01011"
---

# Floor 24: Panareze and the Pontoon Archipelago (English Edition)

> **[繁體中文主頁](./README.md)** · **[Floor Boss (`boss.md`)](./boss.md)** · **[Sensory Physics (`environment.yaml`)](./environment.yaml)** · **[Audio Spec (`audio.md`)](./audio.md)** · **[Play Full 3D World (EN) ↗](https://waterdolphinkiller.github.io/sao-100-floors/demos/floor-024/?lang=en)** · **[Play 3D Boss Arena ↗](https://waterdolphinkiller.github.io/sao-100-floors/demos/floor-024/boss.html?lang=en)**

> Step through the Teleport Gate and the ground is not a street but an artificial island floating at the centre of a great lake. Morning mist still hangs over water like a wind-creased silver mirror; countless isles scatter across the surface, stitched together by pontoon bridges whose planks rise and fall with the waves. Far north, the labyrinth tower looms in the fog — and the bridge toward it was rotated by the bridgekeeper at dawn.

## Canon / Game / Original

| Item | Canon (novel/anime) | Game (non-canon) | This project (original) |
|:--- |:--- |:--- |:--- |
| Main town | **Panareze**, the artificial-island settlement at the lake's centre | *Integral Factor*'s Lacustris Lake Town / Arboris Island — different from canon Panareze, do not mix | Town districts, Bridge Office, fish market, satellite isles |
| Terrain | A lake-marsh floor mostly covered by water; countless isles linked by pontoon bridges, similar in style to Floor 61 | Small-island long-bridge terrain | Pontoon-rotation system, isle zoning and ecology |
| Timeline | The clearing group reached this floor around Jan–Feb 2023; its boss is far easier than Floor 25's (the quarter floor) | — | SAO-era events and quests on this floor |
| Boss / labyrinth | **Not depicted** in canon | *Integral Factor* boss Brug the Brutal Brancher | **Kargas, the Anchor-Chain Crab** and the north-isle pontoon labyrinth tower, see [`boss.md`](./boss.md) |
| 2026 event | Asuna passes through Panareze to duel Yuuki on a northern isle (Mother's Rosario, New ALO era) | — | Noted only as a different era; never written as an SAO-era event |
| NPCs / shops | **Not depicted** | — | All NPCs, shops and prices |

"Panareze" has no official Chinese rendering; 帕納雷澤 is this project's transliteration choice. Sources checked 2026-12-14: SAO Wiki "24th Floor (Aincrad)" and "Panareze"; Integral Factor Wiki "World Map" (non-canon comparison only).

## The Floor

- **Panareze (main town)**: Teleport Gate plaza on the island's high ground; fish market and ferry dock east, inn and workshops south, Bridge Office and winch yard west, north bridgehead.
- **Satellite settlements**: Reed Isle (gathering/fishing), Forge Isle (lake silver-sand washing, black-rock steel smithing), Post Isle (Cloudsail Caravan transfer station receiving Floor 22 fish and timber).
- **Field isles**: Shoals (low-tier monsters), Mist Isles (detection/surveying), Wreck Reef (elite monsters, silver-sand nodes, and the anti-crystal Anchor-Chain Graveyard).
- **North-isle labyrinth tower**: half-sunk tower at the lake's north end; the boss room crowns it, with the Floor 25 stair beyond.
- **Steel anchors**: giant riveted steel pillars pierce the lakebed; the artificial island and every pontoon chain hang from them (Act III steel visibility ≈25%).

### Signature system: the Pontoon Schedule

The bridges rotate. Each dawn and dusk the bridgekeepers tow pontoon sections with winch boats: morning bridges serve Reed and Post Isles, evening bridges serve Forge Isle and the Mist Isles, and the north channel opens only at certain water levels. Read the pontoon board, or pay for Old Zhou's ferry — missing a rotation is not a punishment but a different route, ecology and set of quests. The main quest earns a stable way north.

### Quests

| Quest | Summary | World Flags |
|:--- |:--- |:--- |
| The Pontoon Schedule (main) | Calibrate the water gauge, clear the anchor fault, open the north channel | `flag_f024_north_isle_route_open`, branch `flag_f024_pontoon_rushed` / `flag_f024_pontoon_coordinated` |
| Cargo Under the Pontoon | Cloudsail Caravan transfer (long thread 2): guard salvage, save cargo or people | `flag_f024_caravan_transit_open`, `flag_f024_caravan_cargo_intact` / `flag_f024_caravan_cargo_lost` |
| The Surveyor's Unfinished Chart | Consumes Floor 23's `flag_f023_forge_order_to_f024`; chart the Mist Isles | `flag_f024_mist_isles_charted` / `flag_f024_mist_channel_only` |
| A Rumor from the North | Verify an upper-floor boss rumor link by link; seeds Floor 25 without defining it | `flag_f024_info_verification_to_f025`, `flag_f024_rumor_debunked_public` / `flag_f024_rumor_warned_private` |

### People

Bella the Bridgekeeper, Old Zhou the ferryman, Saman of the Cloudsail Caravan, and surveyor Ian (not the Floor 74/75 Ian — `character_id: char-f024-ian`) — see [`npcs/`](./npcs/), each with an AI persona card, knowledge scope, boundaries and daily routine.

### Boss

**Kargas, the Anchor-Chain Crab** — 5 HP bars, recommended raid 36, weaknesses: anchor joints, tilted-deck stagger, thrust. No tankbuster and no one-shot, by canon positioning ("far easier than Floor 25"); every telegraph is ≥0.8 s with chain-sound and ripple warnings. Last Attack Bonus: *Kargas's Anchor-Pattern Silver-Sand Steel* (material). See [`boss.md`](./boss.md).

### Economy & numbers

Recommended Lv.38–42; inn 350–650 Col/night (median 500); expected main+side income ≈25,000 Col (median × 50); materials black-rock steel / silver-pattern alloy, key loot lake silver sand, conifer hardwood, black-rock iron. Formulas and frame data (sword skills, ms values original) are in [`README.md`](./README.md) §13, [`design-spec.yaml`](./design-spec.yaml) and [`sword-skills.json`](./sword-skills.json).

## Playable Demo

[`docs/demos/floor-024/`](../../docs/demos/floor-024/index.html) — a full 3D explorable Panareze archipelago plus the north-tower boss hall, built on the shared platform stack (`shared/link-start-login.js`, `aincrad-lighting.js` 4× MSAA contact AO + bloom, GLB rig loader, `sao-vfx.js`) with models/PBR referenced from `../floor-001/` (zero duplicate binaries). All 4 NPCs talk, all 4 quest chains run on their flag state machines, field monsters fight in real time, and the pontoon schedule, ferry/shop/inn economy, save compatibility, three quality tiers and touch controls are included. Content follows this floor's documents; original material stays annotated as original.

*AI-assisted expansion, human-curated by @roblox01011. Community ideas are welcome on the claim issue and will be integrated with credit.*
