import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const extractedDir = path.resolve(scriptDir, '..');
const confDir = path.join(extractedDir, 'remote', 'minijuegos', 'conf');
const outDir = path.join(extractedDir, 'stats');

const cardIndexPath = path.join(confDir, 'cards', 'cards_conf.json');
const categoriesPath = path.join(confDir, 'cards', 'categories_conf.json');
const localePath = path.join(confDir, 'locale', 'content.json');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

const cardIndex = readJson(cardIndexPath);
const categories = readJson(categoriesPath);
const localeRows = readJson(localePath);
const names = new Map(localeRows.map((row) => [row.KEY, row.en || row.KEY]));

const cardFiles = cardIndex.config.map((sourceFile) => {
  const filePath = path.join(confDir, sourceFile);
  return { sourceFile, data: readJson(filePath) };
});

const deckTypes = new Set(['mine', 'range', 'melee', 'tower']);
const buildingTypes = new Set(['castle', 'mine', 'range', 'melee', 'tower']);
const playableTypes = new Set(['castle', 'mine', 'range', 'melee', 'tower', 'unit', 'bullet']);

const typeOrder = new Map([
  ['castle', 1],
  ['mine', 2],
  ['melee', 3],
  ['range', 4],
  ['tower', 5],
  ['unit', 6],
  ['bullet', 7],
  ['decor', 8],
]);

function sortCards(a, b) {
  const at = typeOrder.get(a.cardType) ?? 99;
  const bt = typeOrder.get(b.cardType) ?? 99;
  return at - bt || String(a.race || '').localeCompare(String(b.race || '')) || a.id.localeCompare(b.id);
}

function levelIds(card) {
  return Object.keys(card.levels || {}).sort((a, b) => Number(a) - Number(b));
}

function levelData(card, level) {
  return card.levels?.[level] || {};
}

function valueAt(card, level, key) {
  const data = levelData(card, level);
  if (Object.prototype.hasOwnProperty.call(data, key)) return data[key];
  if (Object.prototype.hasOwnProperty.call(card, key)) return card[key];
  return '';
}

function pair(value) {
  return Array.isArray(value) ? value : ['', ''];
}

function rangeText(value) {
  if (Array.isArray(value)) return value.join('-');
  if (value === undefined || value === null) return '';
  return String(value);
}

function firstLast(card, key) {
  const levels = levelIds(card);
  if (levels.length === 0) return rangeText(card[key]);
  const first = rangeText(valueAt(card, levels[0], key));
  const last = rangeText(valueAt(card, levels[levels.length - 1], key));
  if (!first && !last) return '';
  if (first === last) return first;
  return `${first} -> ${last}`;
}

function specialText(specials) {
  if (!Array.isArray(specials) || specials.length === 0) return '';
  return specials.map((special) => {
    const args = Object.entries(special)
      .filter(([key]) => key !== 't')
      .map(([key, value]) => `${key}=${Array.isArray(value) ? value.join('/') : value}`)
      .join(',');
    return args ? `${special.t}(${args})` : special.t;
  }).join('; ');
}

function specialProgression(card) {
  const levels = levelIds(card);
  const rows = levels
    .map((level) => {
      const text = specialText(levelData(card, level).special);
      return text ? `L${level}: ${text}` : '';
    })
    .filter(Boolean);
  return rows.join(' | ');
}

function csvEscape(value) {
  if (value === undefined || value === null) return '';
  const text = Array.isArray(value) ? value.join('|') : String(value);
  if (/[",\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

function writeCsv(file, headers, rows) {
  const body = [headers.join(',')]
    .concat(rows.map((row) => headers.map((header) => csvEscape(row[header])).join(',')))
    .join('\n') + '\n';
  fs.writeFileSync(path.join(outDir, file), body);
}

function mdEscape(value) {
  return String(value ?? '').replaceAll('|', '\\|').replaceAll('\n', ' ');
}

function table(headers, rows) {
  return [
    `| ${headers.join(' | ')} |`,
    `| ${headers.map(() => '---').join(' | ')} |`,
    ...rows.map((row) => `| ${headers.map((header) => mdEscape(row[header])).join(' | ')} |`),
  ].join('\n');
}

function normalize(card, sourceFile) {
  const levels = levelIds(card).map((level) => {
    const data = levelData(card, level);
    return {
      level: Number(level),
      hp: valueAt(card, level, 'hp') || undefined,
      mineCoins: valueAt(card, level, 'mineCoins') || undefined,
      moveSpeed: valueAt(card, level, 'moveSpeed') || undefined,
      attackRange: valueAt(card, level, 'attackRange') || undefined,
      attackSpeed: valueAt(card, level, 'attackSpeed') || undefined,
      reloadAttackSpeed: valueAt(card, level, 'reloadAttackSpeed') || undefined,
      damageToUnits: valueAt(card, level, 'damageToUnits') || undefined,
      damageToBuildings: valueAt(card, level, 'damageToBuildings') || undefined,
      mass: valueAt(card, level, 'mass') || undefined,
      special: data.special || undefined,
    };
  });

  return {
    id: card.id,
    name: names.get(card.name) || card.name || card.id,
    nameKey: card.name,
    cardType: card.cardType,
    race: card.race || '',
    deck: Boolean(card.deck),
    unlockLevel: card.unlockLevel ?? '',
    category: card.category ?? '',
    sourceFile,
    unit: card.unit || '',
    bullet: card.bullet || '',
    buildPrice: card.buildPrice ?? '',
    destroyPrice: card.destroyPrice ?? '',
    timeToBuild: card.timeToBuild ?? '',
    timeToRespawn: card.timeToRespawn || '',
    mineTime: card.mineTime ?? '',
    radius: card.radius ?? '',
    height: card.height ?? '',
    skin: card.skin || '',
    icon: card.icon || '',
    base: {
      moveSpeed: card.moveSpeed,
      attackRange: card.attackRange,
      attackSpeed: card.attackSpeed,
      reloadAttackSpeed: card.reloadAttackSpeed,
      attackType: card.attackType,
      damageToUnits: card.damageToUnits,
      damageToBuildings: card.damageToBuildings,
    },
    actions: card.actions || [],
    levels,
  };
}

const cards = cardFiles.map(({ sourceFile, data }) => normalize(data, sourceFile)).sort(sortCards);
const cardsById = new Map(cards.map((card) => [card.id, card]));
const rawById = new Map(cardFiles.map(({ sourceFile, data }) => [data.id, { sourceFile, data }]));

fs.mkdirSync(outDir, { recursive: true });

const catalogRows = cards.map((card) => {
  const raw = rawById.get(card.id).data;
  return {
    id: card.id,
    name: card.name,
    type: card.cardType,
    race: card.race,
    deck: card.deck ? 'yes' : '',
    unlockLevel: card.unlockLevel,
    category: card.category,
    levels: card.levels.length,
    produces: card.unit,
    bullet: card.bullet,
    buildPrice: card.buildPrice,
    destroyPrice: card.destroyPrice,
    timeToBuild: card.timeToBuild,
    timeToRespawn: Array.isArray(card.timeToRespawn) ? card.timeToRespawn.join('-') : card.timeToRespawn,
    mineTime: card.mineTime,
    hp: firstLast(raw, 'hp'),
    mineCoins: firstLast(raw, 'mineCoins'),
    moveSpeed: firstLast(raw, 'moveSpeed'),
    attackRange: firstLast(raw, 'attackRange'),
    attackSpeed: firstLast(raw, 'attackSpeed'),
    reloadAttackSpeed: firstLast(raw, 'reloadAttackSpeed'),
    damageToUnits: firstLast(raw, 'damageToUnits'),
    damageToBuildings: firstLast(raw, 'damageToBuildings'),
    special: specialProgression(raw),
    sourceFile: card.sourceFile,
  };
});

writeCsv('cards_catalog.csv', [
  'id', 'name', 'type', 'race', 'deck', 'unlockLevel', 'category', 'levels', 'produces', 'bullet',
  'buildPrice', 'destroyPrice', 'timeToBuild', 'timeToRespawn', 'mineTime', 'hp', 'mineCoins',
  'moveSpeed', 'attackRange', 'attackSpeed', 'reloadAttackSpeed', 'damageToUnits',
  'damageToBuildings', 'special', 'sourceFile',
], catalogRows);

const byLevelRows = [];
for (const card of cards) {
  const raw = rawById.get(card.id).data;
  for (const level of levelIds(raw)) {
    const [duMin, duMax] = pair(valueAt(raw, level, 'damageToUnits'));
    const [dbMin, dbMax] = pair(valueAt(raw, level, 'damageToBuildings'));
    byLevelRows.push({
      id: card.id,
      name: card.name,
      type: card.cardType,
      race: card.race,
      deck: card.deck ? 'yes' : '',
      unlockLevel: card.unlockLevel,
      category: card.category,
      level,
      produces: card.unit,
      bullet: card.bullet,
      buildPrice: card.buildPrice,
      destroyPrice: card.destroyPrice,
      timeToBuild: card.timeToBuild,
      timeToRespawn: Array.isArray(card.timeToRespawn) ? card.timeToRespawn.join('-') : card.timeToRespawn,
      mineTime: card.mineTime,
      mineCoins: valueAt(raw, level, 'mineCoins'),
      moveSpeed: valueAt(raw, level, 'moveSpeed'),
      attackRange: valueAt(raw, level, 'attackRange'),
      attackSpeed: valueAt(raw, level, 'attackSpeed'),
      reloadAttackSpeed: valueAt(raw, level, 'reloadAttackSpeed'),
      hp: valueAt(raw, level, 'hp'),
      damageToUnitsMin: duMin,
      damageToUnitsMax: duMax,
      damageToBuildingsMin: dbMin,
      damageToBuildingsMax: dbMax,
      mass: valueAt(raw, level, 'mass'),
      special: specialText(levelData(raw, level).special),
      sourceFile: card.sourceFile,
    });
  }
}

const byLevelHeaders = [
  'id', 'name', 'type', 'race', 'deck', 'unlockLevel', 'category', 'level', 'produces', 'bullet',
  'buildPrice', 'destroyPrice', 'timeToBuild', 'timeToRespawn', 'mineTime', 'mineCoins',
  'moveSpeed', 'attackRange', 'attackSpeed', 'reloadAttackSpeed', 'hp', 'damageToUnitsMin',
  'damageToUnitsMax', 'damageToBuildingsMin', 'damageToBuildingsMax', 'mass', 'special', 'sourceFile',
];
writeCsv('cards_by_level.csv', byLevelHeaders, byLevelRows);
writeCsv('units_by_level.csv', byLevelHeaders, byLevelRows.filter((row) => row.type === 'unit'));
writeCsv('buildings_by_level.csv', byLevelHeaders, byLevelRows.filter((row) => buildingTypes.has(row.type)));

const upgradeRows = [];
for (const category of categories) {
  const max = Math.max(category.power.length, category.price.length, category.exp.length, category.uexp.length, category.shopPrice.length);
  for (let i = 0; i < max; i++) {
    upgradeRows.push({
      category: category.id,
      level: i + 1,
      uexp: category.uexp[i] ?? '',
      exp: category.exp[i] ?? '',
      price: category.price[i] ?? '',
      shopPrice: category.shopPrice[i] ?? '',
      power: category.power[i] ?? '',
      extraloot: category.extraloot,
    });
  }
}
writeCsv('upgrade_categories.csv', ['category', 'level', 'uexp', 'exp', 'price', 'shopPrice', 'power', 'extraloot'], upgradeRows);

const deckRows = [];
const decks = cardIndex.reg.decks.decks;
for (const [deckId, deck] of Object.entries(decks)) {
  for (const [slot, cardId] of Object.entries(deck.cards)) {
    const card = cardsById.get(cardId);
    deckRows.push({
      deckId,
      active: cardIndex.reg.decks.active === deckId ? 'yes' : '',
      slot,
      cardId,
      name: card?.name || cardId,
      type: card?.cardType || '',
      race: card?.race || '',
    });
  }
}
writeCsv('starting_decks.csv', ['deckId', 'active', 'slot', 'cardId', 'name', 'type', 'race'], deckRows);

fs.writeFileSync(
  path.join(outDir, 'cards_normalized.json'),
  JSON.stringify({
    source: 'extracted/remote/minijuegos/conf',
    note: 'Minijuegos and Yandex gameplay configs match for card stats in this extract.',
    generatedFrom: ['cards/cards_conf.json', 'cards/categories_conf.json', 'locale/content.json', 'cards/**/*.json'],
    counts: cards.reduce((acc, card) => {
      acc[card.cardType] = (acc[card.cardType] || 0) + 1;
      return acc;
    }, {}),
    startingCards: cardIndex.reg.cards,
    startingDecks: cardIndex.reg.decks,
    categories,
    cards,
  }, null, 2) + '\n',
);

const playableSummaryRows = catalogRows
  .filter((row) => playableTypes.has(row.type))
  .map((row) => ({
    id: row.id,
    name: row.name,
    type: row.type,
    race: row.race,
    unlock: row.unlockLevel,
    category: row.category,
    build: row.buildPrice,
    produces: row.produces,
    bullet: row.bullet,
    hp: row.hp,
    range: row.attackRange,
    move: row.moveSpeed,
    reload: row.reloadAttackSpeed,
    unitDmg: row.damageToUnits,
    buildDmg: row.damageToBuildings,
    mine: row.mineCoins,
  }));

const specialRows = catalogRows
  .filter((row) => row.special)
  .map((row) => ({ id: row.id, name: row.name, type: row.type, special: row.special }));

const bulletRows = catalogRows
  .filter((row) => row.type === 'bullet')
  .map((row) => ({ id: row.id, name: row.name, moveSpeed: row.moveSpeed, mass: firstLast(rawById.get(row.id).data, 'mass') }));

const summary = `# Card And Troop Stats

Generated from \`extracted/remote/minijuegos/conf\`. The copied Yandex gameplay config matches these card stats; Yandex differs only in locale coverage and map timers in this extract.

## Files

- \`cards_catalog.csv\`: one row per card with first-to-max stat ranges
- \`cards_by_level.csv\`: every card level, including decor, bullets, castles, mines, barracks, towers, and units
- \`units_by_level.csv\`: troop/unit-only level table
- \`buildings_by_level.csv\`: castle/mine/barracks/tower level table
- \`upgrade_categories.csv\`: card category upgrade costs/power curves
- \`starting_decks.csv\`: registered starting decks
- \`cards_normalized.json\`: normalized machine-readable card database
- \`cards_summary.md\`: readable summary tables

## Counts

${table(['type', 'count'], Object.entries(cards.reduce((acc, card) => {
  acc[card.cardType] = (acc[card.cardType] || 0) + 1;
  return acc;
}, {})).sort(([a], [b]) => (typeOrder.get(a) ?? 99) - (typeOrder.get(b) ?? 99)).map(([type, count]) => ({ type, count })))}

## Starting Decks

${table(['deckId', 'active', 'slot', 'cardId', 'name', 'type', 'race'], deckRows)}

## Playable Cards Summary

Ranges are shown as \`level 1 -> max level\` where a value changes by level.

${table(['id', 'name', 'type', 'race', 'unlock', 'category', 'build', 'produces', 'bullet', 'hp', 'range', 'move', 'reload', 'unitDmg', 'buildDmg', 'mine'], playableSummaryRows)}

## Bullet Stats

${table(['id', 'name', 'moveSpeed', 'mass'], bulletRows)}

## Special Ability Progression

${table(['id', 'name', 'type', 'special'], specialRows)}
`;
fs.writeFileSync(path.join(outDir, 'cards_summary.md'), summary);

const readme = `# Generated Stats

This directory contains generated card/troop stat tables derived from the recovered remote config in \`extracted/remote/minijuegos/conf\`.

Use \`cards_summary.md\` for a readable overview and \`cards_by_level.csv\` or \`cards_normalized.json\` for complete per-level data.

Regenerate with:

\`\`\`sh
node extracted/scripts/generate_card_stats.mjs
\`\`\`

The source card config is already preserved under \`extracted/remote/minijuegos/conf/cards/\`; these generated files are normalized views of the same data.
`;
fs.writeFileSync(path.join(outDir, 'README.md'), readme);

console.log(`Wrote ${cards.length} cards and ${byLevelRows.length} card-level rows to ${path.relative(process.cwd(), outDir)}`);
