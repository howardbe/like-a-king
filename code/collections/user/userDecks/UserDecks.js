import { UserDeckItem } from "./UserDeckItem.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../UserEvent.js";
import { SavesManager } from "../../../main/SavesManager.js";
export class UserDecks {
  init(e) {
    this.active = e.active;
    this.decks = [];
    let decks = e.decks;
    for (let deckKey in decks) {
      this.decks[deckKey] = new UserDeckItem(deckKey, e.decks[deckKey]);
    }
  }
  getDeckById(active) {
    return this.decks[active];
  }
  setActiveDeck(active) {
    if (active != this.active) {
      this.active = active;
      SavesManager.save();
      ProcessManager.user.emit(UserEvent.CHANGE_DECK, active);
    }
  }
  getActiveDeck() {
    return this.getDeckById(this.active);
  }
  getToGame() {
    let card;
    let deckItem;
    let result = {};
    let activeDeck = this.getActiveDeck();
    for (let deckItemKey in activeDeck.deck) {
      deckItem = activeDeck.deck[deckItemKey];
      card = ProcessManager.user.cards.getById(deckItem);
      result[deckItem] = {
        lvl: card.lvl,
      };
    }
    return result;
  }
  getCurrentPower() {
    let card;
    let deckItem;
    let result = 0;
    let activeDeck = this.getActiveDeck();
    for (let deckItemKey in activeDeck.deck) {
      deckItem = activeDeck.deck[deckItemKey];
      card = ProcessManager.user.cards.getById(deckItem);
      result += card.structure.power;
    }
    return result;
  }
  getActiveId() {
    return this.active;
  }
  getAll() {
    return this.decks;
  }
  getData() {
    let result = {
      active: this.active,
      decks: {},
    };
    for (let deckKey in this.decks) {
      result.decks[deckKey] = this.decks[deckKey].getData();
    }
    return result;
  }
}
