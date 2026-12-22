import { Logger } from "./Logger.js";
export class LocalStorage {
  static init(key, uid) {
    this.prefix = key + "_" + uid;
  }
  static add(unnamed, unnamed2, unnamed3 = true) {
    try {
      if (unnamed3) {
        localStorage.setItem(this.prefix + "_" + unnamed, JSON.stringify(unnamed2));
      } else {
        localStorage.setItem(unnamed, JSON.stringify(unnamed2));
      }
    } catch (error) {
      Logger.warn("Local storage usage error");
    }
  }
  static get(unnamed, unnamed2 = true) {
    try {
      let item = unnamed2 ? localStorage.getItem(this.prefix + "_" + unnamed) : localStorage.getItem(unnamed);
      if (item) {
        return JSON.parse(item);
      } else {
        return undefined;
      }
    } catch (error) {
      Logger.warn("Local storage usage error");
    }
    return undefined;
  }
}
