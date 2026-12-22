import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { LootCard } from "../../../assets/card/LootCard.js";
import { SoundManager, SoundMode } from "../../../../sound/SoundManager.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
const TweenLite = gsap.TweenLite;
const Bounce = gsap.Bounce;
const Power0 = gsap.Power0;
export class ShowLootMenuCard extends LootCard {
  constructor(cardFrontItem) {
    super(cardFrontItem);
    this.pivot.set(this.width / 2, this.height / 2);
  }
  async init(icon, nameBackItem, unnamed, name) {
    await this.createIcon(icon);
    await this.createName(Fonts.CARD_NAME, nameBackItem);
    await this.setName(name);
    await this.createShirt(unnamed);
  }
  async animateOpen(showDelay, posFrom, posTo, unnamed, unnamed2) {
    this.showBack();
    this.position.set(posFrom.x, posFrom.y);
    this.alpha = 0;
    this.scale.set(0.3, 0.3);
    SoundManager.playSound(["snd_chestCardOpen"], SoundMode.SOUND);
    TweenLite.to(this, ShowLootMenuCard.SHOW_ALPHA_TIME, {
      delay: showDelay,
      alpha: 1,
    });
    TweenLite.to(this, ShowLootMenuCard.SHOW_TIME, {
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
    });
    TweenLite.to(this.scale, ShowLootMenuCard.SHOW_TIME / 3, {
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
      onComplete: this.showFace.bind(this),
    });
    TweenLite.to(this.scale, ShowLootMenuCard.SHOW_TIME / 2, {
      delay: ShowLootMenuCard.SHOW_TIME / 3 + showDelay,
      x: 2,
      y: 2,
      onComplete: () => {
        SoundManager.playSound(["snd_chestCardHit"], SoundMode.SOUND);
      },
    });
    TweenLite.to(this.scale, ShowLootMenuCard.SHOW_TIME / 2, {
      delay: (ShowLootMenuCard.SHOW_TIME * 5) / 6 + showDelay,
      ease: Bounce.easeOut,
      x: 1.6,
      y: 1.6,
      onComplete: unnamed2 ? this.showAnim.bind(this) : undefined,
      onCompleteParams: [unnamed2],
    });
    TweenLite.to(this, ShowLootMenuCard.SHOW_TIME / 2, {
      delay: (ShowLootMenuCard.SHOW_TIME * 5) / 6 + showDelay,
      ease: Bounce.easeOut,
      y: posTo.y,
      x: posTo.x,
      onComplete: unnamed,
    });
  }
  clear() {
    TweenLite.killTweensOf(this);
    TweenLite.killTweensOf(this.scale);
    this.destroy().catch((error) => {
      Logger.warn("Destroy loot card error:", error);
    });
  }
  static SHOW_ALPHA_TIME = 0.1;
  static SHOW_TIME = 0.8;
}
