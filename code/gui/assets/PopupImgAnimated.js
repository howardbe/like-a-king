import { MathUtils } from "../../com/valsap/utils/MathUtils.js";
const TweenLite = gsap.TweenLite;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Back = gsap.Back;
export class PopupImgAnimated {
  constructor(random, point, container) {
    this.container = container;
    this.img = new Sprite(Texture.fromImage(random));
    this.img.anchor.set(0.5);
    this.img.position.set(point.x, point.y);
    this.container.addChild(this.img);
    this.img.alpha = 0;
    this.img.scale.set(0.3);
    TweenLite.to(this.img.scale, PopupImgAnimated.SHOW_TIME, {
      ease: Back.easeOut,
      x: 1,
      y: 1,
    });
    TweenLite.to(this.img, PopupImgAnimated.SHOW_TIME, {
      y: this.img.y - 50,
      rotation: MathUtils.toRadian(Math.random() * -15 + Math.random() * 15),
      alpha: 1,
      onComplete: this.showComplete.bind(this),
    });
  }
  showComplete() {
    TweenLite.to(this.img, PopupImgAnimated.HIDE_TIME, {
      delay: PopupImgAnimated.DELAY,
      alpha: 0,
      onComplete: this.destroy.bind(this),
    });
  }
  destroy() {
    this.container.removeChild(this.img);
    this.img.destroy();
    delete this.img;
  }
  static SHOW_TIME = 0.2;
  static DELAY = 0.4;
  static HIDE_TIME = 0.2;
}
