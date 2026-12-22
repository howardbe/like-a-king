import { TutorialStep } from "../TutorialStep.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { PopupsManager } from "../../../gui/popups/PopupsManager.js";
import { PopupEvent } from "../../../gui/popups/PopupEvent.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
const Point = PIXI.Point;
const TweenLite = gsap.TweenLite;
export class TutorialStep5_2 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeShelter(0);
  }
  async show() {
    await super.show();
    PopupsManager.instance.addListener(PopupEvent.CLOSE_COMPLETE, this.hide, this);
    this.cursor = new TutorialCursor(this.data.container);
    this.cursor.showClickBottom(new Point(0, 300));
  }
  async hide() {
    await super.hide();
    PopupsManager.instance.removeListener(PopupEvent.CLOSE_COMPLETE, this.hide, this);
    this.cursor.hide();
    if (!this.isGloballyHided) {
      await TutorialManager.trigger(TutorialConf.TUTORIAL_5, TutorialConf.T5_3, {
        box: this.data.box,
      });
    }
  }
  async hideComplete() {
    PopupsManager.instance.removeListener(PopupEvent.CLOSE_COMPLETE, this.hide, this);
    TweenLite.killTweensOf(this);
    this.cursor.destroy();
    return super.hideComplete();
  }
}
