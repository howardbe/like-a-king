import { Logger } from "./Logger.js";
export class TimeToFunc {
  constructor() {
    if (TimeToFunc._instance) {
      throw new Error(this + " is duplicate");
    }
    this.list = [];
  }
  static get instance() {
    if (!TimeToFunc._instance) {
      TimeToFunc._instance = new TimeToFunc();
    }
    return this._instance;
  }
  start(unnamed) {
    this.list[unnamed] = {
      t: Date.now(),
    };
  }
  end(unnamed) {
    let listItem = this.list[unnamed];
    if (listItem) {
      Logger.warn("Time to " + unnamed + " = " + (Date.now() - listItem.t) + " ms.");
      delete this.list[unnamed];
    }
  }
}
