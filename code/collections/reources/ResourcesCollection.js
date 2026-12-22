import { ResourceStructure } from "./ResourceStructure.js";
export class ResourcesCollection {
  async init(e) {
    this.reg = e.reg;
    this.collection = [];
    let list = e.list;
    for (let listItemKey in list) {
      this.collection[listItemKey] = new ResourceStructure(listItemKey, list[listItemKey]);
    }
  }
  getById(id) {
    return this.collection[id];
  }
  getAll() {
    return this.collection;
  }
  getReg() {
    return this.reg;
  }
}
