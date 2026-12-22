import { GameItemState } from "../../../scene/items/GameItemState.js";
import { SpaceTargetFinderBehavior } from "./SpaceTargetFinderBehavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
export class TowerBehavior extends SpaceTargetFinderBehavior {
  async startAction() {
    await this.item.setState(GameItemState.BASE);
    return super.startAction();
  }
  async onTick(deltaMs, gameplayFrames) {
    if (ProcessManager.game.localMode) {
      return super.onTick(deltaMs, gameplayFrames);
    }
  }
  async resume() {
    await super.resume();
    await this.item.setState(GameItemState.BASE);
  }
}
