export class BaseBehavior {
  constructor(item, data, onComplete) {
    this.item = item;
    this.data = data;
    this.onComplete = onComplete;
    this.item.ai.lastUpdate = this.data.time;
  }
  async startAction() {}
  async onTick(deltaMs, gameplayFrames, clientSession) {}
  async checkTime() {
    return false;
  }
  async finishAction() {
    if (this.onComplete) {
      this.onComplete(this);
    }
  }
  async pause() {
    this.isPause ||= true;
  }
  async resume() {
    this.isPause &&= false;
  }
  modeEquals(e) {
    return this.data.mode.equals(e);
  }
  getMode() {
    return this.data.mode;
  }
}
