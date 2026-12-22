import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
const Spine = PIXI.spine.Spine;
const BitmapText = PIXI.extras.BitmapText;
const TweenLite = gsap.TweenLite;
export class GameOverSplashScreen {
  constructor(container) {
    this.container = container;
    this.messageField = new BitmapText("", Fonts.GAME_OVER_MESSAGE);
    this.messageField.y = 70;
    this.messageField.anchor = 0.5;
  }
  show(unnamed, callback) {
    this.callback = callback;
    this.animation = new Spine(StaticStore.getResource("gameOverAnimation").spineData);
    this.animation.state.setAnimation(0, "battleEnd", false);
    this.animation.y = 100;
    GlobalScene.prepare(this.animation, () => {
      this.container.addChild(this.animation);
      this.animation.autoUpdate = true;
      this.animation.state.addListener({
        complete: this.onAnimationComplete.bind(this),
      });
      this.messageField.text = unnamed;
      this.messageField.alpha = 0;
      this.container.addChild(this.messageField);
      TweenLite.to(this.messageField, 0.3, {
        alpha: 1,
        delay: 0.3,
      });
    });
  }
  onAnimationComplete() {
    TweenLite.killTweensOf(this.messageField);
    this.animation.autoUpdate = false;
    this.animation.state.clearListeners();
    setTimeout(this.reset.bind(this), 10);
  }
  reset() {
    this.messageField.alpha = 0;
    this.container.removeChild(this.messageField);
    this.container.removeChild(this.animation);
    this.animation.destroy();
    delete this.animation;
    this.callback();
  }
}
