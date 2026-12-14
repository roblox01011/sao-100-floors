---
floor: 55
name_zh: "第 55 層：鋼鐵要塞格朗札姆"
name_en: "Floor 55: Granzam, the Steel City"
status: "complete"
floor_keeper: "@roblox01011"
canon_anchor: true
diameter_km: 4.6
recommended_level: "72-76"
biome: "hill grassland steel city, arid canyon labyrinth, western snowfield and West Mountain crystal pillars"
ai_assisted: true
ai_role: "English translation; canon/game/original tiers labeled in-file"
human_curator: "@roblox01011"
---

# Floor 55: Granzam, the Steel City

> **Steel visibility: 50%** (Act VI). Playable demo: [../../docs/demos/floor-055/index.html](../../docs/demos/floor-055/index.html) · Boss hall: [../../docs/demos/floor-055/boss.html](../../docs/demos/floor-055/boss.html)
>
> Canon / game / original tiers are labeled in-file. Original content is marked as original, never presented as canon. Full Chinese package: [README.md](./README.md).

Stepping out of the Teleport Gate, cold wind cuts your face carrying rust, stable hay and forge smoke; underfoot, steel-edged stone polished by clearer boots. Above rises the Knights of the Blood headquarters tower with red-and-white banners; westward, snow mountains and crystal pillars glare white even in early summer — order, wilderness and bitter cold separated by a single avenue.

## Canon Anchors

Granzam, the Steel City; the Knights of the Blood (KoB) later moved their headquarters here, a huge steel tower with a silver spear and red-cross white banner. The main town sits on hill grassland, the labyrinth in arid canyon wilderness, and the west stays snow-covered into early summer. West Mountain (under 100 m, summit near the upper plate) holds giant crystal pillars and a roughly 10 m pit: the nest of X'rphan the White Wyrm. Crystallite Ingots are found only in the nest — they are the crystal-eating wyrm's solid excretion, not ore and not a drop. On 2024-06-25/26 Kirito and Lisbeth fell into the nest, obtained an ingot, and later forged Dark Repulser. The floor became the front line around February 2024 and was cleared around March.

## Original Additions (labeled)

The floor boss **Balkan, the Riftforge Sovereign** is original — canon does not describe Floor 55's boss. Town districts, shops and prices, the northern hamlet's name and residents, all four NPC cards, four quests with branches and world flags, labyrinth interiors, added monsters, music and environment parameters are original design under Act VI (Lv.72–76, boss 7 HP bars, raid 36–48).

## Layout

Granzam (Teleport Gate plaza, KoB HQ, fortress avenue, forge lane, living quarter, west gate) — hill grassland — arid canyon labyrinth with boss hall; west gate road to the northern hamlet and snowfield; West Mountain crystal pillars and wyrm nest. Three climates on one floor: gear and supplies must match the direction you leave town.

## Quests & NPCs (original)

Quests: *No Vein in the White Wyrm's Nest*, *The Headquarters Warehouse Is Harder Than the Battlefield*, *Wind Markers in the Canyon*, *Caravan of Three Weathers*. NPCs: Marta Ironledger (KoB quartermaster), Tomas Northhamlet (hamlet elder, wyrm quest), Rena Coldsteel (smith), Sella Windreader (canyon surveyor/information broker). Canon characters appear only as historical anchors, never as repeatable quest NPCs.

## Systems

No magic: sword skills, crystals, mechanisms, weather and terrain only. High-damage boss moves telegraph at least 0.8 s; Switch covers post-motion delay. Safe zones are not frictionless — iced drain covers, gate checks and crowded notice boards are the living layer's resistance. Transfer crystals fail inside the wyrm nest per the canon event, with an alternate escape provided; the restriction is not extended floor-wide.

## Specs

Engine-loadable specs: [design-spec.yaml](./design-spec.yaml) (seven modules, tech, EXP/HP, economy, boss %HP) and [frame-data.json](./frame-data.json) (boss move frame data, 60 fps). Environment: [environment.yaml](./environment.yaml). Audio: [audio.md](./audio.md). Boss: [boss.md](./boss.md). Six-dimension self-evaluation: 95/100. Cross-floor: Floor 54 unbuilt (interface only); Floor 56 Pani caravan seed via `flag_f055_caravan_to_f056`.
