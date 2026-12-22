import { GameItemState } from "../../../scene/items/GameItemState.js";
import { GameActionData } from "../../GameActionData.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameConfig } from "../../../GameConfig.js";
import { BaseGPFrameBehavior } from "../../../../../../code/game/manage/behaviors/BaseGPFrameBehavior.js";
import { GameActionMode } from "../../GameActionMode.js";
const Point = PIXI.Point;
export class BulletBehavior extends BaseGPFrameBehavior {
  constructor(item2, data, onComplete) {
    super(item2, data, onComplete);
    let item = ProcessManager.game.scene.getItemById(data.getParam("target"));
    if (!item) {
      throw new Error(this + " bullet behavior error! Target id not found");
    }
    this.target = item;
    this.guide = new Point(item.x, item.y);
  }
  async startAction() {
    await super.startAction();
    await this.item.setState(GameItemState.MOVE);
    let item = ProcessManager.game.scene.getItemById(this.data.getParam("from"));
    if (!item) {
      throw new Error(this + " start bullet action error");
    }
    let dx = this.guide.x - item.x;
    let dy = this.guide.y - item.top;
    if (item.structure.bulletFrom) {
      if (dx < 0) {
        this.item.x = item.x + item.structure.bulletFrom[0].x * this.item.skin.scale;
        this.item.y = item.y + item.structure.bulletFrom[0].y * this.item.skin.scale;
      } else {
        this.item.x = item.x + item.structure.bulletFrom[1].x * this.item.skin.scale;
        this.item.y = item.y + item.structure.bulletFrom[1].y * this.item.skin.scale;
      }
    } else {
      let angle = Math.atan2(dy, dx);
      this.item.x = item.x + Math.cos(angle) * item.structure.radius;
      this.item.y = item.top + Math.sin(angle) * item.structure.radius;
    }
    this.from = new Point(this.item.x, this.item.y);
    this.force0 = this.item.structure.mass;
    if (!this.item.structure.rotFix) {
      this.item.skin.rotation = Math.atan2(dy - this.force0, dx) + 1.5708;
    }
  }
  async onTick(deltaMs, gameplayFrames) {
    await super.onTick(deltaMs, gameplayFrames);
    if (this.target && !this.target.state.equals(GameItemState.UNDEFINED)) {
      this.guide.x = this.target.x;
      this.guide.y = this.target.center;
    }
    let dx = this.guide.x - this.item.x;
    let dy = this.guide.y - this.item.y;
    let distance = Math.sqrt(dx * dx + dy * dy);
    let value = (this.item.structure.moveSpeed * deltaMs) / GameConfig.DRAW_FPS;
    if (distance < value) {
      this.item.x = this.guide.x;
      this.item.y = this.guide.y;
      this.item.skin.z = 0;
      if (this.target && !this.target.state.equals(GameItemState.UNDEFINED)) {
        await this.shot();
      } else {
        await this.miss();
      }
    } else {
      let angle = Math.atan2(dy, dx);
      dx = Math.cos(angle) * value;
      dy = Math.sin(angle) * value;
      this.item.x += dx;
      this.item.y += dy;
      let dx2 = this.from.x - this.guide.x;
      let dy2 = this.from.y - this.guide.y;
      let distance2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
      let value2 = distance / distance2;
      let value3 = this.force0 * 2 * value2 - this.force0;
      this.item.skin.z += value3;
      if (!this.item.structure.rotFix) {
        if (value3 <= -this.force0) {
          this.item.skin.rotation = Math.atan2(dy, dx) + 1.5708;
        } else {
          this.item.skin.rotation = Math.atan2(dy - value3, dx) + 1.5708;
        }
      }
      await this.item.updateDirection(dx);
    }
  }
  async shot() {
    let gameActionData = new GameActionData(this.item.getOwnerUID(), GameActionMode.SHOT, {
      id: this.item.id,
    });
    await ProcessManager.game.onAction(gameActionData);
    await this.finishAction();
  }
  async miss() {
    let gameActionData = new GameActionData(this.item.getOwnerUID(), GameActionMode.MISS, {
      id: this.item.id,
    });
    await ProcessManager.game.onAction(gameActionData);
    await this.finishAction();
  }
}
