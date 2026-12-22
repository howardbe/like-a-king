import { Object2D } from "../../../com/valsap/platform2D/objects/Object2D.js";
import { SceneConfig } from "../SceneConfig.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
export class TowerRangeItem extends Object2D {
  constructor(view, item) {
    super(view);
    this.item = item;
    this.interactive = false;
    this.skin = new Sprite(Texture.fromImage("rangeCircle.png"));
    this.skin.anchor.set(0.5, 0.5);
    this.skin.scale.set(0.1);
    this.skin.alpha = 0;
    this.addChild(this.skin);
    this.view.addObject(this, this.item.guide, SceneConfig.RANGES_LAYER).catch();
  }
  show() {
    if (this.isShow) {
      return;
    }
    this.isShow = true;
    TweenLite.killTweensOf(this.skin);
    let value = (this.item.structure.radius + this.item.structure.attackRange) * 2;
    TweenLite.to(this.skin, 0.3, {
      ease: Back.easeOut,
      alpha: 1,
      width: value,
      height: value,
    });
  }
  hide() {
    if (this.isShow) {
      this.isShow = false;
      TweenLite.killTweensOf(this.skin);
      TweenLite.to(this.skin, 0.3, {
        ease: Back.easeIn,
        alpha: 0,
        delay: 0.5,
        width: 1,
        height: 1,
      });
    }
  }
  remove() {
    this.view.removeObject(this).catch();
    TweenLite.killTweensOf(this.skin);
    delete this.skin;
  }
}
