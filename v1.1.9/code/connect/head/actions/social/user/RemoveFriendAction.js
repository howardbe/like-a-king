import { BaseAction } from "../../../../../com/valsap/net/connect/client/BaseAction.js";
import * as sprintf from "sprintf";
import { PopupsManager } from "../../../../../gui/popups/PopupsManager.js";
import { MessagePopup } from "../../../../../gui/popups/templates/MessagePopup.js";
import { PopupMode } from "../../../../../../../code/gui/popups/PopupMode.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
export class RemoveFriendAction extends BaseAction {
  async receive() {
    if (this.data.error) {
      let localeItem;
      switch (this.data.error) {
        case RemoveFriendCodes.ALREADY_REMOVED:
          localeItem = sprintf.sprintf(Locale.getByKey(LocaleMap.REMOVE_ALLY_ALREADY));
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
        case RemoveFriendCodes.DONE:
          let unnamed = await ProcessManager.user.social.removeCell(this.data.id);
          if (unnamed) {
            PopupsManager.addPopup(MessagePopup, PopupMode.QUEUE_PUSH, {
              title: Locale.getByKey(LocaleMap.WARNING),
              message: sprintf.sprintf(Locale.getByKey(LocaleMap.REMOVE_ALLY_DONE), unnamed.name),
              button: Locale.getByKey(LocaleMap.OK),
            });
          }
          break;
        case RemoveFriendCodes.REQUESTED:
          await ProcessManager.user.social.removeCell(this.data.id);
          break;
      }
    }
  }
}
export class RemoveFriendCodes {
  static DONE = 1;
  static REQUESTED = 2;
  static ALREADY_REMOVED = 1;
}
