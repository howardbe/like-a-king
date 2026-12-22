import { GameItemState } from "../../../scene/items/GameItemState.js";
import { GameItemAssetType } from "../../../scene/items/assets/GameItemAssetType.js";
import { BaseProcessBehavior } from "../BaseProcessBehavior.js";
import { GameConfig } from "../../../GameConfig.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameActionMode } from "../../GameActionMode.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { PlayerStatus } from "../../../data/PlayerStatus.js";
export class LeaveGameBehavior extends BaseProcessBehavior {
  async initTime() {
    this.time = ProcessManager.game.clientSession + GameConfig.LEAVE_TIME;
  }
  async startAction() {
    super.startAction();
    await this.item.setState(GameItemState.LEAVE);
    await this.item.removeAsset(GameItemAssetType.CASTLE_START);
    await this.item.removeAsset(GameItemAssetType.CASTLE_HP);
    await this.item.removeAsset(GameItemAssetType.COINS);
    await this.item.showAsset(GameItemAssetType.CASTLE_LEAVE);
  }
  async finishAction() {
    if (ProcessManager.game.localMode) {
      this.item.owner.setStatus(PlayerStatus.LOSE_LEAVE);
      await ProcessManager.game
        .makeAction(this.item.owner.uid, GameActionMode.DEATH, {
          id: this.item.id,
        })
        .catch((error) => Logger.warn("Error run user action:", error));
    }
  }
}
