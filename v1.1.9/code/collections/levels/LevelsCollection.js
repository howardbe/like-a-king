import { LevelStructure } from "../../../../code/collections/levels/LevelStructure.js";
export class LevelsCollection {
  async init(unnamed) {
    this.collection = [];
    let levelStructure;
    let levels = unnamed.levels;
    for (let levelKey in levels) {
      levelStructure = new LevelStructure(Number.parseInt(levelKey), levels[levelKey]);
      this.collection[levelStructure.id] = levelStructure;
    }
  }
  getById(id) {
    return this.collection[id];
  }
}
