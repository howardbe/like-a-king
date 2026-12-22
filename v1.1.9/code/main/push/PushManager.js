import { SocProvider } from "../../soc/SocProvider.js";
import { PushKeys } from "./PushKeys.js";
import { Locale } from "../../collections/locale/Locale.js";
import { LocaleMap } from "../../collections/locale/LocaleMap.js";
import * as sprintf from "sprintf";
import { GlobalTimer } from "../time/GlobalTimer.js";
import { ProcessManager } from "../ProcessManager.js";
export class PushManager {
  static reload() {
    SocProvider.operator.clearNotifications([PushKeys.REQUEST_ME]);
    SocProvider.operator.notificateMe(PushKeys.REQUEST_ME, Locale.getByKey(LocaleMap.NTF_DAY), 86400000);
    SocProvider.operator.notificateMe(PushKeys.REQUEST_ME, Locale.getByKey(LocaleMap.NTF_WEEK), 604800000);
    SocProvider.operator.notificateMe(PushKeys.REQUEST_ME, Locale.getByKey(LocaleMap.NTF_3WEEKS), 1814400000);
  }
  static refreshDaily() {
    SocProvider.operator.clearNotifications([PushKeys.LOYALTY_BONUS]);
    let value = ProcessManager.user.shop.loyaltyBonus.time - GlobalTimer.sTime;
    if (value < 0) {
      SocProvider.operator.notificateMe(PushKeys.LOYALTY_BONUS, Locale.getByKey(LocaleMap.NTF_LOYALTY_FORGOT), 600000);
    } else {
      SocProvider.operator.notificateMe(PushKeys.LOYALTY_BONUS, Locale.getByKey(LocaleMap.NTF_LOYALTY_ABLE), value);
    }
  }
  static refreshBoxes() {
    SocProvider.operator.clearNotifications([PushKeys.OPEN_BOX]);
    let all = ProcessManager.user.loots.getAll();
    if (all.length) {
      let unlocking = ProcessManager.user.loots.getUnlocking();
      if (unlocking) {
        let localeItem = sprintf.sprintf(Locale.getByKey(LocaleMap.NTF_CHEST), unlocking.box.name);
        SocProvider.operator.notificateMe(
          PushKeys.OPEN_BOX,
          localeItem,
          (unlocking.box.time - (GlobalTimer.sTime - unlocking.time) / 1000) * 1000,
        );
      } else {
        SocProvider.operator.notificateMe(PushKeys.OPEN_BOX, Locale.getByKey(LocaleMap.NTF_CHEST_FORGOT), 300000);
      }
    }
  }
}
