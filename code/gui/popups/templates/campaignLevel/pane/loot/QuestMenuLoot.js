import { ChestBase } from "../../../../../assets/chest/ChestBase.js";
import { ChestState } from "../../../../../assets/chest/ChestState.js";
export class QuestMenuLoot extends ChestBase {
  constructor(structure) {
    super(structure);
    this.setState(ChestState.LOCKED);
    this.scale.set(0.72);
  }
}
