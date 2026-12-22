import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
export class AddToOpenLootAction extends BaseAction {
  async receive() {
    ProcessManager.user.loots.addToOpen(this.data.id);
  }
}
