import { BaseAction } from "../../../../../com/valsap/net/connect/client/BaseAction.js";
import * as sprintf from "sprintf";
import { PopupsManager } from "../../../../../gui/popups/PopupsManager.js";
import { MessagePopup } from "../../../../../gui/popups/templates/MessagePopup.js";
import { PopupMode } from "../../../../../../../code/gui/popups/PopupMode.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
export class ConfirmFriendAction extends BaseAction {
  async receive() {
    if (this.data.error) {
      let localeItem;
      switch (this.data.error) {
        case ConfirmFriendCodes.UNKNOWN_INVITE:
          localeItem = sprintf.sprintf(Locale.getByKey(LocaleMap.CONFIRM_ALLY_NOT_ALOWED));
          break;
        case ConfirmFriendCodes.OWN_LIMIT:
          localeItem = sprintf.sprintf(Locale.getByKey(LocaleMap.CONFIRM_ALLY_OWN_LIMIT));
          break;
        case ConfirmFriendCodes.FRIEND_LIMIT:
          localeItem = sprintf.sprintf(Locale.getByKey(LocaleMap.CONFIRM_ALLY_ALLY_LIMIT), this.data.name);
          break;
        default:
          localeItem = Locale.getByKey(LocaleMap.ERROR);
          break;
      }
      PopupsManager.addPopup(MessagePopup, PopupMode.QUEUE_PUSH, {
        title: Locale.getByKey(LocaleMap.WARNING),
        message: localeItem,
        button: Locale.getByKey(LocaleMap.OK),
      });
    } else {
      switch (this.data.response) {
        case ConfirmFriendCodes.DONE:
          let unnamed = await ProcessManager.user.social.addCell(this.data.cell);
          PopupsManager.addPopup(MessagePopup, PopupMode.QUEUE_PUSH, {
            title: Locale.getByKey(LocaleMap.WARNING),
            message: sprintf.sprintf(Locale.getByKey(LocaleMap.CONFIRM_ALLY_DONE), unnamed.name),
            button: Locale.getByKey(LocaleMap.OK),
          });
          break;
        case ConfirmFriendCodes.REQUESTED:
          await ProcessManager.user.social.addCell(this.data.cell);
          break;
      }
    }
  }
  async prepare() {
    return super.prepare();
  }
}
export class ConfirmFriendCodes {
  static DONE = 1;
  static REQUESTED = 2;
  static UNKNOWN_INVITE = 1;
  static UNKNOWN_FRIEND = 2;
  static OWN_LIMIT = 3;
  static FRIEND_LIMIT = 4;
}
