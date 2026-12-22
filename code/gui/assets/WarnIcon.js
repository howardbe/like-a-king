const Sprite = PIXI.Sprite;
const TweenLite = gsap.TweenLite;
const Texture = PIXI.Texture;
const Back = gsap.Back;
export class WarnIcon {
  constructor(container, scaleBase = 1) {
    this.container = container;
    this.scaleBase = scaleBase;
    this.skin = new Sprite(Texture.fromImage("warnIcon.png"));
    this.skin.anchor.set(0.5, 0.5);
    this.skin.scale.set(scaleBase);
  }
  show() {
    this.container.addChild(this.skin);
    this.animate();
  }
  animate() {
    this.skin.scale.set(0.01);
    TweenLite.to(this.skin.scale, 1, {
      ease: Back.easeOut,
      x: this.scaleBase,
      y: this.scaleBase,
    });
  }
  hide() {
    if (this.skin.parent) {
      TweenLite.killTweensOf(this.skin.scale);
      this.container.removeChild(this.skin);
    }
  }
}
