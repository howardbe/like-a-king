import { CardBase } from "./CardBase.js";
import { Collections } from "../../../collections/Collections.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { CardExpComp } from "./CardExpComp.js";
import { CardType } from "../../../collections/world/cards/CardType.js";
import { CardAssets } from "../../../collections/world/races/CardAssets.js";
export class GameCardBase extends CardBase {
  constructor(structure, showFull = false) {
    let card;
    card = ProcessManager.user.cards.getById(structure.id);
    super(CardAssets.BASE.getCardBack(structure));
    if (
      !showFull &&
      !card &&
      !structure.cardType.equals(CardType.CASTLE) &&
      structure.unlockLevel > ProcessManager.user.level
    ) {
      this.alpha = 0.5;
    }
    this.structure = structure;
    this.userCard = card;
    this.showFull = showFull;
  }
  async actualize() {
    if ((this.showFull || this.userCard) && this.cardExp) {
      this.structure = Collections.cards.getById(this.structure.id, this.userCard.lvl);
      let exp = this.userCard ? this.userCard.exp : 0;
      let exp2 = this.userCard ? this.userCard.structure.exp : this.structure.exp;
      this.cardExp.setExp(exp, exp2).catch((error) => {
        Logger.warn(error);
      });
      this.cardExp.setLevel(this.userCard ? this.userCard.lvl : 1).catch((error2) => {
        Logger.warn(error2);
      });
    }
  }
  async showName() {
    if (this.showFull || this.userCard || ProcessManager.user.level >= this.structure.unlockLevel) {
      await this.createName(Fonts.CARD_NAME, CardAssets.BASE.getNameBack(this.structure)).catch((error) => {
        Logger.warn(error);
      });
      this.setName(this.structure.name).catch((error2) => {
        Logger.warn(error2);
      });
    } else {
      this.showFindMe(this.structure.unlockLevel).catch((error3) => {
        Logger.warn(error3);
      });
    }
  }
  async showType() {
    this.createTypeIcon(this.structure.cardType.managerIcon).catch((error) => {
      Logger.warn(error);
    });
  }
  async showIsNew() {
    if (this.userCard && this.userCard.isNew) {
      this.createIsNewAsset().catch((error) => {
        Logger.warn(error);
      });
    }
  }
  async showExp() {
    if (this.showFull || this.userCard) {
      if (!this.cardExp) {
        this.cardExp = new CardExpComp();
        await this.cardExp.createShortLevel(this.structure).catch((error) => {
          Logger.warn(error);
        });
        this.addExternalComp(this.cardExp).catch((error2) => {
          Logger.warn(error2);
        });
      }
      this.actualize().catch((error3) => {
        Logger.warn("Actualize card error:", error3);
      });
    } else if (this.structure.unlockLevel <= ProcessManager.user.level) {
      this.showFindMe().catch((error4) => {
        Logger.warn(error4);
      });
    }
  }
  async showPrice() {
    await this.createPrice().catch((error) => {
      Logger.warn(error);
    });
    this.setPrice(this.structure.buildPrice).catch((error2) => {
      Logger.warn(error2);
    });
  }
  async showIcon() {
    this.createIcon(this.structure.icon, 0, 0.9, 1).catch((error) => {
      Logger.warn(error);
    });
  }
  async showUnit() {
    let card = Collections.cards.getById(this.structure.unit, this.structure.level);
    await this.createAnimation(card.skin, card.moveState[0].skn, 0.8).catch((error) => {
      Logger.warn(error);
    });
  }
}
