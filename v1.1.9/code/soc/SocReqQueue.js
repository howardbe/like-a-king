import { SocReqQueueItem } from "./SocReqQueueItem.js";
import { SocProvider } from "./SocProvider.js";
export class SocReqQueue {
  init(limit) {
    this.limit = limit;
    this.delay = SocReqQueue.PERIOD / limit;
    this.queue = [];
    let value = Date.now() - SocReqQueue.PERIOD;
    this.resCache = [value, value, value];
    this.reqCache = [value, value, value];
  }
  push(method, data, callback) {
    if (SocProvider.instance.isLocal) {
      callback();
      return;
    }
    this.queue.push(new SocReqQueueItem(method, data, callback));
    this.next();
  }
  next() {
    let delay = this.getDelay();
    if (delay > SocReqQueue.PERIOD) {
      this.call(this.queue.shift());
    } else {
      setTimeout(this.next.bind(this), SocReqQueue.PERIOD - delay);
    }
  }
  call(unnamed) {
    this.saveReqTime();
    unnamed.call(this.saveResTime.bind(this));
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
    this.saveTime(this.resCache);
  }
  saveReqTime() {
    this.saveTime(this.reqCache);
  }
  saveTime(list) {
    if (list.length == this.limit) {
      list.shift();
    }
    list.push(Date.now());
  }
  static PERIOD = 1000;
}
