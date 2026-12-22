import { TutorialStep } from "../TutorialStep.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UIComEvent } from "../../../com/valsap/ui/UIComEvent.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
import { AppMode } from "../../../main/AppMode.js";
import { AppScene } from "../../../main/scene/AppScene.js";
const Point = PIXI.Point;
export class TutorialStep6_6 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeShelter();
    this.cursor = new TutorialCursor(this.container);
    this.btn = ProcessManager.instance.appMenu.mainMenu.battleButton;
  }
  async show() {
    await super.show(false);
    await ProcessManager.setMode(AppMode.MENU_MANAGER);
    await this.selectObject(this.btn);
    this.cursor.showClickTop(new Point(this.btn.x, AppScene.centerY - 200));
    this.btn.button.addListener(UIComEvent.TAP, this.hide, this);
  }
  async hide() {
    await super.hide();
    this.btn.button.removeListener(UIComEvent.TAP, this.hide, this);
    this.cursor.hide();
  }
  async hideComplete() {
    this.cursor.destroy();
    await super.hideComplete();
    await TutorialManager.trigger(TutorialConf.TUTORIAL_6, TutorialConf.T6_7);
  }
}
