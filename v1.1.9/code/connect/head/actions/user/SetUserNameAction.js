import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { PopupsManager } from "../../../../gui/popups/PopupsManager.js";
import { MessagePopup } from "../../../../gui/popups/templates/MessagePopup.js";
import { PopupMode } from "../../../../../../code/gui/popups/PopupMode.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import * as sprintf from "sprintf";
import { Config } from "../../../../collections/Config.js";
import { Collections } from "../../../../collections/Collections.js";
import { OffersCollection } from "../../../../collections/offers/OffersCollection.js";
export class SetUserNameAction extends BaseAction {
  async receive() {
    let error = this.data.error;
    if (error) {
      switch (error) {
        case SetUserNameAction.INCORRECT_NAME:
          PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
            title: Locale.getByKey(LocaleMap.WARNING),
            message: Locale.getByKey(LocaleMap.CHANGE_NAME_INCORRECT),
            button: Locale.getByKey(LocaleMap.OK),
          });
          break;
        case SetUserNameAction.SIZE_NAME:
          PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
            title: Locale.getByKey(LocaleMap.WARNING),
            message: sprintf.sprintf(
              Locale.getByKey(LocaleMap.CHANGE_NAME_SIZE),
              Config.USER_NAME_MIN,
              Config.USER_NAME_MAX,
            ),
            button: Locale.getByKey(LocaleMap.OK),
          });
          break;
      }
      let offer = Collections.offers.getById(OffersCollection.CHANGE_NAME_ID);
      for (let priceItemKey in offer.price) {
        ProcessManager.user.resources.append(priceItemKey, offer.price[priceItemKey]);
      }
      ProcessManager.user.userName = this.data.name;
    }
  }
  static INCORRECT_NAME = 1;
  static SIZE_NAME = 2;
}
