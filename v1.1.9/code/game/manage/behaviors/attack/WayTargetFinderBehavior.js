import { BaseTargetFinderBehavior } from "./BaseTargetFinderBehavior.js";
export class WayTargetFinderBehavior extends BaseTargetFinderBehavior {
  async init() {
    this.pt = 1;
    this.foundD = Math.round(this.item.structure.attackRange / this.item.view.cSize);
    this.way = this.data.getParam("way");
  }
  async onTick(deltaMs, gameplayFrames) {
    await super.onTick(deltaMs, gameplayFrames);
    if (this.target) {
      return;
    }
    let list = [];
    for (let pt2 = this.pt; pt2 <= this.pt + this.foundD; pt2++) {
      if (list.length || !this.way[pt2]) {
        break;
      }
      await this.getOpponentItems(this.way[pt2], list);
    }
    await this.getTarget(list);
  }
  async destroy() {
    delete this.way;
    await super.destroy();
  }
}
