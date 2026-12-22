import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
export class CancelGameAction extends BaseAction {
  async receive() {
    ProcessManager.instance.cancelGame();
  }
}
