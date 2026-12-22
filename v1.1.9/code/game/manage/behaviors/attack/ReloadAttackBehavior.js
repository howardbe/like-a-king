import { GameItemState } from "../../../scene/items/GameItemState.js";
import { BaseProcessBehavior } from "../BaseProcessBehavior.js";
import { SceneEvent } from "../../../../../../code/game/events/SceneEvent.js";
export class ReloadAttackBehavior extends BaseProcessBehavior {
  constructor(item, data, time) {
    super(item, data, item.structure.reloadAttackSpeed, time);
  }
  async startAction() {
    if (this.item.state.equals(GameItemState.ATTACK)) {
      this.item.skin.addListener(SceneEvent.STATE_COMPLETE, this.reloadAnimComplete, this);
    } else {
      return this.reloadAnimComplete();
    }
  }
  async reloadAnimComplete() {
    this.item.skin.removeListener(SceneEvent.STATE_COMPLETE, this.reloadAnimComplete, this);
    return this.item.setState(GameItemState.BASE);
  }
  async finishAction() {
    this.item.skin.removeListener(SceneEvent.STATE_COMPLETE, this.reloadAnimComplete, this);
    return super.finishAction();
  }
}
