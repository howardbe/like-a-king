import { AppScene } from "../../../main/scene/AppScene.js";
const BitmapText = PIXI.extras.BitmapText;
const TweenLite = gsap.TweenLite;
const Power0 = gsap.Power0;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class GameInfoField {
  constructor(localeItem, t, i, container, c, h) {
    if (h) {
      this.shelter = new Sprite(Texture.fromImage("shelter.png"));
      this.shelter.anchor.set(0.5, 0.5);
      this.shelter.alpha = 0;
      this.shelter.interactive = true;
      this.onResize();
      container.addChild(this.shelter);
    }
    this.field = new BitmapText(localeItem, t);
    this.field.anchor = 0.5;
    this.field.y -= 40;
    this.field.alpha = 0;
    container.addChild(this.field);
    TweenLite.to(this.field, i, {
      ease: Power0.easeNone,
      bezier: {
        values: [
          {
            alpha: 1,
          },
          {
            alpha: 0,
          },
        ],
      },
      y: -150,
      onComplete: c,
      onCompleteParams: [this],
    });
  }
  onResize() {
    if (this.shelter) {
      this.shelter.width = AppScene.fsWidth;
      this.shelter.height = AppScene.fsHeight;
    }
  }
  destroy() {
    TweenLite.killTweensOf(this.field);
    if (this.field.parent) {
      this.field.parent.removeChild(this.field);
    }
    this.field.destroy();
  }
}
