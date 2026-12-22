import { GameItemState } from "../../../scene/items/GameItemState.js";
import { BaseBehavior } from "../BaseBehavior.js";
export class WaitBehavior extends BaseBehavior {
  async startAction() {
    await this.item.setState(GameItemState.WAIT);
    await super.startAction();
  }
}
