import { GameActionData } from "../../GameActionData.js";
import { GameItemState } from "../../../scene/items/GameItemState.js";
import { BaseProcessBehavior } from "../BaseProcessBehavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameActionMode } from "../../GameActionMode.js";
export class AttackBehavior extends BaseProcessBehavior {
  constructor(item, data, time) {
    super(item, data, item.structure.attackSpeed, time);
    this.target = ProcessManager.game.scene.getItemById(data.getParam("target"));
  }
  async startAction() {
    let dx = Math.abs(this.item.x - this.data.getParam("ix"));
    let dy = Math.abs(this.item.y - this.data.getParam("iy"));
    if (AttackBehavior.SHIFT_MAX < dx || AttackBehavior.SHIFT_MAX < dy) {
      this.item.x = this.data.getParam("ix");
      this.item.y = this.data.getParam("iy");
      let tile = this.item.view.grid.getTileByCartPosition(this.item.x, this.item.y);
      this.item.setGuide(tile, this.item.layer, false);
    }
    await this.item.updateDirection(this.target.x - this.item.x);
    await this.item.setState(GameItemState.ATTACK);
    await super.startAction();
  }
  async finishAction() {
    if (this.target.hp) {
      let gameActionData = new GameActionData(this.item.getOwnerUID(), GameActionMode.RELOAD_ATTACK, {});
      let item = this.item;
      await item.onAction(gameActionData);
      await super.finishAction();
    } else {
      await super.finishAction();
    }
  }
  static SHIFT_MAX = 100;
}
