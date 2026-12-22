import { Pane, PaneMode } from "../../../../com/valsap/ui/pane/Pane.js";
import { Collections } from "../../../../collections/Collections.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { ManagerCardsCell } from "./ManagerCardsCell.js";
import { ManagerInfo } from "../cardInfo/ManagerInfo.js";
import { AppScene } from "../../../../main/scene/AppScene.js";
import { CardType } from "../../../../collections/world/cards/CardType.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { ManagerCardsTitle } from "./ManagerCardsTitle.js";
import { MangerCardsDelayLine } from "./MangerCardsDelayLine.js";
import { ManagerMenuEvent } from "../ManagerMenuEvent.js";
import { AppMode } from "../../../../main/AppMode.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
const Container = PIXI.Container;
export class ManagerCardsBlock extends Container {
  async init() {
    let card;
    this.pane = new Pane(1, ManagerCardsCell.SIZES.y, 0, 2, ManagerCardsBlock.CELLS_PADDING, PaneMode.H);
    this.addChild(this.pane);
    this.delayLine = new MangerCardsDelayLine();
    this.active = new ManagerInfo(
      AppScene.frontMenuContainer,
      this.attachCard.bind(this),
      this.deactivateCell.bind(this),
    );
    this.titleBlock = new ManagerCardsTitle();
    this.sortButton = this.titleBlock.sortButton;
    await this.pane.add([this.titleBlock]);
    this.fullCells = [];
    for (let deckItem of Collections.cards.getDeck()) {
      card = Collections.cards.getById(deckItem);
      this.fullCells.push(new ManagerCardsCell(card, this.activateCell.bind(this)));
    }
  }
  async showDeck(currentType) {
    let activeDeck = ProcessManager.user.decks.getActiveDeck();
    if (this.currentType == currentType && this.userDeck == activeDeck) {
      return;
    }
    this.currentType = currentType;
    this.sortButton.showMode(currentType);
    this.userDeck = activeDeck;
    if (this.currentCells) {
      await this.pane.remove(this.currentCells);
      await this.pane.remove([this.delayLine]);
    }
    this.currentCells = [];
    let structure = 0;
    for (let fullCell of this.fullCells) {
      if (!currentType || !!currentType.equals(fullCell.structure.cardType)) {
        this.currentCells.push(fullCell);
        if (this.userDeck.isActive(fullCell.structure)) {
          structure++;
        }
      }
    }
    this.currentCells.sort(ManagerCardsBlock.sortCards);
    this.titleBlock.deckBack.make(structure);
    let list = this.currentCells.concat();
    if (!this.currentType) {
      list.splice(4, 0, this.delayLine);
    }
    await this.pane.add(list);
  }
  async attachCard(e) {
    this.deactivateCell();
    ProcessManager.user.decks.getActiveDeck().activateCard(e);
    await this.pane.remove(this.currentCells);
    await this.pane.remove([this.delayLine]);
    this.currentCells.sort(ManagerCardsBlock.sortCards);
    let currentCell2;
    let list = this.currentCells.concat();
    if (!this.currentType) {
      list.splice(4, 0, this.delayLine);
    }
    await this.pane.add(list);
    for (let currentCell of this.currentCells) {
      if (currentCell.structure == e) {
        currentCell2 = currentCell;
      }
    }
    if (currentCell2) {
      currentCell2.animateAddingToDeck();
      await this.pane.align(currentCell2, true, 0, false);
    }
  }
  activateCell(lastCellActive) {
    if (this.isActiveCell) {
      this.deactivateCell();
    } else {
      this.lastCellActive = lastCellActive;
      this.isActiveCell = true;
      this.active.show(lastCellActive).catch((error) => {
        Logger.warn("Activate cell error:", error);
      });
    }
  }
  deactivateCell() {
    if (this.isActiveCell) {
      this.isActiveCell = false;
      this.active.hide().catch((error) => {
        Logger.warn("Hide active error:", error);
      });
    }
  }
  async changeTypes(currentType) {
    await this.deactivate();
    await this.showDeck(currentType).catch(() => {
      Logger.warn("Init cards block error");
    });
    await this.activate();
  }
  async changeDeck() {
    await this.deactivate();
    await this.showDeck(null).catch(() => {
      Logger.warn("Init cards block error");
    });
    await this.activate();
  }
  animate() {
    if (ProcessManager.user.isTutorialDone()) {
      this.pane.showZeroScroll();
    }
    this.titleBlock.animate();
  }
  async activate() {
    await this.pane.activate();
    if (ProcessManager.instance.mode.equals(AppMode.MENU_MANAGER_INFO) && this.lastCellActive) {
      this.activateCell(this.lastCellActive);
    }
    this.sortButton.addListener(ManagerMenuEvent.CHANGE_TYPES, this.changeTypes, this);
    ProcessManager.user.addListener(UserEvent.CHANGE_DECK, this.changeDeck, this);
  }
  async deactivate() {
    await this.pane.deactivate();
    this.deactivateCell();
    this.sortButton.removeListener(ManagerMenuEvent.CHANGE_TYPES, this.changeTypes, this);
    ProcessManager.user.removeListener(UserEvent.CHANGE_DECK, this.changeDeck, this);
  }
  onResize() {
    this.active.onResize();
    this.position.set(-AppScene.centerX, -AppScene.centerY);
    this.pane.y = 66;
    this.pane.setSizes(AppScene.fsWidth, AppScene.fsHeight - 100, 10, 50).catch((error) => {
      Logger.warn("Resize cards block error:", error);
    });
  }
  getCards() {
    return this.currentCells;
  }
  static sortCards(item, item2) {
    let activeDeck = ProcessManager.user.decks.getActiveDeck();
    let isActive = activeDeck.isActive(item.structure);
    let isActive2 = activeDeck.isActive(item2.structure);
    if (isActive && isActive2) {
      let index = ManagerCardsBlock.DECK_TEMPLATE.indexOf(item.structure.cardType);
      let index2 = ManagerCardsBlock.DECK_TEMPLATE.indexOf(item2.structure.cardType);
      if (index > index2) {
        return 1;
      } else if (index < index2) {
        return -1;
      } else {
        return 0;
      }
    }
    if (isActive) {
      return -1;
    } else if (isActive2 || item.structure.unlockLevel > item2.structure.unlockLevel) {
      return 1;
    } else if (
      item.structure.unlockLevel < item2.structure.unlockLevel ||
      (item.structure.cardType.equals(CardType.MINE) && !item2.structure.cardType.equals(CardType.MINE))
    ) {
      return -1;
    } else if (item2.structure.cardType.equals(CardType.MINE) && !item.structure.cardType.equals(CardType.MINE)) {
      return 1;
    } else if (item.structure.category.id < item2.structure.category.id) {
      return -1;
    } else if (item.structure.category.id > item2.structure.category.id) {
      return 1;
    } else {
      return 0;
    }
  }
  static CELLS_PADDING = 20;
  static DECK_TEMPLATE = [CardType.MINE, CardType.TOWER, CardType.RANGE, CardType.MELEE];
}
