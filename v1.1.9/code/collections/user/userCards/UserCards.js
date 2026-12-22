import { UserCardItem } from "./UserCardItem.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { ResourceType } from "../../reources/ResourceType.js";
import { Collections } from "../../Collections.js";
import { UserEvent } from "../UserEvent.js";
export class UserCards {
  constructor() {
    this.isChanged = false;
  }
  init(unnamed) {
    this.list = [];
    for (let unnamed2 in unnamed) {
      this.list[unnamed2] = new UserCardItem(unnamed2, unnamed[unnamed2]);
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
      if (listItem.isNew || (listItem.exp >= card.exp && listItem.lvl != card.category.levelsCount)) {
        this.isChanged = true;
      }
    }
    if (isChanged != this.isChanged) {
      ProcessManager.user.emit(UserEvent.REFRESH_DECK);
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
    ProcessManager.user.emit(UserEvent.NEW_CARD, userCardItem);
  }
  addExpToCard(id, count) {
    let unnamed = this.getById(id);
    if (!unnamed) {
      this.addCard(id);
      unnamed = this.getById(id);
    }
    unnamed.exp += count;
    this.checkUpdates();
    ProcessManager.user.emit(UserEvent.CARD_EXP_CHANGE, unnamed);
  }
  upgradeCard(structure) {
    let result = this.getById(structure.id);
    if (!result) {
      throw new Error(this + " upgrading card not found");
    }
    if (result.exp < structure.exp) {
      throw new Error(this + " upgrade card error");
    }
    result.exp -= structure.exp;
    result.lvl++;
    ProcessManager.user.resources.spend(ResourceType.COINS, structure.price);
    this.checkUpdates();
    ProcessManager.user.emit(UserEvent.CARD_EXP_CHANGE, result);
    ProcessManager.user.addExp(structure.uexp);
    return result;
  }
  getById(id) {
    return this.list[id];
  }
}
