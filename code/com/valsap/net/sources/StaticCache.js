import { LocalStorage } from "../../utils/LocalStorage.js";
export class StaticCache {
  async init(version) {
    this.version = version;
    let t = LocalStorage.get(StaticCache.CACHE_KEY);
    this.cache = t && t.v == version ? (this.cache = t.data) : {};
  }
  addData(resourceKey, data) {
    this.cache[resourceKey] = {
      data: data,
    };
  }
  getData(name) {
    return this.cache[name];
  }
  async save() {
    LocalStorage.add(StaticCache.CACHE_KEY, {
      v: this.version,
      data: this.cache,
    });
  }
  static CACHE_KEY = "staticCache";
}
