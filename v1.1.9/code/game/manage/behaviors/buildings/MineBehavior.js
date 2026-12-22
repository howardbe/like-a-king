import { BaseBehavior } from "../BaseBehavior.js";
import { GameItemState } from "../../../scene/items/GameItemState.js";
import { SceneEvent } from "../../../../../../code/game/events/SceneEvent.js";
export class MineBehavior extends BaseBehavior {
  async startAction() {
    let coins = this.data.getParam("coins");
    if (coins) {
      this.item.owner.appendCoins(this.data.getParam("coins"));
    } else {
      false;
    }
    this.item.skin.addListener(SceneEvent.STATE_COMPLETE, this.finishAction, this);
    await this.item.setState(GameItemState.MINE);
  }
  async finishAction() {
    await this.item.setState(GameItemState.ACTION);
    await super.finishAction();
  }
  async destroy() {
    this.item.skin.removeListener(SceneEvent.STATE_COMPLETE, this.finishAction, this);
    await super.destroy();
  }
}
