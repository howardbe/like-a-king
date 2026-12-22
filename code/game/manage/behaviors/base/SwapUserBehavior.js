import { GameItemState } from "../../../scene/items/GameItemState.js";
import { BaseBehavior } from "../BaseBehavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameActionMode } from "../../GameActionMode.js";
import { GameItemAssetType } from "../../../scene/items/assets/GameItemAssetType.js";
export class SwapUserBehavior extends BaseBehavior {
  async startAction() {
    await this.item.removeBehavior(GameActionMode.DESTROY_STONE);
    await this.item.removeBehavior(GameActionMode.DESTROY_TREE);
    await this.item.removeAsset(GameItemAssetType.BUILDER);
    let owner = await ProcessManager.game.scene.getOwnerByTile(this.item.guide);
    await ProcessManager.game.scene.swapOwnerByItem(this.item, owner);
    await this.item.setState(GameItemState.BASE);
    let player = ProcessManager.game.getPlayer(this.item.getOwnerUID());
    this.item.swapStructure(player.race);
    await this.finishAction();
  }
}
