import { Config } from "../Config.js";
import { Locale } from "../locale/Locale.js";
export class AppData {
  constructor() {
    if (AppData.instance) {
      throw new Error("AppData is singleton");
    }
  }
  async init() {
    let appdata = Config.baseConfig.appdata;
    this._adsConfig = new AdsConfig(appdata.ads);
  }
  get adsConfig() {
    return this._adsConfig;
  }
  static instance = new AppData();
}
export class AdsConfig {
  constructor(ads) {
    this.interstitialActive = ads.interstitialActive;
    this.interstitialMinLevel = ads.interstitialMinLevel;
    this.interstitialMaxLevel = ads.interstitialMaxLevel;
    this.interstitialDelay = ads.interstitialDelay;
    this.rewardedActive = ads.rewardedActive;
    this.rewardedLimit = ads.rewardedLimit;
    let ad2 = ads[PIXI.utils.isMobile.any ? "mobile" : "desktop"];
    if (ad2) {
      this.addOptionalConf(ad2);
      if (ad2[Locale.instance.userLang]) {
        this.addOptionalConf(ad2[Locale.instance.userLang]);
      }
    }
  }
  addOptionalConf(e) {
    for (let t in e) {
      if (this.hasOwnProperty(t)) {
        this[t] = e[t];
      }
    }
  }
  isInterstitialLevelAble(e) {
    return e >= this.interstitialMinLevel && e < this.interstitialMaxLevel;
  }
}
