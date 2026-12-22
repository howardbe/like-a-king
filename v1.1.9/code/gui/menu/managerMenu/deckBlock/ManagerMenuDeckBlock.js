import { ManagerMenuDeckCell } from "./ManagerMenuDeckCell.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { Collections } from "../../../../collections/Collections.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { CardType } from "../../../../collections/world/cards/CardType.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
const Container = PIXI.Container;
export class ManagerMenuDeckBlock extends Container {
  constructor() {
    super();
  }
  async show() {
    if (!this.items) {
      this.list = [];
      this.items = [];
      this.createCell(CardType.MINE);
      this.createCell(CardType.TOWER);
      this.createCell(CardType.MELEE);
      this.createCell(CardType.RANGE);
    }
    let activeDeck = ProcessManager.user.decks.getActiveDeck();
    let card;
    let deckItem;
    let cards = ProcessManager.user.cards;
    let item;
    let count = 0;
    for (let deckItemKey in activeDeck.deck) {
      item = this.items[deckItemKey];
      if (!item) {
        continue;
      }
      deckItem = activeDeck.deck[deckItemKey];
      card = cards.getById(deckItem);
      await item.init(Collections.cards.getById(deckItem, card ? card.lvl : 1)).catch((error) => {
        Logger.warn("Init deck card error:", error);
      });
      count++;
    }
  }
  createCell(unnamed) {
    let managerMenuDeckCell = new ManagerMenuDeckCell(unnamed);
    managerMenuDeckCell.y = ManagerMenuDeckCell.SIZES.y * this.list.length;
    this.addChild(managerMenuDeckCell);
    this.list.push(managerMenuDeckCell);
    this.items[unnamed.key] = managerMenuDeckCell;
  }
  async onSelectByType(type) {
    let item;
    for (let itemKey in this.items) {
      item = this.items[itemKey];
      if (type && item.structure.cardType.equals(type)) {
        item.showActive();
      } else {
        item.hideActive();
      }
    }
  }
  getByType(type) {
    return this.items[type.key];
  }
  activate() {
    this.show().catch((error) => {
      Logger.warn("Show deck block error:", error);
    });
    for (let listItem of this.list) {
      listItem.activate();
    }
    ProcessManager.user.addListener(UserEvent.REFRESH_DECK, this.show, this);
  }
  deactivate() {
    ProcessManager.user.removeListener(UserEvent.REFRESH_DECK, this.show, this);
    for (let listItem of this.list) {
      listItem.deactivate();
    }
  }
}
