import { TutorialStep } from "../TutorialStep.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
const Point = PIXI.Point;
export class TutorialStep9_2 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeShelter();
    this.cursor = new TutorialCursor(this.container);
  }
  async show() {
    await super.show();
    let cards = ProcessManager.instance.appMenu.managerMenu.getCards();
    for (let card of cards) {
      if (card.structure.id == "ht_archer") {
        this.card = card;
        break;
      }
    }
    if (!this.card || this.card.structure.exp > ProcessManager.user.cards.getById(this.card.structure.id).exp) {
      TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_9);
      await this.hide();
      return;
    }
    if (this.card.parent) {
      await this.select();
    } else {
      this.card.addListener("added", this.select, this);
    }
  }
  async select() {
    this.card.removeListener("added", this.select, this);
    await this.selectObject(this.card);
    this.cursor.showClickBottom(new Point(this.card.x, this.card.y + 180));
    this.card.interactive = true;
    this.card.addListener("pointertap", this.hide, this);
  }
  async hide() {
    await super.hide();
    this.cursor.hide();
    if (this.card) {
      this.card.removeListener("pointertap", this.hide, this);
    }
  }
  async hideComplete() {
    this.cursor.destroy();
    return super.hideComplete();
  }
}
