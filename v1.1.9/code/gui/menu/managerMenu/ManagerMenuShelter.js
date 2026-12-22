import { GlobalScene } from "../../../main/scene/GlobalScene.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
export class ManagerMenuShelter {
  constructor(container, callback) {
    this.callback = callback;
    this.container = container;
  }
  async init() {
    this.isInit = true;
    this.skin = new Sprite(Texture.fromImage("shelter.png"));
    this.skin.anchor.set(0.5, 0.5);
  }
  async show() {
    if (!this.isInit) {
      await this.init();
    }
    if (this.isShow) {
      return;
    }
    this.onResize();
    this.isShow = this.skin.interactive = true;
    this.container.addChildAt(this.skin, 0);
    this.skin.alpha = 0;
    TweenLite.killTweensOf(this.skin);
    TweenLite.to(this.skin, ManagerMenuShelter.TIME_TO_SHOW, {
      alpha: 1,
    });
    this.skin.addListener("pointerdown", this.callback.bind(this), this);
  }
  async hide() {
    if (!this.isShow) {
      return;
    }
    this.isShow = this.skin.interactive = false;
    TweenLite.killTweensOf(this.skin);
    TweenLite.to(this.skin, ManagerMenuShelter.HIDE_T, {
      alpha: 0,
      onComplete: this.hideComplete.bind(this),
    });
    this.skin.removeListener("pointerdown", this.callback.bind(this), this);
  }
  hideComplete() {
    if (this.skin.parent) {
      this.skin.parent.removeChild(this.skin);
    }
  }
  onResize() {
    if (this.skin) {
      this.skin.width = GlobalScene.fsWidth;
      this.skin.height = GlobalScene.fsHeight;
    }
  }
  static TIME_TO_SHOW = 0.5;
  static HIDE_T = 0.1;
}
