import { BaseAction } from "../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { GameMode } from "../../../main/GameMode.js";
import { GameActionData } from "../../../game/manage/GameActionData.js";
import { GameActionMode } from "../../../game/manage/GameActionMode.js";
import { Config } from "../../../collections/Config.js";
import { Md5 } from "../../../../../code/com/valsap/crypto/src/md5.js";
export class GSUserInitAction extends BaseAction {
  async prepare() {
    let unnamed = "";
    for (let dataItemKey in this.data) {
      unnamed += dataItemKey + this.data[dataItemKey];
    }
    unnamed += Config.secret;
    this.data.s = Md5.hashStr(unnamed);
  }
  async receive() {
    if (this.data.actions) {
      let actions = this.data.actions;
      let gameActionModeItem;
      for (let action of actions) {
        gameActionModeItem = GameActionMode.getByKey(action.mode);
        let gameActionData = new GameActionData(action.uid, gameActionModeItem, action);
        await ProcessManager.game.pushAction(gameActionData);
      }
    } else {
      await ProcessManager.instance.createGame(this.data, GameMode.GAME);
    }
  }
}
