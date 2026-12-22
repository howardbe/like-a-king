import { ActionMode } from "../../../connect/ActionMode.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../UserEvent.js";
import { MainConnection } from "../../../connect/MainConnection.js";
import { Collections } from "../../Collections.js";
export class UserDeckItem {
  constructor(race, deck) {
    this._race = race;
    this.structure = Collections.races.getById(this.race);
    this._deck = [];
    this.wins = deck.wins;
    this.loses = deck.loses;
    let cards = deck.cards;
    for (let cardKey in cards) {
      this._deck[cardKey] = cards[cardKey];
    }
  }
  getCardIdByType(key) {
    return this._deck[key];
  }
  activateCard(unnamed) {
    let card = ProcessManager.user.cards.getById(unnamed.id);
    if (!card) {
      throw new Error(this + "card is not found by user");
    }
    UserDeckItem.removeIsNewState(card);
    ProcessManager.user.cards.checkUpdates();
    let card2 = ProcessManager.user.cards.getById(this._deck[unnamed.cardType.key]);
    this._deck[unnamed.cardType.key] = unnamed.id;
    MainConnection.instance.send(ActionMode.ACTIVATE_CARD, {
      id: unnamed.id,
    });
    if (card2) {
      ProcessManager.user.emit(UserEvent.CARD_DEACTIVATE, card2);
    }
    ProcessManager.user.emit(UserEvent.REFRESH_DECK, card);
    ProcessManager.user.emit(UserEvent.CARD_ACTIVATE, card);
  }
  static removeIsNewState(mass) {
    if (!mass.isNew) {
      return;
    }
    mass.isNew = 0;
    MainConnection.instance.send(ActionMode.REM_NEW_MARK_CARD, {
      id: mass.id,
    });
    ProcessManager.user.cards.checkUpdates();
    ProcessManager.user.emit(UserEvent.NEW_REMOVE, mass);
  }
  checkUpdates() {
    this.changed = false;
    let listItem;
    let card;
    for (let listItemKey in ProcessManager.user.cards.list) {
      if (this.structure.cards.indexOf(listItemKey) == -1) {
        continue;
      }
      listItem = ProcessManager.user.cards.list[listItemKey];
      card = Collections.cards.getById(listItemKey, listItem.lvl);
      if (listItem.isNew || (listItem.exp >= card.exp && listItem.lvl != card.category.levelsCount)) {
        this.changed = true;
        break;
      }
    }
  }
  isActive(structure) {
    return this.getCardIdByType(structure.cardType.key) == structure.id;
  }
  get deck() {
    return this._deck;
  }
  get race() {
    return this._race;
  }
}
