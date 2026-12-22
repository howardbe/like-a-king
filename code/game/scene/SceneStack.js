import { GameConfig } from "../GameConfig.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { CardType } from "../../collections/world/cards/CardType.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
export class SceneStack {
  init(e) {
    this.staticItems = {};
    for (let t in e) {
      this.staticItems[t] = {};
    }
    this.staticItems[GameConfig.NEUTRAL_UID] = [];
    this.current = [];
  }
  async addItem(uid, castleItem, container) {
    if (!castleItem.isDynamic()) {
      if (this.staticItems[uid][castleItem.guide.key]) {
        throw new Error(this + " add the item error with the position " + castleItem.guide.key);
      }
      this.staticItems[uid][castleItem.guide.key] = castleItem;
    }
    this.current[container] = castleItem;
  }
  removeItem(item, item2) {
    if (!item2.isDynamic()) {
      if (!this.staticItems[item2.getOwnerUID()][item2.guide.key]) {
        throw new Error(this + " remove the item error with the position " + item2.guide);
      }
      delete this.staticItems[item][item2.guide.key];
    }
    delete this.current[item2.id];
  }
  swapOwnerByItem(item, t) {
    if (!item.isDynamic()) {
      if (!this.staticItems[item.getOwnerUID()][item.guide.key]) {
        throw new Error(this + " swap owner remove error " + item.guide.key);
      }
      delete this.staticItems[item.getOwnerUID()][item.guide.key];
      if (this.staticItems[t][item.guide.key]) {
        throw new Error(this + " swap owner add error " + item.guide.key);
      }
      this.staticItems[t][item.guide.key] = item;
    }
  }
  getItemByPosition(e) {
    let staticItemItem;
    for (let staticItemKey in this.staticItems) {
      staticItemItem = this.staticItems[staticItemKey][e.key];
      if (staticItemItem) {
        break;
      }
    }
    return staticItemItem;
  }
  getUserItems(uid) {
    return this.staticItems[uid];
  }
  getUserItemByPosition(uid, t) {
    return this.staticItems[uid][t.key];
  }
  getOpponentItemByPosition(owner, t) {
    let staticItemItem;
    let player = ProcessManager.game.getPlayer(owner);
    for (let staticItemKey in this.staticItems) {
      staticItemItem = this.staticItems[staticItemKey][t.key];
      try {
        if (staticItemItem && staticItemItem.owner.isOpponent(player) && staticItemItem.state.isAlive()) {
          return staticItemItem;
        }
      } catch (error) {
        Logger.warn("CATCH ERROR get opponent item: uid = ", owner);
      }
    }
  }
  getOpponentItems(uid) {
    let staticItemItem;
    let staticItem;
    let player = ProcessManager.game.getPlayer(uid);
    let result = [];
    for (let staticItemKey in this.staticItems) {
      staticItem = this.staticItems[staticItemKey];
      for (let staticItemItemKey in staticItem) {
        staticItemItem = staticItem[staticItemItemKey];
        if (staticItemItem && staticItemItem.owner.isOpponent(player) && staticItemItem.state.isAlive()) {
          result.push(staticItemItem);
        }
      }
    }
    return result;
  }
  getUserItemsByType(uid, castle) {
    let userItem;
    let result = [];
    let userItems = this.getUserItems(uid);
    for (let userItemKey in userItems) {
      userItem = userItems[userItemKey];
      if (userItem.structure.cardType.equals(castle)) {
        result.push(userItem);
      }
    }
    return result;
  }
  getIsWayManagePossible(playerKey, t) {
    let item = this.getItemByPosition(t);
    return (
      !item ||
      item.isDynamic() ||
      (!item.structure.cardType.equals(CardType.DECOR) &&
        item.owner.isOpponent(ProcessManager.game.getPlayer(playerKey)))
    );
  }
  getItemById(from) {
    return this.current[from];
  }
  async getOpponentItemsByType(type, t) {
    let staticItem;
    let staticItemItem;
    let result = [];
    for (let staticItemKey in this.staticItems) {
      if (type != staticItemKey && staticItemKey != GameConfig.NEUTRAL_UID) {
        staticItem = this.staticItems[staticItemKey];
        for (let staticItemItemKey in staticItem) {
          staticItemItem = staticItem[staticItemItemKey];
          if (staticItemItem.structure.cardType.equals(t)) {
            result.push(staticItemItem);
          }
        }
      }
    }
    return result;
  }
  destroy() {
    delete this.staticItems;
    delete this.current;
  }
}
