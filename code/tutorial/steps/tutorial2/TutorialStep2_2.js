import { TutorialStep } from "../TutorialStep.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
import { TutorialBubble } from "../../assets/TutorialBubble.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const Point = PIXI.Point;
export class TutorialStep2_2 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeShelter();
    this.makeNextTip();
    this.cursor = new TutorialCursor(this.container);
    this.bubble = new TutorialBubble(this.container, Locale.getByKey(LocaleMap.T_2_2), 0, 250, 1000);
  }
  async show() {
    await super.show();
    this.bubble.show(0.5);
    let tutorialPane = ProcessManager.instance.appMenu.homeMenu.tutorialPane;
    await this.selectObject(tutorialPane);
    this.cursor.showClickBottom(new Point(0, -200));
  }
  async hide() {
    await super.hide();
    if (!this.isGloballyHided) {
      await TutorialManager.trigger(TutorialConf.TUTORIAL_2, TutorialConf.T2_3, this.data);
    }
    this.cursor.hide();
    this.bubble.hide();
  }
  async hideComplete() {
    await super.hideComplete();
  }
}
