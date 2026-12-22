import { TimerEvent } from "../../../../code/main/time/TimerEvent.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class GlobalTimer extends EventEmitter {
  constructor() {
    super();
    if (GlobalTimer._instance) {
      throw new Error("GlobalTimer is duplicated");
    }
  }
  static get instance() {
    if (!this._instance) {
      this._instance = new GlobalTimer();
    }
    return this._instance;
  }
  init(sTime) {
    this.sTime = sTime;
    this.clientTime = Date.now();
    this.deltaTime = 0;
  }
  tick() {
    this.calculate();
    this.emit(TimerEvent.TICK);
    this.timer = setTimeout(this.tick.bind(this), 1000);
  }
  calculate() {
    this.deltaTime = Date.now() - this.clientTime;
    this.csTime = this.sTime + this.deltaTime;
  }
  start() {
    this.tick();
  }
  pause() {
    clearTimeout(this.timer);
  }
  static get sTime() {
    this._instance.calculate();
    return this._instance.csTime;
  }
}
