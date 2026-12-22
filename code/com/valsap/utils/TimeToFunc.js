import { Logger } from "./Logger.js";
export class TimeToFunc {
  constructor() {
    if (TimeToFunc._instance) {
      throw new Error(this + " is duplicate");
    }
    this.list = [];
  }
  static get instance() {
    TimeToFunc._instance ||= new TimeToFunc();
    return this._instance;
  }
  start(e) {
    this.list[e] = {
      t: Date.now(),
    };
  }
  end(e) {
    let listItem = this.list[e];
    if (listItem) {
      Logger.warn("Time to " + e + " = " + (Date.now() - listItem.t) + " ms.");
      delete this.list[e];
    }
  }
}
