import { GlobalScene } from "./scene/GlobalScene.js";
import { StaticStore, LoaderEvent } from "../com/valsap/net/sources/StaticStore.js";
import { Textures } from "../collections/textures/Textures.js";
import { Locale } from "../collections/locale/Locale.js";
import { Fonts } from "../collections/fonts/Fonts.js";
import { LoaderScreen } from "../gui/loader/LoaderScreen.js";
import { ProcessManager } from "./ProcessManager.js";
import { UserEvent } from "../collections/user/UserEvent.js";
import { Logger } from "../com/valsap/utils/Logger.js";
import { GameMode } from "./GameMode.js";
import { Config } from "../collections/Config.js";
import { LocaleMap } from "../collections/locale/LocaleMap.js";
import { SocProvider } from "../soc/SocProvider.js";
import { SoundsCollection } from "../collections/sounds/SoundsCollection.js";
import { SoundManager, SoundMode } from "../sound/SoundManager.js";
import { Collections } from "../collections/Collections.js";
import { MainConnection } from "../connect/MainConnection.js";
import { TutorialManager } from "../tutorial/TutorialManager.js";
import { PopupsManager } from "../gui/popups/PopupsManager.js";
import { MessagePopup } from "../gui/popups/templates/MessagePopup.js";
import { PopupMode } from "../../../code/gui/popups/PopupMode.js";
import { PostLoader, PostLoaderPack } from "../gui/loader/PostLoader.js";
import { InternetExceptionAlert } from "../com/valsap/utils/InternetExceptionAlert.js";
import { LaunchMonitor } from "../com/valsap/utils/LaunchMonitor.js";
import { ExternalAnalytics } from "../com/valsap/analytics/ExternalAnalytics.js";
import { PushManager } from "./push/PushManager.js";
import { AppData } from "../collections/appData/AppData.js";
import { LocalStorage } from "../com/valsap/utils/LocalStorage.js";
import { SetNamePopup } from "../gui/popups/templates/setName/SetNamePopup.js";
export class InitManager {
  onError(unnamed, unnamed2, appPage) {
    if (this.screen) {
      if (!unnamed) {
        if (Locale.instance.isInit) {
          unnamed = Locale.getByKey(LocaleMap.INTERNET_ERROR);
        } else {
          InternetExceptionAlert.show();
          return;
        }
      }
      if (!unnamed2) {
        if (Locale.instance.isInit) {
          unnamed2 = Locale.getByKey(LocaleMap.LOADER_BTN);
        } else {
          unnamed2 = "OK";
        }
      }
      this.screen.showAlert(unnamed, unnamed2, appPage);
    } else {
      InternetExceptionAlert.show();
    }
  }
  async start() {
    Logger.log("Prepare application...");
    ExternalAnalytics.send("loading", {
      key: "init platform",
    });
    await Config.init();
    if (!Config.isVersionsLoaded()) {
      if (!PIXI.utils.isMobile.any) {
        this.onError();
      } else {
        this.getScreen().catch((error) => {
          Logger.warn("Get screen error", error);
          this.onError();
        });
      }
    } else {
      try {
        LaunchMonitor.instance.init();
        SocProvider.instance.connect(this.getScreen.bind(this));
      } catch (error2) {
        SocProvider.operator.sendLog("Error loading app 1: " + error2);
        this.onError();
      }
    }
  }
  async getScreen() {
    let unnamed = !Config.isVersionsLoaded() || !SocProvider.instance.isInit;
    Logger.log("Load screen data...");
    ExternalAnalytics.send("loading", {
      key: "loading 1",
    });
    Config.modifyURLs(Fonts.LINKS, Config.resourcesLink);
    Config.modifyURLs(Textures.LOADER, Config.resourcesLink);
    if (!unnamed) {
      if (PIXI.utils.isMobile.any) {
        ExternalAnalytics.send("platform", {
          key: SocProvider.instance.platform.key,
        });
      }
      LocalStorage.init(SocProvider.instance.platform.key, SocProvider.uid);
      Config.modifyURLs(Textures.MANIFEST_1, Config.resourcesLink);
      Config.modifyURLs(Textures.MANIFEST_2, Config.resourcesLink);
      Config.modifyURLs(SoundsCollection.MANIFEST_1, Config.resourcesLink);
      Config.modifyURLs(SoundsCollection.MANIFEST_2, Config.resourcesLink);
      Config.modifyURLs(SoundsCollection.MANIFEST_3, Config.resourcesLink);
      Config.modifyURLs(Config.CONFIG_LINKS, Config.configsURL);
      Config.modifyURLs([Config.LOCALE_CONF_LINK], Config.configsURL);
    }
    await StaticStore.instance.init(Config.configVersion);
    StaticStore.instance.addListener(LoaderEvent.ON_ERROR, this.onError, this);
    let list;
    if (!unnamed) {
      list = Textures.LOADER.concat(Fonts.LINKS).concat([Config.LOCALE_CONF_LINK]);
      StaticStore.instance.addListener(LoaderEvent.ON_COMPLETE, this.loadLocale, this);
    } else {
      list = Textures.LOADER.concat(Fonts.LINKS);
      StaticStore.instance.addListener(LoaderEvent.ON_COMPLETE, this.showInternetExtcepted, this);
    }
    await StaticStore.add(list, Config.staticVersion);
  }
  async makeScreen() {
    await GlobalScene.instance.init();
    this.screen = new LoaderScreen();
    await this.screen.show();
    this.screen.addListeners();
  }
  async showInternetExtcepted() {
    StaticStore.instance.removeListener(LoaderEvent.ON_ERROR, this.onError, this);
    StaticStore.instance.removeListener(LoaderEvent.ON_COMPLETE, this.showInternetExtcepted, this);
    await this.makeScreen().catch((error) => {
      InternetExceptionAlert.show(error);
    });
    this.onError(InternetExceptionAlert.getMessage());
  }
  async loadLocale() {
    Logger.log("Load locale...");
    ExternalAnalytics.send("loading", {
      key: "init screen",
    });
    StaticStore.instance.removeListener(LoaderEvent.ON_COMPLETE, this.loadLocale, this);
    await this.makeScreen().catch((error) => {
      SocProvider.operator.sendLog("Error making loader screen: " + error);
      InternetExceptionAlert.show(error);
    });
    Locale.instance.getLanguage();
    StaticStore.instance.addListener(LoaderEvent.ON_COMPLETE, this.getStatic, this);
    await StaticStore.add(Locale.instance.getURLs(), Config.configVersion, true, 0, 10);
  }
  async getStatic() {
    Logger.log("Load static...");
    ExternalAnalytics.send("loading", {
      key: "loading 2",
    });
    StaticStore.instance.removeListener(LoaderEvent.ON_COMPLETE, this.getStatic, this);
    await Locale.instance.init();
    if (!Config.isActualVersion()) {
      await this.showVersionDawnload();
      return;
    }
    this.screen.showDescription();
    let list = SoundsCollection.MANIFEST_1.concat(Textures.MANIFEST_1).concat(Textures.PLATFORM_ASSETS);
    StaticStore.instance.addListener(LoaderEvent.ON_COMPLETE, this.getConfig1, this);
    await StaticStore.add(list, Config.staticVersion, false, 10, 85);
  }
  async showVersionDawnload() {
    this.onError(Locale.getByKey(LocaleMap.GET_APP_VERSION_UPDATE), null, SocProvider.instance.appPage);
  }
  async getConfig1() {
    Logger.log("Load config part 2...");
    ExternalAnalytics.send("loading", {
      key: "loading 3",
    });
    StaticStore.instance.removeListener(LoaderEvent.ON_COMPLETE, this.getConfig1, this);
    StaticStore.instance.addListener(LoaderEvent.ON_COMPLETE, this.getConfig2, this);
    await StaticStore.add(Config.CONFIG_LINKS, Config.configVersion, true, 85, 90);
  }
  async getConfig2() {
    Logger.log("Load config part 1...");
    ExternalAnalytics.send("loading", {
      key: "loading 4",
    });
    StaticStore.instance.removeListener(LoaderEvent.ON_COMPLETE, this.getConfig2, this);
    let config = StaticStore.getResource("conf_cards").data.config;
    config = config.concat();
    Config.modifyURLs(config, Config.configsURL);
    StaticStore.instance.addListener(LoaderEvent.ON_COMPLETE, this.prepareCollections, this);
    await StaticStore.add(config, Config.configVersion, true, 90, 100);
  }
  async prepareCollections() {
    Logger.log("Prepare collections...");
    ExternalAnalytics.send("loading", {
      key: "loading 5",
    });
    StaticStore.instance.removeListener(LoaderEvent.ON_ERROR, this.onError, this);
    StaticStore.instance.removeListener(LoaderEvent.ON_COMPLETE, this.prepareCollections, this);
    await Collections.levels.init(StaticStore.getResource("conf_levels").data);
    await Collections.races.init(StaticStore.getResource("conf_races").data);
    await Collections.locations.init(StaticStore.getResource("conf_locations").data);
    await Collections.cardCategoryes.init(StaticStore.getResource("conf_cardCategory").data);
    await Collections.cards.init(StaticStore.getResource("conf_cards").data.config);
    await Collections.resources.init(StaticStore.getResource("conf_resources").data);
    await Collections.loots.init(StaticStore.getResource("conf_loots").data);
    await Collections.cups.init(StaticStore.getResource("conf_cups").data);
    await Collections.emoji.init(StaticStore.getResource("conf_emoji").data);
    await Collections.leagues.init(StaticStore.getResource("conf_leagues").data);
    await Collections.quests.init(StaticStore.getResource("conf_quests").data);
    await Collections.offers.init(StaticStore.getResource("conf_offers").data);
    await Collections.shares.init(StaticStore.getResource("conf_shares").data);
    await Collections.sales.init(StaticStore.getResource("conf_sales").data);
    await Collections.loyalty.init(StaticStore.getResource("conf_loyalty").data);
    await AppData.instance.init().catch((error) => {
      Logger.warn("Init app data error:", error);
    });
    this.loadPlatformData();
    PostLoader.instance.load(PostLoaderPack.SOUND_PACK).catch((error2) => {
      Logger.warn("Post loader start error:", error2);
    });
  }
  loadPlatformData() {
    Logger.log("Load platform data...");
    ExternalAnalytics.send("loading", {
      key: "loading 6",
    });
    try {
      this.screen.showMessage(Locale.getByKey(LocaleMap.LOADER_CONNECT));
      this.screen.removeListeners();
      if (!SocProvider.instance.isLocal) {
        SocProvider.instance.prepare(
          {
            prices: Collections.offers.getAll(),
          },
          this.connect.bind(this),
          this.onError.bind(this),
        );
      } else {
        this.connect().catch((error) => {
          Logger.warn("Error connect method:", error);
          this.onError();
        });
      }
    } catch (error2) {
      Logger.warn("Error load platform data method:", error2);
      this.onError();
    }
  }
  async connect() {
    if (!SocProvider.data.isInit) {
      Logger.warn("Init user data error!");
      this.onError();
      return;
    }
    Logger.log("Connect to server...");
    ExternalAnalytics.send("loading", {
      key: "connect",
    });
    await SoundManager.instance.init();
    await ProcessManager.instance.init();
    await ProcessManager.instance.activate();
    ProcessManager.user.addListener(UserEvent.INIT, this.init, this);
    ProcessManager.user.addListener(UserEvent.INIT_ERROR, this.onError, this);
    await MainConnection.instance.connectMain();
  }
  async init() {
    Logger.log("Init application...");
    this.screen.showMessage(Locale.getByKey(LocaleMap.LOADER_INIT));
    ExternalAnalytics.send("loading", {
      key: "connect success",
    });
    ProcessManager.user.removeListener(UserEvent.INIT, this.init, this);
    ProcessManager.user.removeListener(UserEvent.INIT_ERROR, this.onError, this);
    LaunchMonitor.instance.removeListener(LaunchMonitor.ACTIVATE, this.init, this);
    if (!LaunchMonitor.instance.isOpen) {
      LaunchMonitor.instance.addListener(LaunchMonitor.ACTIVATE, this.init, this);
      return;
    }
    SoundManager.playSound(["music_mainMenu1"], SoundMode.MUSIC, true);
    StaticStore.instance.saveToCache();
    await ProcessManager.instance.appMenu.init();
    await ProcessManager.instance.map.init();
    await TutorialManager.instance.init().catch((error) => {
      Logger.warn("Init tutorial error:", error);
    });
    if (ProcessManager.instance.gameMode.equals(GameMode.UNDEFINED)) {
      await ProcessManager.setMode(GameMode.MENU_BATTLE).catch((error2) => {
        Logger.warn(error2);
      });
    }
    this.screen.hide();
    delete this.screen;
    PushManager.reload();
    if (ProcessManager.user.banned) {
      PopupsManager.addPopup(MessagePopup, PopupMode.QUEUE_PUSH, {
        title: Locale.getByKey(LocaleMap.WARNING),
        message: Locale.getByKey(LocaleMap.BAN_CUPS),
      });
    }
    SetNamePopup.show();
  }
}
