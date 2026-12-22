import { GameItemState } from "../../../scene/items/GameItemState.js";
import { GameConfig } from "../../../GameConfig.js";
import { BaseTargetFinderBehavior } from "./BaseTargetFinderBehavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
export class PatrolBehavior extends BaseTargetFinderBehavior {
  async startAction() {
    await this.item.setState(GameItemState.MOVE);
    this.startTime = this.data.getParam("startTime");
    this.way = this.data.getParam("way");
    this.pt = this.data.getParam("pt");
    this.nextPoint = this.way[this.pt];
    this.findD = Math.round(this.item.structure.attackRange / this.item.view.cSize);
    this.item.from = this.way[0];
    await this.calculate();
    return super.startAction();
  }
  async calculate() {
    if (this.item.checkGuide()) {
      this.pt = this.way.indexOf(this.item.guide);
      this.nextPoint = this.way.length <= this.pt ? this.way[this.pt] : undefined;
    }
    if (this.nextPoint) {
      let dx = this.nextPoint.cartX - this.item.x + this.item.shiftX;
      let dy = this.nextPoint.cartY - this.item.y + this.item.shiftY;
      this.distance = dx && dy ? Math.sqrt(dx * dx + dy * dy) : Math.abs(dx + dy);
      let angle = Math.atan2(dy, dx);
      this.speedX = Math.cos(angle);
      this.speedY = Math.sin(angle);
      let startTime = (this.distance / this.item.structure.moveSpeed) * GameConfig.DRAW_FPS;
      this.startTime += startTime;
      this.moveSpeed = (this.distance * GameConfig.DRAW_FPS) / startTime;
      await this.item.updateDirection(dx);
      this.findPt = this.pt - 1;
    }
  }
  async onTick(deltaMs, gameplayFrames) {
    if (ProcessManager.game.localMode) {
      await super.onTick(deltaMs, gameplayFrames);
      if (this.target) {
        return;
      }
      await this.findTarget();
      if (this.target) {
        return;
      }
    }
    if (!this.nextPoint) {
      if (this.pt == -1 || this.pt >= this.way.length - 1) {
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
      return this.onTick(deltaMs, gameplayFrames * (1 - this.distance / distance));
    }
    this.item.x += this.speedX * distance;
    this.item.y += this.speedY * distance;
    this.distance -= distance;
    this.item.checkGuide();
  }
  async findTarget() {
    let list = [];
    for (let findPt = this.findPt; findPt <= this.pt + this.findD && !list.length && this.way[findPt]; findPt++) {
      await this.getOpponentItems(this.way[findPt], list);
    }
    await this.getTarget(list);
  }
  async resume() {
    await super.resume();
    await this.item.setState(GameItemState.MOVE);
    this.startTime = this.item.ai.lastUpdate;
    await this.calculate();
  }
  static MAX_SPEED_TIME = 150;
}
