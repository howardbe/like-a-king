import { DeathBehavior } from "../base/DeathBehavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
export class DestroyCompleteBehavior extends DeathBehavior {
  async startAction() {
    if (this.item.structure.destroyPrice < 0) {
      this.item.owner.spendCoins(this.item.structure.destroyPrice);
    }
    await ProcessManager.game.abilityOperator.makeMineDecor(this.item, this.data.params);
    return super.startAction();
  }
}
