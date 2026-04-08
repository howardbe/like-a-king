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

## Notes

- The source APK also contains Cordova/web game code and Android app resources, but this repo intentionally keeps only the extracted assets.
- Most animation assets are already in directly usable Spine runtime formats.
