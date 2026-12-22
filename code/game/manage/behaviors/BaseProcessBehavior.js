import { BaseBehavior } from "./BaseBehavior.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
export class BaseProcessBehavior extends BaseBehavior {
  constructor(item, data, onComplete) {
    super(item, data, onComplete);
    this.time = 0;
    this.startTime = data.time;
  }
  async startAction() {
    await this.initTime();
    this.isFinished = false;
    this.item.ai.lastUpdate = this.time;
    return super.startAction();
  }
  async initTime() {}
  async onTick(deltaMs, gameplayFrames) {
    await this.checkTime();
  }
  async checkTime() {
    return (
      this.time <= ProcessManager.game.clientSession &&
      !this.isFinished &&
      ((this.isFinished = true),
      await this.finishAction().catch((error) => {
        Logger.warn("Error finish action:", error, this.item.owner.uid, this.item.guide.key, this.data.mode.key);
      }),
      true)
    );
  }
  async finishAction() {
    this.isFinished = true;
    return super.finishAction();
  }
  static getShiftTime(time) {
    return ProcessManager.game.clientSession - time;
  }
}
