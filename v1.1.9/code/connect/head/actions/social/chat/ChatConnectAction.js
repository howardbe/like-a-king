import { BaseAction } from "../../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
import { Logger } from "../../../../../com/valsap/utils/Logger.js";
export class ChatConnectAction extends BaseAction {
  async receive() {
    let cell = this.data.cell;
    let cell2 = ProcessManager.user.social.cells[cell];
    if (!cell2) {
      Logger.warn("Unknown cell to connect chat:", cell);
      return;
    }
    for (let message of this.data.messages) {
      cell2.addMessage(message.id, message.uid, message.message, message.time).catch((error) => {
        Logger.warn("Connect chat messages init error:", error);
      });
    }
    ProcessManager.user.social.cache.flushCache();
  }
}
export class ChatConnectCodes {
  static UNKNOWN_CELL = 1;
  static UNKNOWN_USER = 2;
}
