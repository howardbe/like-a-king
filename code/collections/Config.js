import { SocProvider } from "../com/valsap/soc/SocProvider.js";
import * as sprintf from "sprintf";
import { Logger } from "../com/valsap/utils/Logger.js";
import { AppScene } from "../main/scene/AppScene.js";
export class Config {
  static async init(baseConfig) {
    this.baseConfig = baseConfig;
    this.server = baseConfig.server;
    this.port = baseConfig.port;
    this.partLoad = baseConfig.partLoad;
    this.srcURL = baseConfig.srcURL;
    this.sndURL = baseConfig.sndURL;
    this.cnfURL = baseConfig.cnfURL;
    this.androidVer = baseConfig.androidVersion;
    this.logins = baseConfig.logins ? baseConfig.logins : undefined;
  }
  static modifyURLs(list, cnfURL = "") {
    let a;
    for (let index = 0; index < list.length; index++) {
      a = list[index];
      if (a.srcurl) {
        a.url = cnfURL + sprintf.sprintf(a.srcurl, AppScene.getSizeKey());
      } else if (a.plurl) {
        a.url = cnfURL + sprintf.sprintf(a.plurl, SocProvider.platform.prefix);
      } else if (a.url) {
        a.url = cnfURL + a.url;
      } else {
        list[index] = cnfURL + list[index];
      }
    }
  }
  static isActualVersion() {
    if (!this.currentAndroidVer || !this.androidVer) {
      return true;
    }
    try {
      const value = 3;
      let list = this.androidVer.split(".");
      let list2 = this.currentAndroidVer.split(".");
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
  static changeAdminMode() {
    Config.adminMode = !Config.adminMode;
  }
  static getVersion(e) {
    return getAppVersions(e);
  }
  static adminMode = false;
  static RATE_TROPHY = 150;
  static SET_NAME_TROPHY = 30;
  static LOGINS_LEVEL = 2;
  static GAME_RECONNECT_ATTEMT = 3;
  static PING_TIME_HEAD = 3000;
  static PING_DELAY_HEAD = 5000;
  static PING_TIME_GS = 1000;
  static PING_DELAY_GS = 2000;
  static USER_NAME_MIN = 4;
  static USER_NAME_MAX = 11;
  static USER_NAME_FILTER = "[^0-9a-zA-Zа-яА-Я._[]-]";
  static UID_FILTER = "[^0-9a-zA-Z-]";
  static CONFIG_LINKS = [
    {
      name: "conf_locale",
      url: "locale/locale.json",
    },
    {
      name: "conf_seasons",
      url: "seasons/seasons_conf.json",
    },
    {
      name: "conf_scenary",
      url: "scenary/scenary_conf.json",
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
      name: "conf_offers",
      url: "offers/offers_conf.json",
    },
    {
      name: "conf_emoji",
      url: "emoji/emoji_conf.json",
    },
    {
      name: "conf_kings",
      url: "races/kings_conf.json",
    },
  ];
  static CSS_LINK = "css/";
  static secret = "94a7d7cd21b1541fdb4a432ac036c71a";
  static configVer = Config.getVersion("cnf");
  static sourceVer = Config.getVersion("src");
  static currentAndroidVer = Config.getVersion("and");
}
