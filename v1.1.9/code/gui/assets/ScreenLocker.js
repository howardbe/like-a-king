import { GlobalScene } from "../../main/scene/GlobalScene.js";
import { GlobalEvent } from "../../main/GlobalEvent.js";
import { Waiter } from "../../../../code/gui/assets/Waiter.js";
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
    if (!this._instance) {
      this._instance = new ScreenLocker();
    }
    return this._instance;
  }
  show() {
    if (this.isShow) {
      return;
    }
    this.isShow = true;
    this.onResize();
    this.waiter.show();
    this.shelter.alpha = 0;
    GlobalScene.popupsContainer.addChild(this.container);
    TweenLite.to(this.shelter, 0.2, {
      delay: 1,
      alpha: 1,
    });
    GlobalScene.instance.addListener(GlobalEvent.RESIZE, this.onResize, this);
  }
  hide() {
    if (!this.isShow) {
      return;
    }
    this.isShow = false;
    this.waiter.hide();
    TweenLite.killTweensOf(this.shelter);
    GlobalScene.popupsContainer.removeChild(this.container);
    GlobalScene.instance.removeListener(GlobalEvent.RESIZE, this.onResize, this);
  }
  onResize() {
    this.shelter.width = GlobalScene.fsWidth;
    this.shelter.height = GlobalScene.fsHeight;
  }
}
