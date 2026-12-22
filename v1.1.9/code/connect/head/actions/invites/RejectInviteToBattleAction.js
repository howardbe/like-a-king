import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { PopupsManager } from "../../../../gui/popups/PopupsManager.js";
import { MessagePopup } from "../../../../gui/popups/templates/MessagePopup.js";
import { PopupMode } from "../../../../../../code/gui/popups/PopupMode.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
export class RejectInviteToBattleAction extends BaseAction {
  async receive() {
    if (ProcessManager.instance.gamePreparing.opponent == this.data.user) {
      ProcessManager.instance.cancelWaiting();
      PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
        title: Locale.getByKey(LocaleMap.WARNING),
        message: Locale.getByKey(LocaleMap.GAME_CANCELED),
      });
    }
  }
}
