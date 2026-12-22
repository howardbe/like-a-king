const EventEmitter = PIXI.utils.EventEmitter;
export class LaunchMonitor extends EventEmitter {
  constructor() {
    if (LaunchMonitor.instance) {
      throw new Error("LaunchMonitor is singleton!");
    }
    super();
    this._isOpen = true;
  }
  init() {
    document.addEventListener("pause", this.deactivate.bind(this), false);
    document.addEventListener("resume", this.activate.bind(this), false);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.deactivate();
      } else {
        this.activate();
      }
    });
  }
  activate() {
    if (!this._isOpen) {
      this._isOpen = true;
      this.emit(LaunchMonitor.ACTIVATE);
    }
  }
  deactivate() {
    if (this._isOpen) {
      this._isOpen = false;
      this.emit(LaunchMonitor.DEACTIVATE);
    }
  }
  get isOpen() {
    return this._isOpen;
  }
  static ACTIVATE = "activate";
  static DEACTIVATE = "deactivate";
  static instance = new LaunchMonitor();
}
