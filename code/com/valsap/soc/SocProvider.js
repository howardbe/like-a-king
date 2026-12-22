import { SocData } from "./SocData.js";
import { SocOperator } from "./SocOperator.js";
import { SocReqQueue } from "./SocReqQueue.js";
import { SocPlatform } from "./SocPlatform.js";
import { SocEvent } from "./SocEvent.js";
import { Logger } from "../utils/Logger.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class SocProvider extends EventEmitter {
  constructor() {
    super();
    if (SocProvider._instance) {
      throw new Error("Social provider is singleton");
    }
    this._queue = new SocReqQueue();
    this._data = new SocData();
    this._operator = new SocOperator();
    this.loginData = {};
  }
  static get instance() {
    this._instance ||= new SocProvider();
    return this._instance;
  }
  static init(baseConfig) {
    this.instance._platforms = baseConfig.platforms.list;
    this.instance._defaultPlatform = baseConfig.platforms.default;
    this.operator.init(baseConfig.service);
    Logger.log("Soc: init. Default platform:", this.instance._defaultPlatform + ".", "Platform list:", this.platforms);
    return new Promise((resolve) => {
      this.operator.initNotifications(resolve);
    });
  }
  static login(key) {
    return new Promise((resolve) => {
      login(key, (e) => {
        if (!e) {
          Logger.log("Soc: connect platform error.");
          resolve(false);
          return;
        }
        this.instance.loginData[e.platform] = {
          platform: SocPlatform.getByKey(e.platform),
          clientId: e.id,
          appPage: e.appPage,
          communityURL: e.communityURL,
        };
        Logger.log("Soc: connect platform success.");
        resolve(true);
      });
    });
  }
  static logout(e) {
    return new Promise((resolve) => {
      logout(e, (e) => {
        if (!e) {
          Logger.log("Soc: logout error.");
          resolve(false);
          return;
        }
        Logger.log("Soc: login success.");
        resolve(true);
      });
    });
  }
  static async save(key) {
    if (!key) {
      key = getActivePlatform();
    }
    let promise = new Promise((resolve) => {
      if (!this.isSecure(key)) {
        Logger.log("Soc: save not secure login.");
        resolve(true);
        return;
      }
      save(key, (e) => {
        if (!e) {
          Logger.log("Soc: save login error.");
          resolve(false);
          return;
        }
        Logger.log("Soc: save login success.");
        resolve(true);
      });
    });
    let promise2 = await promise;
    if (promise2) {
      this.instance.current = key;
      await this.instance._queue.init();
      await this.instance._data.init();
      this.instance.emit(SocEvent.SWITCH_PLATFORM, key);
    }
    return promise2;
  }
  static getAuthData(e) {
    return new Promise((resolve) => {
      getAuthData(e, (e) => {
        resolve(e);
      });
    });
  }
  static callAnalytics(e, t) {
    try {
      callAnalytics(e, t);
    } catch (error) {
      Logger.warn("External analytics: error call action", e, error);
    }
  }
  static async getUserSaves() {
    return new Promise((resolve) => {
      getUserSaves(resolve);
    });
  }
  static async addUserSaves(data) {
    return new Promise((resolve) => {
      addUserSaves(data, () => {
        resolve();
      });
    });
  }
  static async makeSecure() {
    return (
      !!SocProvider.isSecure() ||
      (!!(await SocProvider.login()) &&
        (await SocProvider.save(), !!SocProvider.isSecure() && (SocProvider.instance.emit(SocEvent.SECURE), true)))
    );
  }
  static get id() {
    return this.instance.getLoginParam("clientId");
  }
  static get platform() {
    return this.instance.getLoginParam("platform");
  }
  static get communityURL() {
    return this.instance.getLoginParam("communityURL");
  }
  static get queue() {
    return this.instance._queue;
  }
  static get data() {
    return this.instance._data;
  }
  static get operator() {
    return this.instance._operator;
  }
  static get platforms() {
    return this.instance._platforms;
  }
  static isDefault() {
    return this.instance._defaultPlatform == this.instance.current;
  }
  static get defaultPlatform() {
    return this.instance._defaultPlatform;
  }
  static get currency() {
    return this.instance._operator.currency;
  }
  static get isLocal() {
    return this.platform.key == "local";
  }
  static isSecure(key) {
    return this.instance.getLoginParam("clientId", key || getActivePlatform()) != this.NOT_SECURE_USER_ID;
  }
  static getClientIdByPlatform(e) {
    return this.instance.getLoginParam("clientId", e);
  }
  getLoginParam(e, t) {
    if (!t) {
      t = this.current;
    }
    if (this.loginData[t]) {
      return this.loginData[t][e];
    }
    Logger.warn("Soc: error get", e + ".", "Current platform", t, "has not init yet.");
  }
  static NOT_SECURE_USER_ID = "not_secure_user";
}
