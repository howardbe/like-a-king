import { AppScene } from "../main/scene/AppScene.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
export class PopupShelter {
  constructor(container) {
    this.container = container;
    this.skin = new Sprite(Texture.fromImage("shelter.png"));
    this.skin.anchor.set(0.5, 0.5);
    this.skin.alpha = 0;
    this.onResize();
  }
  show(e) {
    this.container.addChild(this.skin);
    if (!this.isShow) {
      this.isShow = this.skin.interactive = true;
      this.callback = e || this.callback;
      this.skin.addListener("pointertap", this.onTap, this);
      TweenLite.killTweensOf(this.skin);
      TweenLite.to(this.skin, PopupShelter.SHOW_TIME, {
        alpha: 1,
      });
    }
  }
  hide() {
    if (this.isShow) {
      this.isShow = this.skin.interactive = false;
      delete this.callback;
      this.skin.removeListener("pointertap", this.onTap, this);
      TweenLite.killTweensOf(this.skin);
      TweenLite.to(this.skin, PopupShelter.HIDE_TIME, {
        alpha: 0,
        onComplete: this.hideComplete.bind(this),
      });
    }
  }
  hideComplete() {
    if (this.skin.parent) {
      this.skin.parent.removeChild(this.skin);
    }
  }
  onTap() {
    if (this.callback) {
      this.callback();
    }
  }
  onResize() {
    this.skin.width = AppScene.fsWidth;
    this.skin.height = AppScene.fsHeight;
  }
  static SHOW_TIME = 0.3;
  static HIDE_TIME = 0.2;
}
