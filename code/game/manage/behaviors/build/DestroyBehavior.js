import { GameItemState } from "../../../scene/items/GameItemState.js";
import { GameItemAssetType } from "../../../scene/items/assets/GameItemAssetType.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { BaseProcessBehavior } from "../BaseProcessBehavior.js";
import { GameActionMode } from "../../GameActionMode.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
export class DestroyBehavior extends BaseProcessBehavior {
  async initTime() {
    this.time = this.startTime + this.item.structure.timeToBuild;
  }
  async startAction() {
    await super.startAction();
    if (
      ProcessManager.game.localMode &&
      ProcessManager.game.waysManager.getWayByKey(this.item.owner.uid, this.item.guide.key)
    ) {
      await ProcessManager.game.makeAction(this.item.owner.uid, GameActionMode.REMOVE_WAY, {
        id: this.item.id,
        from: 0,
      });
    }
    await this.item.showAsset(GameItemAssetType.BUILDER);
    await this.item.setState(GameItemState.DESTROY);
    if (!this.item.owner.isOwner && this.item.structure.destroyPrice > 0) {
      this.item.owner.spendCoins(this.item.structure.destroyPrice);
    }
  }
  async finishAction() {
    if (ProcessManager.game.localMode) {
      await ProcessManager.game
        .makeAction(this.item.owner.uid, GameActionMode.DESTROY_COMPLETE, {
          id: this.item.id,
        })
        .catch((error) => Logger.warn("Error run user action:", error));
    }
    return super.finishAction();
  }
}
