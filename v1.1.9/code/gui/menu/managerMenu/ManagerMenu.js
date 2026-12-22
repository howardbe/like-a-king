import { BaseMenu } from "../BaseMenu.js";
import { ManagerMenuRaceBlock } from "./raceBlock/ManagerMenuRaceBlock.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { ManagerMenuCardsBlock } from "./cardsBlock/ManagerMenuCardsBlock.js";
import { ManagerMenuDeckBlock } from "./deckBlock/ManagerMenuDeckBlock.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
export class ManagerMenu extends BaseMenu {
  constructor(modes) {
    super(modes);
  }
  async init() {
    await super.init();
    this.titleBlock = new ManagerMenuRaceBlock();
    this.container.addChild(this.titleBlock);
    this.cardsBlock = new ManagerMenuCardsBlock(this.onSelectCard.bind(this));
    await this.cardsBlock.init();
    this.container.addChild(this.cardsBlock);
    this.deckBlock = new ManagerMenuDeckBlock();
    this.container.addChild(this.deckBlock);
  }
  async onSelectCard(unnamed) {
    await this.deckBlock.onSelectByType(unnamed).catch((error) => {
      Logger.warn("Select card error:", error);
    });
  }
  async showRace(currentRace) {
    if (this.currentRace == currentRace) {
      return;
    }
    this.currentRace = currentRace;
    await this.cardsBlock.showRace(currentRace).catch((error) => Logger.warn("Manager race init error 1: " + error));
    await this.titleBlock.init(currentRace).catch((error2) => Logger.warn("Manager race init error 2: " + error2));
  }
  async show() {
    await super.show(GlobalScene.centerMenuContainer);
    await this.showRace(ProcessManager.user.decks.getActiveRace());
    await this.cardsBlock.activate();
    this.titleBlock.activate();
    this.deckBlock.activate();
  }
  async hide() {
    await super.hide();
    this.titleBlock.deactivate();
    await this.cardsBlock.deactivate();
    this.deckBlock.deactivate();
    await this.onSelectCard();
  }
  getCards() {
    return this.cardsBlock.getCards();
  }
  async onResize() {
    await super.onResize();
    this.cardsBlock.position.set(-GlobalScene.centerX + 580, -GlobalScene.centerY + 100);
    this.cardsBlock.onResize();
    this.titleBlock.position.set(-GlobalScene.centerX, -GlobalScene.centerY);
    this.titleBlock.onResize();
    this.deckBlock.position.set(-GlobalScene.centerX + 50, -GlobalScene.centerY + 290);
  }
}
