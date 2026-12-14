// Floor 35 world data — values from floors/floor-035/ documents, no new setting invented.
// Canon: Mishe, Forest of Wandering, Weathercock Pavilion, Drunk Ape, Nicholas (event).
// Original [project]: Baruga, labyrinth, 4 NPCs, 4 quests. Pneuma Flower is Floor 47.
export const FLOOR35 = {
  floor: 35, nameZh: '密歇與迷路森林', nameEn: 'Mishe & the Forest of Wandering',
  diameterKm: 6.6, recommendedLevel: [48, 52], steelVisibility: 30,
  bands: { field: [44,52], labyrinth: [48,54], bossRaidSafe: [50,56], eventNicholas: [65,72] },
  innCol: [600, 1100], innMedianCol: 850, dailyIncomeCol: 42500,
  zones: [
    { id:'mishe', zh:'密歇', en:'Mishe', tag:'safe_zone', pos:[0,0,0], radius:60 },
    { id:'weathercock', zh:'風見雞亭', en:'Weathercock Pavilion', tag:'safe_zone', pos:[14,0,-9], radius:10 },
    { id:'forest', zh:'迷路森林', en:'Forest of Wandering', tag:'field', pos:[0,0,-120], radius:90, warpIntervalS:60 },
    { id:'giant-fir', zh:'巨型樅樹', en:'Giant Fir', tag:'field', pos:[-25,0,-150], radius:14 },
    { id:'labyrinth', zh:'迷宮塔', en:'Labyrinth Tower', tag:'labyrinth', pos:[95,0,-95], radius:26 },
    { id:'boss-room', zh:'巴魯加樹冠競技場', en:'Baruga Canopy Arena', tag:'labyrinth', pos:[95,0,-95], diameterM:48, ceilingM:20, antiCrystal:false },
  ],
  npcs: [
    { id:'char-f035-marta-kazami', zh:'瑪塔・風見', en:'Marta Kazami', type:3, pos:[14,0,-6], color:0xd98a5a,
      linesZh:['今晚幾個人吃飯？','活著回來的人，才吃得到甜的。','起司蛋糕剛出爐，坐下吧。'],
      linesEn:['How many for dinner tonight?','Only those who come back alive get something sweet.','Cheesecake just came out of the oven. Sit.'],
      boundariesZh:'不打聽客人攻略進度與秘密', noteZh:'與55層瑪爾塔不同人' },
    { id:'char-f035-jeff-mapkeeper', zh:'老傑夫・地圖', en:'Jeff Mapkeeper', type:[1,2], pos:[20,0,-6], color:0x7a9a5a,
      linesZh:['地圖只有一張的隊伍，我不賣。','先學會看圖，再談價錢。','登記了嗎？拿地圖的人倒下，誰接手？'],
      linesEn:['I do not sell to parties with only one map.','Learn to read the map first, then talk price.','Registered? If the map-holder falls, who takes over?'],
      boundariesZh:'不賣地圖給單人持圖隊伍' },
    { id:'char-f035-rin-tamer', zh:'凜・馴獸師', en:'Rin the Tamer', type:[3,5], pos:[11,0,-13], color:0x5a8ad9, weapon:'短劍＋投擲刃與陷阱',
      linesZh:['心之道具不要放背包最底層。','那三天你不會一個人。','靈魂之花在47層回憶之丘，不在這裡。'],
      linesEn:['Never bury a heart item at the bottom of your bag.','You will not be alone for those three days.','The Pneuma Flower is on Floor 47, not here.'],
      boundariesZh:'不保證使魔復活成功', noteZh:'與29層凜不同人' },
    { id:'char-f035-simon-silverflag', zh:'賽門・銀旗', en:'Simon Silverflag', type:2, pos:[-8,0,6], color:0x9a9aa5,
      linesZh:['我只傳話，不保證。','綠色游標打探收穫的人，離他遠一點。'],
      linesEn:['I only carry messages. No guarantees.','Keep away from green cursors probing your haul.'],
      boundariesZh:'消息不添油加醋', noteZh:'與30/99層賽門不同人' },
  ],
  quests: [
    { id:'quest-only-one-map', zh:'《地圖只有一張》', en:'Only One Map', flag:'flag_f035_map_sharing_learned',
      stepsZh:['在告示板登記地圖持有人（找老傑夫）','進入迷路森林，撐過一次換位','擊退醉狂猿人，帶隊伍回密歇'], stepsEn:['Register a map-holder at the board (see Jeff)','Enter the Forest of Wandering and survive one warp','Drive off a Drunk Ape and bring the party back to Mishe'] },
    { id:'quest-weathercock-cheesecake', zh:'《風見雞亭的起司蛋糕》', en:'The Weathercock Cheesecake', flag:'flag_f035_cheesecake_supply_secured' },
    { id:'quest-green-cursor', zh:'《綠色游標》', en:'The Green Cursor', flag:'flag_f035_green_cursor_warned' },
    { id:'quest-ten-seconds', zh:'《巨樅下的十秒》', en:'Ten Seconds Under the Giant Fir', flag:'flag_f035_ten_seconds_understood' },
  ],
  flags: ['flag_f035_boss_cleared','flag_f035_map_sharing_learned','flag_f035_cheesecake_supply_secured','flag_f035_green_cursor_warned','flag_f035_ten_seconds_understood','flag_f035_forest_map_registered','flag_f035_giant_fir_visited','flag_f035_labyrinth_entered','flag_f035_caravan_node_active','flag_f035_tamer_corner_joined'],
  boss: { id:'boss-floor-035-baruga', zh:'迷森古猿王・巴魯加', en:'Baruga, Ancient Ape King', level:52, hpBars:5, raidSize:36,
    noteZh:'原作未公開守層Boss，本計畫原創；與16層巴魯無關', laZh:'巴魯加的古森琥珀壺' },
  monsters: [ { id:'drunk-ape', zh:'醉狂猿人', en:'Drunk Ape', level:[48,50], canon:true } ],
  crossFloor: { from34:'flag_f034_* interface reserved', to36:'flag_f035_map_sharing_learned', to47:'Pneuma Flower (canon, Floor 47)' },
};
export const hpMax = lv => Math.round(250 + (lv-1)*140 + Math.pow(lv-1,1.52)*5.8);
export const expToNext = lv => Math.round(120 * Math.pow(lv,1.85));
