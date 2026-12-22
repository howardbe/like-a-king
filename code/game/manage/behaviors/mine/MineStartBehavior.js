import { BaseBehavior } from "../BaseBehavior.js";
import { GameActionData } from "../../GameActionData.js";
import { GameActionMode } from "../../GameActionMode.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { GameItemAssetType } from "../../../scene/items/assets/GameItemAssetType.js";
import { CardType } from "../../../../collections/world/cards/CardType.js";
import { BaseProcessBehavior } from "../BaseProcessBehavior.js";
import { GameConfig } from "../../../GameConfig.js";
export class MineStartBehavior extends BaseBehavior {
  async startAction() {
    if (this.item.structure.cardType.equals(CardType.CASTLE) && this.item.owner.isOwner) {
      await this.item.showAsset(GameItemAssetType.CASTLE_START);
    }
    await this.item.removeAsset(GameItemAssetType.BUILDER);
    await this.item.removeBehavior(GameActionMode.BUILD);
    let gameActionData = new GameActionData(this.item.getOwnerUID(), GameActionMode.MINE_PROCESS, {
      s_t: this.data.time - BaseProcessBehavior.getShiftTime(this.data.time) + GameConfig.DRAW_FPS,
    });
    await this.item.onAction(gameActionData).catch((error) => {
      Logger.warn("Run mine process action error:", error);
    });
    return this.finishAction();
  }
}
