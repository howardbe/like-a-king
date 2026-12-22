import { GameItemState } from "../../../scene/items/GameItemState.js";
import { WayTargetFinderBehavior } from "./WayTargetFinderBehavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
export class PatrolBehavior extends WayTargetFinderBehavior {
  async init() {
    await super.init();
    this.nextPoint = this.way[this.pt];
    let userItem = ProcessManager.game.scene.getUserItemByPosition(this.item.getOwnerUID(), this.item.guide);
    if (this.nextPoint.x < this.item.guide.x) {
      this.item.x -= userItem.structure.radius;
      this.direction = -1;
    } else if (this.nextPoint.x > this.item.guide.x) {
      this.item.x += userItem.structure.radius;
      this.direction = 1;
    } else if (this.nextPoint.y < this.item.guide.y) {
      this.item.y -= userItem.structure.radius;
    } else {
      this.item.y += userItem.structure.radius;
    }
    this.moveSpeed = this.item.structure.moveSpeed;
    await this.item.updateDirection(this.direction);
    await this.calculate();
  }
  async startAction() {
    return this.item.setState(GameItemState.MOVE);
  }
  async resume() {
    for (let pt2 = this.pt; pt2 < this.way.length - 1; pt2++) {
      if (this.item.guide.equals(this.way[pt2])) {
        this.pt = this.pt < pt2 ? pt2 : this.pt;
        this.nextPoint = this.way[this.pt];
        break;
      }
    }
    await super.resume();
    await this.calculate();
  }
  async calculate() {
    if (this.nextPoint) {
      let direction = this.nextPoint.cartX - this.item.x + this.item.shiftX;
      let dy = this.nextPoint.cartY - this.item.y + this.item.shiftY;
      this.distance = Math.sqrt(direction * direction + dy * dy);
      let angle = Math.atan2(dy, direction);
      this.speedX = Math.cos(angle);
      this.speedY = Math.sin(angle);
      this.direction = direction;
      await this.item.updateDirection(this.direction);
    }
  }
  async onTick(deltaMs, gameplayFrames) {
    await super.onTick(deltaMs, gameplayFrames);
    if (this.target) {
      return;
    } else if (!this.item.state.equals(GameItemState.MOVE)) {
      await this.item.setState(GameItemState.MOVE);
    }
    if (!this.nextPoint) {
      if (this.pt >= this.way.length - 1) {
        await this.finishAction();
        return;
      }
      this.pt++;
      this.nextPoint = this.way[this.pt];
      await this.calculate();
    }
    let distance = gameplayFrames * this.moveSpeed;
    if (this.distance < distance) {
      this.item.x = this.nextPoint.cartX + this.item.shiftX;
      this.item.y = this.nextPoint.cartY + this.item.shiftY;
      delete this.nextPoint;
      return;
    }
    this.item.x += this.speedX * distance;
    this.item.y += this.speedY * distance;
    this.distance -= distance;
    let unnamed = Math.floor((this.item.x + this.item.view.cHalfSize) / this.item.view.cSize);
    let unnamed2 = Math.floor((this.item.y + this.item.view.cHalfSize) / this.item.view.cSize);
    if (unnamed != this.item.guide.x || unnamed2 != this.item.guide.y) {
      this.item.setGuide(this.item.view.grid.getTile(unnamed, unnamed2), this.item.layer, false);
    }
  }
}
