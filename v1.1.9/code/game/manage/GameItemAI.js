import { Logger } from "../../com/valsap/utils/Logger.js";
export class GameItemAI {
  constructor(item) {
    this.item = item;
    this.behaviors = [];
  }
  async setAction(gameActionData) {
    if (!gameActionData.mode || !gameActionData.mode.instance) {
      Logger.warn("AI WARN: an undefined task");
    } else {
      await this.addBehavior(
        new gameActionData.mode.instance(this.item, gameActionData, this.completeBehavior.bind(this)),
      );
    }
  }
  async onTick(deltaMs, gameplayFrames) {
    if (this.current && !this.current.isPause) {
      await this.current.onTick(deltaMs, gameplayFrames);
    }
  }
  async addBehavior(current) {
    if (this.current) {
      await this.current.pause();
    }
    this.current = current;
    this.behaviors.unshift(current);
    await this.current.init();
    await this.current.startAction();
  }
  async removeBehavior(unnamed) {
    for (let lastIndex = this.behaviors.length - 1; lastIndex >= 0; lastIndex--) {
      let behavior = this.behaviors[lastIndex];
      if (behavior.modeEquals(unnamed)) {
        await this.completeBehavior(behavior);
      }
    }
  }
  async completeBehavior(behavior) {
    let index = this.behaviors.indexOf(behavior);
    if (index == -1) {
      throw new Error(this + " destroy behavior error");
    }
    await behavior.destroy().catch((error) => {
      Logger.warn("Destroy item AI error:", error);
    });
    this.behaviors.splice(index, 1);
    if (this.behaviors.length) {
      if (this.current == behavior) {
        this.current = this.behaviors[0];
        if (this.current.isPause) {
          await this.current.resume();
        }
      }
    } else {
      delete this.current;
    }
  }
  async destroy() {
    for (let behavior of this.behaviors) {
      await behavior.destroy().catch((error) => {
        Logger.warn("Destroy item AI error:", error);
      });
    }
    delete this.current;
    delete this.behaviors;
    delete this.data;
    delete this.item;
  }
}
