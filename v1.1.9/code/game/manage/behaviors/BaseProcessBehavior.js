import { BaseBehavior } from "./BaseBehavior.js";
export class BaseProcessBehavior extends BaseBehavior {
  constructor(item, data, time, onComplete) {
    super(item, data, onComplete);
    this.time = 0;
    this.time = time;
  }
  async onTick(deltaMs, gameplayFrames) {
    this.time -= deltaMs;
    if (this.time <= 0) {
      await this.finishAction();
    }
  }
}
