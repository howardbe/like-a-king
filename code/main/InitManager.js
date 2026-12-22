import { StaticStore, LoaderEvent } from "../com/valsap/net/sources/StaticStore.js";
import { Textures } from "../collections/textures/Textures.js";
import { Locale } from "../collections/locale/Locale.js";
import { ProcessManager } from "./ProcessManager.js";
import { Logger } from "../com/valsap/utils/Logger.js";
import { Config } from "../collections/Config.js";
import { LocaleMap } from "../collections/locale/LocaleMap.js";
import { SocProvider } from "../com/valsap/soc/SocProvider.js";
import { SoundsCollection } from "../collections/sounds/SoundsCollection.js";
import { Collections } from "../collections/Collections.js";
import { LaunchMonitor } from "../com/valsap/utils/LaunchMonitor.js";
import { AppData } from "../collections/appData/AppData.js";
import { LocalStorage } from "../com/valsap/utils/LocalStorage.js";
import { LoaderLoginScreen } from "../gui/loader/LoaderLoginScreen.js";
import { AdsManager } from "./ads/AdsManager.js";
import { SoundManager, SoundMode } from "../sound/SoundManager.js";
import { TutorialManager } from "../tutorial/TutorialManager.js";
import { AppMode } from "./AppMode.js";
import { UserEvent } from "../collections/user/UserEvent.js";
import { GlobalTimer } from "./time/GlobalTimer.js";
import { UserData } from "../collections/user/UserData.js";
import { SavesManager } from "./SavesManager.js";
import { Analytics } from "./Analytics.js";
export class InitManager {
  onError(base, t, s) {
    StaticStore.instance.removeAllListeners();
    if (!base && Locale.instance.isInit) {
      base = Locale.getByKey(LocaleMap.INTERNET_ERROR);
    }
    this.screen.showAlert(base, t, s);
  }
  onProgress(percent) {
    this.percent = percent;
    this.screen.showPercent(percent);
  }
  async start(screen) {
    Logger.log("prepare application...");
    Analytics.trackLoading("01_start");
    this.screen = screen;
    this.onProgress(5);
    LaunchMonitor.instance.init();
    await this.login().catch((error) => {
      Logger.warn("error login to platform:", error);
      this.onError();
    });
  }
  async login() {
    Logger.log("login");
    Analytics.trackLoading("02_login");
    if (await SocProvider.login()) {
      this.onProgress(10);
      await SocProvider.save();
      LocalStorage.init(SocProvider.platform.key, SocProvider.id);
      await this.loadConfig().catch((error) => {
        Logger.warn("error config loading:", error);
        this.onError();
      });
    } else {
      await SocProvider.logout();
      Logger.warn("error login");
      this.onError();
    }
  }
  async loadConfig() {
    Logger.log("load config");
    Analytics.trackLoading("03_loadConfig");
    let list = Config.CONFIG_LINKS.concat();
    Config.modifyURLs(list, Config.cnfURL);
    await StaticStore.instance.init(Config.configVer);
    StaticStore.instance.addListener(LoaderEvent.ON_PROGRESS, this.onProgress, this);
    StaticStore.instance.addListener(LoaderEvent.ON_ERROR, this.onError, this);
    StaticStore.instance.addListener(LoaderEvent.ON_COMPLETE, this.configLoaded, this);
    await StaticStore.add(list, Config.configVer, true, 10, 15);
  }
  async configLoaded() {
    Logger.log("config loaded");
    Analytics.trackLoading("04_loadConfigComplete");
    StaticStore.instance.removeListener(LoaderEvent.ON_COMPLETE, this.configLoaded, this);
    this.loadLocale().catch((error) => {
      Logger.warn("error locale loading:", error);
      this.onError();
    });
  }
  async loadLocale() {
    Logger.log("load locale");
    Analytics.trackLoading("05_loadLocale");
    Locale.instance.initUserLang();
    StaticStore.instance.addListener(LoaderEvent.ON_COMPLETE, this.localeLoaded, this);
    await StaticStore.add(Locale.instance.getURLs(), Config.configVer, true, 15, 20);
  }
  async localeLoaded() {
    Logger.log("parse locale");
    Analytics.trackLoading("06_loadLocaleComplete");
    StaticStore.instance.removeListener(LoaderEvent.ON_COMPLETE, this.localeLoaded, this);
    await Locale.instance.init();
    this.screen.initDescriptions([
      Locale.getByKey(LocaleMap.LD_1),
      Locale.getByKey(LocaleMap.LD_2),
      Locale.getByKey(LocaleMap.LD_3),
      Locale.getByKey(LocaleMap.LD_4),
      Locale.getByKey(LocaleMap.LD_5),
      Locale.getByKey(LocaleMap.LD_6),
      Locale.getByKey(LocaleMap.LD_7),
      Locale.getByKey(LocaleMap.LD_8),
      Locale.getByKey(LocaleMap.LD_9),
      Locale.getByKey(LocaleMap.LD_10),
    ]);
    this.loadCards().catch((error) => {
      Logger.warn("error cards loading:", error);
      this.onError();
    });
  }
  async loadCards() {
    Logger.log("load cards");
    Analytics.trackLoading("07_loadCards");
    let config = StaticStore.getResource("conf_cards").data.config;
    config = config.concat();
    Config.modifyURLs(config, Config.cnfURL);
    StaticStore.instance.addListener(LoaderEvent.ON_COMPLETE, this.cardsLoaded, this);
    await StaticStore.add(config, Config.configVer, true, 20, 25);
  }
  async cardsLoaded() {
    Logger.log("cards loaded");
    Analytics.trackLoading("08_loadCardsComplete");
    StaticStore.instance.removeListener(LoaderEvent.ON_COMPLETE, this.cardsLoaded, this);
    this.loadResources().catch((error) => {
      Logger.warn("error resources loading:", error);
      this.onError();
    });
  }
  async loadResources() {
    let list;
    Logger.log("load resources");
    Analytics.trackLoading("09_loadResources");
    this.userData = await SavesManager.load();
    list = Config.partLoad
      ? this.userData
        ? Textures.getPack(1).concat(Textures.getPack(2)).concat(Textures.getInterfaces())
        : Textures.getPack(1).concat(Textures.getInterfaces())
      : Textures.getPack().concat(Textures.getInterfaces());
    StaticStore.instance.addListener(LoaderEvent.ON_COMPLETE, this.parseResources, this);
    await StaticStore.add(list, Config.sourceVer, false, 25, 100);
  }
  async parseResources() {
    Logger.log("parse resources");
    Analytics.trackLoading("10_loadResourcesComplete");
    StaticStore.instance.removeListener(LoaderEvent.ON_COMPLETE, this.parseResources, this);
    StaticStore.instance.saveToCache();
    StaticStore.instance.removeAllListeners();
    StaticStore.instance.destroy();
    await Collections.instance
      .init()
      .then(() => {
        AppData.instance.init();
        this.checkSaves().catch((error) => {
          Logger.warn("error check saves:", error);
          this.onError();
        });
      })
      .catch((error2) => {
        Logger.warn("prepare collections error:", error2);
        this.onError();
      });
  }
  async checkSaves() {
    Logger.log("check saves");
    Analytics.trackLoading("11_checkSaves");
    await ProcessManager.instance.init().catch((error) => {
      Logger.warn("error init Process Manager:", error);
      this.onError();
    });
    if (SocProvider.platforms.length > 0 && !LocalStorage.get(InitManager.LOGIN_STORY_KEY, true)) {
      this.screen.hideInfo();
      this.loginScreen = new LoaderLoginScreen(this.connect.bind(this));
      this.loginScreen.show();
      return;
    }
    this.connect().catch((error2) => {
      Logger.warn("error init user:", error2);
      this.onError();
    });
  }
  async connect() {
    Logger.log("connect to server");
    Analytics.trackLoading("12_connect");
    LocalStorage.add(InitManager.LOGIN_STORY_KEY, {});
    if (this.loginScreen) {
      this.loginScreen.hide();
    }
    this.screen.showMessage(Locale.getByKey(LocaleMap.LOADER_CONNECT));
    await SoundManager.instance.init();
    await ProcessManager.instance.init();
    await ProcessManager.instance.activate();
    ProcessManager.user.addListener(UserEvent.INIT, this.init, this);
    ProcessManager.user.addListener(UserEvent.INIT_ERROR, this.onError, this);
    GlobalTimer.instance.init(Date.now());
    if (!this.userData) {
      this.userData = UserData.getEmpty(SocProvider.id, {
        platform: SocProvider.platform.key,
      });
    }
    await ProcessManager.user.init({
      user: this.userData,
    });
  }
  async init() {
    Logger.log("init application");
    Analytics.trackLoading("13_init");
    StaticStore.instance.destroy();
    this.screen.showMessage(Locale.getByKey(LocaleMap.LOADER_INIT));
    ProcessManager.user.removeListener(UserEvent.INIT, this.init, this);
    ProcessManager.user.removeListener(UserEvent.INIT_ERROR, this.onError, this);
    LaunchMonitor.instance.removeListener(LaunchMonitor.ACTIVATE, this.init, this);
    if (LaunchMonitor.instance.isOpen) {
      AdsManager.instance.init();
      StaticStore.instance.saveToCache();
      await ProcessManager.instance.appMenu.init();
      ProcessManager.instance.map.init("chapter_1");
      await StaticStore.add(
        Config.partLoad ? SoundsCollection.getPack(1).concat(Textures.getPack(2)) : SoundsCollection.getPack(),
        Config.sourceVer,
        false,
      );
      await TutorialManager.instance.init().catch((error) => {
        Logger.warn("init tutorial error:", error);
      });
      if (ProcessManager.instance.mode.equals(AppMode.UNDEFINED)) {
        await ProcessManager.setMode(AppMode.MENU_BATTLE).catch((error2) => {
          Logger.warn(error2);
        });
        SoundManager.playSound(["music_mainMenu1"], SoundMode.MUSIC, true);
      }
      this.screen.destroy();
      delete this.screen;
      Analytics.trackLoading("14_enter");
    } else {
      LaunchMonitor.instance.addListener(LaunchMonitor.ACTIVATE, this.init, this);
    }
  }
  static LOGIN_STORY_KEY = "login_story";
}
