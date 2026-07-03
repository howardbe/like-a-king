# Generated Stats

This directory contains generated card/troop stat tables derived from the recovered remote config in `extracted/remote/minijuegos/conf`.

Use `cards_summary.md` for a readable overview and `cards_by_level.csv` or `cards_normalized.json` for complete per-level data.

Regenerate with:

```sh
node extracted/scripts/generate_card_stats.mjs
```

The source card config is already preserved under `extracted/remote/minijuegos/conf/cards/`; these generated files are normalized views of the same data.
