import { BaseBehavior } from "../BaseBehavior.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameActionData } from "../../GameActionData.js";
import { GameActionMode } from "../../GameActionMode.js";
export class BornBehavior extends BaseBehavior {
  async startAction() {
    let way = ProcessManager.game.waysManager.getWayByKey(this.item.getOwnerUID(), this.data.getParam("way"));
    if (ProcessManager.game.localMode) {
      await ProcessManager.game.waysManager.addUnit(way[0].key, this.item);
    }
    this.item.shiftX = this.data.getParam("sX");
    this.item.shiftY = this.data.getParam("sY");
    let dx = this.data.getParam("fX") - this.item.x;
    this.item.x = this.data.getParam("fX");
    this.item.y = this.data.getParam("fY");
    this.item.checkGuide();
    await this.item.updateDirection(dx);
    let gameActionData = new GameActionData(this.item.getOwnerUID(), GameActionMode.PATROL, {
      way: way,
      startTime: this.data.time,
      pt: this.data.getParam("pt"),
    });
    await this.item.onAction(gameActionData);
    await this.finishAction();
  }
}
