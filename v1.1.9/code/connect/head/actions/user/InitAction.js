import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameMode } from "../../../../main/GameMode.js";
import { GlobalTimer } from "../../../../main/time/GlobalTimer.js";
import { Config } from "../../../../collections/Config.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { SocProvider } from "../../../../soc/SocProvider.js";
export class InitAction extends BaseAction {
  async receive() {
    if (ProcessManager.instance.gameMode.equals(GameMode.GAME)) {
      await ProcessManager.instance.gameOver();
    }
    GlobalTimer.instance.init(this.data.time);
    Config.serviceURL = this.data.config.service;
    Config.serviceToken = this.data.config.authData;
    Config.twinProtectTime = this.data.config.twinProtectTime;
    await ProcessManager.user.init(this.data);
    if (ProcessManager.instance.gameMode.equals(GameMode.SERVICE_WORK)) {
      ProcessManager.setMode(GameMode.MENU_BATTLE).catch((error) => {
        Logger.warn(error);
      });
    }
    SocProvider.instance.clearMergeData();
  }
}
