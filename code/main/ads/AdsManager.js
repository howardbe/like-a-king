import { AppData } from "../../collections/appData/AppData.js";
import { LocalStorage } from "../../com/valsap/utils/LocalStorage.js";
import { ScreenLocker } from "../../gui/assets/ScreenLocker.js";
import { GlobalTimer } from "../time/GlobalTimer.js";
import { PopupsManager } from "../../gui/popups/PopupsManager.js";
import { MessagePopup } from "../../gui/popups/templates/MessagePopup.js";
import { PopupMode } from "../../gui/popups/PopupMode.js";
import { Locale } from "../../collections/locale/Locale.js";
import { LocaleMap } from "../../collections/locale/LocaleMap.js";
import { ProcessManager } from "../ProcessManager.js";
import { LaunchMonitor } from "../../com/valsap/utils/LaunchMonitor.js";
import { SocProvider } from "../../com/valsap/soc/SocProvider.js";
import { Analytics } from "../Analytics.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class AdsManager extends EventEmitter {
  constructor() {
    super();
    if (AdsManager.instance) {
      throw new Error("AdsManager is singleton");
    }
  }
  init() {
    this.config = AppData.instance.adsConfig;
    initAdManager(SocProvider.platform.prefix + SocProvider.id);
    this.story = [];
    let e = LocalStorage.get(AdsManager.STORE_KEY, true);
    let list = e && e.list ? e.list : [];
    for (let listItem of list) {
      this.story.push(new AdStory(listItem));
    }
    if (this.config.rewardedActive) {
      window.addEventListener("rewardedVideoLoaded", this.onRewardedAdLoaded.bind(this));
      window.addEventListener("rewardedVideoDisplayStart", this.onRewardedAdOpened.bind(this));
    }
    if (this.config.interstitialActive) {
      window.addEventListener("interstitialVideoLoaded", this.onInterstitialAdLoaded.bind(this));
      window.addEventListener("interstitialVideoDisplayStart", this.onInterstitialAdLoaded.bind(this));
    }
    this.isInit = true;
  }
  addToStory(e, t, resultStatusWatched) {
    this.story.push(
      new AdStory({
        adType: e,
        placement: t,
        time: GlobalTimer.sTime,
        status: resultStatusWatched,
      }),
    );
    LocalStorage.add(
      AdsManager.STORE_KEY,
      {
        list: this.story,
      },
      true,
    );
  }
  cleanStory() {
    let storyItem;
    let sTime = GlobalTimer.sTime;
    let count = 0;
    this.interstitialStoryAble = true;
    const value = 3600000;
    let value2;
    for (let lastIndex = this.story.length - 1; lastIndex >= 0; lastIndex--) {
      storyItem = this.story[lastIndex];
      value2 = sTime - storyItem.time;
      if (storyItem.adType == AdsManager.REWARDED) {
        if (value2 > value) {
          this.story.splice(lastIndex, 1);
        } else if (
          storyItem.status == AdsManager.RESULT_STATUS_WATCHED ||
          storyItem.status == AdsManager.RESULT_STATUS_CLICKED
        ) {
          count++;
        }
      }
      if (
        storyItem.adType == AdsManager.INTERSTITIAL &&
        value2 < this.config.interstitialDelay &&
        (storyItem.status == AdsManager.RESULT_STATUS_WATCHED || storyItem.status == AdsManager.RESULT_STATUS_CLICKED)
      ) {
        this.interstitialStoryAble = false;
      }
      if (value2 > value) {
        this.story.splice(lastIndex, 1);
      }
    }
    this.rewardedStoryAble = count < this.config.rewardedLimit;
  }
  static hasRewarded(e) {
    this.instance.hasRewarded(e);
  }
  hasRewarded(callback) {
    if (this.config.rewardedActive) {
      this.cleanStory();
      if (this.rewardedStoryAble) {
        hasRewardedVideo(callback);
      } else {
        callback(false);
      }
    } else {
      callback(false);
    }
  }
  static showRewarded(e, t, i) {
    this.instance.showRewarded(e, t, i);
  }
  showRewarded(e, callback, i) {
    if (this.config.rewardedActive) {
      Analytics.trackAdStart(e, "rewarded");
      this.lockScreen();
      showRewardedVideo(e, (i) => {
        let resultStatusWatched;
        this.unlockScreen();
        switch (i) {
          case "rewardAdDone":
            resultStatusWatched = AdsManager.RESULT_STATUS_WATCHED;
            callback(true);
            Analytics.trackAdComplete(e, true, "rewarded");
            break;
          case "rewardAdClicked":
            resultStatusWatched = AdsManager.RESULT_STATUS_CLICKED;
            callback(true);
            Analytics.trackAdComplete(e, true, "rewarded");
            break;
          case "rewardAdFailed":
            resultStatusWatched = AdsManager.RESULT_STATUS_FAILED;
            AdsManager.showMessage(Locale.getByKey(LocaleMap.AD_REGISTER_ERROR), callback, false);
            Analytics.trackAdComplete(e, false, "rewarded");
            break;
          case "rewardAdEnded":
            resultStatusWatched = AdsManager.RESULT_STATUS_CANCELLED;
            callback(false);
            Analytics.trackAdComplete(e, false, "rewarded");
        }
        this.addToStory(AdsManager.REWARDED, e, resultStatusWatched);
      });
    } else {
      callback(false);
    }
  }
  static hasInterstitial(e) {
    this.instance.hasInterstitial(e);
  }
  hasInterstitial(callback) {
    if (this.config.interstitialActive) {
      this.cleanStory();
      if (this.interstitialStoryAble) {
        hasInterstitialVideo(callback);
      } else {
        callback(false);
      }
    } else {
      callback(false);
    }
  }
  static showInterstitial(e, callback, i) {
    this.instance.hasInterstitial((i) => {
      if (i) {
        try {
          this.instance.showInterstitial(e, callback);
        } catch (error) {
          callback(false);
          Logger.warn("Error show interstitial ads:", error);
        }
      } else {
        callback(false);
      }
    });
  }
  showInterstitial(e, callback, s) {
    if (this.config.interstitialActive) {
      if (ProcessManager.user.level < AppData.instance.adsConfig.interstitialMinLevel) {
        callback(false);
      } else {
        this.lockScreen();
        Analytics.trackAdStart(e, "interstitial");
        showInterstitialVideo(e, (i) => {
          let resultStatusWatched;
          this.unlockScreen();
          switch (i) {
            case "interstitialAdEnded":
            case "interstitialAdDone":
              resultStatusWatched = AdsManager.RESULT_STATUS_WATCHED;
              callback(true);
              Analytics.trackAdComplete(e, true, "interstitial");
              break;
            case "interstitialAdClicked":
              resultStatusWatched = AdsManager.RESULT_STATUS_CLICKED;
              callback(true);
              Analytics.trackAdComplete(e, true, "interstitial");
              break;
            case "interstitialAdFailed":
              resultStatusWatched = AdsManager.RESULT_STATUS_FAILED;
              Analytics.trackAdComplete(e, false, "interstitial");
              callback(false);
          }
          this.addToStory(AdsManager.INTERSTITIAL, e, resultStatusWatched);
        });
      }
    } else {
      callback(false);
    }
  }
  onRewardedAdLoaded() {
    this.emit(AdsManager.REWARDED_AD_LOADED);
  }
  onRewardedAdOpened() {
    this.emit(AdsManager.REWARDED_AD_OPENED);
  }
  onInterstitialAdLoaded() {
    this.emit(AdsManager.INTERSTITIAL_AD_LOADED);
  }
  onInterstitialAdOpened() {
    this.emit(AdsManager.INTERSTITIAL_AD_OPENED);
  }
  static showMessage(localeItem, callback, i) {
    if (SocProvider.platform.key != "poki") {
      PopupsManager.add(MessagePopup, PopupMode.POPUP, {
        message: localeItem,
        onConfirm: () => {
          callback(i);
        },
        onCancel: () => {
          callback(i);
        },
      });
    }
  }
  lockScreen() {
    this._locked = true;
    ScreenLocker.show();
    ProcessManager.instance.deactivate();
  }
  unlockScreen() {
    this._locked = false;
    ScreenLocker.hide();
    if (LaunchMonitor.instance.isOpen) {
      ProcessManager.instance.activate();
    }
  }
  get locked() {
    return this._locked;
  }
  static REWARDED_AD_LOADED = "rewardedVideoLoaded";
  static REWARDED_AD_OPENED = "rewardedVideoOpened";
  static INTERSTITIAL_AD_LOADED = "interstitialVideoLoaded";
  static INTERSTITIAL_AD_OPENED = "interstitialVideoOpened";
  static REWARDED = "rewarded";
  static INTERSTITIAL = "interstitial";
  static RESULT_STATUS_WATCHED = "watched";
  static RESULT_STATUS_FAILED = "failed";
  static RESULT_STATUS_CANCELLED = "canceled";
  static RESULT_STATUS_CLICKED = "clicked";
  static STORE_KEY = "ads_story";
  static instance = new AdsManager();
}
export class AdStory {
  constructor(e) {
    this.adType = e.adType;
    this.placement = e.placement;
    this.time = e.time;
    this.status = e.status;
  }
}
