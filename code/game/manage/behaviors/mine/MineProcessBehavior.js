import { GameItemState } from "../../../scene/items/GameItemState.js";
import { BaseCycleBahavior } from "../BaseCycleBahavior.js";
import { GameActionData } from "../../GameActionData.js";
import { GameActionMode } from "../../GameActionMode.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
export class MineProcessBehavior extends BaseCycleBahavior {
  async initTime() {
    this.time = this.startTime + this.item.structure.mineTime;
  }
  async startAction() {
    await this.item.setState(GameItemState.ACTION);
    return super.startAction();
  }
  async resume() {
    await super.resume();
    await this.item.setState(GameItemState.ACTION);
  }
  async registerMine() {
    let gameActionData = new GameActionData(this.item.getOwnerUID(), GameActionMode.MINE, this.data.params);
    await this.item.onAction(gameActionData).catch((error) => {
      Logger.warn("Run mine action error:", error);
    });
  }
  async finishAction() {
    await super.finishAction();
    await this.registerMine();
  }
}
