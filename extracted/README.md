# Extracted Code And Remote Config

This directory contains the non-asset extraction results for Like A King.

## Source APK

- APK file analyzed locally: `lak.apk`
- Package: `valsap.games.likeaking`
- Version: `1.1.23` / versionCode `10123`
- SHA-256: `37606f030491ecec6124a67609efdd8e7aa50c95f518b0f9552e38ae43a2e9cf`

The APK is a Cordova/Pixi web shell. Its local code loads `assets/www/index.html`, then `assets/www/scr/loader.js`, then `assets/www/scr/frame.js`. `frame.js` imports the remote `Main` module from the configured `scrURL`.

## Layout

- `apk/www/`: APK-local web boot/platform code from `assets/www`
- `apk/android/manifest.xml`: decoded Android manifest from `apkanalyzer`
- `apk/android/cordova_config.xml`: raw binary Cordova config XML extracted from `res/xml/config.xml`
- `remote/minijuegos/`: recovered Minijuegos/Y8 hosted web build
- `remote/yandex/`: recovered Yandex hosted web build
- `remote/discovery/`: public pages used to discover the hosted builds
- `stats/`: generated troop/card stat tables from recovered config JSON
- `scripts/generate_card_stats.mjs`: stat table generator

## Remote Builds

Minijuegos/Y8:

- Index source: `https://ext.minijuegosgratis.com/like-a-king/index.html?key=y8&value=default`
- Version file: `remote/minijuegos/ver.json`
- Versions: `cnf=806`, `scr=16`, `src=16`, `and=1.1.9`
- Main bundle: `remote/minijuegos/scr/main.js`
- Decoded bundle: `remote/minijuegos/scr/main.full_decoded.js`
- Config: `remote/minijuegos/conf/`

Yandex:

- Index source: `https://app-140656.games.s3.yandex.net/140656/6ntn7quca7obpnd1ewlxlkjyv5vat3x0_brotli/index.html`
- Version file: `remote/yandex/ver.json`
- Versions: `cnf=820`, `scr=18`, `src=18`, `and=1.1.9`
- Main bundle: `remote/yandex/scr/main.js`
- Decoded bundle: `remote/yandex/scr/main.full_decoded.js`
- Config: `remote/yandex/conf/`

## Bot Code

The concrete bot implementation is in the decoded remote `main.js` bundles, not in the APK-local files.

Best readable copy:

- `remote/minijuegos/scr/main.full_decoded.js`

Key modules:

- `game/bot/AIBase`
- `game/bot/AI2`
- `game/bot/TutorialBot1`
- `game/bot/TutorialBot2`
- `game/bot/TutorialBot3`
- `game/bot/TutorialBot4`
- `game/ways/BotWaysAStar`
- `game/manage/GameItemAI`
- `collections/campaigns/AIMap`

`AI2` is the normal campaign bot. It queues delayed probabilistic actions, follows randomized build scenarios, reacts to build/damage/death/path events, places mines/towers/barracks, rebuilds paths, and uses `BotWaysAStar` for pathfinding.

## Config And Stats

Main config directories:

- `remote/minijuegos/conf/`
- `remote/yandex/conf/`

Important files:

- `cards/cards_conf.json`: card index and starting decks
- `cards/categories_conf.json`: upgrade curves and prices
- `cards/**/*.json`: individual unit, building, tower, mine, bullet, decor, and castle stats
- `scenary/scenary_conf.json`: tutorial and 70-level campaign data, including AI keys and enemy decks
- `locations/locations_conf.json`: maps, timers, player spawn points, teams
- `loots/loots_conf.json`: chests, campaign rewards, season loot
- `offers/offers_conf.json`: shop/free offers
- `levels/levels_conf.json`: account level thresholds
- `races/races_conf.json`: race definitions
- `races/kings_conf.json`: king definitions
- `emoji/emoji_conf.json`: emoji ids used by bots

Minijuegos and Yandex configs are gameplay-identical except for locale coverage and normal match timers. Yandex includes more locale languages and uses `600000` ms for normal map timers; Minijuegos uses shorter timers for normal maps.

Generated stat views are under `stats/`:

- `stats/cards_summary.md`: readable troop/card summary with level-1 to max ranges
- `stats/cards_catalog.csv`: one row per card with range summaries
- `stats/cards_by_level.csv`: complete per-level stats for all 73 card files
- `stats/units_by_level.csv`: troop-only per-level stats
- `stats/buildings_by_level.csv`: castle/mine/barracks/tower per-level stats
- `stats/upgrade_categories.csv`: card category upgrade costs and power curves
- `stats/starting_decks.csv`: starting deck slots
- `stats/cards_normalized.json`: normalized machine-readable card database

Regenerate the tables with:

```sh
node extracted/scripts/generate_card_stats.mjs
```

## Size

Added material measured before Git object compression:

- Before: `75,258,991` bytes
- After: `87,261,032` bytes
- Added: `12,002,041` bytes, about `11.4 MiB`
- `extracted/` directory size: `12,000,109` bytes
- `extracted/stats/` directory size: `231,615` bytes

The original APK binary and the full duplicate APK asset dump were intentionally not added.
