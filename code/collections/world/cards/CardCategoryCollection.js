import { CardCategoryStructure } from "./CardCategoryStructure.js";
export class CardCategoryCollection {
  async init(e) {
    let cardCategoryStructure;
    this.collection = [];
    let list = e;
    for (let e of list) {
      cardCategoryStructure = new CardCategoryStructure(e);
      this.collection[cardCategoryStructure.id] = cardCategoryStructure;
    }
  }
  getById(id) {
    return this.collection[id];
  }
}
