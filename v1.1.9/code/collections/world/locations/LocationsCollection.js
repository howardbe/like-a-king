import { LocationStructure } from "./LocationStructure.js";
export class LocationsCollection {
  async init(unnamed) {
    this.collection = [];
    let locationStructure;
    for (let unnamed2 in unnamed) {
      locationStructure = new LocationStructure(unnamed2, unnamed[unnamed2]);
      this.collection[unnamed2] = locationStructure;
    }
  }
  getById(id) {
    return this.collection[id];
  }
}
