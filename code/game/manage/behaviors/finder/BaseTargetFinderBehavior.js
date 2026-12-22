import { BaseBehavior } from "../BaseBehavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameActionMode } from "../../GameActionMode.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
export class BaseTargetFinderBehavior extends BaseBehavior {
  constructor(item, data, onComplete) {
    super(item, data, onComplete);
    this.toUnits = item.structure.damageToUnits[0] > 0;
    this.toBuildings = item.structure.damageToBuildings[0] > 0;
  }
  async onTick(deltaMs, gameplayFrames) {
    if (this.target) {
      if (this.target.state.isAlive()) {
        if (await this.checkDistance(this.target)) {
          await this.onAttack();
          return;
        }
        delete this.target;
      } else {
        delete this.target;
      }
    }
  }
  async onAttack() {
    let params = {
      id: this.item.id,
      target: this.target.id,
    };
    if (!this.item.isBuild()) {
      params.ix = this.item.x;
      params.iy = this.item.y;
    }
    await ProcessManager.game
      .makeAction(this.item.owner.uid, GameActionMode.START_ATTACK, params)
      .catch((error) => Logger.warn("Error run user action:", error));
  }
  async checkDistance(target, infinity = Infinity) {
    if (!isFinite(infinity)) {
      let dx = target.x - this.item.x;
      let dy = target.y - this.item.y;
      infinity = Math.sqrt(dx * dx + dy * dy);
    }
    return this.item.structure.attackRange + this.item.structure.radius + target.structure.radius > infinity;
  }
  async getOpponentItems(uid, list) {
    let item2;
    for (let item of uid.items) {
      if (item.owner) {
        item2 = item;
        if ((!this.toBuildings && item2.isBuild()) || (!this.toUnits && !item2.isBuild())) {
          continue;
        }
        if (!item2.owner.isFriendly(this.item.owner) && item2.state.isAlive() && isFinite(item2.structure.hp)) {
          list.push(item2);
        }
      }
    }
  }
  async getTarget(list) {
    let target;
    let distance;
    let infinity = Infinity;
    for (let point of list) {
      if (!point.state.isAlive()) {
        continue;
      }
      let dx = point.x - this.item.x;
      let dy = point.y - this.item.y;
      distance = Math.sqrt(dx * dx + dy * dy);
      if (infinity > distance) {
        target = point;
        infinity = distance;
      }
    }
    if (target && (await this.checkDistance(target, infinity))) {
      this.target = target;
      await this.onAttack();
    }
  }
}
