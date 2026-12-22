import { TutorialStep } from "../TutorialStep.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { TutorialSelector } from "../../assets/TutorialSelector.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { SceneEvent } from "../../../game/events/SceneEvent.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const Point = PIXI.Point;
export class TutorialStep1_7 extends TutorialStep {
  constructor(data) {
    super(data, false);
    this.makeText(Locale.getByKey(LocaleMap.T_1_7));
    this.tile = data.tile;
    this.target = data.target;
    this.container.interactive = false;
    this.cursor = new TutorialCursor(this.container);
    this.selector = new TutorialSelector(this.container);
  }
  async show() {
    await super.show();
    let game = ProcessManager.game;
    let i = this.target.toGlobal(new Point());
    i = this.container.toLocal(i);
    let s = game.scene.container.toGlobal(new Point(this.tile.cartX, this.tile.cartY));
    s = this.container.toLocal(s);
    this.selector.showLoop(i);
    this.cursor.showMove(s, i);
    ProcessManager.game.addListener(SceneEvent.WAY_ADDED, this.hide, this);
  }
  async hide() {
    await super.hide();
    ProcessManager.game.removeListener(SceneEvent.WAY_ADDED, this.hide, this);
    this.cursor.hide();
    this.selector.hide();
  }
  async hideComplete() {
    this.cursor.destroy();
    this.selector.destroy();
    if (!this.isGloballyHided) {
      await TutorialManager.trigger(TutorialConf.TUTORIAL_1, TutorialConf.T1_8);
    }
    return super.hideComplete();
  }
}
