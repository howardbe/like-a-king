import { ShareStructure } from "./ShareStructure.js";
export class SharesCollection {
  async init(unnamed) {
    this.collection = [];
    for (let unnamed2 in unnamed) {
      this.collection[unnamed2] = new ShareStructure(unnamed2, unnamed[unnamed2]);
    }
  }
  getById(id) {
    return this.collection[id];
  }
}
