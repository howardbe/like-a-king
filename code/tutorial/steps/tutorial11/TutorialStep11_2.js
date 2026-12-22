import { TutorialStep } from "../TutorialStep.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
import { TutorialBubble } from "../../assets/TutorialBubble.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UIComEvent } from "../../../com/valsap/ui/UIComEvent.js";
const Point = PIXI.Point;
export class TutorialStep11_2 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeShelter();
    this.cursor = new TutorialCursor(this.container);
    this.btn = ProcessManager.instance.appMenu.homeMenu.tutorialBtn.button;
    this.bubble = new TutorialBubble(this.container, Locale.getByKey(LocaleMap.T_11_2), 0, -200);
  }
  async show() {
    await super.show();
    this.btn = ProcessManager.instance.appMenu.homeMenu.campaignBtn.getButton();
    this.btn.addListener(UIComEvent.TAP, this.hide, this);
    await this.selectObject(this.btn.view);
    this.bubble.show();
    this.cursor.showClickTop(new Point(this.btn.view.x, this.btn.view.y - 50));
  }
  async hide() {
    await super.hide();
    this.cursor.hide();
    this.bubble.hide();
    this.btn.removeListener(UIComEvent.TAP, this.hide, this);
    TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_11);
  }
  async hideComplete() {
    this.cursor.destroy();
    await super.hideComplete();
  }
}
