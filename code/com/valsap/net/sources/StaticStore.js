import { Logger } from "../../utils/Logger.js";
import { StaticCache } from "./StaticCache.js";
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
    StaticStore._instance ||= new StaticStore();
    return StaticStore._instance;
  }
  async init(container) {
    this.loader = new Loader();
    this.resources = [];
    this.queue = [];
    this.cache = new StaticCache();
    await this.cache.init(container).catch((error) => {
      Logger.warn("Cache init error:", error);
    });
    this.load = this.load.bind(this);
  }
  static async add(list, sourceVer, cache = false, from = 0, to2 = 100) {
    let loaderQueueItem = new LoaderQueueItem(list, sourceVer, cache, from, to2);
    StaticStore.instance.queue.push(loaderQueueItem);
    if (!StaticStore.instance.current) {
      await StaticStore.instance.next();
    }
  }
  async next() {
    if (!this.queue.length || this.current) {
      return;
    }
    let name;
    let flag;
    let i;
    let resource;
    this.current = this.queue.shift();
    this.from = this.current.from;
    this.to = this.current.to;
    this.loader.defaultQueryString = "v=" + this.current.ver;
    for (let listItem of this.current.list) {
      name = listItem.name ? listItem.name : listItem;
      if (!this.resources[name]) {
        i = this.current.cache ? this.cache.getData(name) : undefined;
        resource = this.loader.resources[name];
        if (resource && resource.isComplete) {
          this.resources[name] = resource;
        } else if (i) {
          this.resources[name] = i;
        } else if (!resource) {
          if (listItem.name) {
            this.loader.add(listItem.name, listItem.url);
          } else {
            this.loader.add(listItem, listItem);
          }
          flag = false;
        }
      }
    }
    if (flag) {
      await this.onLoadComplete(this.loader, {});
    } else {
      await this.load();
    }
  }
  async load() {
    this.addListeners();
    this.loader.load();
  }
  onLoadProgress(e) {
    this.emit(LoaderEvent.ON_PROGRESS, this.from + ((this.to - this.from) * e.progress) / 100);
  }
  onLoadError(e, t, s) {
    this.current.attempt++;
    Logger.warn("Loading error! Attempt =", this.current.attempt);
    if (this.current.attempt < StaticStore.MAX_ATTEMPTS) {
      this.resetLoader();
    } else if (this.current.attempt == StaticStore.MAX_ATTEMPTS) {
      Logger.warn("Loading failed!");
      this.resetLoader();
      this.emit(LoaderEvent.ON_ERROR);
    }
  }
  async onLoadComplete(loader, t) {
    for (let resourceKey in loader.resources) {
      if (t[resourceKey] && !t[resourceKey].error) {
        this.resources[resourceKey] = t[resourceKey];
        if (this.current.cache) {
          this.cache.addData(resourceKey, t[resourceKey].data);
        }
      } else {
        Logger.warn("Error load source:", resourceKey);
      }
    }
    this.resetLoader();
    this.emit(LoaderEvent.ON_PROGRESS, this.to);
    if (this.queue.length) {
      await this.next();
    } else {
      this.emit(LoaderEvent.ON_COMPLETE);
    }
    this.emit(LoaderEvent.ON_LOAD);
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
  destroy() {
    this.resetLoader();
    this.loader.destroy();
  }
  static getResource(e) {
    return StaticStore.instance.resources[e];
  }
  static clearResource(e) {
    delete StaticStore.instance.resources[e];
  }
  static MAX_ATTEMPTS = 1;
  static ERROR_TIME_OUT = 500;
}
export class LoaderQueueItem {
  constructor(list, ver, cache, from = 0, to2 = 100, attempt = 0) {
    this.list = list;
    this.ver = ver;
    this.from = from;
    this.to = to2;
    this.cache = cache;
    this.attempt = attempt;
  }
}
export class LoaderEvent {
  static ON_LOAD = "on_load";
  static ON_COMPLETE = "on_complete";
  static ON_ERROR = "on_error";
  static ON_PROGRESS = "on_progress";
}
