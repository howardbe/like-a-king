import { UIComEvent } from "./UIComEvent.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class RadioGroup extends EventEmitter {
  constructor() {
    super();
    this.current = [];
  }
  add(e) {
    if (this.current.indexOf(e) != -1) {
      throw new Error(this + " can not be added again.");
    }
    this.current.push(e);
    e.setRadioGroup(this);
  }
  remove(e) {
    let index = this.current.indexOf(e);
    if (index == -1) {
      throw new Error(this + " can not be removed.");
    }
    if (e.check) {
      this.deselect();
    }
    this.current.splice(index, 1);
  }
  removeAll() {
    this.current = [];
    if (this._active) {
      this._active.check = false;
      delete this._active;
    }
  }
  setCheck(active) {
    if (this._active != active) {
      this._active = active;
      for (let currentItem of this.current) {
        currentItem.check = currentItem == active;
      }
      this.emit(UIComEvent.CHANGE, active);
    }
  }
  deselect() {
    if (this._active) {
      for (let currentItem of this.current) {
        currentItem.check = false;
      }
      delete this._active;
      this.emit(UIComEvent.CHANGE);
    }
  }
  destroy() {
    for (let lastIndex = this.current.length - 1; lastIndex >= 0; lastIndex--) {
      this.current[lastIndex].destroy();
      this.current.splice(lastIndex, 1);
    }
  }
  get active() {
    return this._active;
  }
}
