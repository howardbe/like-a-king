import { LoyaltyStructure } from "./LoyaltyStructure.js";
export class LoyaltyCollection {
  async init(unnamed) {
    this.collection = [];
    let loyaltyStructure;
    let list = unnamed.list;
    for (let listItem of list) {
      loyaltyStructure = new LoyaltyStructure(listItem);
      this.collection[loyaltyStructure.id] = loyaltyStructure;
    }
  }
  getById(id) {
    return this.collection[id];
  }
}
