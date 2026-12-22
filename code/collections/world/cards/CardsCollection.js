import { CardStructure } from "./CardStructure.js";
import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { Config } from "../../Config.js";
export class CardsCollection {
  async init(e) {
    this.lootCards = [];
    this.regCards = e.reg.cards;
    this.regDecks = e.reg.decks;
    this.collection = [];
    this.deck = [];
    let config = e.config;
    function i(e, t) {
      if (e.unlockLevel < t.unlockLevel) {
        return -1;
      } else if (e.unlockLevel < t.unlockLevel) {
        return 1;
      } else {
        return 0;
      }
    }
    config = config.concat();
    Config.modifyURLs(config, Config.cnfURL);
    await this.addStructure(config, 0).catch((error) => {
      Logger.warn("Error add card structure:", error);
    });
    for (let lootCardKey in this.lootCards) {
      this.lootCards[lootCardKey].sort(i);
    }
  }
  async addStructure(list, t) {
    if (t == list.length) {
      return;
    }
    let cardStructure;
    let n = list[t];
    let data = StaticStore.getResource(n).data;
    let levels = data.levels;
    for (let levelKey in levels) {
      cardStructure = new CardStructure();
      await cardStructure.init(data, Number.parseInt(levelKey));
      this.collection[cardStructure.id] = this.collection[cardStructure.id] ? this.collection[cardStructure.id] : [];
      this.collection[cardStructure.id][cardStructure.level] = cardStructure;
    }
    if (data.deck) {
      this.deck.push(data.id);
      (function (e, t) {
        t[e.category.id] ||= [];
        t[e.category.id].push(e);
      })(cardStructure, this.lootCards);
    }
    t++;
    return this.addStructure(list, t);
  }
  getById(deckItem, t = 1) {
    if (this.collection[deckItem]) {
      return this.collection[deckItem][t];
    } else {
      Logger.warn("Card not found", deckItem);
      return null;
    }
  }
  getUnlcoksByLevel(id) {
    let t;
    let result = [];
    for (let deckItem of this.deck) {
      t = this.getById(deckItem);
      if (t.unlockLevel == id) {
        result.push(deckItem);
      }
    }
    return result;
  }
  getDeck() {
    return this.deck;
  }
  getRegCards() {
    return this.regCards;
  }
  getRegDecks() {
    return this.regDecks;
  }
  getLootCards() {
    return this.lootCards;
  }
}
