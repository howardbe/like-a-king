import { Collections } from "../../../collections/Collections.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { LootCard } from "../../assets/card/LootCard.js";
import { CardBase } from "../../assets/card/CardBase.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
const TweenLite = gsap.TweenLite;
const Power0 = gsap.Power0;
const Bounce = gsap.Bounce;
export class NewLevelMenuCard {
  constructor(container, id) {
    this.container = container;
    let race = Collections.races.getById(ProcessManager.user.decks.getActiveDeck().race);
    let card = Collections.cards.getById(race.castle, id);
    this.card = new LootCard(race.cardFront[card.cardType.key]);
    this.card.createIcon(card.icon).catch((error) => {
      Logger.warn(error);
    });
    this.card.createName(Fonts.CARD_NAME, CardBase.NAME_BACK[card.cardType.key]).then(() => {
      this.card.setName(card.name).catch((error2) => {
        Logger.warn(error2);
      });
    });
    this.card.pivot.set(this.card.width / 2, this.card.height / 2);
    this.container.addChild(this.card);
  }
  show() {
    this.card.x = 0;
    this.card.y = -400;
    this.card.scale.set(1.6, 1.6);
    TweenLite.to(this.card, 0.4, {
      ease: Power0.easeOut,
      y: -200,
      rotation: -0.1,
    });
    TweenLite.to(this.card.scale, 0.4, {
      ease: Power0.easeOut,
      x: 1.8,
      y: 1.8,
    });
    TweenLite.to(this.card, 0.8, {
      delay: 0.4,
      ease: Bounce.easeOut,
      y: -50,
    });
    TweenLite.to(this.card.scale, 0.8, {
      delay: 0.4,
      ease: Bounce.easeOut,
      x: 1.4,
      y: 1.4,
    });
    TweenLite.to(this.card, 0.5, {
      delay: 1.2,
      rotation: 0,
      x: -400,
    });
  }
  destroy() {
    TweenLite.killTweensOf(this.card);
    TweenLite.killTweensOf(this.card.scale);
    this.container.removeChild(this.card);
    this.card.destroy().catch((error) => {
      Logger.warn(error);
    });
  }
}
