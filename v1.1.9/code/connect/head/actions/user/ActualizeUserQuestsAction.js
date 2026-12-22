import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
export class ActualizeUserQuestsAction extends BaseAction {
  async receive() {
    await ProcessManager.user.quests.actualize(this.data);
  }
}
