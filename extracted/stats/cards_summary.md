# Card And Troop Stats

Generated from `extracted/remote/minijuegos/conf`. The copied Yandex gameplay config matches these card stats; Yandex differs only in locale coverage and map timers in this extract.

## Files

- `cards_catalog.csv`: one row per card with first-to-max stat ranges
- `cards_by_level.csv`: every card level, including decor, bullets, castles, mines, barracks, towers, and units
- `units_by_level.csv`: troop/unit-only level table
- `buildings_by_level.csv`: castle/mine/barracks/tower level table
- `upgrade_categories.csv`: card category upgrade costs/power curves
- `starting_decks.csv`: registered starting decks
- `cards_normalized.json`: normalized machine-readable card database
- `cards_summary.md`: readable summary tables

## Counts

| type | count |
| --- | --- |
| castle | 2 |
| mine | 3 |
| melee | 5 |
| range | 5 |
| tower | 5 |
| unit | 10 |
| bullet | 7 |
| decor | 36 |

## Starting Decks

| deckId | active | slot | cardId | name | type | race |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | yes | mine | h_mine | Gold Mine | mine | human |
| 1 | yes | tower | ht_archer | Crossbow Tower | tower | human |
| 1 | yes | melee | hb_peasant | Militia Hut | melee | human |
| 1 | yes | range | hb_archer | Archer Yard | range | human |
| 2 |  | mine | h_mine | Gold Mine | mine | human |
| 2 |  | tower | ht_archer | Crossbow Tower | tower | human |
| 2 |  | melee | hb_peasant | Militia Hut | melee | human |
| 2 |  | range | hb_archer | Archer Yard | range | human |

## Playable Cards Summary

Ranges are shown as `level 1 -> max level` where a value changes by level.

| id | name | type | race | unlock | category | build | produces | bullet | hp | range | move | reload | unitDmg | buildDmg | mine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| h_castle | Castle | castle | human | 1 | 1 |  |  |  | 700 -> 2584 |  |  |  |  |  | 8 -> 20 |
| o_castle | Chief Tent | castle | orc | 1 | 1 |  |  |  | 700 -> 2584 |  |  |  |  |  | 8 -> 20 |
| h_mine | Gold Mine | mine | human | 1 | 2 | 170 |  |  | 150 -> 440 |  |  |  |  |  | 10 -> 21 |
| h_mineDwarven | Dwarven Shaft | mine | human | 4 | 3 | 190 |  |  | 300 -> 1067 |  |  |  |  |  | 15 -> 22 |
| o_mineRaider | Raider's Pit | mine | orc | 3 | 3 | 170 |  |  | 220 -> 782 |  |  |  |  |  | 14 -> 21 |
| hb_assassin | Hideout | melee | human | 3 | 2 | 220 | hu_assassin |  | 180 -> 710 |  |  |  |  |  |  |
| hb_knight | Stables | melee | human | 6 | 4 | 270 | hu_knight |  | 360 -> 882 |  |  |  |  |  |  |
| hb_peasant | Militia Hut | melee | human | 1 | 1 | 200 | hu_peasant |  | 130 -> 456 |  |  |  |  |  |  |
| ob_goblinWarrior | Wigwam of Spear | melee | orc | 2 | 1 | 200 | ou_goblinWarrior |  | 180 -> 737 |  |  |  |  |  |  |
| ob_marauder | Boar Farm | melee | orc | 4 | 4 | 270 | ou_marauder |  | 160 -> 391 |  |  |  |  |  |  |
| hb_archer | Archer Yard | range | human | 1 | 1 | 210 | hu_archer |  | 160 -> 562 |  |  |  |  |  |  |
| hb_mage | Academy | range | human | 5 | 3 | 250 | hu_mage |  | 300 -> 1067 |  |  |  |  |  |  |
| hb_rifleman | Tavern | range | human | 3 | 2 | 230 | hu_rifleman |  | 220 -> 868 |  |  |  |  |  |  |
| ob_hunter | Huntress Hall | range | orc | 2 | 1 | 210 | ou_hunter |  | 180 -> 635 |  |  |  |  |  |  |
| ob_sapper | Laboratory | range | orc | 5 | 2 | 230 | ou_sapper |  | 300 -> 1181 |  |  |  |  |  |  |
| ht_archer | Crossbow Tower | tower | human | 1 | 1 | 150 |  | bul_bolt | 170 -> 594 | 170 -> 204 |  | 1700 | 24-45 -> 84-160 | 6-16 -> 17-55 |  |
| ht_mage | Mage Tower | tower | human | 5 | 3 | 220 |  | bul_fireball | 250 -> 890 | 190 -> 214 |  | 1500 | 46-110 -> 165-390 | 32-46 -> 114-165 |  |
| ht_mortar | Mortar | tower | human | 6 | 4 | 280 |  | bul_mortarShell | 300 -> 734 | 214 -> 231 |  | 1800 | 100-200 -> 245-489 | 90-120 -> 219-293 |  |
| ot_archer | Shoota Tower | tower | orc | 2 | 1 | 170 |  | bul_arrow | 190 -> 669 | 180 -> 216 |  | 1600 | 26-58 -> 91-207 | 14-22 -> 46-77 |  |
| ot_trap | Idol of Revenge | tower | orc | 4 | 2 | 90 |  |  | 170 -> 671 | 0 |  | 0 | 0-0 | 0-0 |  |
| hu_archer | Archer | unit | human |  |  |  |  | bul_arrow | 50 -> 176 | 140 | 1.7 | 1000 | 20-32 -> 71-111 | 4-10 -> 15-32 |  |
| hu_assassin | Assasin | unit | human |  |  |  |  |  | 140 -> 554 | 10 | 1.75 | 1000 | 14-40 -> 57-158 | 16-28 -> 61-111 |  |
| hu_knight | Knight | unit | human |  |  |  |  |  | 200 -> 489 | 30 | 2.1 | 1600 | 70-110 -> 171-270 | 70-110 -> 171-270 |  |
| hu_mage | Mage | unit | human |  |  |  |  | bul_fireball | 120 -> 427 | 150 | 1.2 | 1400 | 38-100 -> 137-357 | 18-42 -> 65-154 |  |
| hu_peasant | Militiaman | unit | human |  |  |  |  |  | 80 -> 284 | 10 | 1.6 | 1000 | 12-20 -> 43-71 | 12-18 -> 43-66 |  |
| hu_rifleman | Rifleman | unit | human |  |  |  |  | bul_shellMusket | 80 -> 315 | 160 | 1.65 | 1700 | 46-70 -> 176-275 | 10-20 -> 37-80 |  |
| ou_goblinWarrior | Pikeman | unit | orc |  |  |  |  |  | 65 -> 266 | 20 | 2 | 1000 | 12-30 -> 45-121 | 14-18 -> 56-75 |  |
| ou_hunter | Huntress | unit | orc |  |  |  |  | bul_huntSpear | 70 -> 244 | 130 | 1.7 | 1300 | 28-45 -> 100-160 | 10-16 -> 32-55 |  |
| ou_marauder | Marauder | unit | orc |  |  |  |  |  | 180 -> 441 | 30 | 1.8 | 1600 | 50-70 -> 123-171 | 40-50 -> 99-123 |  |
| ou_sapper | Boom-Crew | unit | orc |  |  |  |  | bul_bomb | 120 -> 472 | 140 | 1.3 | 600 | 40-70 -> 158-275 | 25-55 -> 99-215 |  |
| bul_arrow | Axe | bullet |  |  |  |  |  |  |  |  | 10 |  |  |  |  |
| bul_bolt | Bolt | bullet |  |  |  |  |  |  |  |  | 14 |  |  |  |  |
| bul_bomb | Bomb | bullet |  |  |  |  |  |  |  |  | 6 |  |  |  |  |
| bul_fireball | Arrow | bullet |  |  |  |  |  |  |  |  | 6 |  |  |  |  |
| bul_huntSpear | Spear | bullet |  |  |  |  |  |  |  |  | 10 |  |  |  |  |
| bul_mortarShell | Fireball | bullet |  |  |  |  |  |  |  |  | 6 |  |  |  |  |
| bul_shellMusket | Bullet | bullet |  |  |  |  |  |  |  |  | 14 |  |  |  |  |

## Bullet Stats

| id | name | moveSpeed | mass |
| --- | --- | --- | --- |
| bul_arrow | Axe | 10 | 10 |
| bul_bolt | Bolt | 14 | 18 |
| bul_bomb | Bomb | 6 | 25 |
| bul_fireball | Arrow | 6 | 25 |
| bul_huntSpear | Spear | 10 | 10 |
| bul_mortarShell | Fireball | 6 | 35 |
| bul_shellMusket | Bullet | 14 | 12 |

## Special Ability Progression

| id | name | type | special |
| --- | --- | --- | --- |
| h_mineDwarven | Dwarven Shaft | mine | L1: mine_decor(val=3) \| L2: mine_decor(val=4) \| L3: mine_decor(val=5) \| L4: mine_decor(val=5) \| L5: mine_decor(val=5) \| L6: mine_decor(val=6) \| L7: mine_decor(val=6) \| L8: mine_decor(val=7) |
| o_mineRaider | Raider's Pit | mine | L1: mine_destroyer(val=100) \| L2: mine_destroyer(val=125) \| L3: mine_destroyer(val=140) \| L4: mine_destroyer(val=150) \| L5: mine_destroyer(val=160) \| L6: mine_destroyer(val=170) \| L7: mine_destroyer(val=180) \| L8: mine_destroyer(val=200) |
| ht_mage | Mage Tower | tower | L1: splash(dist=40) \| L2: splash(dist=45) \| L3: splash(dist=50) \| L4: splash(dist=55) \| L5: splash(dist=60) \| L6: splash(dist=65) \| L7: splash(dist=70) \| L8: splash(dist=75) |
| ht_mortar | Mortar | tower | L1: splash(dist=50) \| L2: splash(dist=60) \| L3: splash(dist=70) \| L4: splash(dist=80) \| L5: splash(dist=90) |
| ot_trap | Idol of Revenge | tower | L1: return(val=0.25) \| L2: return(val=0.3) \| L3: return(val=0.35) \| L4: return(val=0.4) \| L5: return(val=0.45) \| L6: return(val=0.5) \| L7: return(val=0.55) \| L8: return(val=0.6) \| L9: return(val=0.65) \| L10: return(val=0.7) \| L11: return(val=0.75) |
| hu_assassin | Assasin | unit | L1: miss(ch=0.1) \| L2: miss(ch=0.12) \| L3: miss(ch=0.14) \| L4: miss(ch=0.16) \| L5: miss(ch=0.18) \| L6: miss(ch=0.2) \| L7: miss(ch=0.23) \| L8: miss(ch=0.25) \| L9: miss(ch=0.27) \| L10: miss(ch=0.29) \| L11: miss(ch=0.32) |
| hu_knight | Knight | unit | L1: enemydef(val=0.3) \| L2: enemydef(val=0.34) \| L3: enemydef(val=0.39) \| L4: enemydef(val=0.44) \| L5: enemydef(val=0.5) |
| hu_mage | Mage | unit | L1: splash(dist=35) \| L2: splash(dist=40) \| L3: splash(dist=45) \| L4: splash(dist=50) \| L5: splash(dist=55) \| L6: splash(dist=60) \| L7: splash(dist=65) \| L8: splash(dist=70) |
| hu_rifleman | Rifleman | unit | L1: critical(ch=0.15,val=1.5) \| L2: critical(ch=0.18,val=1.5) \| L3: critical(ch=0.21,val=1.5) \| L4: critical(ch=0.24,val=1.5) \| L5: critical(ch=0.27,val=1.5) \| L6: critical(ch=0.31,val=1.5) \| L7: critical(ch=0.35,val=1.5) \| L8: critical(ch=0.38,val=1.5) \| L9: critical(ch=0.41,val=1.5) \| L10: critical(ch=0.45,val=1.5) \| L11: critical(ch=0.49,val=1.5) |
| ou_marauder | Marauder | unit | L1: marauder(val=3) \| L2: marauder(val=4) \| L3: marauder(val=5) \| L4: marauder(val=6) \| L5: marauder(val=7) |
| ou_sapper | Boom-Crew | unit | L1: splash(dist=35) \| L2: splash(dist=37) \| L3: splash(dist=40) \| L4: splash(dist=44) \| L5: splash(dist=47) \| L6: splash(dist=52) \| L7: splash(dist=55) \| L8: splash(dist=60) \| L9: splash(dist=65) \| L10: splash(dist=70) \| L11: splash(dist=75) |
