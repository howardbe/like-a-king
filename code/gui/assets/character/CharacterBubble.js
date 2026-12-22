import { SoundManager, SoundMode } from "../../../sound/SoundManager.js";
const Container = PIXI.Container;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
export class CharacterBubble {
  constructor(container, bubble, font, localeItem, l, bubbleShift, bubbleWidth = 450) {
    this.container = container;
    this.skin = new Container();
    this.field = new BitmapText(localeItem, font);
    this.field.maxWidth = bubbleWidth;
    this.field.anchor = 0.5;
    this.back = new NineSlicePlane(Texture.fromImage(bubble), 45, 45, 45, 45);
    this.back.height = this.field.textHeight + CharacterBubble.TEXT_OFFSET_Y * 2;
    this.back.y = -this.back.height / 2;
    this.skin.addChild(this.back);
    this.skin.addChild(this.field);
    this.skin.interactive = this.skin.interactiveChildren = false;
    let value = 1 / container.scale.y;
    this.skin.scale.set(container.scale.x > 0 ? value : -value, value);
    this.skin.position.set(l, bubbleShift - this.skin.height / 2);
  }
  show(e = -1) {
    let value = this.field.textWidth + CharacterBubble.TEXT_OFFSET_X * 2;
    this.back.alpha = this.field.alpha = 0;
    TweenLite.to(this.back, CharacterBubble.TIME_TO_ANIM, {
      ease: Back.easeOut,
      width: value,
      x: -value / 2,
      alpha: 1,
      onComplete: () => {
        SoundManager.playSound(["snd_emoSplash"], SoundMode.SOUND);
      },
    });
    TweenLite.to(this.field, CharacterBubble.TIME_TO_ANIM, {
      delay: CharacterBubble.TIME_TO_ANIM,
      alpha: 1,
    });
    if (e != -1) {
      this.autoHideTimer = setTimeout(this.hide.bind(this), e * 1000);
    }
    this.container.addChildAt(this.skin, 0);
  }
  hide() {
    clearTimeout(this.autoHideTimer);
    TweenLite.to(this.skin, 0.3, {
      alpha: 0,
      onComplete: this.hideComplete.bind(this),
    });
  }
  hideComplete() {
    TweenLite.killTweensOf(this.field);
    TweenLite.killTweensOf(this.skin);
    TweenLite.killTweensOf(this.skin.scale);
    this.container.removeChild(this.skin);
  }
  static BASE_BUBBLE = "baseCharacterBubble.png";
  static UNDEAD_BUBBLE = "undeadCharacterBubble.png";
  static TEXT_OFFSET_X = 25;
  static TEXT_OFFSET_Y = 25;
  static TIME_TO_ANIM = 0.2;
}
