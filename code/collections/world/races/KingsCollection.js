import { KingStructure } from "./KingStructure.js";
export class KingsCollection {
  async init(e) {
    let kingStructure;
    this.collection = {};
    this.list = [];
    this.reg = e.reg;
    let list = e.list;
    for (let listItem of list) {
      kingStructure = new KingStructure(
        listItem.id,
        listItem.race,
        listItem.skin,
        listItem.name,
        listItem.descr,
        listItem.phrases,
        listItem.danceState,
        listItem.defeatState,
        listItem.idleState,
        listItem.menuState,
        listItem.throneBack,
        listItem.borders,
        listItem.vipPosition,
      );
      this.collection[kingStructure.id] = kingStructure;
      this.list.push(kingStructure);
    }
  }
  getById(id) {
    return this.collection[id];
  }
  getAll() {
    return this.list;
  }
  getReg() {
    return this.reg;
  }
}
