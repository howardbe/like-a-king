import { BaseBehavior } from "../BaseBehavior.js";
import { GameItemState } from "../../../scene/items/GameItemState.js";
export class MineWorkBehavior extends BaseBehavior {
  async startAction() {
    await this.item.setState(GameItemState.ACTION);
  }
  async resume() {
    await super.resume();
    await this.item.setState(GameItemState.ACTION);
  }
}
