import { BaseBehavior } from "../BaseBehavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameActionData } from "../../GameActionData.js";
import { GameActionMode } from "../../GameActionMode.js";
export class BornBehavior extends BaseBehavior {
  async startAction() {
    let way = ProcessManager.game.waysManager.getWayByKey(this.item.getOwnerUID(), this.item.guide.key);
    this.item.shiftX = this.data.getParam("sX");
    this.item.shiftY = this.data.getParam("sY");
    let gameActionData = new GameActionData(this.item.getOwnerUID(), GameActionMode.PATROL, {
      way: way,
    });
    await this.item.onAction(gameActionData);
    await this.finishAction();
  }
}
