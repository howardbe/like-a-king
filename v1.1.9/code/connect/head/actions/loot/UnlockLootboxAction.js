import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { UserLootState } from "../../../../../../code/collections/user/userLoots/UserLootState.js";
import { PushManager } from "../../../../main/push/PushManager.js";
export class UnlockLootboxAction extends BaseAction {
  async receive() {
    let time = this.data.time;
    let id = this.data.id;
    let unnamed = ProcessManager.user.loots.getByCellId(id);
    if (!unnamed) {
      throw new Error(this + " unknown loot item");
    } else {
      unnamed.changeTime(UserLootState.getByKey(this.data.state), time);
      PushManager.refreshBoxes();
    }
  }
}
