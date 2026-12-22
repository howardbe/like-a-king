import { LevelStructure } from "./LevelStructure.js";
export class LevelsCollection {
  async init(e) {
    let levelStructure;
    this.collection = [];
    let levels = e.levels;
    for (let levelKey in levels) {
      levelStructure = new LevelStructure(Number.parseInt(levelKey), levels[levelKey]);
      this.collection[levelStructure.id] = levelStructure;
    }
    let levels2;
    let conf = e.conf;
    for (let confItem of conf) {
      levels2 = confItem.levels;
      for (let levels2Item = levels2[0]; levels2Item <= levels2[1]; levels2Item++) {
        levelStructure = this.getById(levels2Item);
        levelStructure.lootLine = confItem.lootLine;
        levelStructure.lootExtra = confItem.extra;
        levelStructure.quests = confItem.quests;
      }
    }
  }
  getById(levels2Item) {
    return this.collection[levels2Item];
  }
}
