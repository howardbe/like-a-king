import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
export class ChangeResourcesAction extends BaseAction {
  async receive() {
    ProcessManager.user.shop.removeOffer(this.data.id);
    let loot = this.data.loot;
    if (loot.box) {
      ProcessManager.user.loots.addToShowLoot(this.data);
    } else {
      ProcessManager.user.loots.addToShowLoot(this.data);
    }
  }
}
