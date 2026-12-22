import { AppScene } from "../../../main/scene/AppScene.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { GlobalEvent } from "../../../main/GlobalEvent.js";
const Container = PIXI.Container;
export class BaseMenuEffect extends Container {
  constructor(modes) {
    super();
    this.modes = modes;
  }
  show() {
    AppScene.instance.container.addChild(this);
    ProcessManager.instance.addListener(GlobalEvent.CHANGE_MODE, this.changeMode, this);
  }
  changeMode(e) {
    if (this.modes.indexOf(e) == -1) {
      this.hide();
    }
  }
  hide() {
    if (!parent) {
      throw new Error("Splash menu effect error");
    }
    ProcessManager.instance.removeListener(GlobalEvent.CHANGE_MODE, this.changeMode, this);
    setTimeout(this.destroy.bind(this), 10);
  }
  destroy() {
    AppScene.instance.container.removeChild(this);
    super.destroy();
  }
}
