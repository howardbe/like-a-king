import { BaseBehavior } from "../BaseBehavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameActionMode } from "../../GameActionMode.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
export class DamageBehavior extends BaseBehavior {
  async startAction() {
    if (this.item.state.isAlive()) {
      let value = this.data.getParam("value");
      let from = this.data.getParam("from");
      let item = ProcessManager.game.scene.getItemById(from);
      value = await ProcessManager.game.abilityOperator.makeCritical(item, value, this.data.params);
      value = await ProcessManager.game.abilityOperator.makeBerserk(item, value, this.data.params);
      await ProcessManager.game.abilityOperator.makeSplashAttack(item, this.item, value, this.data.params);
      await ProcessManager.game.abilityOperator.makeMarauder(item, this.item, this.data.params);
      await ProcessManager.game.abilityOperator.makeVampire(item, this.item, value, this.data.params);
      value = await ProcessManager.game.abilityOperator.makeReturn(item, this.item, value, this.data.params);
      value = await ProcessManager.game.abilityOperator.makeAllyDef(this.item, value, this.data.params);
      value = await ProcessManager.game.abilityOperator.makeEnemyDef(this.item, value, this.data.params);
      value = await ProcessManager.game.abilityOperator.makeMoveDef(this.item, value, this.data.params);
      value = await ProcessManager.game.abilityOperator.makeMiss(item, this.item, value, this.data.params);
      this.item.onDamage(value);
      if (ProcessManager.game.localMode && !this.item.hp && this.item.state.isAlive()) {
        await ProcessManager.game
          .makeAction(this.item.owner.uid, GameActionMode.DEATH, {
            id: this.item.id,
            from: this.data.getParam("from"),
          })
          .catch((error) => Logger.warn("Error on action DEATH:", error));
        return;
      }
    }
    await this.finishAction();
  }
}
