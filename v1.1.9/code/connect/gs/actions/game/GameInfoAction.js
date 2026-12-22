import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameActionMode } from "../../../../game/manage/GameActionMode.js";
import { GameActionData } from "../../../../game/manage/GameActionData.js";
export class GameInfoAction extends BaseAction {
  async receive() {
    let actions = this.data.actions;
    let gameActionModeItem;
    for (let action of actions) {
      gameActionModeItem = GameActionMode.getByKey(action.mode);
      let gameActionData = new GameActionData(action.uid, gameActionModeItem, action);
      await ProcessManager.game.pushAction(gameActionData);
    }
  }
}
