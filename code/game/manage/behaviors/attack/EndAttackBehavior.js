import { BaseBehavior } from "../BaseBehavior.js";
import { GameActionMode } from "../../GameActionMode.js";
export class EndAttackBehavior extends BaseBehavior {
  async startAction() {
    await super.startAction();
    await this.item.removeBehavior(GameActionMode.ATTACK);
    await this.item.removeBehavior(GameActionMode.RELOAD_ATTACK);
    await this.finishAction();
  }
}
