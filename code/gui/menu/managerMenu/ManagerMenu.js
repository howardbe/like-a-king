import { BaseMenu } from "../BaseMenu.js";
import { ManagerCardsBlock } from "./cardsBlock/ManagerCardsBlock.js";
import { AppScene } from "../../../main/scene/AppScene.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { ManagerMenuBack } from "./ManagerMenuBack.js";
import { TutorialManager } from "../../../tutorial/TutorialManager.js";
import { TutorialConf } from "../../../tutorial/TutorialConf.js";
export class ManagerMenu extends BaseMenu {
  constructor(modes) {
    super(modes);
  }
  async init() {
    await super.init();
    this.back = new ManagerMenuBack();
    await this.back.init();
    this.container.addChild(this.back);
    this.cardsBlock = new ManagerCardsBlock();
    await this.cardsBlock.init();
    this.container.addChild(this.cardsBlock);
  }
  async show() {
    await super.show(AppScene.centerMenuContainer);
    await this.cardsBlock.showDeck().catch((error) => Logger.warn("Init deck error:", error));
    await this.cardsBlock.activate().catch((error2) => Logger.warn("Activate deck error:", error2));
    this.cardsBlock.animate();
    TutorialManager.trigger(TutorialConf.TUTORIAL_3, TutorialConf.T3_2).catch((error3) => {
      Logger.warn("Error next tutor 3_1:", error3);
    });
  }
  async hide() {
    await super.hide();
    await this.cardsBlock.deactivate();
  }
  getCards() {
    return this.cardsBlock.getCards();
  }
  async onResize() {
    await this.back.onResize();
    await super.onResize();
    this.cardsBlock.onResize();
  }
}
