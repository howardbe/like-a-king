import { UIComEvent } from "../UIComEvent.js";
const Container = PIXI.Container;
export class ScrollLine extends Container {
  constructor(target, back, btn, mode) {
    let max;
    super();
    this.target = target;
    this.back = back;
    this.back.anchor.set(0.5, 0.5);
    this.addChild(this.back);
    this.btn = btn;
    this.addChild(this.btn.view);
    this.mode = mode;
    max = mode == ScrollLineMode.V ? back.height - btn.view.height : back.width - btn.view.width;
    this.from = -max / 2;
    this.max = max;
  }
  async setValue(value) {
    if (value < 0) {
      value = 0;
    }
    if (value > 1) {
      value = 1;
    }
    let value2 = this.from + value * this.max;
    if (this.mode == ScrollLineMode.V) {
      this.btn.view.y = value2;
    } else {
      this.btn.view.x = value2;
    }
  }
  async setPosition(localPosition) {
    let value;
    value = ((this.mode == ScrollLineMode.V ? localPosition.y : localPosition.x) + this.max / 2) / this.max;
    if (value < 0) {
      value = 0;
    }
    if (value > 1) {
      value = 1;
    }
    this.target.viewer.position = value * this.target.viewer.posLimit;
  }
  async startDrag() {
    this.addListener("pointerup", this.stopDrag, this);
    this.addListener("pointerupoutside", this.stopDrag, this);
    this.addListener("pointermove", this.onMove, this);
  }
  async onMove(e) {
    return this.setPosition(e.data.getLocalPosition(this.back));
  }
  async stopDrag() {
    this.removeListener("pointerup", this.stopDrag, this);
    this.removeListener("pointerupoutside", this.stopDrag, this);
    this.removeListener("pointermove", this.onMove, this);
  }
  async activate() {
    this.back.interactive = this.interactive = true;
    this.back.addListener("pointerdown", this.startDrag, this);
    this.btn.addListener(UIComEvent.DOWN, this.startDrag, this);
  }
  async deactivate() {
    this.back.interactive = this.interactive = false;
    this.back.removeListener("pointerdown", this.startDrag, this);
    this.btn.removeListener(UIComEvent.DOWN, this.startDrag, this);
    this.removeListener("pointerup", this.stopDrag, this);
    this.removeListener("pointerupoutside", this.stopDrag, this);
    this.removeListener("pointermove", this.onMove, this);
  }
}
export class ScrollLineMode {
  static V = 1;
  static H = 2;
}
