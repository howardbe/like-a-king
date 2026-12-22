import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameMode } from "../../../../main/GameMode.js";
export class ActualizeUserAction extends BaseAction {
  async receive() {
    await ProcessManager.user.actualize(this.data);
    if (ProcessManager.instance.gameMode.equals(GameMode.SERVICE_WORK)) {
      ProcessManager.onReload();
    }
  }
}
