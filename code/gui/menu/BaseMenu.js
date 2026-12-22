import { AppScene } from "../../main/scene/AppScene.js";
const Container = PIXI.Container;
const TweenLite = gsap.TweenLite;
export class BaseMenu {
  constructor(modes, isTween = false, defaultInit = true) {
    this.modes = modes;
    this.defaultInit = defaultInit;
    this.container = new Container();
    this.isTween = isTween;
  }
  async init() {
    this._isInit = true;
  }
  prepare() {
    return new Promise((resolve) => {
      AppScene.prepare(this.container, resolve);
    });
  }
  async setGameMode(gameMode) {
    if (this.modes.indexOf(gameMode) != -1) {
      if (!this.isShow) {
        if (!this.isInit) {
          await this.init();
          await this.onResize();
        }
        await this.show();
      }
      await this.checkStatesByMode(gameMode);
    } else if (this.isInit && this.isShow && this.isShow) {
      await this.hide();
    }
  }
  async checkStatesByMode(e) {}
  async show(e) {
    if (!this._isInit) {
      await this.init();
      await this.onResize();
    }
    this.isShow = true;
    if (this.isTween) {
      this.container.alpha = 0;
      TweenLite.killTweensOf(this.container);
      TweenLite.to(this.container, BaseMenu.TIME_TO_SHOW, {
        alpha: 1,
      });
    }
    if (e) {
      e.addChild(this.container);
    } else {
      AppScene.backMenuContainer.addChild(this.container);
    }
  }
  async hide() {
    this.isShow = false;
    TweenLite.killTweensOf(this.container);
    this.container.parent.removeChild(this.container);
  }
  get isInit() {
    return this._isInit;
  }
  async onResize() {}
  static TIME_TO_SHOW = 0.3;
}
