import { BaseBehavior } from "../BaseBehavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameItemState } from "../../../scene/items/GameItemState.js";
import { SceneEvent } from "../../../events/SceneEvent.js";
import { GameActionMode } from "../../GameActionMode.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
export class ShotBehavior extends BaseBehavior {
  constructor(item, data, onComplete) {
    super(item, data, onComplete);
  }
  async startAction() {
    await super.startAction();
    if (this.item.structure.hitState) {
      this.item.skin.addListener(SceneEvent.STATE_COMPLETE, this.finishAction, this);
      await this.item.setState(GameItemState.HIT);
      let target = this.data.getParam("target");
      if (target.state.isAlive() && ProcessManager.game.localMode) {
        let from = this.data.getParam("from");
        let item = ProcessManager.game.scene.getItemById(from);
        if (item) {
          let damage = target.isBuild() ? item.structure.damageToBuildings : item.structure.damageToUnits;
          let a = damage[0] + Math.floor(Math.random() * (damage[1] - damage[0]));
          a = Math.floor((a / target.owner.power) * this.item.owner.power);
          await ProcessManager.game
            .makeAction(this.item.owner.uid, GameActionMode.DAMAGE, {
              id: target.id,
              value: a,
              from: this.data.getParam("from"),
            })
            .catch((error) => Logger.warn("Error run user action:", error));
        } else {
          await this.finishAction();
        }
      }
    } else {
      await this.finishAction();
    }
  }
  async finishAction() {
    this.item.skin.removeListener(SceneEvent.STATE_COMPLETE, this.finishAction, this);
    await this.item.setState(GameItemState.UNDEFINED);
    await ProcessManager.game.removeItem(this.item);
  }
}
