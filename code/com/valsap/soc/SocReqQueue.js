import { SocReqQueueItem } from "./SocReqQueueItem.js";
import { SocProvider } from "./SocProvider.js";
export class SocReqQueue {
  init() {
    this.delay = SocReqQueue.PERIOD / SocProvider.platform.limitRequests;
    this.queue = [];
    let value = Date.now() - SocReqQueue.PERIOD;
    this.resCache = [value, value, value];
    this.reqCache = [value, value, value];
  }
  push(method, data, callback) {
    this.queue.push(new SocReqQueueItem(method, data, callback));
    this.next();
  }
  next() {
    if (!this.queue.length) {
      return;
    }
    let delay = this.getDelay();
    if (delay > SocReqQueue.PERIOD) {
      this.call(this.queue.shift());
    } else {
      setTimeout(this.next.bind(this), SocReqQueue.PERIOD - delay);
    }
  }
  call(e) {
    this.saveReqTime();
    e.call(this.saveResTime.bind(this));
  }
  getDelay() {
    let now = Date.now();
    let value = now - this.resCache[0];
    let value2 = now - this.reqCache[0];
    if (value2 < value) {
      return value2;
    } else {
      return value;
    }
  }
  saveResTime() {
    SocReqQueue.saveTime(this.resCache);
  }
  saveReqTime() {
    SocReqQueue.saveTime(this.reqCache);
  }
  static saveTime(list) {
    if (list.length == SocProvider.platform.limitRequests) {
      list.shift();
    }
    list.push(Date.now());
  }
  static PERIOD = 1000;
}
