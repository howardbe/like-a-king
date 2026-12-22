import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { MainConnection } from "../../../MainConnection.js";
export class GameOverAction extends BaseAction {
  async receive() {
    await MainConnection.instance.connectMain();
    ProcessManager.instance.showGameOver(this.data);
  }
}
