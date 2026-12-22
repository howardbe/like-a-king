import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { LocationMode } from "../../../../collections/world/locations/LocationMode.js";
import { ScreenLocker } from "../../../../gui/assets/ScreenLocker.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { NotifyManager, NotifyType } from "../../../../main/notify/NotifyManager.js";
import { PopupsManager } from "../../../../gui/popups/PopupsManager.js";
import { MessagePopup } from "../../../../gui/popups/templates/MessagePopup.js";
import { PopupMode } from "../../../../../../code/gui/popups/PopupMode.js";
export class InviteToBattleAction extends BaseAction {
  async prepare() {
    ScreenLocker.instance.show();
  }
  async receive() {
    let to2 = this.data.to;
    let user = this.data.user;
    if (user) {
      NotifyManager.instance.add(NotifyType.INVITE_TO_BATTLE, user);
    } else {
      let result = this.data.result;
      if (result == InviteCode.AVAILABLE) {
        ProcessManager.instance.prepareGame(LocationMode.P2P_FRIENDLY, null, to2);
      } else {
        let unnamed = "";
        switch (result) {
          case InviteCode.IN_GAME:
            unnamed = Locale.getByKey(LocaleMap.INVITE_REJECT_1);
            break;
          case InviteCode.OFFLINE:
            unnamed = Locale.getByKey(LocaleMap.INVITE_REJECT_2);
            break;
          case InviteCode.WAITING:
            unnamed = Locale.getByKey(LocaleMap.INVITE_REJECT_3);
            break;
          case InviteCode.MAX:
            unnamed = Locale.getByKey(LocaleMap.INVITE_REJECT_4);
            break;
          case InviteCode.TWEEN:
            unnamed = Locale.getByKey(LocaleMap.INVITE_REJECT_5);
            break;
        }
        PopupsManager.addPopup(MessagePopup, PopupMode.QUEUE_PUSH, {
          title: Locale.getByKey(LocaleMap.WARNING),
          message: unnamed,
        });
      }
      ScreenLocker.instance.hide();
    }
  }
}
export class InviteCode {
  static AVAILABLE = 0;
  static IN_GAME = 1;
  static OFFLINE = 2;
  static WAITING = 3;
  static MAX = 4;
  static TWEEN = 5;
}
