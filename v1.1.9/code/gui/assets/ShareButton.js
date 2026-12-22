import { TextButton } from "../../../../code/com/valsap/ui/TextButton.js";
import { UIComEvent } from "../../../../code/com/valsap/ui/UIComEvent.js";
import { Fonts } from "../../collections/fonts/Fonts.js";
import { SocProvider } from "../../soc/SocProvider.js";
import { Locale } from "../../collections/locale/Locale.js";
import { LocaleMap } from "../../collections/locale/LocaleMap.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const Power0 = gsap.Power0;
const Back = gsap.Back;
export class ShareButton extends Container {
  constructor(scaleBase = 1) {
    super();
    this.scaleBase = scaleBase;
    let sprite = new Sprite(Texture.fromImage("shareButton.png"));
    sprite.anchor.set(0.05, -0.15);
    this.button = new TextButton(sprite, null, Fonts.SHARE_BUTTON);
    this.button.attachSound("snd_clickBase");
    this.button.label = Locale.getByKey(LocaleMap.SHARE);
    this.addChild(this.button.view);
    this.alpha = 0;
    this.scale.set(0.1, 0.1);
  }
  onShare() {
    SocProvider.operator.share(this.shareData, null);
  }
  show(shareData, unnamed) {
    this.shareData = shareData;
    TweenLite.to(this, 0.3, {
      delay: unnamed,
      alpha: 1,
    });
    TweenLite.to(this.scale, 0.3, {
      ease: Back.easeOut,
      delay: unnamed,
      x: this.scaleBase,
      y: this.scaleBase,
      onComplete: this.animate.bind(this),
    });
    this.button.addListener(UIComEvent.TAP, this.onShare, this);
  }
  animate() {
    TweenLite.to(this, 1, {
      ease: Power0.easeNone,
      rotation: -Math.random() * 0.05,
    });
    TweenLite.to(this, 1, {
      delay: 1,
      ease: Power0.easeNone,
      rotation: Math.random() * 0.05,
    });
    TweenLite.to(this.scale, 1, {
      ease: Power0.easeNone,
      x: this.scaleBase * (1.1 + Math.random() * 0.05),
      y: this.scaleBase * 1.1,
    });
    TweenLite.to(this.scale, 1, {
      delay: 1,
      ease: Power0.easeNone,
      x: this.scaleBase,
      y: this.scaleBase + Math.random() * 0.05,
      onComplete: this.animate.bind(this),
    });
  }
  hide() {
    if (!this.parent) {
      return;
    }
    this.parent.removeChild(this);
    TweenLite.killTweensOf(this.scale);
    TweenLite.killTweensOf(this);
    this.button.removeListener(UIComEvent.TAP, this.onShare, this);
    this.alpha = 0;
    this.scale.set(0.1, 0.1);
  }
  destroy() {
    this.hide();
    this.button.destroy();
  }
}
