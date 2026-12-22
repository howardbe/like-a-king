import { BaseProcessBehavior } from "./BaseProcessBehavior.js";
export class BaseCycleBahavior extends BaseProcessBehavior {
  async finishAction() {
    this.startTime = this.time;
    await this.startAction();
  }
}
