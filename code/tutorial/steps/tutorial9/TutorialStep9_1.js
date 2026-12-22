import { TutorialStep } from "../TutorialStep.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { TutorialBubble } from "../../assets/TutorialBubble.js";
import { GlobalEvent } from "../../../main/GlobalEvent.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { AppScene } from "../../../main/scene/AppScene.js";
const Point = PIXI.Point;
export class TutorialStep9_1 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeShelter();
    this.btn = ProcessManager.instance.appMenu.mainMenu.managerButton;
    this.bubble = new TutorialBubble(this.container, Locale.getByKey(LocaleMap.T_9_1), 0, -150);
    this.cursor = new TutorialCursor(this.container);
  }
  async show() {
    await super.show(false);
    if (ProcessManager.user.cards.getById("ht_archer").lvl != 1) {
      TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_9);
      await this.hide();
      return;
    }
    await this.selectObject(this.btn);
    this.btn.interactive = true;
    this.btn.addListener("pointertap", this.hide, this);
    this.cursor.showClickTop(new Point(this.btn.x, AppScene.centerY - 200));
    this.bubble.show();
  }
  next() {
    ProcessManager.instance.removeListener(GlobalEvent.CHANGE_MODE, this.next, this);
    TutorialManager.trigger(TutorialConf.TUTORIAL_9, TutorialConf.T9_2).catch((error) => {
      Logger.warn("9_1 tutorial error:", error);
    });
  }
  async hide() {
    await super.hide();
    this.btn.removeListener("pointertap", this.hide, this);
    this.cursor.hide();
    this.bubble.hide();
    ProcessManager.instance.addListener(GlobalEvent.CHANGE_MODE, this.next, this);
  }
  async hideComplete() {
    delete this.btn;
    this.cursor.destroy();
    return super.hideComplete();
  }
}
