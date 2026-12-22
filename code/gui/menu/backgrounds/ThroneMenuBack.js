import { AppScene } from "../../../main/scene/AppScene.js";
import { BaseMenu } from "../BaseMenu.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { DisplayUtils } from "../../../com/valsap/utils/DisplayUtils.js";
export class ThroneMenuBack extends BaseMenu {
  async init() {
    await super.init();
    this.container.interactiveChildren = false;
  }
  async prepareByKing() {
    let active = ProcessManager.user.kings.getActive();
    if (!this.userKing || this.userKing.id != active.id) {
      if (this.current) {
        this.container.removeChild(this.current);
        this.current.destroy();
        delete this.current;
      }
      this.userKing = active;
      this.current = await DisplayUtils.makeMappedContainer(this.userKing.structure.throneBack, AppScene.getSize());
      this.current.pivot.set(this.current.width / 2, this.current.height / 2);
      this.container.addChild(this.current);
    }
  }
  async show(e) {
    await super.show(AppScene.backgroundContainer);
    await this.prepareByKing();
  }
}
