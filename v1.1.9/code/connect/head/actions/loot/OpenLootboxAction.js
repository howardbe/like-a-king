import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { ScreenLocker } from "../../../../gui/assets/ScreenLocker.js";
export class OpenLootboxAction extends BaseAction {
  async prepare() {
    ScreenLocker.instance.show();
    return super.prepare();
  }
  async receive() {
    let unnamed = ProcessManager.user.loots.open(this.data.id);
    await ProcessManager.instance.appMenu.homeMenu.loots.removeBox(unnamed.id);
    ScreenLocker.instance.hide();
  }
}
