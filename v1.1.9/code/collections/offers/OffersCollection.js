import { OfferStructure, OfferType } from "./OfferStructure.js";
export class OffersCollection {
  constructor() {
    this.collection = [];
    this.static = [];
  }
  async init(unnamed) {
    let offerStructure;
    let list = unnamed;
    for (let unnamed2 of list) {
      offerStructure = new OfferStructure(unnamed2);
      this.collection[offerStructure.id] = offerStructure;
      if (offerStructure.type == OfferType.STATIC) {
        this.static.push(offerStructure);
      }
    }
  }
  getById(id) {
    return this.collection[id];
  }
  getStatic() {
    return this.static;
  }
  getAll() {
    return this.collection;
  }
  static DEFAULT_CURRENCY = "USD";
  static CHANGE_NAME_ID = "change_name";
  static WIPE_ID = "wipe";
}
