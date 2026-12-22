import { GameConfig } from "../../GameConfig.js";
import { BaseBehavior } from "./BaseBehavior.js";
export class BaseGPFrameBehavior extends BaseBehavior {
  async startAction() {
    await super.startAction();
    this.delayer = 0;
  }
  async onTick(deltaMs, gameplayFrames, clientSession) {
    await super.onTick(deltaMs, gameplayFrames, clientSession);
    this.delayer += deltaMs;
    if (this.delayer >= GameConfig.GAMEPLAY_FPS) {
      this.delayer -= GameConfig.GAMEPLAY_FPS;
      await this.onGPTick(GameConfig.GAMEPLAY_FPS);
    }
  }
  async onGPTick(deltaMs) {}
}
