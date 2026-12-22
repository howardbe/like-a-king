# How combat works in Like A King

Answers for MM-792, from the decompiled game code in [`code/`](../code).
Numbers marked **measured** come from running the original build offline and logging what it did. The rest is read from the code and the card config.

Units: a tile is 100 px. Positions are the item's centre on the ground. Paths below are relative to `code/`.

## 1. Do some troops attack from far away, or is the range random?

The range is not random. Each troop has one fixed `attackRange`, the same at every level. Four things make it look random:

1. **Troops walk with a random offset.** Each soldier gets a random shift of up to 30 px on each axis when it spawns (`game/manage/behaviors/respawn/RespawnBehavior.js:57`). Two soldiers of the same type rarely stand on the same spot. This is the soldier's real position, not a visual effect: range checks, projectiles and splash all use it. The range itself does not change.
2. **Troops first look for enemies by tile, then check the distance.** An enemy already in range is ignored until its tile is searched, so the attack often starts later than the range allows. See [Tile first, then distance](#tile-first-then-distance).
3. **The hit lands even if the target has left.** Range is checked when the attack starts, not when it lands. **Measured**, with the target moved away during the swing: a knight (reach 140) still hit from 523 px, an archer (reach 235) from 465 px and a mage (reach 245) from 535 px.
4. **Big targets are hit from further away**, because the target's radius is added to the reach (see question 3).

Distance between the two centres when the attack starts, **measured** over 20 head-on fights per troop against a marauder:

| Troop | Attack range | Maximum reach | Attack started at |
|---|---|---|---|
| Peasant | 10 | 110 | 48 to 109 |
| Assassin | 10 | 100 | 46 to 100 |
| Knight | 30 | 140 | 49 to 138 |
| Goblin warrior | 20 | 115 | 78 to 115 |
| Marauder | 30 | 150 | 60 to 146 |
| Hunter | 130 | 230 | 167 to 229 |
| Archer | 140 | 235 | 161 to 234 |
| Sapper | 140 | 245 | 146 to 228 |
| Mage | 150 | 245 | 242 to 245 |
| Rifleman | 160 | 255 | 233 to 255 |

Mage and rifleman look the most consistent because they search the most tiles, so their range is the real limit. The others are mostly limited by tiles.

What is random is the damage: a value between the card's minimum and maximum, then scaled by attacker power / target power (`attack/AttackBehavior.js`).

## 2. Screen shake

Played when any building dies, castles included, but not for decor (`game/manage/behaviors/base/DeathBehavior.js:57`). Troop deaths and normal hits never shake the screen. Code: `game/scene/SceneCamera.js:43`.

| Parameter | Value |
|---|---|
| Duration | 300 ms, no delay |
| Position points (x, y) | (-18, 18), (15, -15), (-10, 10), (5, -5), (0, 0) |
| Zoom points | 1.02, then back to the normal zoom |
| Curve | GSAP `bezier` through the points, default ease (`Power1.easeOut`) |

- The movement stays on one diagonal: y is always -x.
- The scene is 1080 px high, whatever the screen size. Normal zoom is 1.08, or `scene width / 1600` on screens narrower than 16:10. The 1.02 is absolute, so on a normal screen the shake zooms **out** by about 5.5%.
- It does not play during the opening and game-over zooms.

![Screen shake curve](images/shake.png)

Because of the bezier, the curve does not fully reach every point. **Measured** x peaks: -18 at 30 ms, +13 at 90 ms, -9.5 at 160 ms, +5 at 230 ms.

There is a second, stronger shake in the chest-opening menu (`gui/menu/showLootMenu/ShowLootMenu.js:125`): 300 ms after a 700 ms delay, points (-30, 30), (30, -30), (-20, 20), (20, -20), (0, 0), zoom 1.05 then 1.

## 3. Hitboxes and attack ranges

Every hitbox is a **circle**, given by `radius` in the card config. Buildings are 50, decor is 30, troops are 30 to 60. No code makes units collide: they walk through each other.

A target can be attacked when:

```
distance between centres < attacker.attackRange + attacker.radius + target.radius
```

(`game/manage/behaviors/finder/BaseTargetFinderBehavior.js:43`). So `attackRange` is the gap between the two circles, not the distance between centres.

| Troop | Radius | | Troop | Radius |
|---|---|---|---|---|
| Peasant | 40 | | Hunter | 40 |
| Assassin | 30 | | Archer | 35 |
| Knight | 50 | | Sapper | 45 |
| Goblin warrior | 35 | | Mage | 35 |
| Marauder | 60 | | Rifleman | 35 |

### Tile first, then distance

A walking troop runs two checks every frame, and both must pass (`game/manage/behaviors/finder/PatrolBehavior.js:68`):

1. **Tile.** It searches the tile it just left, the tile it is walking to, and `round(attackRange / 100)` tiles after that. Melee troops get 0 extra tiles, hunter, archer and sapper 1, mage and rifleman 2. The search moves forward when the troop reaches the middle of a tile, not its border. It stops at the first tile that has enemies and takes the closest one there.
2. **Distance.** The formula above, in pixels. Positions inside a tile count.

An enemy's tile is the one its centre is on. So 4 px can change everything. Below, two knights with a reach of 130 walk towards a standing knight. The top one attacks from 130 px. The bottom one is already 54 px away and still walks, because the enemy's centre is just past the border of the last tile it searches.

![Tile check, drawn over the original game](images/tiles.png)

This gives each troop a distance at which it is sure to have searched the enemy's tile. **Measured** against the same troop standing at a random spot of its tile, 40 runs each:

| Troop | Enemy's tile is first searched at | Maximum reach | Attack started at |
|---|---|---|---|
| Peasant | 50 to 150 | 90 | 35 to 90 |
| Knight | 50 to 150 | 130 | 46 to 130 |
| Marauder | 50 to 150 | 150 | 44 to 150 |
| Archer | 150 to 250 | 210 | 146 to 210 |
| Mage | 250 to 350 | 220 | 219 to 220 |

The second column ignores the random walking offset, which moves it by up to 30 px.

- Being on the same tile is not enough. **Measured**: an assassin (reach 70) with an enemy at the far edge of a searched tile only attacked from 69 px.
- Tiles beside the path are never searched. **Measured**: a knight walked past an enemy 52 px to the side, one row over, and never attacked. At 48 px, on the path's own row, it attacked from 109 px.
- In a fight between two identical troops, each one searches for itself. The first to see the other stops and attacks, while the other keeps walking until its own check passes. So one side can start from much further than the other. **Measured** over 40 fights each, typical distance of the first and second attacker: knight 125 and 95, marauder 127 and 89, archer 208 and 171, mage 219 and 219. One marauder fight started at 99 and 31.
- Once a fight has started, tiles no longer matter. After each reload the troop only checks the distance, and keeps the same target if it is still in range.

**Towers**

- Towers search a square of tiles around them: 5x5 up to range 200, 7x7 above (`game/scene/items/TowerItem.js:17`).
- With 5x5, the square cuts the range. **Measured** for a level 1 archer tower against a marauder: reach is 280 on the diagonal but only 248 straight ahead.
- The circle shown to the player is `radius + attackRange` (`game/scene/place/TowerRangeItem.js:25`). It leaves out the target's radius, so towers can hit enemies whose centre is outside the circle.

![Tower range and splash, drawn over the original game](images/ranges.png)

| Tower | Range by level |
|---|---|
| Human archer tower | 170, 173, 176, 180, 184, 187, 190, 193, 196, 198, 200, 202, 204 |
| Orc archer tower | 180, 184, 188, 192, 196, 199, 202, 205, 208, 210, 212, 214, 216 |
| Mage tower | 190, 194, 198, 202, 205, 208, 211, 214 |
| Mortar | 214, 218, 222, 226, 231 |

**Projectiles** have no hitbox and cannot miss a living target. They follow it, and damage lands on arrival (`bullets/BulletBehavior.js`). The arc is only visual. If the target dies first, the projectile hits nothing. If the shooter dies first, the projectile does no damage.

## 4. Area of effect

Four cards have it. The radius is `ability.splash.dist`:

| Card | Splash radius by level |
|---|---|
| Mage | 35 to 70, +5 per level (8 levels) |
| Sapper | 35, 37, 40, 44, 47, 52, 55, 60, 65, 70, 75 |
| Mage tower | 40 to 75, +5 per level (8 levels) |
| Mortar | 50, 60, 70, 80, 90 |

When the hit lands (`game/manage/special/AbilityOperator.js:58`):

- The circle is centred on the **target**, not on the impact point or the attacker.
- It hits every enemy whose **centre** is closer than `dist`. The victim's radius does not count here, unlike for attack range.
- Everyone hit takes **full damage**, with no falloff. **Measured**: at `dist - 1` the victim lost all 10 test damage, at `dist` it lost 0.
- It hits troops and buildings. It does not hit the attacker's own side.
- If the main hit is critical, the splash uses the critical damage. If the target dodges, the splash still happens.
- If the target dies before the projectile arrives, there is no splash at all.

**A bug to avoid copying:** splash damage is recorded as coming from the main target. If that target also has splash (a mage hitting a sapper), the target's own splash then goes off around each of the other victims, and it hurts the attacker's side. **Measured**: my mage hit an enemy sapper with a marauder next to it, and my own knight beside the marauder lost the full damage.

A splash on death (`death_splash`) is coded, but no card uses it.

## Attack timing

An attack lasts `attackSpeed`, a projectile then has to fly, and `reloadAttackSpeed` passes before the next attack. Both are in milliseconds, per card, in [`stats/cards_by_level.csv`](../stats/cards_by_level.csv).
