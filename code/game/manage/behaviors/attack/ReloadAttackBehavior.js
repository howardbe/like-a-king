import { GameItemState } from "../../../scene/items/GameItemState.js";
import { BaseProcessBehavior } from "../BaseProcessBehavior.js";
import { SceneEvent } from "../../../events/SceneEvent.js";
import { GameActionData } from "../../GameActionData.js";
import { GameActionMode } from "../../GameActionMode.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
export class ReloadAttackBehavior extends BaseProcessBehavior {
  async initTime() {
    this.time = this.startTime + this.item.structure.reloadAttackSpeed;
  }
  async startAction() {
    await super.startAction();
    this.target = this.data.getParam("target");
    if (!this.item.state.equals(GameItemState.ATTACK)) {
      return this.reloadAnimComplete();
    }
    this.item.skin.addListener(SceneEvent.STATE_COMPLETE, this.reloadAnimComplete, this);
  }
  async pause() {
    this.item.skin.removeListener(SceneEvent.STATE_COMPLETE, this.reloadAnimComplete, this);
    return super.pause();
  }
  async reloadAnimComplete() {
    this.item.skin.removeListener(SceneEvent.STATE_COMPLETE, this.reloadAnimComplete, this);
    if (this.item.state.isAlive()) {
      await this.item.setState(GameItemState.BASE);
    }
  }
  async finishAction() {
    let flag;
    await super.finishAction();
    await this.item.setState(GameItemState.BASE);
    this.item.skin.removeListener(SceneEvent.STATE_COMPLETE, this.reloadAnimComplete, this);
    if (ProcessManager.game.localMode && this.target.state.isAlive()) {
      let dx = this.item.x - this.target.x;
      let dy = this.item.y - this.target.y;
      let value = this.item.structure.radius + this.target.structure.radius;
      if (Math.sqrt(dx * dx + dy * dy) <= value + this.item.structure.attackRange) {
        flag = true;
      }
    }
    if (!this.target.state.isAlive() || (ProcessManager.game.localMode && !flag)) {
      if (ProcessManager.game.localMode) {
        await ProcessManager.game
          .makeAction(this.item.owner.uid, GameActionMode.END_ATTACK, {
            id: this.item.id,
          })
          .catch((error) => Logger.warn("Error run user action:", error));
      }
    } else {
      let gameActionData = new GameActionData(this.item.owner.uid, GameActionMode.ATTACK, {
        id: this.item.id,
        target: this.target.id,
        x: this.item.guide.x,
        y: this.item.guide.y,
        s_t: this.time,
        from: this.item.id,
      });
      await this.item.onAction(gameActionData);
    }
  }
}
