import { Logger } from "../com/valsap/utils/Logger.js";
export class TutorialScript {
  constructor(listItem, onComplete) {
    this.index = -1;
    this.onComplete = onComplete;
    this.id = listItem.id;
    this.script = listItem.scenario;
  }
  async play(e, t) {
    let scriptItem;
    for (let index = this.index + 1; index < this.script.length; index++) {
      scriptItem = this.script[index];
      if (scriptItem.key == e) {
        this.index = index;
        this.current = new scriptItem.instance(t);
        await this.current.show().catch((error) => {
          Logger.warn("Play tutorial:", e, "error:", error);
        });
        return;
      }
    }
  }
  isTrigKeyIncluded(e) {
    for (let scriptItem of this.script) {
      if (scriptItem.key == e) {
        return true;
      }
    }
    return false;
  }
  hide() {
    if (this.current) {
      this.current.hideGlobally().catch((error) => {
        Logger.warn("Hide tutorial script error:", error);
      });
    }
  }
  reset() {
    this.index = -1;
  }
}
