import { MathUtils } from "../../com/valsap/utils/MathUtils.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
export class VersusAnimation {
  constructor(container) {
    this.container = container;
  }
  async init() {
    this.animAsset1 = new Sprite(Texture.fromImage("gameOver_vsAsset1.png"));
    this.animAsset1.anchor.set(0.5);
    this.animAsset2 = new Sprite(Texture.fromImage("gameOver_vsAsset2.png"));
    this.animAsset2.anchor.set(0.5);
  }
  show(e, t, s) {
    this.container.addChild(this.animAsset1, this.animAsset2);
    this.animAsset2.position.set(e, t);
    this.animAsset2.scale.set(0.001);
    TweenLite.to(this.animAsset2.scale, 0.3, {
      delay: s,
      ease: Back.easeOut,
      x: 1,
      y: 1,
    });
    this.animAsset1.alpha = 0;
    this.animAsset1.position.set(e + 250, t - 400);
    this.animAsset1.rotation = MathUtils.toRadian(30);
    TweenLite.to(this.animAsset1, 0.3, {
      delay: s + 0.3,
      alpha: 1,
      x: e + 25,
      y: t - 25,
    });
  }
  destroy() {
    TweenLite.killTweensOf(this.animAsset1);
    TweenLite.killTweensOf(this.animAsset2.scale);
    this.container.removeChild(this.animAsset1);
    this.container.removeChild(this.animAsset2);
  }
}
