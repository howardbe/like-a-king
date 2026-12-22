import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
export class ExpressOpenLootboxAction extends BaseAction {
  async receive() {
    let unnamed = ProcessManager.user.loots.open(this.data.id);
    await ProcessManager.instance.appMenu.homeMenu.loots.removeBox(unnamed.id);
  }
}
