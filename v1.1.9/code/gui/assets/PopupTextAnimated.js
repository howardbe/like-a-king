import { GlobalScene } from "../../main/scene/GlobalScene.js";
const BitmapText = PIXI.extras.BitmapText;
const Point = PIXI.Point;
const TweenLite = gsap.TweenLite;
export class PopupTextAnimated {
  constructor(unnamed, addExpPop, view) {
    this.field = new BitmapText(unnamed, addExpPop);
    this.field.anchor = 0.5;
    let point = GlobalScene.popupsContainer.toLocal(new Point(), view);
    this.field.position.set(point.x, point.y - 50);
    this.field.alpha = 0;
    GlobalScene.popupsContainer.addChild(this.field);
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
  destroy() {
    GlobalScene.popupsContainer.removeChild(this.field);
    this.field.destroy();
    delete this.field;
  }
}
