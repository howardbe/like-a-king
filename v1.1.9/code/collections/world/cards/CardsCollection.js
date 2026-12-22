import { CardStructure } from "./CardStructure.js";
import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { Config } from "../../Config.js";
export class CardsCollection {
  constructor() {
    this.collection = [];
  }
  async init(unnamed) {
    this.collection = [];
    let list = unnamed;
    list = list.concat();
    Config.modifyURLs(list, Config.configsURL);
    for (let unnamed2 of list) {
      this.addStructure(StaticStore.getResource(unnamed2).data);
    }
  }
  addStructure(data) {
    let cardStructure;
    let levels = data.levels;
    for (let levelKey in levels) {
      cardStructure = new CardStructure(data, Number.parseFloat(levelKey));
      this.collection[cardStructure.id] = !this.collection[cardStructure.id] ? [] : this.collection[cardStructure.id];
      this.collection[cardStructure.id][cardStructure.level] = cardStructure;
    }
  }
  getById(id, unnamed = 1) {
    if (!this.collection[id]) {
      Logger.warn("Card not found", id);
      return null;
    }
    return this.collection[id][unnamed];
  }
}
