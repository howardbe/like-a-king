import { LocaleMap } from "./LocaleMap.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
import { StaticStore } from "../../com/valsap/net/sources/StaticStore.js";
import { LocalStorage } from "../../com/valsap/utils/LocalStorage.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { Config } from "../Config.js";
import * as sprintf from "sprintf";
import { MathUtils } from "../../com/valsap/utils/MathUtils.js";
import { SocProvider } from "../../com/valsap/soc/SocProvider.js";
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
    this._instance ||= new Locale();
    return this._instance;
  }
  async init() {
    if (this.collection) {
      Logger.warn("Locale module initialising error!");
    } else {
      this.isInit = true;
      this.collection = [];
      for (let index = 0; index < Locale.LINKS.length; index++) {
        for (let dataItem of StaticStore.getResource(Locale.LINKS[index]).data) {
          if (dataItem[this.userLang]) {
            this.collection[dataItem.KEY] = dataItem[this.userLang];
          } else {
            this.collection[dataItem.KEY] = dataItem.VALUE;
          }
        }
      }
      if (SocProvider.isLocal) {
        for (let listItem of LocaleMap.list) {
          if (!this.collection[listItem]) {
            Logger.log("Locale value have not used:", listItem);
          }
        }
      }
      Logger.log("Locale initialisation is completed.");
    }
  }
  static getByKey(key2) {
    if (!key2) {
      return "NO_LOCALE";
    }
    let key = typeof key2 == "string" ? key2 : key2.key;
    if (Locale.instance.collection.hasOwnProperty(key)) {
      return Locale.instance.collection[key];
    } else {
      if (typeof key2 == "string") {
        Logger.log("Locale is not found by key:" + key);
      }
      return "NO LOCALE";
    }
  }
  static getTimeRelativeStr(e) {
    switch (true) {
      case e < 60:
        return Locale.getByKey(LocaleMap.TIME_RELATIVE_MOMENT);
      case e < 120:
        return Locale.getByKey(LocaleMap.TIME_RELATIVE_MINUTE_AGO);
      case e < 3600:
        return sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_RELATIVE_FEW_MINUTE_AGO), Math.floor(e / 60));
      case e < 7200:
        return Locale.getByKey(LocaleMap.TIME_RELATIVE_HOUR_AGO);
      case e < 86400:
        return sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_RELATIVE_FEW_HOURS_AGO), Math.floor(e / 3600));
      case e < 172800:
        return Locale.getByKey(LocaleMap.TIME_RELATIVE_YESTERDAY);
      default:
        return sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_RELATIVE_DAYS_AGO), Math.floor(e / 86400));
    }
  }
  static getTimeStr(e, t = true, s = true, a = true, n = true, r = true, o = false, c = false, h = false) {
    if (e < 0) {
      return "(0___0)";
    }
    let u = t ? Math.floor(e / 60 / 60 / 24) : 0;
    let p = Math.floor(Math.floor(e / 60 / 60 / 24) / 7);
    let g = Math.floor(Math.floor(e / 60 / 60 / 24) / 30);
    let m = Math.floor(Math.floor(e / 60 / 60 / 24) / 365);
    e -= u * 60 * 60 * 24;
    let _ = Math.floor(e / 60 / 60);
    e -= _ * 60 * 60;
    let v = Math.floor(e / 60);
    e -= v * 60;
    let result = "";
    result = r
      ? (u ? sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_DAY), u.toString()) + " " : "") +
        (s && (u || _) ? sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_HOUR), _.toString()) + " " : "") +
        (a && ((s && _ && n) || v) ? sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_MINUTE), v.toString()) + " " : "") +
        (n ? sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_SECOND), e.toString()) : "")
      : h && m
        ? m > 1
          ? sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_YEARS), p.toString())
          : Locale.getByKey(LocaleMap.TIME_YEAR)
        : c && g
          ? g > 1
            ? sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_MONTHS), p.toString())
            : Locale.getByKey(LocaleMap.TIME_MONTH)
          : o && p
            ? p > 1
              ? sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_WEEKS), p.toString())
              : Locale.getByKey(LocaleMap.TIME_WEEK)
            : (u ? sprintf.sprintf(Locale.getByKey(LocaleMap.TIME_DAY), u.toString()) : "") +
              " " +
              (s ? (_ < 10 ? "0" : "") + _.toString() + ":" : "") +
              (a ? (v < 10 ? "0" : "") + v.toString() + ":" : "") +
              (n ? (e < 10 ? "0" : "") + e.toString() : "");
    return result;
  }
  static getNumerableMessage(e, localeItem, localeItem2, localeItem3, a = false, n = false) {
    let list = e.toString();
    let floatValue = Number.parseFloat(list[list.length - 1]);
    let result = "";
    result =
      floatValue == 1 ? localeItem : floatValue < 5 && (e < 5 || e > 15) && floatValue != 0 ? localeItem2 : localeItem3;
    if (a) {
      return result;
    } else {
      return sprintf.sprintf(result, MathUtils.nbrToStr(e), n);
    }
  }
  static getPrice(e, t = 1) {
    if (e.optional) {
      return e.optional;
    }
    let currency;
    currency = SocProvider.isLocal ? "USD" : e[SocProvider.currency] ? SocProvider.currency : "USD";
    let value = "CURRENCY_" + currency;
    return Locale.getNumerableMessage(
      e[currency] * t,
      Locale.getByKey(value + "_1"),
      Locale.getByKey(value + "_2"),
      Locale.getByKey(value + "_3"),
    );
  }
  static filterString(e) {
    e = e.toLowerCase();
    for (let filterItem of this._instance.filter) {
      if (e.search(filterItem) != -1) {
        return false;
      }
    }
    return true;
  }
  static parseName(list, list2) {
    let list3 = "";
    if (list.length) {
      list3 += list[0].toUpperCase();
    }
    if (list2.length) {
      list3 += list2[0].toUpperCase();
      let value = Config.USER_NAME_MAX - list3.length;
      list3 += list2.slice(1, list2.length > value ? value : list2.length);
    }
    return list3;
  }
  getURLs() {
    Config.modifyURLs(Locale.LINKS, Config.cnfURL);
    return Locale.LINKS;
  }
  getConfig() {
    return this.config;
  }
  getConfigByKey(userLang) {
    return this.config.languages[userLang];
  }
  initUserLang() {
    this.config = StaticStore.getResource("conf_locale").data;
    let e = LocalStorage.get("lang", false);
    let userLang = document.documentElement.lang ? document.documentElement.lang : this.config.default;
    if (e && this.config.languages[e.key]) {
      this.userLang = e.key;
    } else if (!this.userLang || !this.config.languages[this.userLang]) {
      if (userLang && this.config.languages[userLang]) {
        this.userLang = userLang;
      } else {
        this.userLang = this.config.default;
      }
    }
    Logger.log("Init lang", this.userLang);
    this.filter = this.config.filter;
    return this.userLang;
  }
  setLanguage(code) {
    LocalStorage.add(
      "lang",
      {
        key: code,
      },
      false,
    );
    ProcessManager.onReload();
  }
  static LINKS = [
    "locale/content.json",
    "locale/interfaces.json",
    "locale/offers.json",
    "locale/tutorial.json",
    "locale/currency.json",
  ];
}
