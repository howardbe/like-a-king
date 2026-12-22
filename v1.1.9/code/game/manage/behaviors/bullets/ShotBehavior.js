import { BaseBehavior } from "../BaseBehavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameItemState } from "../../../scene/items/GameItemState.js";
import { SceneEvent } from "../../../../../../code/game/events/SceneEvent.js";
export class ShotBehavior extends BaseBehavior {
  constructor(item, data, onComplete) {
    super(item, data, onComplete);
  }
  async startAction() {
    await super.startAction();
    if (this.item.structure.hitState) {
      this.item.skin.addListener(SceneEvent.STATE_COMPLETE, this.finishAction, this);
      await this.item.setState(GameItemState.HIT);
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
