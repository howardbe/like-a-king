import { GlobalScene } from "../../main/scene/GlobalScene.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { GameMode } from "../../main/GameMode.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
export class ReconnectAnim {
  constructor() {
    if (ReconnectAnim._instance) {
      throw new Error("Reconnect animation is singleton");
    }
    this.connectionImage = new Sprite(Texture.fromImage("connectAnimation.png"));
    this.connectionImage.anchor.set(0.5, 0.5);
    this.connectionImage.interactive = false;
    this.shelter = new Sprite(Texture.fromImage("shelter.png"));
    this.shelter.interactive = true;
    this.shelter.anchor.set(0.5, 0.5);
    this.shelter.alpha = 0;
  }
  static get instance() {
    if (!this._instance) {
      this._instance = new ReconnectAnim();
    }
    return this._instance;
  }
  show() {
    if (this.connectionImage.parent) {
      return;
    }
    if (
      !ProcessManager.instance.gameMode.equals(GameMode.UNDEFINED) &&
      !ProcessManager.instance.gameMode.equals(GameMode.SERVICE_WORK)
    ) {
      this.connectionImage.alpha = ReconnectAnim.ALPHA_MIN;
      this.shelter.width = GlobalScene.fsWidth;
      this.shelter.height = GlobalScene.fsHeight;
      GlobalScene.instance.globalContainer.addChild(this.shelter);
      GlobalScene.instance.globalContainer.addChild(this.connectionImage);
      this.animate();
    }
  }
  animate() {
    let alphaMin = this.connectionImage.alpha < 1 ? 1 : ReconnectAnim.ALPHA_MIN;
    TweenLite.to(this.connectionImage, ReconnectAnim.ANIMATION_TIME, {
      alpha: alphaMin,
      delay: ReconnectAnim.ALPHA_MIN,
      onComplete: this.animate.bind(this),
    });
  }
  hide() {
    if (!this.connectionImage.parent) {
      return;
    }
    GlobalScene.instance.globalContainer.removeChild(this.shelter);
    GlobalScene.instance.globalContainer.removeChild(this.connectionImage);
    TweenLite.killTweensOf(this.connectionImage);
  }
  static ALPHA_MIN = 0.3;
  static ANIMATION_TIME = 0.5;
}
