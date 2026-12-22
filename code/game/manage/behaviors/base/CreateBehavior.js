import { BaseBehavior } from "../BaseBehavior.js";
import { GameItemState } from "../../../scene/items/GameItemState.js";
export class CreateBehavior extends BaseBehavior {
  async startAction() {
    return this.item.setState(GameItemState.CREATE);
  }
}
