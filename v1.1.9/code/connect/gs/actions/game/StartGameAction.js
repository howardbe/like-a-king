import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameMode } from "../../../../main/GameMode.js";
export class StartGameAction extends BaseAction {
  async receive() {
    await ProcessManager.instance.startGame(this.data, GameMode.GAME);
  }
}
