import { GameActionData } from "../../GameActionData.js";
import { GameItemState } from "../../../scene/items/GameItemState.js";
import { BaseProcessBehavior } from "../BaseProcessBehavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameActionMode } from "../../GameActionMode.js";
import { CardAttackType } from "../../../../collections/world/cards/CardAttackType.js";
import { GameConfig } from "../../../GameConfig.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
export class AttackBehavior extends BaseProcessBehavior {
  constructor() {
    super(...arguments);
    this.distance = 0;
    this.speedX = 0;
    this.speedY = 0;
    this.moveSpeed = 0;
  }
  async initTime() {
    this.target = ProcessManager.game.scene.getItemById(this.data.getParam("target"));
    this.time = this.startTime + this.item.structure.attackSpeed;
  }
  async startAction() {
    await super.startAction();
    let dx = this.data.getParam("ix") - this.item.x;
    let dy = this.data.getParam("iy") - this.item.y;
    if (Math.abs(dx + dy) > this.item.structure.radius) {
      this.distance = Math.sqrt(dx * dx + dy * dy);
      let angle = Math.atan2(dy, dx);
      this.speedX = Math.cos(angle);
      this.speedY = Math.sin(angle);
      this.moveSpeed = (this.distance * GameConfig.DRAW_FPS) / (this.time - this.startTime);
    }
    await this.item.updateDirection(this.target.x - this.item.x);
    let a = this.time - ProcessManager.game.clientSession;
    if (a < GameConfig.MAX_FRAME_DELTA) {
      a = GameConfig.MAX_FRAME_DELTA;
    }
    await this.item.setState(GameItemState.ATTACK, {
      time: a,
    });
  }
  async onTick(deltaMs, gameplayFrames) {
    let distance = gameplayFrames * this.moveSpeed;
    if (this.distance > distance) {
      this.item.x += this.speedX * distance;
      this.item.y += this.speedY * distance;
      this.distance -= distance;
    } else if (this.distance) {
      this.distance = 0;
      this.item.x = this.data.getParam("ix");
      this.item.y = this.data.getParam("iy");
    }
    return super.onTick(deltaMs, gameplayFrames);
  }
  checkGuide() {
    let e = Math.floor((this.item.x + this.item.view.cHalfSize) / this.item.view.cSize);
    let t = Math.floor((this.item.y + this.item.view.cHalfSize) / this.item.view.cSize);
    if (e != this.item.guide.x || t != this.item.guide.y) {
      this.item.setGuide(this.item.view.grid.getTile(e, t), this.item.layer, false);
    }
  }
  async finishAction() {
    let gameActionData;
    if (this.target.state.isAlive()) {
      if (this.item.structure.attackType.equals(CardAttackType.RANGE)) {
        gameActionData = new GameActionData(this.item.getOwnerUID(), GameActionMode.BULLET, {
          uid: this.item.owner.uid,
          id: this.item.structure.bullet,
          target: this.target,
          from: this.item.id,
          x: this.item.guide.x,
          y: this.item.guide.y,
        });
        await ProcessManager.game.onAction(gameActionData);
      } else if (ProcessManager.game.localMode) {
        let damage = this.target.isBuild() ? this.item.structure.damageToBuildings : this.item.structure.damageToUnits;
        let t = damage[0] + Math.floor(Math.random() * (damage[1] - damage[0]));
        t = Math.floor((t / this.target.owner.power) * this.item.owner.power);
        await ProcessManager.game
          .makeAction(this.item.owner.uid, GameActionMode.DAMAGE, {
            id: this.target.id,
            from: this.item.id,
            value: t,
          })
          .catch((error) => Logger.warn("Error run user action:", error));
      }
    }
    gameActionData = new GameActionData(this.item.getOwnerUID(), GameActionMode.RELOAD_ATTACK, {
      s_t: this.time,
      target: this.target,
    });
    await this.item.onAction(gameActionData);
    await super.finishAction();
  }
}
