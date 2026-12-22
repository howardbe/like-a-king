import { DisplayUtils } from "../../com/valsap/utils/DisplayUtils.js";
import { AppScene } from "../../main/scene/AppScene.js";
export class SceneBackground {
  constructor(container) {
    this.container = container;
  }
  init(e) {
    DisplayUtils.makeMappedContainer(e.skins, AppScene.getSize()).then((back) => {
      this.back = back;
      this.back.pivot.set(this.back.width / 2, this.back.height / 2);
      this.container.addChild(this.back);
      this.container.interactive = true;
    });
  }
  clear() {
    this.container.removeChild(this.back);
    this.back.removeChildren();
    delete this.back;
  }
}
