import { Logger } from "../../utils/Logger.js";
import { StaticCache } from "../../../../../../code/com/valsap/net/sources/StaticCache.js";
const Loader = PIXI.loaders.Loader;
const EventEmitter = PIXI.utils.EventEmitter;
export class StaticStore extends EventEmitter {
  constructor() {
    if (StaticStore._instance) {
      throw new Error("Loader component is duplicated");
    }
    super();
  }
  static get instance() {
    if (!StaticStore._instance) {
      StaticStore._instance = new StaticStore();
    }
    return StaticStore._instance;
  }
  async init(unnamed) {
    this.loader = new Loader();
    this.resources = [];
    this.queue = [];
    this.cache = new StaticCache();
    await this.cache.init(unnamed).catch((error) => {
      Logger.warn("Cache init error:", error);
    });
    this.load = this.load.bind(this);
  }
  static async add(list, ver, cache = false, from = 0, to2 = 100) {
    let loaderQueueItem = new LoaderQueueItem(list, ver, cache, from, to2);
    StaticStore.instance.queue.push(loaderQueueItem);
    if (!StaticStore.instance.current) {
      await StaticStore.instance.next();
    }
  }
  async next() {
    if (!this.queue.length || this.current) {
      return;
    }
    this.current = this.queue.shift();
    this.current.attempt++;
    this.from = this.current.from;
    this.to = this.current.to;
    this.loader.defaultQueryString = "v=" + this.current.ver;
    let name;
    let flag;
    let unnamed;
    for (let listItem of this.current.list) {
      name = listItem.name ? listItem.name : listItem;
      unnamed = this.current.cache ? this.cache.getData(name) : undefined;
      if (this.loader.resources[name]) {
        this.resources[name] = this.loader.resources[name];
      } else if (unnamed) {
        this.resources[name] = unnamed;
      } else if (!this.resources[name]) {
        if (listItem.name) {
          this.loader.add(listItem.name, listItem.url);
        } else {
          this.loader.add(listItem, listItem);
        }
        flag = false;
      }
    }
    if (!flag) {
      await this.load();
    } else {
      await this.onLoadComplete(this.loader, {});
    }
  }
  async load() {
    this.addListeners();
    this.loader.load();
  }
  onLoadProgress(unnamed) {
    this.emit(LoaderEvent.ON_PROGRESS, this.from + ((this.to - this.from) * unnamed.progress) / 100);
  }
  onLoadError(unnamed) {
    if (this.current.attempt === StaticStore.MAX_ATTEMPTS) {
      Logger.warn("Loading failed!");
      this.resetLoader();
      this.emit(LoaderEvent.ON_ERROR);
    } else {
      Logger.warn("Loading error! Attempt =", this.current.attempt);
      this.current.attempt++;
      this.queue.push(this.current);
      setTimeout(this.next.bind(this), StaticStore.ERROR_TIME_OUT);
    }
  }
  async onLoadComplete(loader, unnamed) {
    for (let resourceKey in loader.resources) {
      if (unnamed[resourceKey] && !unnamed[resourceKey].error) {
        this.resources[resourceKey] = unnamed[resourceKey];
        if (this.current.cache) {
          this.cache.addData(resourceKey, unnamed[resourceKey].data);
        }
      } else {
        Logger.warn("Error load source:", resourceKey);
      }
    }
    this.resetLoader();
    if (!this.queue.length) {
      this.emit(LoaderEvent.ON_PROGRESS, this.to);
      this.emit(LoaderEvent.ON_COMPLETE);
      this.emit(LoaderEvent.ON_LOAD);
    } else {
      await this.next();
      this.emit(LoaderEvent.ON_LOAD);
    }
  }
  resetLoader() {
    this.removeListeners();
    delete this.current;
    this.loader.reset();
  }
  saveToCache() {
    this.cache.save().catch((error) => {
      Logger.warn("Save cache error:", error);
    });
  }
  addListeners() {
    this.loader.addListener("complete", this.onLoadComplete, this);
    this.loader.addListener("progress", this.onLoadProgress, this);
    this.loader.addListener("error", this.onLoadError, this);
  }
  removeListeners() {
    this.loader.removeListener("complete", this.onLoadComplete, this);
    this.loader.removeListener("progress", this.onLoadProgress, this);
    this.loader.removeListener("error", this.onLoadError, this);
  }
  static getResource(unnamed) {
    return StaticStore.instance.resources[unnamed];
  }
  static clearResource(unnamed) {
    delete StaticStore.instance.resources[unnamed];
  }
  static MAX_ATTEMPTS = 3;
  static ERROR_TIME_OUT = 500;
}
export class LoaderQueueItem {
  constructor(list, ver, cache, from = 0, to2 = 100) {
    this.attempt = 0;
    this.list = list;
    this.ver = ver;
    this.from = from;
    this.to = to2;
    this.cache = cache;
  }
}
export class LoaderEvent {
  static ON_LOAD = "on_load";
  static ON_COMPLETE = "on_complete";
  static ON_ERROR = "on_error";
  static ON_PROGRESS = "on_progress";
}
