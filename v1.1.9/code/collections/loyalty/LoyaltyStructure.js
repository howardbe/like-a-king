import { LootData } from "../loots/LootData.js";
export class LoyaltyStructure {
  constructor(listItem) {
    this.id = listItem.id;
    this.time = listItem.time;
    this.icon = listItem.icon;
    this.box = listItem.box;
    this.loots = {};
    let loot = listItem.loot;
    for (let lootItemKey in loot) {
      this.loots[lootItemKey] = new LootData(loot[lootItemKey]);
    }
  }
  getByLevel(lvl) {
    return this.loots[lvl];
  }
}
