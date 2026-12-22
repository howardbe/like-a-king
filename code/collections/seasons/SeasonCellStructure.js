export class SeasonCellStructure {
  constructor(id, from, to2, baseLoot, passLoot) {
    this.id = id;
    this.from = from;
    this.to = to2;
    this.baseLoot = baseLoot;
    this.passLoot = passLoot;
    this.baseLootIndex = id * 2;
    this.passLootIndex = this.baseLootIndex + 1;
  }
}
