import { SocProvider } from "./SocProvider.js";
import { Logger } from "../utils/Logger.js";
import { ScreenLocker } from "../../../gui/assets/ScreenLocker.js";
import { RequestOperator } from "../net/RequestOperator.js";
import { SocEvent } from "./SocEvent.js";
import { AppScene } from "../../../main/scene/AppScene.js";
export class SocOperator {
  constructor() {
    this.DEFAULT_CURRENCY = "USD";
    this.localEvents = false;
  }
  init(service) {
    this.service = service;
  }
  share(e, callback) {
    if (SocProvider.isLocal) {
      if (callback) {
        callback(false);
      }
    } else {
      if (AppScene.isFS) {
        AppScene.instance.onFS();
      }
      SocProvider.queue.push(share, e, (e) => {
        Logger.log("Soc: share result:", e);
        if (callback) {
          callback(e);
        }
      });
    }
  }
  preparePrices(e, callback) {
    SocProvider.queue.push(prepare, e, (e) => {
      this._currency = e.currency;
      if (callback) {
        callback(true);
      }
    });
  }
  static async makeSecure() {
    return (
      !!SocProvider.isSecure() ||
      (!!(await SocProvider.login()) &&
        (await SocProvider.save(), !!SocProvider.isSecure() && (SocProvider.instance.emit(SocEvent.SECURE), true)))
    );
  }
  async showPayment(e, t, n, r, callback) {
    if (AppScene.isFS) {
      AppScene.instance.onFS();
    }
    if (SocProvider.isLocal) {
      if (callback) {
        callback(false);
      }
      return;
    }
    await SocOperator.makeSecure();
    if (!SocProvider.isSecure()) {
      if (callback) {
        callback(false);
      }
      return;
    }
    let h = r[this.currency] ? this.currency : this.DEFAULT_CURRENCY;
    if (!r[h]) {
      Logger.warn("Soc: price", n, "for", h, "not found!");
      if (callback) {
        callback(false);
      }
      return;
    }
    let map = {
      type: "item",
      item: n,
      currency: h,
      price: r[h],
      image: e,
      name: t,
      description: t,
    };
    ScreenLocker.show();
    SocProvider.queue.push(showPayment, map, (e) => {
      ScreenLocker.hide();
      Logger.log("Soc: payment result:", e);
      if (callback) {
        callback(e);
      }
    });
  }
  async showSubscription(e, t, n, r, c, callback = null) {
    if (AppScene.isFS) {
      AppScene.instance.onFS();
    }
    if (SocProvider.isLocal) {
      if (callback) {
        callback(false);
      }
      return;
    }
    await SocOperator.makeSecure();
    if (!SocProvider.isSecure()) {
      if (callback) {
        callback(false);
      }
      return;
    }
    let c2 = r[this.currency] ? this.currency : this.DEFAULT_CURRENCY;
    if (!r[c2]) {
      Logger.warn("Price", n, "for", this.currency, "not found!");
      if (callback) {
        callback(false);
      }
      return;
    }
    let map = {
      action: "create",
      item: n,
      subscription_id: n,
      currency: c2,
      price: r[c2],
      image: e,
      name: t,
      description: t,
    };
    ScreenLocker.show();
    SocProvider.queue.push(showSubscription, map, (e) => {
      ScreenLocker.hide();
      if (callback) {
        callback(e);
      }
    });
  }
  initNotifications(resolve) {
    try {
      initNotifications((t) => {
        this.isNotificationsAvailable = t.available;
        if (this.isNotificationsAvailable) {
          this.notifyClientId = t.clientId;
        }
        Logger.log("Soc: notifications able result:", this.isNotificationsAvailable);
        resolve(this.isNotificationsAvailable);
      });
    } catch (error) {
      resolve(false);
    }
  }
  notifyMe(e, t, s, a) {
    if (this.isNotificationsAvailable && !SocProvider.isLocal && SocProvider.isSecure()) {
      if (!(s < 10000)) {
        RequestOperator.send(this.service + "/" + SocProvider.platform.key + ".ntf", RequestOperator.GET, {
          clientId: this.notifyClientId ? this.notifyClientId : SocProvider.id,
          lang: a,
          message: t,
          time: s,
          p: SocProvider.platform.key,
          key: e,
        });
      }
    }
  }
  cancelNotify(e) {
    if (this.isNotificationsAvailable && !SocProvider.isLocal && SocProvider.isSecure()) {
      RequestOperator.send(this.service + "/" + SocProvider.platform.key + ".rmntf", RequestOperator.GET, {
        clientId: this.notifyClientId ? this.notifyClientId : SocProvider.id,
        p: SocProvider.platform.key,
        keys: e.toString(),
      });
    }
  }
  inviteFriends(list, t, callback) {
    if (AppScene.isFS) {
      AppScene.instance.onFS();
    }
    SocProvider.queue.push(
      inviteFriends,
      {
        users: list && list.length ? list : SocProvider.data.friendsToInvite,
        message: t,
      },
      (e) => {
        if (callback) {
          callback(e);
        }
      },
    );
  }
  requestFriend(e, t, callback) {
    if (AppScene.isFS) {
      AppScene.instance.onFS();
    }
    SocProvider.queue.push(
      requestFriend,
      {
        uid: e,
        message: t,
      },
      (e) => {
        if (callback) {
          callback(e);
        }
      },
    );
  }
  sendEvent(e, t) {
    if (SocProvider.platform.achievements && SocProvider.isSecure()) {
      if (!this.localEvents) {
        RequestOperator.send(this.service + "/" + SocProvider.platform.key + ".ach", RequestOperator.GET, {
          uid: SocProvider.id,
          type: e,
          value: t,
          p: SocProvider.platform.key,
        });
      }
    }
  }
  async addToFavorite() {
    if (AppScene.isFS) {
      AppScene.instance.onFS();
    }
    return new Promise((resolve) => {
      toFavorite((t) => {
        resolve(t);
      });
    });
  }
  async isFavorite() {
    return new Promise((resolve) => {
      isFavorite((t) => {
        resolve(t);
      });
    });
  }
  async isCommunityMember() {
    return new Promise((resolve) => {
      isCommunityMember((t) => {
        resolve(t);
      });
    });
  }
  async joinCommunity() {
    if (AppScene.isFS) {
      AppScene.instance.onFS();
    }
    return new Promise((resolve) => {
      joinCommunity((t) => {
        resolve(t);
      });
    });
  }
  setLeaderboard(leaderboard, trophy) {
    setLeaderboard(leaderboard, trophy);
  }
  get currency() {
    return this._currency;
  }
}
