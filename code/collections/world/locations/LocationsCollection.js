import { LocationStructure } from "./LocationStructure.js";
export class LocationsCollection {
  async init(e) {
    let locationStructure;
    this.collection = [];
    let list = e.list;
    for (let listItem of list) {
      locationStructure = new LocationStructure(listItem);
      this.collection[locationStructure.id] = locationStructure;
    }
    this.modes = [];
    let modes = e.modes;
    for (let modeKey in modes) {
      this.modes[modeKey] = [];
      for (let modeItem of modes[modeKey]) {
        this.modes[modeKey].push(this.getById(modeItem));
      }
    }
  }
  getByMode(mode) {
    return this.modes[mode.id];
  }
  getById(modeItem) {
    return this.collection[modeItem];
  }
}
