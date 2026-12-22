import { GameItemState } from "../../../scene/items/GameItemState.js";
import { BaseBehavior } from "../BaseBehavior.js";
export class BaseTargetFinderBehavior extends BaseBehavior {
  constructor(item, data, onComplete) {
    super(item, data, onComplete);
    this.toUnits = item.structure.damageToUnits[0] > 0;
    this.toBuildings = item.structure.damageToBuildings[0] > 0;
  }
  async onTick(deltaMs, gameplayFrames) {
    if (this.target) {
      if (this.target.state.equals(GameItemState.UNDEFINED)) {
        delete this.target;
      } else {
        if (await this.checkTarget(this.target)) {
          await this.onAttack();
          return;
        }
        delete this.target;
      }
    }
  }
  async checkTarget(target) {
    let dx = target.x - this.item.x;
    let dy = target.y - this.item.y;
    if (
      this.item.structure.attackRange <
      Math.sqrt(dx * dx + dy * dy) - (this.item.structure.radius + target.structure.radius)
    ) {
      return false;
    }
    this.target = target;
    return true;
  }
  async onAttack() {
    return this.item.setState(GameItemState.BASE);
  }
  async getTarget(list) {
    let target;
    let infinity = Infinity;
    let value;
    for (let point of list) {
      if (point.state.equals(GameItemState.UNDEFINED) || point.hp <= 0) {
        continue;
      }
      value = Math.abs(point.x - this.item.x) + Math.abs(point.y - this.item.y);
      if (infinity > value) {
        target = point;
        infinity = value;
      }
    }
    if (isFinite(infinity)) {
      if (await this.checkTarget(target)) {
        await this.onAttack();
      }
    }
  }
  async getOpponentItems(uid, list) {
    let item2;
    for (let item of uid.items) {
      if (item.owner) {
        item2 = item;
        if (!this.toUnits && item2.isDynamic()) {
          continue;
        }
        if (!this.toBuildings && !item2.isDynamic()) {
          continue;
        }
        if (!item2.owner.isFriendly(this.item.owner) && isFinite(item2.structure.hp)) {
          list.push(item2);
        }
      }
    }
  }
  async destroy() {
    await super.destroy();
    delete this.target;
  }
}
