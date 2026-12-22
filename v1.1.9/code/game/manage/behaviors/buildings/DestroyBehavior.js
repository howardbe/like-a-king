import { BaseProcessBehavior } from "../BaseProcessBehavior.js";
import { GameItemState } from "../../../scene/items/GameItemState.js";
import { GameActionData } from "../../GameActionData.js";
import { GameActionMode } from "../../GameActionMode.js";
import { GameItemAssetType } from "../../../scene/items/assets/GameItemAssetType.js";
export class DestroyBehavior extends BaseProcessBehavior {
  constructor(item, data, time) {
    super(item, data, item.structure.timeToBuild, time);
  }
  async startAction() {
    await this.item.setState(GameItemState.DESTROY);
    await this.showDestroyer();
    if (!this.item.owner.isOwner && this.item.structure.destroyPrice > 0) {
      this.item.owner.spendCoins(this.item.structure.destroyPrice);
    }
  }
  showDestroyer() {
    return this.item.showAsset(GameItemAssetType.BUILDER);
  }
  async finishAction() {
    let gameActionData = new GameActionData(this.item.getOwnerUID(), GameActionMode.DEATH, {});
    await this.item.onAction(gameActionData);
    if (this.item.structure.destroyPrice < 0) {
      this.item.owner.spendCoins(this.item.structure.destroyPrice);
    }
  }
}
