import { AppScene } from "../../../main/scene/AppScene.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
const Point = PIXI.Point;
export class WayTargetSelectorItem {
  constructor(target, callback) {
    this.target = target;
    this.callback = callback;
    this.skin = new Sprite(Texture.fromImage("gameWayTarget.png"));
    this.skin.anchor.set(0.5, 0.5);
    let point = target.toGlobal(new Point());
    point = AppScene.backMenuContainer.toLocal(point);
    this.skin.position.set(point.x, point.y);
  }
  show() {
    this.toBaseState();
    AppScene.backMenuContainer.addChild(this.skin);
    this.skin.alpha = 0.5;
    this.skin.scale.set(1, 1);
  }
  animate() {
    TweenLite.to(this.skin, 0.3, {
      alpha: 1,
    });
    TweenLite.to(this.skin.scale, 1, {
      ease: Back.easeOut.config(1.7),
      bezier: {
        values: [
          {
            x: 1.2,
            y: 1.2,
          },
          {
            x: 1,
            y: 1,
          },
        ],
      },
      onComplete: this.callback,
      onCompleteParams: [this],
    });
  }
  toBaseState() {
    TweenLite.killTweensOf(this.skin.scale);
    TweenLite.killTweensOf(this.skin);
  }
  hide() {
    this.toBaseState();
    this.skin.parent.removeChild(this.skin);
    delete this.skin;
    delete this.target;
    delete this.callback;
  }
  getKey() {
    return this.target.guide.key;
  }
}
