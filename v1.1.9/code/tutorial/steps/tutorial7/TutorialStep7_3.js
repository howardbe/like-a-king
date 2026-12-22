import { TutorialStep } from "../TutorialStep.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
const Point = PIXI.Point;
export class TutorialStep7_3 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeShelter();
    this.cursor = new TutorialCursor(this.container);
  }
  async show() {
    await super.show();
    this.button = this.data.btn;
    let card = this.data.card;
    this.selectObject(card);
    this.cursor.showClickBottom(new Point(card.x, card.y + 200));
    this.button.addListener(UIComEvent.TAP, this.hide, this);
  }
  async hide() {
    await super.hide();
    this.cursor.hide();
    this.button.removeListener(UIComEvent.TAP, this.hide, this);
  }
  async hideComplete() {
    this.cursor.destroy();
    if (!this.isGloballyHided) {
      await TutorialManager.trigger(TutorialConf.TUTORIAL_7, TutorialConf.T7_4);
    }
    return super.hideComplete();
  }
}
