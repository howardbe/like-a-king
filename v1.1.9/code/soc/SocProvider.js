import { SocData } from "./SocData.js";
import { SocOperator } from "./SocOperator.js";
import { SocReqQueue } from "./SocReqQueue.js";
import { Locale } from "../collections/locale/Locale.js";
import { SocPlatform } from "./SocPlatform.js";
import { LocalStorage } from "../com/valsap/utils/LocalStorage.js";
import { Logger } from "../com/valsap/utils/Logger.js";
import { ProcessManager } from "../main/ProcessManager.js";
import { PopupsManager } from "../gui/popups/PopupsManager.js";
import { MessagePopup } from "../gui/popups/templates/MessagePopup.js";
import { PopupMode } from "../../../code/gui/popups/PopupMode.js";
import { LocaleMap } from "../collections/locale/LocaleMap.js";
export class SocProvider {
  constructor() {
    if (SocProvider._instance) {
      throw new Error("Social provider is singleton");
    }
    this._queue = new SocReqQueue();
    this._data = new SocData();
    this._operator = new SocOperator();
  }
  static get instance() {
    if (!this._instance) {
      this._instance = new SocProvider();
    }
    return this._instance;
  }
  connect(callback) {
    connect((unnamed) => {
      if (!unnamed) {
        callback();
        return;
      }
      this.platform = SocPlatform.getByKey(unnamed.platform);
      if (!this.platform) {
        Logger.warn("Platform", unnamed.platform, "is not available");
        LocalStorage.add("login", {}, false);
        ProcessManager.onReload();
        return;
      }
      let unnamed2 = LocalStorage.get("login", false);
      if (unnamed2 && unnamed2.key && SocPlatform.getByKey(unnamed2.key)) {
        this.imported = this.platform.secure && SocPlatform.getByKey(unnamed2.key);
        this.mergeData = this.platform.secure ? unnamed2.mergeData : null;
      }
      this.isInit = true;
      this.isLocal = this.platform == SocPlatform.LOCAL;
      if (this.isLocal) {
        this._data.isInit = true;
      }
      this._uid = unnamed.uid;
      SocData.limitUsers = unnamed.limitUsers;
      this._operator.localNotify = unnamed.localNotify;
      this._operator.localNotifyUID = unnamed.notifyUID;
      this._operator.localNotifyAble = unnamed.notifyAble;
      this._operator.localEvents = unnamed.localEvents;
      this.communityURL = unnamed.communityURL;
      this.communityID = unnamed.communityID;
      this._queue.init(unnamed.limitMin);
      this.appPage = unnamed.appPage;
      if (unnamed.ref) {
        this.ref = this.platform.prefix + unnamed.ref;
      } else {
        0;
      }
      callback();
    });
  }
  clearMergeData() {
    LocalStorage.add(
      "login",
      {
        key: this.platform.key,
      },
      false,
    );
  }
  prepare(unnamed, unnamed2, unnamed3) {
    prepare(
      unnamed,
      () => {
        this._data.init(unnamed2);
      },
      unnamed3,
    );
  }
  static get uid() {
    return SocProvider.instance._uid;
  }
  static get queue() {
    return SocProvider.instance._queue;
  }
  static get data() {
    return SocProvider.instance._data;
  }
  static get operator() {
    return SocProvider.instance._operator;
  }
  login(unnamed) {
    LocalStorage.add(
      "login",
      {
        key: unnamed.key,
      },
      false,
    );
    location.reload();
  }
  logout() {
    function unnamed(unnamed2) {
      if (unnamed2) {
        LocalStorage.add("login", {}, false);
        location.reload();
      } else {
        PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
          title: Locale.getByKey(LocaleMap.WARNING),
          message: Locale.getByKey(LocaleMap.LOGOUT_ERROR),
        });
      }
    }
    SocProvider.queue.push(logout, {}, unnamed);
  }
  async getAuthData() {
    let promise = new Promise((resolve, reject) => {
      SocProvider.queue.push(getAuthData, {}, resolve);
    });
    return await promise;
  }
}
