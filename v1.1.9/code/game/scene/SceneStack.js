import { GameConfig } from "../GameConfig.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { CardType } from "../../collections/world/cards/CardType.js";
export class SceneStack {
  init(unnamed) {
    this.staticItems = {};
    for (let unnamed2 in unnamed) {
      this.staticItems[unnamed2] = {};
    }
    this.staticItems[GameConfig.NEUTRAL_UID] = [];
    this.current = [];
  }
  async addItem(uid, castleItem, lvl) {
    if (!castleItem.isDynamic()) {
      if (this.staticItems[uid][castleItem.guide.key]) {
        throw new Error(this + " add the item error with the position " + castleItem.guide.key);
      }
      this.staticItems[uid][castleItem.guide.key] = castleItem;
    }
    this.current[lvl] = castleItem;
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
  swapOwnerByItem(item, unnamed) {
    if (!item.isDynamic()) {
      if (!this.staticItems[item.getOwnerUID()][item.guide.key]) {
        throw new Error(this + " swap owner remove error " + item.guide.key);
      }
      delete this.staticItems[item.getOwnerUID()][item.guide.key];
      if (this.staticItems[unnamed][item.guide.key]) {
        throw new Error(this + " swap owner add error " + item.guide.key);
      }
      this.staticItems[unnamed][item.guide.key] = item;
    }
  }
  getItemByPosition(unnamed) {
    let staticItemItem;
    for (let staticItemKey in this.staticItems) {
      staticItemItem = this.staticItems[staticItemKey][unnamed.key];
      if (staticItemItem) {
        break;
      }
    }
    return staticItemItem;
  }
  getUserItems(uid) {
    return this.staticItems[uid];
  }
  getUserItemByPosition(unnamed, unnamed2) {
    return this.staticItems[unnamed][unnamed2.key];
  }
  getOpponentItemByPosition(owner, manageWayItem) {
    let player = ProcessManager.game.getPlayer(owner);
    let staticItemItem;
    for (let staticItemKey in this.staticItems) {
      staticItemItem = this.staticItems[staticItemKey][manageWayItem.key];
      if (staticItemItem && staticItemItem.owner.isOpponent(player)) {
        return staticItemItem;
      }
    }
    return undefined;
  }
  getOpponentItems(uid) {
    let player = ProcessManager.game.getPlayer(uid);
    let staticItemItem;
    let result = [];
    let staticItem;
    for (let staticItemKey in this.staticItems) {
      staticItem = this.staticItems[staticItemKey];
      for (let staticItemItemKey in staticItem) {
        staticItemItem = staticItem[staticItemItemKey];
        if (staticItemItem && staticItemItem.owner.isOpponent(player)) {
          result.push(staticItemItem);
        }
      }
    }
    return result;
  }
  getUserItemsByType(uid, unnamed) {
    let result = [];
    let userItems = this.getUserItems(uid);
    let userItem;
    for (let userItemKey in userItems) {
      userItem = userItems[userItemKey];
      if (userItem.structure.cardType.equals(unnamed)) {
        result.push(userItem);
      }
    }
    return result;
  }
  getIsWayManagePossible(owner, unnamed) {
    let item = this.getItemByPosition(unnamed);
    return (
      !item ||
      item.isDynamic() ||
      (!item.isDynamic() &&
        !item.structure.cardType.equals(CardType.DECOR) &&
        item.owner.isOpponent(ProcessManager.game.getPlayer(owner)))
    );
  }
  getItemById(id) {
    return this.current[id];
  }
  destroy() {
    delete this.staticItems;
    delete this.current;
  }
}
