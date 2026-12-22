import { RaceStructure } from "./RaceStructure.js";
export class RacesCollection {
  async init(e) {
    let raceStructure;
    this.collection = [];
    this.availableList = [];
    for (let s in e) {
      raceStructure = new RaceStructure(s, e[s]);
      this.collection[s] = new RaceStructure(s, e[s]);
      if (!raceStructure.isClosed) {
        this.availableList.push(this.collection[s]);
      }
    }
  }
  getById(id) {
    return this.collection[id];
  }
  getAll() {
    return this.collection;
  }
  getAvailableList() {
    return this.availableList;
  }
}
