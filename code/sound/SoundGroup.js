import { Logger } from "../com/valsap/utils/Logger.js";
export class SoundGroup {
  constructor(key, max) {
    this.key = key;
    this.max = max;
    this.current = [];
  }
  add(e) {
    if (this.current.indexOf(e) == -1) {
      this.current.push(e);
    } else {
      Logger.warn("Add sound to group error!");
    }
  }
  remove(e) {
    let index = this.current.indexOf(e);
    if (index != -1) {
      this.current.splice(index, 1);
    }
  }
  isFull() {
    return this.current.length >= this.max;
  }
}
