import { BaseTargetFinderBehavior } from "./BaseTargetFinderBehavior.js";
import { GameConfig } from "../../../GameConfig.js";
export class SpaceTargetFinderBehavior extends BaseTargetFinderBehavior {
  constructor() {
    super(...arguments);
    this.delayer = 0;
  }
  async startAction() {
    this.space = this.item.space;
    return super.startAction();
  }
  async onTick(deltaMs, gameplayFrames) {
    this.delayer++;
    if (this.delayer < GameConfig.TOWER_FINDER_D) {
      return;
    }
    await super.onTick(deltaMs, gameplayFrames);
    let list = [];
    await this.getNeighborTargets(list);
    await this.getTarget(list);
  }
  async getNeighborTargets(e) {
    for (let spaceItem of this.space) {
      await this.getOpponentItems(spaceItem, e);
    }
  }
}
