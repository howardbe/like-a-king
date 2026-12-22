import { MathUtils } from "../../com/valsap/utils/MathUtils.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Container = PIXI.Container;
export class Waiter extends Container {
  constructor(container) {
    super();
    this.container = container;
    this.anim = new Sprite(Texture.fromImage("waiter.png"));
    this.anim.anchor.set(0.5, 0.5);
    this.addChild(this.anim);
    this.animate = this.animate.bind(this);
  }
  animate() {
    this.anim.rotation += Waiter.SPEED;
    this.reqKey = requestAnimationFrame(this.animate);
  }
  show() {
    if (!this.isShow) {
      this.isShow = true;
      this.container.addChild(this);
      this.animate();
    }
  }
  hide() {
    if (this.isShow) {
      this.isShow = false;
      this.container.removeChild(this);
      cancelAnimationFrame(this.reqKey);
    }
  }
  static SPEED = MathUtils.toRadian(5);
}
