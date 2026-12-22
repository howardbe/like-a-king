import { ProcessManager } from "../main/ProcessManager.js";
import { GameMode } from "../main/GameMode.js";
import { ConnectCodes } from "./ConnectionCodes.js";
import { Locale } from "../collections/locale/Locale.js";
import { LocaleMap } from "../collections/locale/LocaleMap.js";
import { PopupsManager } from "../gui/popups/PopupsManager.js";
import { MessagePopup } from "../gui/popups/templates/MessagePopup.js";
import { PopupMode } from "../../../code/gui/popups/PopupMode.js";
import * as sprintf from "sprintf";
import { ReconnectAnim } from "../gui/assets/ReconnectAnim.js";
import { Logger } from "../com/valsap/utils/Logger.js";
import { NotifyManager } from "../main/notify/NotifyManager.js";
import { ScreenLocker } from "../gui/assets/ScreenLocker.js";
import { ConnectionManager } from "../com/valsap/net/connect/client/ConnectionManager.js";
import { SocProvider } from "../soc/SocProvider.js";
import { Config } from "../collections/Config.js";
import { Actions } from "./Actions.js";
import { ActionMode } from "./ActionMode.js";
import { ConnectErrors } from "../com/valsap/net/connect/ConnectErrors.js";
import { ConnectionEvent } from "../com/valsap/net/connect/client/ConnectionEvent.js";
import { InternetExceptionAlert } from "../com/valsap/utils/InternetExceptionAlert.js";
import { UserEvent } from "../collections/user/UserEvent.js";
export class MainConnection extends ConnectionManager {
  constructor() {
    if (MainConnection._instance) {
      throw new Error("Main connection is singleton");
    }
    super();
  }
  static get instance() {
    if (!this._instance) {
      this._instance = new MainConnection();
      Actions.init();
    }
    return this._instance;
  }
  async connectMain() {
    this.stop(ConnectCodes.MANUAL, true);
    this.init(MainConnection.makeUrl(Config.server), Config.port, Config.PING_TIME, Config.PING_DELAY);
    let dataItem = SocProvider.data.data[SocProvider.uid];
    let authData = await SocProvider.instance.getAuthData();
    this.start(ProcessManager.user.uid, ActionMode.USER_INIT, {
      uid: ProcessManager.user.uid,
      name: !SocProvider.instance.isLocal ? dataItem.name : "local user",
      authData: authData,
      soc_uid: SocProvider.uid,
      ref: SocProvider.instance.ref,
      platform: SocProvider.instance.platform.key,
      merge: SocProvider.instance.mergeData,
      ver: Config.configVersion,
      reg: !ProcessManager.user.isInit,
    });
  }
  connectGS(data) {
    this.stop(ConnectCodes.MANUAL, true);
    this.init(MainConnection.makeUrl(data.link), data.port, Config.PING_TIME, Config.PING_DELAY);
    this.start(ProcessManager.user.uid, ActionMode.GS_USER_INIT, {
      uid: ProcessManager.user.uid,
      gid: data.gid,
      ver: Config.configVersion,
      key: data.key,
    });
  }
  async reconnect() {
    if (this.isExpired()) {
      InternetExceptionAlert.show();
      return;
    }
    if (ProcessManager.instance.gameMode.equals(GameMode.GAME)) {
      super.reconnect(ActionMode.GS_USER_INIT, {
        uid: ProcessManager.user.uid,
        gid: ProcessManager.game.id,
        ver: Config.configVersion,
        key: ProcessManager.game.key,
        from: ProcessManager.game.currentActionId ? ProcessManager.game.currentActionId + 1 : 0,
      });
    } else {
      let dataItem = SocProvider.data.data[SocProvider.uid];
      let authData = await SocProvider.instance.getAuthData();
      super.reconnect(ActionMode.USER_INIT, {
        uid: ProcessManager.user.uid,
        soc_uid: SocProvider.uid,
        name: !SocProvider.instance.isLocal ? dataItem.name : "local user",
        authData: authData,
        ver: Config.configVersion,
        platform: SocProvider.instance.platform.key,
        reg: !ProcessManager.user.isInit,
      });
    }
  }
  connected() {
    super.connected();
    ReconnectAnim.instance.hide();
    this.connection.addListener(ConnectionEvent.SLOW, this.block.bind(this));
    this.connection.addListener(ConnectionEvent.HEARTBEAT, ReconnectAnim.instance.hide.bind(ReconnectAnim.instance));
    this.connection.addListener(ConnectionEvent.ERROR, this.block.bind(this));
  }
  block() {
    ReconnectAnim.instance.show();
    this.stop(ConnectCodes.CODE_100);
  }
  disconnected(unnamed) {
    super.disconnected(unnamed);
    Logger.warn("Connection closed! Reason:", unnamed);
    if (ProcessManager.instance.gameMode.equals(GameMode.WAITING)) {
      ProcessManager.instance.gamePreparing.cancel();
    }
    NotifyManager.instance.hideAll();
    ScreenLocker.instance.hide();
    ReconnectAnim.instance.hide();
    if (!ProcessManager.instance.isActive && PIXI.utils.isMobile.any) {
      this.attempt = Infinity;
      return;
    }
    let localeItem;
    switch (unnamed) {
      case ConnectCodes.MANUAL:
        return;
      case ConnectErrors.CODE_7:
        localeItem = Locale.getByKey(LocaleMap.CONNECTION_CLOSE_2);
        break;
      case ConnectErrors.CODE_1:
        localeItem = Locale.getByKey(LocaleMap.CONNECTION_CLOSE_1);
        break;
      case ConnectErrors.CODE_6:
      case ConnectCodes.CODE_KILLING:
      case ConnectCodes.CODE_KILLING_GS:
        ProcessManager.setMode(GameMode.SERVICE_WORK).catch((error) => {
          Logger.warn(error);
        });
        setTimeout(ProcessManager.onReload, 30000);
        return;
      case ConnectErrors.CODE_5:
      case ConnectErrors.CODE_4:
      case ConnectErrors.CODE_3:
      case ConnectErrors.CODE_2:
      case ConnectErrors.CODE_0:
      case ConnectCodes.CODE_100:
      case ConnectCodes.SYSTEM_1000:
      case ConnectCodes.SYSTEM_1001:
      case ConnectCodes.SYSTEM_1006:
      case ConnectCodes.SYSTEM_1013:
        if (this.attempt >= Config.GAME_RECONNECT_ATTEMT) {
          localeItem = sprintf.sprintf(Locale.getByKey(LocaleMap.CONNECTION_CLOSE_3), unnamed);
          break;
        } else {
          ReconnectAnim.instance.show();
          this.reconnect().catch((error2) => {
            Logger.warn("Reconnect error:", error2);
          });
          return;
        }
      case ConnectCodes.CODE_OLD_CONFIG:
        if (ProcessManager.instance.gameMode.equals(GameMode.UNDEFINED)) {
          ProcessManager.onReload();
          return;
        } else {
          localeItem = Locale.getByKey(LocaleMap.CONNECTION_CLOSE_4);
        }
        break;
      case ConnectCodes.CODE_200:
        ProcessManager.instance.cancelGame().catch((error3) => {
          Logger.warn("Cancel game error:", error3);
        });
        return;
      default:
        localeItem = Locale.getByKey(LocaleMap.CONNECTION_CLOSE_0);
        break;
    }
    if (ProcessManager.instance.gameMode.equals(GameMode.UNDEFINED)) {
      ProcessManager.user.emit(UserEvent.INIT_ERROR, localeItem);
    } else {
      PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
        title: Locale.getByKey(LocaleMap.WARNING),
        message: sprintf.sprintf(localeItem, unnamed),
        button: Locale.getByKey(LocaleMap.RECONNECT_BUTTON),
        onCancel: ProcessManager.onReload,
        onConfirm: ProcessManager.onReload,
      });
    }
  }
  static makeUrl(unnamed) {
    if (PIXI.utils.isMobile.any) {
      return "wss://" + unnamed;
    } else {
      return (window.location.protocol == "https:" ? "wss" : "ws") + "://" + unnamed;
    }
  }
  isExpired() {
    return this.attempt >= MainConnection.GAME_RECONNECT_ATTEMPT;
  }
  static GAME_RECONNECT_ATTEMPT = 3;
}
