import { ResourceStructure } from "../../../../code/collections/reources/ResourceStructure.js";
export class ResourcesCollection {
  async init(unnamed) {
    this.collection = [];
    for (let unnamed2 in unnamed) {
      this.collection[unnamed2] = new ResourceStructure(unnamed2, unnamed[unnamed2]);
    }
  }
  getById(id) {
    return this.collection[id];
  }
  getAll() {
    return this.collection;
  }
}
