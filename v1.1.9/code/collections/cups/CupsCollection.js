import { CupStructure } from "./CupStructure.js";
export class CupsCollection {
  async init(unnamed) {
    this.collection = [];
    let cupStructure;
    let unnamed2 = unnamed;
    for (let unnamed3 in unnamed2) {
      cupStructure = new CupStructure(unnamed3, unnamed2[unnamed3]);
      this.collection[cupStructure.id] = cupStructure;
    }
  }
  getById(id) {
    return this.collection[id];
  }
  getAll() {
    return this.collection;
  }
  getByLeague(league) {
    let collectionItem;
    for (let collectionItemKey in this.collection) {
      collectionItem = this.collection[collectionItemKey];
      if (collectionItem.league && collectionItem.league == league.id) {
        return collectionItem;
      }
    }
    return undefined;
  }
}
