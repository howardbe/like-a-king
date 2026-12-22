import { LootboxStructure } from "./LootboxStructure.js";
export class LootboxCollection {
  async init(unnamed) {
    this.collection = [];
    this.expressOpenPricePerHour = unnamed.expressOpenPricePerHour;
    let lootboxStructure;
    let boxes = unnamed.boxes;
    for (let boxKey in boxes) {
      lootboxStructure = new LootboxStructure(boxKey, boxes[boxKey]);
      this.collection[lootboxStructure.id] = lootboxStructure;
    }
  }
  getById(id) {
    return this.collection[id];
  }
}
