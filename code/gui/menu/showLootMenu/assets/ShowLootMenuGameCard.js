import { SoundManager, SoundMode } from "../../../../sound/SoundManager.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { FlippedGameCard } from "../../../assets/card/FlippedGameCard.js";
import { ShowLootContent } from "../ShowLootContent.js";
const TweenLite = gsap.TweenLite;
const Bounce = gsap.Bounce;
const Power0 = gsap.Power0;
export class ShowLootMenuGameCard extends FlippedGameCard {
  constructor(structure) {
    super(structure, true);
    this.pivot.set(this.width / 2, this.height / 2);
  }
  async init(e, t, i, s) {
    await this.showIcon();
    await this.showName();
    await this.showExp();
    await this.createShirt();
  }
  async animateOpen(showDelay, posFrom, posTo, a, c) {
    this.showBack();
    this.position.set(posFrom.x, posFrom.y);
    this.alpha = 0;
    this.scale.set(0.3, 0.3);
    TweenLite.to(this, ShowLootContent.SHOW_ALPHA_TIME, {
      delay: showDelay,
      alpha: 1,
    });
    SoundManager.playSound(["snd_chestCardGet"], SoundMode.SOUND);
    TweenLite.to(this, ShowLootContent.SHOW_TIME, {
      delay: showDelay,
      ease: Power0.easeNone,
      bezier: {
        values: [
          {
            rotation: -Math.random() * 0.2,
            y: posTo.y - 120,
            x: 0,
          },
          {
            rotation: Math.random() * 0.3,
            y: posTo.y - 80,
            x: posTo.x,
          },
        ],
      },
      onComplete: c ? this.showAnim.bind(this) : undefined,
      onCompleteParams: [c],
    });
    TweenLite.to(this.scale, ShowLootContent.SHOW_TIME / 3, {
      delay: showDelay,
      ease: Power0.easeNone,
      bezier: {
        values: [
          {
            x: 1.8,
            y: 1.8,
          },
          {
            x: 1.8,
            y: 1.8,
          },
          {
            x: 0.01,
            y: 2.6,
          },
        ],
      },
      onComplete: () => {
        SoundManager.playSound(["snd_chestCardOpen"], SoundMode.SOUND);
        this.showFace();
      },
    });
    TweenLite.to(this.scale, ShowLootContent.SHOW_TIME / 2, {
      delay: ShowLootContent.SHOW_TIME / 3 + showDelay,
      x: 2,
      y: 2,
      onComplete: () => {
        SoundManager.playSound(["snd_chestCardHit"], SoundMode.SOUND);
      },
    });
    TweenLite.to(this.scale, ShowLootContent.SHOW_TIME / 2, {
      delay: (ShowLootContent.SHOW_TIME * 5) / 6 + showDelay,
      ease: Bounce.easeOut,
      x: 1.6,
      y: 1.6,
    });
    TweenLite.to(this, ShowLootContent.SHOW_TIME / 2, {
      delay: (ShowLootContent.SHOW_TIME * 5) / 6 + showDelay,
      ease: Bounce.easeOut,
      y: posTo.y,
      x: posTo.x,
      onComplete: a,
    });
  }
  clear() {
    TweenLite.killTweensOf(this);
    TweenLite.killTweensOf(this.scale);
    this.destroy().catch((error) => {
      Logger.warn("Destroy loot card error:", error);
    });
  }
}
