import { OfferStructure, OfferType } from "./OfferStructure.js";
import { SocProvider } from "../../com/valsap/soc/SocProvider.js";
export class OffersCollection {
  constructor() {
    this.collection = [];
    this.static = [];
    this.passes = [];
    this.free = [];
  }
  async init(e) {
    let offerStructure;
    let list = e.list;
    for (let listItem of list) {
      offerStructure = new OfferStructure(listItem);
      this.collection[offerStructure.id] = offerStructure;
      if (offerStructure.type == OfferType.STATIC) {
        this.static.push(offerStructure);
      }
      if (offerStructure.freeTime) {
        this.free.push(offerStructure);
      }
    }
    SocProvider.operator.preparePrices({
      prices: this.collection,
    });
  }
  getPassOffers(e) {
    let result = [];
    for (let passe of this.passes) {
      if (passe.pass == e) {
        result.push(passe);
      }
    }
    return result;
  }
  getById(id) {
    return this.collection[id];
  }
  getStatic() {
    return this.static;
  }
  getPasses() {
    return this.passes;
  }
  getAll() {
    return this.collection;
  }
  getFree() {
    return this.free;
  }
  static DEFAULT_CURRENCY = "USD";
}
