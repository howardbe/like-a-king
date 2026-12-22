import { TutorialStep } from "../TutorialStep.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
import { TutorialBubble } from "../../assets/TutorialBubble.js";
const Point = PIXI.Point;
export class TutorialStep9_6 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeShelter();
    this.cursor = new TutorialCursor(this.container);
    this.btn = ProcessManager.instance.appMenu.battleMenu.classicArenaButton;
    this.bubble = new TutorialBubble(this.container, Locale.getByKey(LocaleMap.T_9_6), 0, -200);
  }
  async show() {
    await super.show(false);
    this.btn.addListener(UIComEvent.TAP, this.hide, this);
    this.selectObject(this.btn.view);
    this.bubble.show();
    this.cursor.showClickTop(new Point(this.btn.view.x, this.btn.view.y - 50));
  }
  async hide() {
    await super.hide();
    this.cursor.hide();
    this.bubble.hide();
    this.btn.removeListener(UIComEvent.TAP, this.hide, this);
    if (!this.isGloballyHided) {
      TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_9);
    }
  }
  async hideComplete() {
    this.cursor.destroy();
    return super.hideComplete();
  }
}
