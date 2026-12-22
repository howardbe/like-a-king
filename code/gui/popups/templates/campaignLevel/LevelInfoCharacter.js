import { LevelInfoPopup } from "./LevelInfoPopup.js";
import { AppScene } from "../../../../main/scene/AppScene.js";
const Sprite = PIXI.Sprite;
const TweenLite = gsap.TweenLite;
const Power0 = gsap.Power0;
export class LevelInfoCharacter {
  constructor(container) {
    this.container = container;
  }
  animate() {
    TweenLite.to(this.character.scale, 3, {
      bezier: {
        values: [
          {
            y: 0.99,
          },
          {
            y: 1,
          },
        ],
      },
      ease: Power0.easeNone,
      onComplete: this.animate.bind(this),
    });
  }
  show(currentSkin) {
    if (this.currentSkin != currentSkin) {
      this.hideCurrent();
      this.currentSkin = currentSkin;
      this.character = Sprite.fromImage(this.currentSkin);
      this.character.anchor.set(0.5, 1);
      this.character.position.set(-LevelInfoPopup.POPUP_WIDTH / 2 - 300, AppScene.centerY);
    } else if (this.isShow) {
      return;
    }
    this.isShow = true;
    this.animate();
    this.character.alpha = 0;
    TweenLite.to(this.character, 0.3, {
      alpha: 1,
      x: -LevelInfoPopup.POPUP_WIDTH / 2 - 230,
    });
    this.container.addChild(this.character);
  }
  hideCurrent() {
    if (this.character) {
      TweenLite.killTweensOf(this.character);
      TweenLite.killTweensOf(this.character.scale);
      TweenLite.to(this.character, 0.2, {
        alpha: 0,
        x: -LevelInfoPopup.POPUP_WIDTH / 2 - 300,
        onComplete: (e) => {
          this.container.removeChild(e);
        },
        onCompleteParams: [this.character],
      });
      delete this.character;
      delete this.currentSkin;
    }
  }
  hide() {
    if (this.isShow) {
      this.isShow = false;
      this.hideCurrent();
    }
  }
  onResize() {
    if (this.isShow) {
      TweenLite.killTweensOf(this.character);
      this.character.alpha = 1;
      this.character.x = -LevelInfoPopup.POPUP_WIDTH / 2 - 230;
    }
  }
}
