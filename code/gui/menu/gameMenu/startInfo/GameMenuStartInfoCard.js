import { GameCardBase } from "../../../assets/card/GameCardBase.js";
import { Collections } from "../../../../collections/Collections.js";
const TweenLite = gsap.TweenLite;
const Container = PIXI.Container;
const Bounce = gsap.Bounce;
export class GameMenuStartInfoCard extends Container {
  async init(container, coins, a) {
    this.container = container;
    let card = Collections.cards.getById(coins, a.lvl);
    this.card = new GameCardBase(card, true);
    await this.card.showIcon();
    await this.card.showName();
    await this.card.showExp();
    await this.card.showPrice();
  }
  show(e) {
    this.container.addChild(this);
    this.card.scale.set(GameMenuStartInfoCard.SCALE + 0.2);
    this.card.y = -50;
    this.card.alpha = 0;
    this.addChild(this.card);
    let value = 0.2 + e * 0.2;
    TweenLite.to(this.card, 0.01, {
      alpha: 1,
      delay: value,
    });
    TweenLite.to(this.card, 0.5, {
      delay: value,
      y: 0,
      ease: Bounce.easeOut,
    });
    TweenLite.to(this.card.scale, 0.5, {
      delay: 0.2 + e * 0.2,
      x: GameMenuStartInfoCard.SCALE,
      y: GameMenuStartInfoCard.SCALE,
      ease: Bounce.easeOut,
    });
  }
  hide() {
    TweenLite.killTweensOf(this.card);
    TweenLite.killTweensOf(this.card.scale);
    this.container.removeChild(this);
    this.destroy();
  }
  static SCALE = 1.1;
}
