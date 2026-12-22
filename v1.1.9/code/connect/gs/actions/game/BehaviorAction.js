import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { GameActionData } from "../../../../game/manage/GameActionData.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameActionMode } from "../../../../game/manage/GameActionMode.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
export class BehaviorAction extends BaseAction {
  async receive() {
    let gameActionModeItem = GameActionMode.getByKey(this.data.mode);
    if (!gameActionModeItem) {
      Logger.warn("Game action mode is not found: " + this.data.mode);
      return;
    }
    let gameActionData = new GameActionData(this.data.uid, gameActionModeItem, this.data);
    await ProcessManager.game.pushAction(gameActionData);
  }
}
