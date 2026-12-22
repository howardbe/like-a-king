import { SeasonCellStructure } from "./SeasonCellStructure.js";
import { SeasonBank } from "./SeasonBank.js";
export class SeasonStructure {
  constructor(e) {
    this.pic = e.pic;
    this.name = e.name;
    this.time = e.time;
    this.cells = [];
    this.loots = [];
    let seasonCellStructure;
    let lootItem;
    let loot = e.loot;
    let from = 0;
    for (let index = 0; index < loot.length; index++) {
      lootItem = loot[index];
      seasonCellStructure = new SeasonCellStructure(index, from, lootItem.points, lootItem.baseLoot, lootItem.adLoot);
      this.cells.push(seasonCellStructure);
      from = seasonCellStructure.to;
      this.loots.push(lootItem.baseLoot, lootItem.adLoot);
    }
    this.totalPoints = this.cells[this.cells.length - 1].to;
    this.bank = new SeasonBank(e.bank);
  }
  getCell(e) {
    return this.cells[e];
  }
}
