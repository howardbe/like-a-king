import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
export class RefreshWaitingAction extends BaseAction {
  async receive() {
    ProcessManager.instance.gamePreparing.refreshState(this.data.players);
  }
}
