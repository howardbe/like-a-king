import { SocProvider } from "./SocProvider.js";
import { PopupsManager } from "../gui/popups/PopupsManager.js";
import { MessagePopup } from "../gui/popups/templates/MessagePopup.js";
import { PopupMode } from "../../../code/gui/popups/PopupMode.js";
import { Locale } from "../collections/locale/Locale.js";
import { LocaleMap } from "../collections/locale/LocaleMap.js";
import { GlobalScene } from "../main/scene/GlobalScene.js";
import { RequestOperator } from "../../../code/com/valsap/net/RequestOperator.js";
import { Config } from "../collections/Config.js";
import { GlobalTimer } from "../main/time/GlobalTimer.js";
import { Logger } from "../com/valsap/utils/Logger.js";
import { OffersCollection } from "../collections/offers/OffersCollection.js";
import { ExternalAnalytics } from "../com/valsap/analytics/ExternalAnalytics.js";
import { ProcessManager } from "../main/ProcessManager.js";
import { ScreenLocker } from "../gui/assets/ScreenLocker.js";
export class SocOperator {
  constructor() {
    this.localNotify = false;
    this.localEvents = false;
  }
  static isAvailable() {
    if (SocProvider.instance.isLocal) {
      PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
        title: Locale.getByKey(LocaleMap.DISABLED_MENU_TITLE),
        message: Locale.getByKey(LocaleMap.DISABLED_MENU_MESSAGE),
      });
      return false;
    }
    if (GlobalScene.isFS) {
      GlobalScene.instance.onFS();
    }
    return true;
  }
  share(shareData, callback) {
    if (!SocOperator.isAvailable()) {
      if (callback) {
        callback();
      } else {
        undefined;
      }
      return;
    }
    SocProvider.queue.push(share, shareData, (unnamed) => {
      if (callback) {
        callback(unnamed);
      }
    });
  }
  showPayment(img, name, id, priceItem, callback = null) {
    if (!SocOperator.isAvailable()) {
      if (callback) {
        callback();
      } else {
        undefined;
      }
      return;
    }
    let dataItem = SocProvider.data.data[SocProvider.uid];
    let unnamed = !priceItem[dataItem.currency] ? OffersCollection.DEFAULT_CURRENCY : dataItem.currency;
    if (!priceItem[unnamed]) {
      Logger.warn("Price", id, "for", dataItem.currency, "not found!");
      return;
    }
    let map = {
      type: "item",
      item: id,
      currency: unnamed,
      price: priceItem[unnamed],
      image: img,
      name: name,
      description: name,
    };
    ScreenLocker.instance.show();
    SocProvider.queue.push(showPayment, map, (unnamed2) => {
      ScreenLocker.instance.hide();
      if (callback) {
        ExternalAnalytics.send("purchase", {
          item: id,
          level: ProcessManager.user.level,
        });
        callback(unnamed2);
      }
    });
  }
  notificateMe(unnamed, localeItem, unnamed2) {
    if (SocProvider.instance.isLocal) {
      return;
    }
    const value = 1000;
    if (unnamed2 < value) {
      return;
    }
    let localNotifyUID;
    if (this.localNotify) {
      if (!this.localNotifyAble) {
        return;
      }
      localNotifyUID = this.localNotifyUID;
    } else {
      localNotifyUID = SocProvider.uid;
    }
    RequestOperator.send(
      Config.serviceURL + "/" + SocProvider.instance.platform.key + ".ntf",
      RequestOperator.GET,
      {
        uid: localNotifyUID,
        lang: Locale.instance.userLang,
        message: localeItem,
        time: GlobalTimer.sTime + unnamed2,
        p: SocProvider.instance.platform.key,
        key: unnamed,
      },
      Config.serviceToken,
    );
  }
  clearNotifications(unnamed) {
    if (SocProvider.instance.isLocal) {
      return;
    }
    let localNotifyUID;
    if (this.localNotify) {
      if (!this.localNotifyAble) {
        return;
      }
      localNotifyUID = this.localNotifyUID;
    } else {
      localNotifyUID = SocProvider.uid;
    }
    RequestOperator.send(
      Config.serviceURL + "/" + SocProvider.instance.platform.key + ".rmntf",
      RequestOperator.GET,
      {
        uid: localNotifyUID,
        p: SocProvider.instance.platform.key,
        keys: unnamed.toString(),
      },
      Config.serviceToken,
    );
  }
  sendEvent(level, level2) {
    if (!this.localEvents) {
      RequestOperator.send(
        Config.serviceURL + "/" + SocProvider.instance.platform.key + ".ach",
        RequestOperator.GET,
        {
          uid: SocProvider.uid,
          type: level,
          value: level2,
          p: SocProvider.instance.platform.key,
        },
        Config.serviceToken,
      );
    } else {
    }
  }
  sendLog(unnamed) {
    RequestOperator.send(
      "https://api1.eviteam.ru/service/" + SocProvider.instance.platform.key + ".log",
      RequestOperator.GET,
      {
        uid: SocProvider.uid,
        log: unnamed,
        p: SocProvider.instance.platform.key,
      },
      Config.serviceToken,
    );
  }
  inviteFriends(inviteableFriends, localeItem, callback) {
    if (!SocOperator.isAvailable()) {
      if (callback) {
        callback();
      } else {
        undefined;
      }
      return;
    }
    SocProvider.queue.push(
      inviteFriends,
      {
        users: inviteableFriends,
        message: localeItem,
      },
      (unnamed) => {
        if (callback) {
          callback(unnamed);
        }
      },
    );
  }
  sendRequest(suid, unnamed, callback) {
    SocProvider.queue.push(
      sendRequest,
      {
        uid: suid,
        message: unnamed,
      },
      (unnamed2) => {
        if (callback) {
          callback(unnamed2);
        }
      },
    );
  }
  isFavorite(callback) {
    SocProvider.queue.push(isFavorite, {}, (unnamed) => {
      if (callback) {
        callback(unnamed);
      }
    });
  }
  toFavorite(callback) {
    SocProvider.queue.push(toFavorite, {}, (unnamed) => {
      if (callback) {
        callback(unnamed);
      }
    });
  }
  isFavoriteAble() {
    return isFavoriteAble();
  }
}
