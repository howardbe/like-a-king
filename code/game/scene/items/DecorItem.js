import { GameItem } from "./GameItem.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
export class DecorItem extends GameItem {
  constructor(view, structure) {
    super(view, structure, 0.9);
  }
  swapStructure(race) {
    let structure = this.structure.getByRace(race);
    if (structure) {
      this.structure = structure;
    }
    this.skin.onChangeStructure().catch((error) => {
      Logger.warn("Swap structure error:", error);
    });
  }
}
