import { BaseBehavior } from "../BaseBehavior.js";
import { GameItemAssetType } from "../../../scene/items/assets/GameItemAssetType.js";
export class MineBehavior extends BaseBehavior {
  async startAction() {
    this.item.owner.appendCoins(this.item.mineCoins);
    if (this.item.owner.isOwner) {
      await this.item.removeAsset(GameItemAssetType.MINE);
      await this.item.showAsset(GameItemAssetType.MINE);
    }
    await this.finishAction();
  }
}
