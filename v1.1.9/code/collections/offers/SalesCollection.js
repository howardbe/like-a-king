import { SaleStructure } from "./SaleStructure.js";
import { GlobalTimer } from "../../main/time/GlobalTimer.js";
export class SalesCollection {
  constructor() {
    this.collection = [];
  }
  async init(unnamed) {
    let saleStructure;
    let list = unnamed.list;
    for (let listItem of list) {
      saleStructure = new SaleStructure(listItem);
      this.collection.push(saleStructure);
    }
  }
  getActual() {
    let sTime = GlobalTimer.sTime;
    for (let collectionItem of this.collection) {
      if (sTime > collectionItem.start && sTime < collectionItem.expire) {
        return collectionItem;
      }
    }
    return undefined;
  }
  getById(id) {
    return this.collection[id];
  }
}
