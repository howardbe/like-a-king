import { StaticStore, LoaderEvent } from "../../com/valsap/net/sources/StaticStore.js";
import { Config } from "../../collections/Config.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
import { InternetExceptionAlert } from "../../com/valsap/utils/InternetExceptionAlert.js";
import { SoundsCollection } from "../../collections/sounds/SoundsCollection.js";
import { Textures } from "../../collections/textures/Textures.js";
import { ScreenLocker } from "../assets/ScreenLocker.js";
const Container = PIXI.Container;
export class PostLoader {
  constructor() {
    if (PostLoader._instance) {
      throw new Error("Post loader is singleton");
    }
    this.queue = [];
    this.screen = new PostLoaderScreen();
  }
  static get instance() {
    this._instance ||= new PostLoader();
    PostLoaderPack.basePack = new PostLoaderPack("base", Textures.getPack(2), true);
    PostLoaderPack.gamePack = new PostLoaderPack("game", Textures.getPack(3).concat(SoundsCollection.getPack(2)), true);
    return this._instance;
  }
  async load(pack, callback) {
    this.queue.push(new PostLoaderQueueItem(pack, callback));
    if (pack.blockScreen) {
      await this.screen.show().catch((error) => {
        Logger.warn("Post loader show screen error:", error);
      });
    }
    if (this.queue.length == 1) {
      this.next().catch((error2) => {
        Logger.warn("Post loader next queue item error:", error2);
      });
    }
  }
  async next() {
    if (this.queue.length) {
      this.current = this.queue.shift();
      if (this.current.pack.status) {
        this.current.callback();
        await this.next();
      } else {
        StaticStore.instance.addListener(LoaderEvent.ON_COMPLETE, this.complete, this);
        StaticStore.instance.addListener(LoaderEvent.ON_ERROR, this.error, this);
        await StaticStore.add(this.current.pack.list, Config.sourceVer, false, 0, 100);
      }
    } else {
      this.screen.hide();
    }
  }
  complete() {
    StaticStore.instance.removeListener(LoaderEvent.ON_COMPLETE, this.complete, this);
    StaticStore.instance.removeListener(LoaderEvent.ON_ERROR, this.error, this);
    if (this.current.callback) {
      this.current.callback();
    }
    this.current.pack.onLoaded();
    delete this.current;
    this.next().catch((error) => {
      Logger.warn("Post loader next queue item error:", error);
    });
  }
  error() {
    this.screen.hide();
    InternetExceptionAlert.show();
  }
}
export class PostLoaderScreen {
  async init() {
    if (!this.isInit) {
      this.isInit = true;
      this.container = new Container();
      this.container.interactive = true;
    }
  }
  async show() {
    if (!this.isShow) {
      this.isShow = true;
      ScreenLocker.show();
    }
  }
  hide() {
    if (this.isShow) {
      this.isShow = false;
      ScreenLocker.hide();
    }
  }
}
export class PostLoaderPack {
  constructor(id, list, blockScreen = false) {
    this.status = 0;
    this.id = id;
    this.list = list;
    this.blockScreen = blockScreen;
  }
  onLoaded() {
    this.status = 1;
  }
}
export class PostLoaderQueueItem {
  constructor(pack, callback) {
    this.pack = pack;
    this.callback = callback;
  }
}
