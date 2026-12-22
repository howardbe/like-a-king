import { ShowLootMenuInfo } from "./ShowLootMenuInfo.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { CardExpComp } from "../../../assets/card/CardExpComp.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
export class ShowLootMenuCardInfo extends ShowLootMenuInfo {
  constructor(container, skin) {
    super(container, skin);
    this.cardExp = new CardExpComp(2, 0.5);
    this.cardExp.position.set(this.cardExp.width / 2 + 20, 40);
    this.addChild(this.cardExp);
  }
  async show(unnamed) {
    await super.show(unnamed);
    let card = unnamed.card;
    let card2 = ProcessManager.user.cards.getById(card.id);
    await this.cardExp.createNewLevelDesc(Fonts.OPEN_LOOT_CARD_NEW_LEVEL_DESC);
    this.cardExp.setExp(card2.exp - unnamed.count, card.exp, false).catch((error) => {
      Logger.warn(error);
    });
    await this.cardExp.createLevelDesc(Fonts.OPEN_LOOT_CARD_LEVEL_DESC);
    this.cardExp.setLevel(card2.lvl).catch((error2) => {
      Logger.warn(error2);
    });
    this.showActual(card2.exp, card.exp);
  }
  showActual(exp, exp2) {
    this.cardExp.setExp(exp, exp2, true).catch((error) => {
      Logger.warn(error);
    });
  }
}
