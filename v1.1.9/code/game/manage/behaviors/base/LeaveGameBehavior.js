import { GameItemState } from "../../../scene/items/GameItemState.js";
import { BaseBehavior } from "../BaseBehavior.js";
import { SceneEvent } from "../../../../../../code/game/events/SceneEvent.js";
export class LeaveGameBehavior extends BaseBehavior {
  async startAction() {
    this.item.skin.addListener(SceneEvent.STATE_COMPLETE, this.finishAction, this);
    await this.item.setState(GameItemState.LEAVE);
  }
  async pause() {
    await super.pause();
    this.item.skin.removeListener(SceneEvent.STATE_COMPLETE, this.finishAction, this);
  }
  async finishAction() {
    await this.item.setState(GameItemState.BASE);
    await super.finishAction();
  }
  async destroy() {
    this.item.skin.removeListener(SceneEvent.STATE_COMPLETE, this.finishAction, this);
    await super.destroy();
  }
}
