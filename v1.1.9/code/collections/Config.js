import { SocProvider } from "../soc/SocProvider.js";
import * as sprintf from "sprintf";
import { Logger } from "../com/valsap/utils/Logger.js";
export class Config {
  static init() {
    return new Promise((resolve) => {
      getConfig((baseConfig) => {
        this.baseConfig = baseConfig;
        Config.configsURL = baseConfig.config;
        Config.server = baseConfig.srv;
        Config.port = baseConfig.port;
        Config.pingTime = baseConfig.port;
        Config.closedAnounces = baseConfig.closedAnounces;
        Config.currentAndroidVersion = baseConfig.androidVersion;
        Config.resourcesLink = baseConfig.resLink ? baseConfig.resLink : "";
        Config.logins = baseConfig.logins ? baseConfig.logins : undefined;
        resolve();
      });
    });
  }
  static modifyURLs(list, resourcesLink = "") {
    let unnamed;
    for (let index = 0; index < list.length; index++) {
      unnamed = list[index];
      if (unnamed.plurl) {
        unnamed.url = resourcesLink + sprintf.sprintf(unnamed.plurl, SocProvider.instance.platform.prefix);
      } else if (unnamed.url) {
        unnamed.url = resourcesLink + unnamed.url;
      } else {
        list[index] = resourcesLink + list[index];
      }
    }
  }
  static isVersionsLoaded() {
    return !!this.staticVersion && !!this.configVersion;
  }
  static isActualVersion() {
    if (!this.actualAndroidVersion || !this.currentAndroidVersion) {
      return true;
    }
    try {
      const value = 3;
      let list = this.currentAndroidVersion.split(".");
      let list2 = this.actualAndroidVersion.split(".");
      if (list.length != value || list2.length != value) {
        return true;
      }
      for (let index = 0; index < list2.length; index++) {
        if (Number.parseInt(list[index]) < Number.parseInt(list2[index])) {
          return false;
        }
      }
    } catch (error) {
      Logger.warn("Error check mobile version:", error);
    }
    return true;
  }
  static RATE_TROPHY = 150;
  static SET_NAME_TROPHY = 30;
  static SHOP_LEVEL = 2;
  static LOGINS_LEVEL = 2;
  static GAME_RECONNECT_ATTEMT = 3;
  static PING_TIME = 3000;
  static PING_DELAY = 3000;
  static USER_NAME_MIN = 4;
  static USER_NAME_MAX = 11;
  static USER_NAME_FILTER = "[^0-9a-zA-Zа-яА-Я._[]-]";
  static UID_FILTER = "[^0-9a-zA-Z-]";
  static configsURL = "../conf/";
  static staticVersion = window["lak-s"];
  static configVersion = window["lak-v"];
  static actualAndroidVersion = window["lak-android-version"];
  static LOCALE_CONF_LINK = {
    name: "conf_locale",
    url: "locale/locale.json",
  };
  static CONFIG_LINKS = [
    {
      name: "conf_loyalty",
      url: "loyalty/loyalty_conf.json",
    },
    {
      name: "conf_levels",
      url: "levels/levels_conf.json",
    },
    {
      name: "conf_races",
      url: "races/races_conf.json",
    },
    {
      name: "conf_locations",
      url: "locations/locations_conf.json",
    },
    {
      name: "conf_resources",
      url: "resources/resources_conf.json",
    },
    {
      name: "conf_cards",
      url: "cards/cards_conf.json",
    },
    {
      name: "conf_cardCategory",
      url: "cards/categories_conf.json",
    },
    {
      name: "conf_loots",
      url: "loots/loots_conf.json",
    },
    {
      name: "conf_quests",
      url: "quests/quests_conf.json",
    },
    {
      name: "conf_cups",
      url: "cups/cups_conf.json",
    },
    {
      name: "conf_leagues",
      url: "leagues/leagues_conf.json",
    },
    {
      name: "conf_offers",
      url: "offers/offers_conf.json",
    },
    {
      name: "conf_sales",
      plurl: "offers/sales/%s/sales_conf.json",
    },
    {
      name: "conf_shares",
      plurl: "shares/%s/shares_conf.json",
    },
    {
      name: "conf_emoji",
      url: "emoji/emoji_conf.json",
    },
    {
      name: "app_data",
      url: "appdata.json",
    },
  ];
  static CSS_LINK = "css/";
  static secret = "94a7d7cd21b1541fdb4a432ac036c71a";
}
