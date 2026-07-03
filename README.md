# Like A King

Extracted assets from `like-a-king-1-1-23.apk`.

## Version

- APK version in source file name: `1.1.23`

## Contents

- `audio/`: MP3 music and sound effects
- `fonts/`: BMFont files and font textures
- `images/`: static images and price/shop art
- `spine/`: Spine skeleton JSON, atlas, and PNG assets
- `spritesheets/`: TexturePacker JSON atlases with PNG/JPG sheets
- `extracted/`: APK boot code, decoded Android metadata, recovered remote web code/config, and generated stats

This repo keeps only the `v1` asset pack.
The `v07` asset pack was removed, and exact duplicate files were deduplicated.
See `DEDUPLICATED.txt` for the files that were skipped.

## Extraction Notes

1. Unpacked the APK as a ZIP archive.
2. Extracted all files to a raw working directory.
3. Identified the game assets under `assets/www/resources`.
4. Classified the asset types:
   - Spine exports: `.json`, `.atlas`, `.png`
   - TexturePacker sheets: `.json`, `.png`, `.jpg`
   - Audio: `.mp3`
   - Fonts: `.fnt`, `.png`
5. Determined that `v1` and `v07` are scale variants from the loader manifests:
   - `v1` uses `scale: 1`
   - `v07` uses `scale: 0.7`
6. Kept only `v1` assets and removed exact duplicates.
7. Reorganized the remaining assets into browsing-friendly folders.

## Extracted Code And Config

The APK does not contain the main gameplay/bot implementation directly. It contains a Cordova/Pixi loader that fetches the real game bundle and JSON config remotely.

Recovered code/config is organized under `extracted/`:

- `extracted/apk/`: APK-local web boot code and Android metadata
- `extracted/remote/minijuegos/`: Minijuegos/Y8 web build, including decoded `main.js` and full config JSON
- `extracted/remote/yandex/`: newer Yandex web build, including decoded `main.js` and full config JSON
- `extracted/remote/discovery/`: HTML pages used while discovering public web builds
- `extracted/stats/`: generated troop/card stat tables from the recovered config

Important entry points:

- `extracted/apk/www/scr/loader.js`: APK production endpoint config
- `extracted/apk/www/scr/frame.js`: loader that imports remote `Main`
- `extracted/remote/minijuegos/scr/main.full_decoded.js`: best readable recovered gameplay/bot bundle
- `extracted/remote/yandex/scr/main.full_decoded.js`: newer recovered gameplay/bot bundle
- `extracted/remote/minijuegos/conf/`: downloaded gameplay/stat/economy/campaign config
- `extracted/remote/yandex/conf/`: downloaded Yandex config
- `extracted/stats/cards_summary.md`: readable troop/card summary
- `extracted/stats/cards_by_level.csv`: complete per-level card stats
- `extracted/stats/cards_normalized.json`: normalized machine-readable card database

Main bot modules in `main.full_decoded.js`:

- `game/bot/AI2`: normal campaign bot
- `game/bot/TutorialBot1` through `game/bot/TutorialBot4`: tutorial bots
- `game/ways/BotWaysAStar`: bot pathfinding
- `game/manage/GameItemAI`: per-item behavior scheduler
- `collections/campaigns/AIMap`: bot key mapping

See `extracted/README.md` for source URLs and extraction notes.

## Notes

- The source APK also contains Cordova/web boot code and Android app resources. The main gameplay code and config are remote-loaded and now preserved under `extracted/`.
- Most animation assets are already in directly usable Spine runtime formats.
