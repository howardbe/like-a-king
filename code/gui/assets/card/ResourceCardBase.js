import { CardBase } from "./CardBase.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
export class ResourceCardBase extends CardBase {
  constructor(structure) {
    super("resourceCardFront.png");
    this.structure = structure;
  }
  async showName() {
    await this.createName(Fonts.CARD_NAME, "cardNameBack_resources.png").catch((error) => {
      Logger.warn(error);
    });
    this.setName(this.structure.names[0]).catch((error2) => {
      Logger.warn(error2);
    });
  }
  async showIcon() {
    return this.createIcon(this.structure.iconBig, 0, 0.8, 1).catch((error) => {
      Logger.warn(error);
    });
  }
  async showCount(e) {
    await this.createCount(Fonts.CARD_XCOUNT);
    this.setCount("x" + e);
  }
}
