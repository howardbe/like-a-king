import { UserDeckItem } from "./UserDeckItem.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../UserEvent.js";
import { ActionMode } from "../../../connect/ActionMode.js";
import { MainConnection } from "../../../connect/MainConnection.js";
export class UserDecks {
  init(unnamed) {
    this.activeRace = unnamed.active;
    this.list = [];
    let decks = unnamed.decks;
    for (let deckKey in decks) {
      this.list[deckKey] = new UserDeckItem(deckKey, unnamed.decks[deckKey]);
    }
  }
  getDeckByRace(activeRace) {
    return this.list[activeRace];
  }
  setActiveDeck(activeRace) {
    if (activeRace == this.activeRace) {
      return;
    }
    this.activeRace = activeRace;
    MainConnection.instance.send(ActionMode.UPDATE_DECK, {
      race: activeRace,
    });
    ProcessManager.user.emit(UserEvent.CHANGE_RACE);
  }
  getActiveDeck() {
    return this.getDeckByRace(this.activeRace);
  }
  getActiveRace() {
    return this.activeRace;
  }
}
