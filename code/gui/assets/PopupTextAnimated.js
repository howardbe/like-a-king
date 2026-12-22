import { AppScene } from "../../main/scene/AppScene.js";
const BitmapText = PIXI.extras.BitmapText;
const Point = PIXI.Point;
const TweenLite = gsap.TweenLite;
export class PopupTextAnimated {
  constructor(e, t, r) {
    this.field = new BitmapText(e, t);
    this.field.anchor = 0.5;
    let point = AppScene.popupsContainer.toLocal(new Point(), r);
    this.field.position.set(point.x, point.y - 50);
    this.field.alpha = 0;
    AppScene.popupsContainer.addChild(this.field);
    TweenLite.to(this.field, 1.5, {
      bezier: {
        values: [
          {
            y: point.y - 100,
            alpha: 1,
          },
          {
            y: point.y - 150,
            alpha: 0,
          },
        ],
      },
      onComplete: this.destroy.bind(this),
    });
  }
  static make(structure, basePop, i) {
    new PopupTextAnimated(structure, basePop, i);
  }
  destroy() {
    AppScene.popupsContainer.removeChild(this.field);
    this.field.destroy();
    delete this.field;
  }
}
