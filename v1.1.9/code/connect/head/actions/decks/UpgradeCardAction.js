import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { ScreenLocker } from "../../../../gui/assets/ScreenLocker.js";
export class UpgradeCardAction extends BaseAction {
  async prepare() {
    ScreenLocker.instance.show();
    return super.prepare();
  }
  async receive() {
    let quests = this.data.quests;
    if (quests) {
      await ProcessManager.user.quests.actualize(quests);
    }
    ScreenLocker.instance.hide();
  }
}
