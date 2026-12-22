# Like A King

Decompiled code, config, art and sounds of the game Like A King.

**How combat works** (attack range, hitboxes, area of effect, screen shake): [`docs/combat.md`](docs/combat.md)

## Contents

| Folder | What is in it |
|---|---|
| [`code/`](code) | Decompiled game code, one readable file per original module |
| [`web/`](web) | The page around the game: loader, provider, ads, analytics and Yandex connector. The original files, which were never minified. |
| [`config/`](config) | Game config: cards, levels, campaign, economy, seasons, texts |
| [`stats/`](stats) | Card and troop tables generated from `config/`. Start with [`cards_summary.md`](stats/cards_summary.md). |
| [`assets/`](assets) | Audio, fonts, images, Spine skeletons and TexturePacker sheets |
| [`docs/`](docs) | Findings about how the game works |
| [`tools/`](tools) | The decompiler and the stats generator |

## Versions

- Code and config: Yandex web build `scr=19`, `cnf=820`, the newest one online on 2026-12-22
- Art and sounds: Android APK 1.1.23, which has them at full size. The web builds only serve art at 0.7 scale.

The server code is not included. The game's servers are offline and it was never shipped to players.

## Reading the code

- **Original:** file paths, class, method and property names, strings, numbers and logic.
- **Guessed:** names of parameters and local variables. The build does not contain them, so the decompiler infers them from how each value is used. `unnamed` means it found nothing. Do not trust a local name over the code around it.
- **Lost:** comments and TypeScript types.

The code was bundled again and run offline next to the original. It boots into the same match, and logged combat tests (range, splash, moving targets, screen shake) gave the same results.

Good places to start:

- `code/game/manage/behaviors/`: what troops, towers and projectiles do
- `code/game/manage/special/AbilityOperator.js`: card abilities, including splash
- `code/game/scene/SceneCamera.js`: camera and screen shake
- `code/game/bot/AI2.js`: normal campaign bot. `TutorialBot1.js` to `TutorialBot4.js` are the tutorial ones.
- `code/game/ways/BotWaysAStar.js`: bot pathfinding

## Assets

- `assets/spine/scale-0.7/` holds the two skeletons that have no full-size version: the plague tower, and the newer peasant rig used by the web build. The APK's own peasant is in `assets/spine/game/units/`.
- `assets/images/languages/` has the German and Turkish flags, cut from the web build's sheet.
- `arrowSkeleton` is not included because it is an exact copy of `arrow`.
- The code loads assets by their original paths, such as `graph/animations/v1/game/units/`, which is `assets/spine/game/units/` here.

## Tools

Regenerate the stat tables:

```sh
node tools/generate_card_stats.mjs
```

Decompile a build. The original bundles are not in this repo. Build 19 came from `https://app-140656.games.s3.yandex.net/140656/sanz7sup5jvyxn2tbva0htnqji6191c8/scr/` (`main.js` SHA-256 `fa8121b2aa4a71fd0b3d32da99d8cb4b8fb4b0170aae0d660cef9269652d8de9`).

```sh
cd tools/decompile
pnpm install --ignore-scripts
node decompile.mjs OUT_DIR main.js FrameModule=frame.js
```

`OUT_DIR` is deleted first. The decompiler stops with an error if a module's exports, names, literals or statements no longer match the original. `node rebuild.mjs ../../code OUT_DIR` does the reverse and bundles `code/` back into `main.js` and `frame.js`.
