import { SeasonStructure } from "./SeasonStructure.js";
export class SeasonsCollection {
  async init(e) {
    this.data = new SeasonStructure(e);
  }
  getSeason() {
    return this.data;
  }
}
