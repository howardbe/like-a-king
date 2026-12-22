import { LocaleMap } from "./LocaleMap.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
import { StaticStore } from "../../com/valsap/net/sources/StaticStore.js";
import { LocalStorage } from "../../com/valsap/utils/LocalStorage.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { Config } from "../Config.js";
import * as sprintf from "sprintf";
import { MathUtils } from "../../com/valsap/utils/MathUtils.js";
import { SocProvider } from "../../soc/SocProvider.js";
export class Locale {
  constructor() {
    if (Locale._instance) {
      throw new Error(this + " is duplicate");
    }
    this.userLang = getLanguage();
    if (!this.userLang) {
      Logger.warn("Unknown user language!");
    }
  }
  static get instance() {
    if (!this._instance) {
      this._instance = new Locale();
    }
    return this._instance;
  }
  async init() {
    if (this.collection) {
      Logger.warn("Locale module initialising error!");
      return;
    }
    this.isInit = true;
    this.collection = [];
    for (let index = 0; index < Locale.LINKS.length; index++) {
      for (let dataItem of StaticStore.getResource(Locale.LINKS[index]).data) {
        this.collection[dataItem.KEY] = dataItem.VALUE;
      }
    }
    if (SocProvider.instance.isLocal) {
      for (let listItem of LocaleMap.list) {
        if (!this.collection[listItem]) {
          Logger.warn("Locale value have not used:", listItem);
        }
      }
    }
    Logger.log("Locale initialisation is completed.");
  }
  static getByKey(key2) {
    if (!key2) {
      return "NO_LOCALE";
    }
    let key = typeof key2 == "string" ? key2 : key2.key;
    if (Locale.instance.collection.hasOwnProperty(key)) {
      return Locale.instance.collection[key];
    }
    if (typeof key2 == "string") {
      Logger.log("Locale is not found by key:" + key);
    }
    return "NO LOCALE";
  }
  static getTimeRelativeStr(unnamed) {
    switch (true) {
      case unnamed < 60:
        return Locale.getByKey(LocaleMap.TIME_RELATIVE_MOMENT);
      case unnamed < 120:
        return Locale.getByKey(LocaleMap.TIME_RELATIVE_MINUTE_AGO);
      case unnamed < 3600:
        return sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_RELATIVE_FEW_MINUTE_AGO), Math.floor(unnamed / 60));
      case unnamed < 7200:
        return Locale.getByKey(LocaleMap.TIME_RELATIVE_HOUR_AGO);
      case unnamed < 86400:
        return sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_RELATIVE_FEW_HOURS_AGO), Math.floor(unnamed / 3600));
      case unnamed < 172800:
        return Locale.getByKey(LocaleMap.TIME_RELATIVE_YESTERDAY);
      default:
        return sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_RELATIVE_DAYS_AGO), Math.floor(unnamed / 86400));
    }
  }
  static getTimeStr(unnamed, unnamed2 = true, unnamed3 = true, unnamed4 = true, unnamed5 = true, unnamed6 = true) {
    if (unnamed < 0) {
      return "(0___0)";
    }
    let unnamed7 = unnamed2 ? Math.floor(unnamed / 60 / 60 / 24) : 0;
    unnamed -= unnamed7 * 60 * 60 * 24;
    let unnamed8 = Math.floor(unnamed / 60 / 60);
    unnamed -= unnamed8 * 60 * 60;
    let unnamed9 = Math.floor(unnamed / 60);
    unnamed -= unnamed9 * 60;
    let result = "";
    if (unnamed6) {
      result =
        (unnamed7 ? sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_DAY), unnamed7.toString()) + " " : "") +
        (unnamed3 && (unnamed7 || unnamed8)
          ? sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_HOUR), unnamed8.toString()) + " "
          : "") +
        (unnamed4 && ((unnamed3 && unnamed8 && unnamed5) || unnamed9)
          ? sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_MINUTE), unnamed9.toString()) + " "
          : "") +
        (unnamed5 ? sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_SECOND), unnamed.toString()) : "");
    } else {
      result =
        (unnamed7 ? sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_DAY), unnamed7.toString()) : "") +
        " " +
        (unnamed3 ? (unnamed8 < 10 ? "0" : "") + unnamed8.toString() + ":" : "") +
        (unnamed4 ? (unnamed9 < 10 ? "0" : "") + unnamed9.toString() + ":" : "") +
        (unnamed5 ? (unnamed < 10 ? "0" : "") + unnamed.toString() : "");
    }
    return result;
  }
  static getNumerableMessage(resourceItem, localeItem, localeItem2, localeItem3, unnamed = false) {
    let list = resourceItem.toString();
    let floatValue = Number.parseFloat(list[list.length - 1]);
    let result = "";
    if (floatValue == 1) {
      result = localeItem;
    } else if (floatValue < 5 && (resourceItem < 5 || resourceItem > 15) && floatValue != 0) {
      result = localeItem2;
    } else {
      result = localeItem3;
    }
    if (unnamed) {
      return result;
    } else {
      return sprintf.sprintf(result, MathUtils.nbrToStr(resourceItem));
    }
  }
  static getPrice(unnamed) {
    const text = "VOTES";
    let currency;
    if (!SocProvider.instance.isLocal) {
      let dataItem = SocProvider.data.data[SocProvider.uid];
      currency = unnamed[dataItem.currency] ? dataItem.currency : text;
    } else {
      currency = text;
    }
    let value = "CURRENCY_" + currency;
    return Locale.getNumerableMessage(
      unnamed[currency],
      Locale.getByKey(value + "_1"),
      Locale.getByKey(value + "_2"),
      Locale.getByKey(value + "_3"),
    );
  }
  static filterString(value) {
    value = value.toLowerCase();
    for (let filterItem of this._instance.filter) {
      if (value.search(filterItem) != -1) {
        return false;
      }
    }
    return true;
  }
  static parseName(fName, lName) {
    let list = "";
    if (fName.length) {
      list += fName[0].toUpperCase();
    }
    if (lName.length) {
      list += lName[0].toUpperCase();
      let value = Config.USER_NAME_MAX - list.length;
      list += lName.slice(1, lName.length > value ? value : lName.length);
    }
    return list;
  }
  getURLs() {
    Config.modifyURLs(Locale.LINKS, Config.configsURL + "locale/" + this.userLang + "/");
    return Locale.LINKS;
  }
  getConfig() {
    return this.config;
  }
  getConfigByKey(userLang) {
    return this.config.languages[userLang];
  }
  getLanguage() {
    this.config = StaticStore.getResource("conf_locale").data;
    let unnamed = LocalStorage.get("lang");
    let userLang = document.documentElement.lang ? document.documentElement.lang : this.config.default;
    if (unnamed && this.config.languages[unnamed.key]) {
      this.userLang = unnamed.key;
    } else if (this.userLang && this.config.languages[this.userLang]) {
    } else if (userLang && this.config.languages[userLang]) {
      this.userLang = userLang;
    } else {
      this.userLang = this.config.default;
    }
    Logger.log("Init lang", this.userLang);
    this.filter = this.config.filter;
    return this.userLang;
  }
  setLanguage(code) {
    LocalStorage.add("lang", {
      key: code,
    });
    ProcessManager.onReload();
  }
  static LINKS = [
    "notifications.json",
    "leagues.json",
    "tutorial.json",
    "shares.json",
    "rangs.json",
    "locale_main.json",
    "interfaces.json",
    "descriptions.json",
    "prices.json",
    "../currency.json",
    "quests.json",
  ];
}
