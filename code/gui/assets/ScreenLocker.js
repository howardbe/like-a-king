import { AppScene } from "../../main/scene/AppScene.js";
import { GlobalEvent } from "../../main/GlobalEvent.js";
import { Waiter } from "./Waiter.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const Container = PIXI.Container;
export class ScreenLocker {
  constructor() {
    if (ScreenLocker._instance) {
      throw new Error("Screen locker is singleton");
    }
    this.container = new Container();
    this.shelter = new Sprite(Texture.fromImage("shelter.png"));
    this.shelter.anchor.set(0.5);
    this.shelter.interactive = true;
    this.container.addChild(this.shelter);
    this.waiter = new Waiter(this.container);
  }
  static get instance() {
    this._instance ||= new ScreenLocker();
    return this._instance;
  }
  static show() {
    this.instance.show();
  }
  static hide() {
    this.instance.hide();
  }
  show() {
    if (!this._isShow) {
      this._isShow = true;
      this.onResize();
      this.waiter.show();
      this.shelter.alpha = 0;
      AppScene.popupsContainer.addChild(this.container);
      TweenLite.to(this.shelter, 0.2, {
        delay: 1,
        alpha: 1,
      });
      AppScene.instance.addListener(GlobalEvent.RESIZE, this.onResize, this);
    }
  }
  hide() {
    if (this._isShow) {
      this._isShow = false;
      this.waiter.hide();
      TweenLite.killTweensOf(this.shelter);
      AppScene.popupsContainer.removeChild(this.container);
      AppScene.instance.removeListener(GlobalEvent.RESIZE, this.onResize, this);
    }
  }
  get isShow() {
    return this._isShow;
  }
  onResize() {
    this.shelter.width = AppScene.fsWidth;
    this.shelter.height = AppScene.fsHeight;
  }
}
