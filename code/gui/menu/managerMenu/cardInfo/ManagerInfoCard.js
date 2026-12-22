import { GameCardBase } from "../../../assets/card/GameCardBase.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { CardType } from "../../../../collections/world/cards/CardType.js";
const Container = PIXI.Container;
const TweenLite = gsap.TweenLite;
const Power0 = gsap.Power0;
const Bounce = gsap.Bounce;
const EventEmitter = PIXI.utils.EventEmitter;
const Point = PIXI.Point;
export class ManagerInfoCard extends EventEmitter {
  async makeCard(structure, structure2, i) {
    this.container = new Container();
    this.container.position = i;
    await this.makeBase(structure, structure2);
    if (structure2) {
      this.showAdd();
    }
  }
  showUpgrade() {
    this.card.actualize().catch((error) => {
      Logger.warn("Error actualize user card 1:", error);
    });
    this.card.showAnim("upgrade").catch((error2) => Logger.warn("Error show upgrade effect:", error2));
  }
  async makeBase(structure, structure2) {
    this.card = new GameCardBase(structure);
    this.card.pivot.set(this.card.width / 2, this.card.height / 2);
    if (structure.cardType.equals(CardType.MELEE) || structure.cardType.equals(CardType.RANGE)) {
      await this.card.showUnit();
    } else {
      await this.card.showIcon();
    }
    await this.card.showExp();
    await this.card.showName();
    this.container.interactive = true;
    this.container.addChild(this.card);
  }
  showAdd() {
    this.container.scale.set(1.1);
    this.container.x;
    ManagerInfoCard.POSITION.x;
    this.container.x;
    TweenLite.to(this.container, ManagerInfoCard.ANIM_TIME / 2, {
      x: ManagerInfoCard.POSITION.x,
      y: ManagerInfoCard.POSITION.y - 80,
      ease: Power0.easeNone,
    });
    TweenLite.to(this.container.scale, ManagerInfoCard.ANIM_TIME / 2, {
      x: ManagerInfoCard.SCALE + 0.3,
      y: ManagerInfoCard.SCALE + 0.3,
      ease: Power0.easeNone,
    });
    TweenLite.to(this.container, ManagerInfoCard.ANIM_TIME, {
      delay: ManagerInfoCard.ANIM_TIME / 2,
      y: ManagerInfoCard.POSITION.y,
      ease: Bounce.easeOut,
    });
    TweenLite.to(this.container.scale, ManagerInfoCard.ANIM_TIME, {
      delay: ManagerInfoCard.ANIM_TIME / 2,
      x: ManagerInfoCard.SCALE,
      y: ManagerInfoCard.SCALE,
      ease: Bounce.easeOut,
    });
  }
  showActive() {
    TweenLite.killTweensOf(this.container);
    TweenLite.killTweensOf(this.container.scale);
    TweenLite.to(this.container.scale, 0.5, {
      delay: 3.5,
      ease: Bounce.easeOut,
      bezier: {
        values: [
          {
            x: ManagerInfoCard.SCALE + 0.1,
            y: ManagerInfoCard.SCALE + 0.1,
          },
          {
            x: ManagerInfoCard.SCALE,
            y: ManagerInfoCard.SCALE,
          },
        ],
      },
      onComplete: this.showActive.bind(this),
    });
  }
  async destroy() {
    TweenLite.killTweensOf(this.container);
    TweenLite.killTweensOf(this.container.scale);
    this.container.removeAllListeners();
    await this.card.destroy().catch((error) => {
      Logger.warn("Destroy card error:", error);
    });
    this.container.destroy();
  }
  static POSITION = new Point(-540, -250);
  static ANIM_TIME = 0.4;
  static SCALE = 1.3;
}
