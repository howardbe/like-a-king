import { StaticStore, LoaderEvent } from "../../com/valsap/net/sources/StaticStore.js";
import { ProgressBar } from "../../com/valsap/ui/ProgressBar.js";
import { GlobalScene } from "../../main/scene/GlobalScene.js";
import { Fonts } from "../../collections/fonts/Fonts.js";
import { GlobalEvent } from "../../main/GlobalEvent.js";
import { SoundsCollection } from "../../collections/sounds/SoundsCollection.js";
import { Textures } from "../../collections/textures/Textures.js";
import { Config } from "../../collections/Config.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
import { InternetExceptionAlert } from "../../com/valsap/utils/InternetExceptionAlert.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const TweenLite = gsap.TweenLite;
const Spine = PIXI.spine.Spine;
export class PostLoader {
  constructor() {
    if (PostLoader._instance) {
      throw new Error("Post loader is singleton");
    }
    this.queue = [];
    this.screen = new PostLoaderScreen();
  }
  static get instance() {
    if (!this._instance) {
      this._instance = new PostLoader();
    }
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
    if (!this.queue.length) {
      this.screen.hide();
      return;
    }
    this.current = this.queue.shift();
    if (!this.current.pack.status) {
      StaticStore.instance.addListener(LoaderEvent.ON_COMPLETE, this.complete, this);
      StaticStore.instance.addListener(LoaderEvent.ON_PROGRESS, this.screen.onProgress, this.screen);
      StaticStore.instance.addListener(LoaderEvent.ON_ERROR, this.error, this);
      await StaticStore.add(this.current.pack.list, Config.staticVersion, false, 0, 100);
    } else {
      this.current.callback();
      await this.next();
    }
  }
  complete() {
    StaticStore.instance.removeListener(LoaderEvent.ON_PROGRESS, this.screen.onProgress, this.screen);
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
    if (this.isInit) {
      return;
    }
    this.isInit = true;
    this.container = new Container();
    this.shelter = new Sprite(Texture.fromImage("shelter.png"));
    this.shelter.anchor.set(0.5);
    this.container.addChild(this.shelter);
    this.animation = new Spine(StaticStore.getResource("postLoader").spineData);
    this.animation.y = 150;
    this.container.addChild(this.animation);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("preloaderProgressBack.png"), 65, 15, 65, 15);
    nineSlicePlane.width = 600;
    nineSlicePlane.y = 150;
    nineSlicePlane.pivot.set(nineSlicePlane.width / 2, nineSlicePlane.height / 2);
    this.container.addChild(nineSlicePlane);
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("postLoaderFront.png"), 37, 15, 37, 15);
    nineSlicePlane2.width = nineSlicePlane.width - 60;
    this.progressBar = new ProgressBar(nineSlicePlane2, undefined, 0.1, 85);
    this.progressBar.isTween = true;
    this.progressBar.y = nineSlicePlane.y - 3;
    this.container.addChild(this.progressBar);
    this.percentField = new BitmapText("0%", Fonts.POST_LOADER_PERCENT);
    this.percentField.anchor = 0.5;
    this.percentField.y = nineSlicePlane.y - 8;
    this.container.addChild(this.percentField);
    this.container.interactive = true;
  }
  onProgress(unnamed) {
    if (this.isShow) {
      unnamed = Math.floor(unnamed);
      this.progressBar.value = unnamed;
      this.percentField.text = unnamed + "%";
    }
  }
  async show() {
    if (this.isShow) {
      return;
    }
    if (!this.isInit) {
      await this.init().catch((error) => {
        Logger.warn("Init post loader screen error:", error);
      });
    }
    this.isShow = true;
    this.animation.skeleton.setToSetupPose();
    this.animation.state.setAnimation(0, "battleLoading", false);
    this.animation.autoUpdate = true;
    this.container.alpha = 0;
    TweenLite.to(this.container, 0.3, {
      alpha: 1,
    });
    this.onResize();
    GlobalScene.instance.globalContainer.addChild(this.container);
    GlobalScene.instance.addListener(GlobalEvent.RESIZE, this.onResize, this);
  }
  hide() {
    if (!this.isShow) {
      return;
    }
    this.isShow = false;
    this.animation.autoUpdate = false;
    TweenLite.to(this.container, 0.35, {
      alpha: 0,
      onComplete: this.hideComplete.bind(this),
    });
  }
  hideComplete() {
    GlobalScene.instance.globalContainer.removeChild(this.container);
    GlobalScene.instance.removeListener(GlobalEvent.RESIZE, this.onResize, this);
    TweenLite.killTweensOf(this.container);
  }
  onResize() {
    this.shelter.width = GlobalScene.fsWidth;
    this.shelter.height = GlobalScene.fsHeight;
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
  static SOUND_PACK = new PostLoaderPack("sounds", SoundsCollection.MANIFEST_2);
  static GAME_PACK = new PostLoaderPack("game", SoundsCollection.MANIFEST_3.concat(Textures.MANIFEST_2), true);
}
export class PostLoaderQueueItem {
  constructor(pack, callback) {
    this.pack = pack;
    this.callback = callback;
  }
}
