import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { MathUtils } from "../../../../com/valsap/utils/MathUtils.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
const TweenLite = gsap.TweenLite;
const Bounce = gsap.Bounce;
export class OfferPopupLabel {
  constructor(container, unnamed, unnamed2) {
    this.skin = new Sprite(Texture.fromImage("offerPopup_label.png"));
    this.skin.anchor.set(0.5);
    this.skin.position.set(unnamed, unnamed2);
    this.field = new BitmapText("", Fonts.OFFER_LABEL);
    this.field.anchor = 0.5;
    this.field.maxWidth = this.skin.width - 10;
    this.field.rotation = MathUtils.toRadian(-30);
    this.skin.addChild(this.field);
    this.container = container;
  }
  setText(localeItem) {
    this.field.text = localeItem;
  }
  show() {
    if (this.isShow) {
      return;
    }
    this.isShow = true;
    this.container.addChild(this.skin);
    this.skin.scale.set(2);
    this.skin.alpha = 0;
    TweenLite.to(this.skin, 0.2, {
      delay: 1,
      alpha: 1,
    });
    TweenLite.to(this.skin.scale, 0.7, {
      ease: Bounce.easeOut,
      delay: 1,
      x: 1,
      y: 1,
    });
  }
  hide() {
    if (!this.isShow) {
      return;
    }
    this.isShow = false;
    this.container.removeChild(this.skin);
    TweenLite.killTweensOf(this.skin);
    TweenLite.killTweensOf(this.skin.scale);
  }
}
