import { UserCardItem } from "./UserCardItem.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { ResourceType } from "../../reources/ResourceType.js";
import { Collections } from "../../Collections.js";
import { UserEvent } from "../UserEvent.js";
import { SavesManager } from "../../../main/SavesManager.js";
import { Analytics } from "../../../main/Analytics.js";
export class UserCards {
  constructor() {
    this.isChanged = false;
  }
  init(e) {
    this.list = [];
    for (let t in e) {
      if (Collections.cards.getById(t)) {
        this.list[t] = new UserCardItem(t, e[t]);
      }
    }
    this.checkUpdates();
  }
  checkUpdates() {
    let card;
    let listItem;
    let isChanged = this.isChanged;
    this.isChanged = false;
    for (let listItemKey in this.list) {
      listItem = this.list[listItemKey];
      card = Collections.cards.getById(listItem.id, listItem.lvl);
      if (listItem.isNew) {
        this.isChanged = true;
      }
    }
    if (isChanged != this.isChanged) {
      ProcessManager.user.emit(UserEvent.REFRESH_DECK);
    }
  }
  static removeIsNewState(e) {
    if (e.isNew) {
      e.isNew = 0;
      ProcessManager.user.cards.checkUpdates();
      SavesManager.save();
      Analytics.happyTime(0.1);
      ProcessManager.user.emit(UserEvent.NEW_REMOVE, e);
    }
  }
  addCard(id) {
    if (this.list[id]) {
      throw new Error(this + " add card to user error");
    }
    let userCardItem = new UserCardItem(id, {
      exp: 0,
      lvl: 1,
      isNew: 1,
    });
    this.list[id] = userCardItem;
    this.checkUpdates();
    SavesManager.save();
    Analytics.happyTime(0.2);
    ProcessManager.user.emit(UserEvent.NEW_CARD, userCardItem);
  }
  addExpToCard(id, count) {
    let i = this.getById(id);
    if (!i) {
      this.addCard(id);
      i = this.getById(id);
    }
    i.exp += count;
    this.checkUpdates();
    SavesManager.save();
    ProcessManager.user.emit(UserEvent.CARD_EXP_CHANGE, i);
  }
  upgradeCard(structure, t = true) {
    let result = this.getById(structure.id);
    if (!result) {
      throw new Error(this + " upgrading card not found");
    }
    if (t) {
      if (result.exp < structure.exp) {
        throw new Error(this + " upgrade card error");
      }
      result.exp -= structure.exp;
      ProcessManager.user.resources.spend(ResourceType.COINS, structure.price, "upgrade", structure.id);
    }
    result.lvl++;
    result.updateStructure();
    this.checkUpdates();
    SavesManager.save();
    ProcessManager.user.addExp(structure.uexp);
    ProcessManager.user.emit(UserEvent.CARD_EXP_CHANGE, result);
    ProcessManager.user.emit(UserEvent.CARD_LEVEL_UP, result);
    Analytics.happyTime(0.9);
    return result;
  }
  getById(id) {
    return this.list[id];
  }
  getData() {
    let result = {};
    for (let listItemKey in this.list) {
      result[listItemKey] = this.list[listItemKey].getData();
    }
    return result;
  }
}
