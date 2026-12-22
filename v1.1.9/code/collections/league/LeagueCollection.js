import { LeagueStructure } from "./LeagueStructure.js";
export class LeagueCollection {
  async init(unnamed) {
    this.collection = {};
    this.list = [];
    let leagueStructure;
    for (let unnamed2 in unnamed) {
      leagueStructure = new LeagueStructure(unnamed2, unnamed[unnamed2]);
      this.collection[unnamed2] = leagueStructure;
      this.list.push(leagueStructure);
    }
  }
  getByTrophy(trophy) {
    let collectionItem;
    for (let collectionItemKey in this.collection) {
      collectionItem = this.collection[collectionItemKey];
      if (collectionItem.from <= trophy && (collectionItem.to >= trophy || !collectionItem.to)) {
        return collectionItem;
      }
    }
    return null;
  }
  getById(id) {
    return this.collection[id];
  }
  getList() {
    return this.list;
  }
}
