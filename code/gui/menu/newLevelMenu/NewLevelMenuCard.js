import { Collections } from "../../../collections/Collections.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { FlippedGameCard } from "../../assets/card/FlippedGameCard.js";
import { CardAssets } from "../../../collections/world/races/CardAssets.js";
import * as sprintf from "sprintf";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const Container = PIXI.Container;
const TweenLite = gsap.TweenLite;
const Power0 = gsap.Power0;
const Bounce = gsap.Bounce;
export class NewLevelMenuCard extends Container {
  constructor(container, id) {
    super();
    this.container = container;
    let active = ProcessManager.user.kings.getActive();
    this.structure = Collections.cards.getById(active.race.castle, id);
  }
  async make() {
    this.card = new FlippedGameCard(this.structure, false);
    await this.card.createIcon(this.structure.icon).catch((error) => Logger.warn(error));
    await this.card
      .createName(Fonts.CARD_NAME, CardAssets.BASE.getNameBack(this.structure))
      .catch((error2) => Logger.warn(error2));
    await this.card.setName(this.structure.name).catch((error3) => Logger.warn(error3));
    await this.card
      .createDesc(sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_LEVEL), this.structure.level), Fonts.CARD_LEVEL, 15)
      .catch((error4) => Logger.warn(error4));
    this.card.pivot.set(this.card.width / 2, this.card.height / 2);
    this.addChild(this.card);
  }
  show() {
    this.scale.set(1.6, 1.6);
    this.container.addChild(this);
    TweenLite.to(this, 0.3, {
      ease: Power0.easeOut,
      y: -100,
    });
    TweenLite.to(this.scale, 0.3, {
      ease: Power0.easeOut,
      x: 1.8,
      y: 1.8,
    });
    TweenLite.to(this, 0.6, {
      delay: 0.3,
      ease: Bounce.easeOut,
      y: 0,
      onComplete: () => {
        this.card.showAnim("upgrade").catch((error) => Logger.warn("Error show upgrade effect:", error));
      },
    });
    TweenLite.to(this.scale, 0.6, {
      delay: 0.3,
      ease: Bounce.easeOut,
      x: 1.4,
      y: 1.4,
    });
    TweenLite.to(this, 0.3, {
      delay: 2,
      x: -400,
      y: -140,
    });
  }
  destroy() {
    TweenLite.killTweensOf(this);
    TweenLite.killTweensOf(this.scale);
    this.container.removeChild(this);
    this.card.destroy().catch((error) => {
      Logger.warn(error);
    });
  }
}
