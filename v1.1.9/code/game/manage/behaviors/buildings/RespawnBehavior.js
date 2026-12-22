import { GameItemState } from "../../../scene/items/GameItemState.js";
import { BaseBehavior } from "../BaseBehavior.js";
export class RespawnBehavior extends BaseBehavior {
  async startAction() {
    await this.item.setState(GameItemState.ACTION);
  }
}
