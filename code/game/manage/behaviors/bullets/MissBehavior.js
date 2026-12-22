import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameItemState } from "../../../scene/items/GameItemState.js";
import { SceneEvent } from "../../../events/SceneEvent.js";
import { BaseGPFrameBehavior } from "../BaseGPFrameBehavior.js";
export class MissBehavior extends BaseGPFrameBehavior {
  constructor(item, data, onComplete) {
    super(item, data, onComplete);
  }
  async startAction() {
    await super.startAction();
    if (this.item.structure.hitState) {
      this.item.skin.addListener(SceneEvent.STATE_COMPLETE, this.finishAction, this);
      await this.item.setState(GameItemState.MISS);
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
