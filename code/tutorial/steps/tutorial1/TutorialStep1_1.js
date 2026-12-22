import { TutorialStep } from "../TutorialStep.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
import { TutorialBubble } from "../../assets/TutorialBubble.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
export class TutorialStep1_1 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeShelter();
    this.makeNextTip();
    this.bubble = new TutorialBubble(this.container, Locale.getByKey(LocaleMap.T_1_1), 0, 250, 1000);
  }
  async show() {
    await super.show();
    this.bubble.show(0.5);
  }
  async hide() {
    await super.hide();
    if (!this.isGloballyHided) {
      await TutorialManager.trigger(TutorialConf.TUTORIAL_1, TutorialConf.T1_2);
    }
    this.bubble.hide();
  }
  async hideComplete() {
    await super.hideComplete();
  }
}
