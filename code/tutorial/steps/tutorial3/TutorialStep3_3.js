import { TutorialStep } from "../TutorialStep.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { UIComEvent } from "../../../com/valsap/ui/UIComEvent.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
const Point = PIXI.Point;
export class TutorialStep3_3 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeShelter();
    this.cursor = new TutorialCursor(this.container);
  }
  async show() {
    await super.show();
    this.button = this.data.btn;
    let card = this.data.card;
    await this.selectObject(card);
    this.cursor.showClickBottom(new Point(card.x, card.y + 200));
    this.button.addListener(UIComEvent.TAP, this.hide, this);
    this.bubble.show();
  }
  async hide() {
    await super.hide();
    this.cursor.hide();
    this.bubble.hide();
    this.button.removeListener(UIComEvent.TAP, this.hide, this);
  }
  async hideComplete() {
    this.cursor.destroy();
    if (!this.isGloballyHided) {
      await TutorialManager.trigger(TutorialConf.TUTORIAL_3, TutorialConf.T3_4);
    }
    return super.hideComplete();
  }
}
