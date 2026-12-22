import { GameItemState } from "../../../scene/items/GameItemState.js";
import { BaseBehavior } from "../BaseBehavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
export class SwapUserBehavior extends BaseBehavior {
  async startAction() {
    await ProcessManager.game.scene.swapOwnerByItem(this.item, this.data.getParam("new"));
    let player = ProcessManager.game.getPlayer(this.item.getOwnerUID());
    this.item.swapStructure(player.race);
    await this.finishAction();
  }
  async finishAction() {
    await this.item.setState(GameItemState.BASE);
    await super.finishAction();
  }
}
