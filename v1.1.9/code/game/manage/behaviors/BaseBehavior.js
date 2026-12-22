export class BaseBehavior {
  constructor(item, data, onComplete) {
    this.item = item;
    this.data = data;
    this.onComplete = onComplete;
  }
  async init() {}
  async startAction() {}
  async onTick(deltaMs, gameplayFrames) {}
  async finishAction() {
    if (this.onComplete) {
      this.onComplete(this);
    }
  }
  async pause() {
    if (this.isPause) {
      return;
    }
    this.isPause = true;
  }
  async resume() {
    if (!this.isPause) {
      return;
    }
    this.isPause = false;
  }
  async destroy() {}
  modeEquals(unnamed) {
    return this.data.mode.equals(unnamed);
  }
}
