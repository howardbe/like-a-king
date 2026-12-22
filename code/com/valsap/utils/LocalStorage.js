import { Logger } from "./Logger.js";
export class LocalStorage {
  static init(key, id) {
    this.prefix = key + "_" + id;
  }
  static add(e, t, s = true) {
    try {
      if (s) {
        localStorage.setItem(this.prefix + "_" + e, JSON.stringify(t));
      } else {
        localStorage.setItem(e, JSON.stringify(t));
      }
    } catch (error) {
      Logger.warn("Local storage usage error:", error);
    }
  }
  static get(e, t = true) {
    try {
      let item = t ? localStorage.getItem(this.prefix + "_" + e) : localStorage.getItem(e);
      if (item) {
        return JSON.parse(item);
      } else {
        return undefined;
      }
    } catch (error) {
      Logger.warn("Local storage usage error:", error);
    }
  }
}
