import { BaseBehavior } from "../BaseBehavior.js";
import { GameItemState } from "../../../scene/items/GameItemState.js";
export class TowerBehavior extends BaseBehavior {
  async startAction() {
    await this.item.setState(GameItemState.BASE);
  }
  async resume() {
    await this.item.setState(GameItemState.BASE);
  }
}
