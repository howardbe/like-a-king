import { TutorialStep } from "../TutorialStep.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { TutorialBubble } from "../../assets/TutorialBubble.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
export class TutorialStep6_1 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeShelter();
    this.makeNextTip();
    this.bubble = new TutorialBubble(this.container, Locale.getByKey(LocaleMap.T_6_1), 0, 250, 1000);
    TutorialManager.instance.reset(TutorialConf.TUTORIAL_4.id);
  }
  async show() {
    await super.show();
    this.bubble.show(0.5);
    if (ProcessManager.user.tutorial.indexOf(TutorialConf.TUTORIAL_5.id) == -1) {
      ProcessManager.user.tutorial.push(TutorialConf.TUTORIAL_5.id);
    }
  }
  async hide() {
    await super.hide();
    this.bubble.hide();
  }
  async hideComplete() {
    if (!this.isGloballyHided) {
      await TutorialManager.trigger(TutorialConf.TUTORIAL_6, TutorialConf.T6_2);
    }
    return super.hideComplete();
  }
}
