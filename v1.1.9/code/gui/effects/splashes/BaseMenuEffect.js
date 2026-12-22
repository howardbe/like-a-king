import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { GlobalEvent } from "../../../main/GlobalEvent.js";
const Container = PIXI.Container;
export class BaseMenuEffect extends Container {
  constructor(modes) {
    super();
    this.modes = modes;
  }
  show() {
    GlobalScene.instance.globalContainer.addChild(this);
    ProcessManager.instance.addListener(GlobalEvent.CHANGE_GAME_MODE, this.changeMode, this);
  }
  changeMode(mode) {
    if (this.modes.indexOf(mode) == -1) {
      this.hide();
    }
  }
  hide() {
    if (!parent) {
      throw new Error("Splash menu effect error");
    }
    ProcessManager.instance.removeListener(GlobalEvent.CHANGE_GAME_MODE, this.changeMode, this);
    setTimeout(this.destroy.bind(this), 10);
  }
  destroy() {
    GlobalScene.instance.globalContainer.removeChild(this);
    super.destroy();
  }
}
