import { LootboxStructure } from "./LootboxStructure.js";
export class LootboxCollection {
  async init(e) {
    let lootboxStructure;
    this.reg = e.reg;
    this.collection = [];
    this.expressOpenPricePerHour = e.expressOpenPricePerHour;
    this.adSpeedUpTime = e.adSpeedUpTime;
    this.findChances = e.findChances;
    let boxes = e.boxes;
    for (let boxKey in boxes) {
      lootboxStructure = new LootboxStructure(boxKey, boxes[boxKey]);
      this.collection[lootboxStructure.id] = lootboxStructure;
    }
  }
  getFindChance(openItem) {
    return this.findChances[openItem];
  }
  getByType(emo) {
    for (let collectionItemKey in this.collection) {
      if (this.collection[collectionItemKey].type == emo) {
        return this.collection[collectionItemKey];
      }
    }
  }
  getLootLine(e) {}
  getById(id) {
    return this.collection[id];
  }
  getReg() {
    return this.reg;
  }
  static TUTORIAL_FINAL_LOOT = "tutorDone";
}
