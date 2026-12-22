import { Fonts } from "../../collections/fonts/Fonts.js";
import { SoundManager, SoundMode } from "../../sound/SoundManager.js";
const Container = PIXI.Container;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
export class TutorialBubble {
  constructor(container, localeItem, unnamed, unnamed2, unnamed3 = 1300) {
    this.container = container;
    this.skin = new Container();
    this.field = new BitmapText(localeItem, Fonts.TUTORIAL_BUBBLE);
    this.field.maxWidth = unnamed3;
    this.field.anchor = 0.5;
    this.back = new NineSlicePlane(Texture.fromImage("tutorialBubbleBase.png"), 45, 45, 45, 45);
    this.back.height = this.field.textHeight + TutorialBubble.TEXT_OFFSET_Y * 2;
    this.back.y = -this.back.height / 2;
    this.skin.addChild(this.back);
    this.skin.addChild(this.field);
    this.skin.position.set(unnamed, unnamed2);
  }
  show(unnamed = 0.3) {
    let value = this.field.textWidth + TutorialBubble.TEXT_OFFSET_X * 2;
    this.back.alpha = this.field.alpha = 0;
    TweenLite.to(this.back, TutorialBubble.TIME_TO_ANIM, {
      ease: Back.easeOut,
      width: value,
      x: -value / 2,
      delay: unnamed,
      alpha: 1,
      onComplete: () => {
        SoundManager.playSound(["snd_emoSplash"], SoundMode.SOUND);
      },
    });
    TweenLite.to(this.field, TutorialBubble.TIME_TO_ANIM, {
      delay: TutorialBubble.TIME_TO_ANIM + unnamed,
      alpha: 1,
    });
    this.container.addChild(this.skin);
  }
  hide() {
    TweenLite.to(this.skin, 0.3, {
      alpha: 0,
      onComplete: this.hideComplete.bind(this),
    });
  }
  hideComplete() {
    TweenLite.killTweensOf(this.skin);
    TweenLite.killTweensOf(this.skin.scale);
    this.container.removeChild(this.skin);
  }
  static TEXT_OFFSET_X = 50;
  static TEXT_OFFSET_Y = 30;
  static TIME_TO_ANIM = 0.4;
}
