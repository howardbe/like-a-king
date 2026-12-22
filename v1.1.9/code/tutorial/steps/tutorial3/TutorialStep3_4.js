import { TutorialStep } from "../TutorialStep.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
const Point = PIXI.Point;
export class TutorialStep3_4 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeShelter();
    this.cursor = new TutorialCursor(this.container);
    this.button = this.data.btn;
  }
  async show() {
    await super.show();
    this.selectObject(this.button.view);
    this.button.addListener(UIComEvent.TAP, this.hide, this);
    this.cursor.showClickTop(new Point(this.button.view.x, this.button.view.y - 60));
  }
  async hide() {
    await super.hide();
    this.cursor.hide();
    this.button.removeListener(UIComEvent.TAP, this.hide, this);
  }
  async hideComplete() {
    if (!this.isGloballyHided) {
      await TutorialManager.trigger(TutorialConf.TUTORIAL_3, TutorialConf.T3_5);
    }
    this.cursor.destroy();
    return super.hideComplete();
  }
}
