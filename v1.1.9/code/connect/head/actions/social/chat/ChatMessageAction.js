import { BaseAction } from "../../../../../com/valsap/net/connect/client/BaseAction.js";
import { PopupsManager } from "../../../../../gui/popups/PopupsManager.js";
import { MessagePopup } from "../../../../../gui/popups/templates/MessagePopup.js";
import { PopupMode } from "../../../../../../../code/gui/popups/PopupMode.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
import { Logger } from "../../../../../com/valsap/utils/Logger.js";
export class ChatMessageAction extends BaseAction {
  async receive() {
    if (this.data.error) {
      let localeItem;
      switch (this.data.error) {
        case ChatConnectCodes.UNKNOWN_USER:
        case ChatConnectCodes.UNKNOWN_CELL:
          localeItem = Locale.getByKey(LocaleMap.CHAT_ERROR);
          break;
      }
      PopupsManager.addPopup(MessagePopup, PopupMode.QUEUE_PUSH, {
        title: Locale.getByKey(LocaleMap.WARNING),
        message: localeItem,
        button: Locale.getByKey(LocaleMap.OK),
      });
    } else {
      let cell = this.data.cell;
      let cell2 = ProcessManager.user.social.cells[cell];
      if (!cell2) {
        Logger.warn("Unknown cell to received message:", cell);
        return;
      }
      cell2.addMessage(this.data.id, this.data.uid, this.data.message, this.data.time).catch((error) => {
        Logger.warn("Receive chat message error:", error);
      });
      ProcessManager.user.social.cache.flushCache();
    }
  }
}
export class ChatConnectCodes {
  static UNKNOWN_CELL = 1;
  static UNKNOWN_USER = 2;
}
