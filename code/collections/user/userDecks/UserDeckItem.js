import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../UserEvent.js";
import { UserCards } from "../userCards/UserCards.js";
import { SavesManager } from "../../../main/SavesManager.js";
export class UserDeckItem {
  constructor(id, deck) {
    this._id = id;
    this._deck = {};
    let cards = deck.cards;
    for (let cardKey in cards) {
      this._deck[cardKey] = cards[cardKey];
    }
  }
  getCardIdByType(key) {
    return this._deck[key];
  }
  activateCard(e) {
    let card = ProcessManager.user.cards.getById(e.id);
    if (!card) {
      throw new Error(this + "card is not found by user");
    }
    UserCards.removeIsNewState(card);
    ProcessManager.user.cards.checkUpdates();
    let card2 = ProcessManager.user.cards.getById(this._deck[e.cardType.key]);
    this._deck[e.cardType.key] = e.id;
    SavesManager.save();
    if (card2) {
      ProcessManager.user.emit(UserEvent.CARD_DEACTIVATE, card2);
    }
    ProcessManager.user.emit(UserEvent.REFRESH_DECK, card);
    ProcessManager.user.emit(UserEvent.CARD_ACTIVATE, card);
  }
  isActive(structure) {
    return this.getCardIdByType(structure.cardType.key) == structure.id;
  }
  get deck() {
    return this._deck;
  }
  get id() {
    return this._id;
  }
  getData() {
    return {
      cards: this.deck,
    };
  }
}
