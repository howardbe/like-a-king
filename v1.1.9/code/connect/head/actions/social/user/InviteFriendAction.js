import { BaseAction } from "../../../../../com/valsap/net/connect/client/BaseAction.js";
import * as sprintf from "sprintf";
import { PopupsManager } from "../../../../../gui/popups/PopupsManager.js";
import { MessagePopup } from "../../../../../gui/popups/templates/MessagePopup.js";
import { PopupMode } from "../../../../../../../code/gui/popups/PopupMode.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
export class InviteFriendAction extends BaseAction {
  async receive() {
    if (this.data.error) {
      let localeItem;
      switch (this.data.error) {
        case InviteFriendCodes.OWN_UID:
          localeItem = sprintf.sprintf(Locale.getByKey(LocaleMap.INVITE_ALLY_ERR_OWN_UID));
          break;
        case InviteFriendCodes.UNKNOWN_USER:
          localeItem = sprintf.sprintf(Locale.getByKey(LocaleMap.INVITE_ALLY_ERR_UNKNOWN_USER));
          break;
        case InviteFriendCodes.ALREADY_ADDED:
          localeItem = sprintf.sprintf(Locale.getByKey(LocaleMap.INVITE_ALLY_ERR_ALREADY_ADDED), this.data.name);
          break;
        case InviteFriendCodes.ALREADY_INVITED:
          localeItem = sprintf.sprintf(Locale.getByKey(LocaleMap.INVITE_ALLY_ERR_ALREADY_INVITED), this.data.name);
          break;
        case InviteFriendCodes.OWN_LIMIT:
          localeItem = Locale.getByKey(LocaleMap.INVITE_ALLY_ERR_OWN_LIMIT);
          break;
        default:
          localeItem = Locale.getByKey(LocaleMap.INVITE_ALLY_ERR_DEF);
          break;
      }
      PopupsManager.addPopup(MessagePopup, PopupMode.QUEUE_PUSH, {
        title: Locale.getByKey(LocaleMap.WARNING),
        message: localeItem,
        button: Locale.getByKey(LocaleMap.OK),
      });
    } else {
      switch (this.data.response) {
        case InviteFriendCodes.DONE:
          PopupsManager.addPopup(MessagePopup, PopupMode.QUEUE_PUSH, {
            title: Locale.getByKey(LocaleMap.WARNING),
            message: sprintf.sprintf(Locale.getByKey(LocaleMap.INVITE_ALLY_DONE), this.data.name),
            button: Locale.getByKey(LocaleMap.OK),
          });
          break;
        case InviteFriendCodes.TO_FRIENDS:
          let unnamed = await ProcessManager.user.social.addCell(this.data.cell);
          PopupsManager.addPopup(MessagePopup, PopupMode.QUEUE_PUSH, {
            title: Locale.getByKey(LocaleMap.WARNING),
            message: sprintf.sprintf(Locale.getByKey(LocaleMap.INVITE_ALLY_TO_FRIENDS), unnamed.name),
            button: Locale.getByKey(LocaleMap.OK),
          });
          break;
        case InviteFriendCodes.REQUESTED:
          ProcessManager.user.social.addInvite(this.data.id, this.data.type, this.data.name, this.data.time);
          break;
      }
    }
  }
  async prepare() {
    return super.prepare();
  }
}
export class InviteFriendCodes {
  static DONE = 1;
  static TO_FRIENDS = 2;
  static REQUESTED = 3;
  static OWN_UID = 1;
  static UNKNOWN_USER = 2;
  static ALREADY_ADDED = 3;
  static ALREADY_INVITED = 4;
  static OWN_LIMIT = 5;
  static UNKNOWN_ERROR = 6;
}
