import { BaseBehavior } from "../BaseBehavior.js";
import { GameActionMode } from "../../GameActionMode.js";
import { GameActionData } from "../../GameActionData.js";
import { BaseProcessBehavior } from "../BaseProcessBehavior.js";
export class StartAttackBehavior extends BaseBehavior {
  async startAction() {
    await super.startAction();
    await this.item.removeBehavior(GameActionMode.ATTACK);
    await this.item.removeBehavior(GameActionMode.RELOAD_ATTACK);
    let gameActionData = new GameActionData(this.item.owner.uid, GameActionMode.ATTACK, {
      id: this.item.id,
      target: this.data.getParam("target"),
      ix: this.data.getParam("ix"),
      iy: this.data.getParam("iy"),
      s_t: this.data.time - BaseProcessBehavior.getShiftTime(this.data.time),
    });
    await this.item.onAction(gameActionData);
    await this.finishAction();
  }
}
