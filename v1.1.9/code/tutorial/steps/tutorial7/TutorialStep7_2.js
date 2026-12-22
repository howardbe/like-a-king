import { TutorialStep } from "../TutorialStep.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { TutorialBubble } from "../../assets/TutorialBubble.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const Point = PIXI.Point;
export class TutorialStep7_2 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeShelter();
    this.cursor = new TutorialCursor(this.container);
    this.bubble = new TutorialBubble(this.container, Locale.getByKey(LocaleMap.T_7_2), 0, GlobalScene.centerY - 200);
  }
  async show() {
    await super.show();
    let cards = ProcessManager.instance.appMenu.managerMenu.getCards();
    for (let card of cards) {
      if (card.structure.id == "h_mine") {
        this.card = card;
        break;
      }
    }
    if (!this.card || this.card.structure.exp > ProcessManager.user.cards.getById(this.card.structure.id).exp) {
      TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_7);
      await this.hide();
      return;
    }
    this.selectObject(this.card);
    this.cursor.showClickBottom(new Point(this.card.x, this.card.y + 160));
    this.card.interactive = true;
    this.card.addListener("pointertap", this.hide, this);
    this.bubble.show();
  }
  async hide() {
    await super.hide();
    this.cursor.hide();
    this.bubble.hide();
    if (this.card) {
      this.card.removeListener("pointertap", this.hide, this);
    }
  }
  async hideComplete() {
    this.cursor.destroy();
    return super.hideComplete();
  }
}
