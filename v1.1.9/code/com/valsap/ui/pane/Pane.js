import { GlobalScene } from "../../../../main/scene/GlobalScene.js";
import { ScrollLine } from "../../../../../../code/com/valsap/ui/pane/ScrollLine.js";
import { Logger } from "../../utils/Logger.js";
const Container = PIXI.Container;
const TweenLite = gsap.TweenLite;
const Graphics = PIXI.Graphics;
const Back = gsap.Back;
export class Pane extends Container {
  constructor(cellWidth, cellHeight, xCount, yCount, padding, mode) {
    super();
    this._mode = mode;
    this._padding = padding;
    this.begShift = this.endShift = 0;
    this.xCount = xCount;
    this.yCount = yCount;
    this._container = new Container();
    this.maskGraph = new Graphics();
    this.maskGraph.beginFill(16711680);
    this.maskGraph.drawRect(0, 0, 1, 1);
    this.maskGraph.endFill();
    this.shelter = new PIXI.Sprite(PIXI.Texture.WHITE);
    this.shelter.alpha = 0;
    this.shelter.visible = false;
    this.cellWidth = cellWidth;
    this.cellHeight = cellHeight;
    this._cells = [];
    this.viewer = new PaneViewer(this);
    this.addChild(this._container, this.maskGraph, this.shelter);
    this.container.mask = this.maskGraph;
  }
  align(unnamed, unnamed2 = true) {
    return this.viewer.alignByItem(unnamed, unnamed2);
  }
  showZeroScroll() {
    this.viewer.showZeroScroll();
  }
  async addScrollLine(sprite, btn, mode) {
    if (this.scroller) {
      throw new Error("Pane scroller was created twice");
    }
    this.scroller = new ScrollLine(this, sprite, btn, mode);
    return this.scroller;
  }
  async add(list, unnamed = -1) {
    if (unnamed == -1 || unnamed > this._cells.length) {
      unnamed = this._cells.length;
    }
    let unnamed2;
    for (let index = 0; index < list.length; index++) {
      unnamed2 = list[index];
      this._cells.splice(unnamed + index, 0, unnamed2);
      await this.showItem(unnamed2).catch((error) => {
        Logger.warn("Add pane cell to display error:", error);
      });
      if (this.isActiveCells) {
        unnamed2.activate().catch((error2) => {
          Logger.warn("Activate pane cell error:", error2);
        });
      }
    }
    await this.refreshGrid();
  }
  async showItem(unnamed) {
    GlobalScene.prepare(unnamed, () => {
      let index = this._cells.indexOf(unnamed);
      if (this._cells.indexOf(unnamed) != -1) {
        if (this._container.children.length > index) {
          this._container.addChildAt(unnamed, index);
        } else {
          this._container.addChild(unnamed);
        }
      }
    });
  }
  async remove(list) {
    let index;
    let unnamed;
    for (let lastIndex = list.length - 1; lastIndex >= 0; lastIndex--) {
      unnamed = list[lastIndex];
      index = this._cells.indexOf(unnamed);
      if (index == -1) {
        continue;
      }
      await unnamed.deactivate();
      this._cells.splice(index, 1);
      this._container.removeChild(unnamed);
    }
    await this.refreshGrid();
  }
  async refreshGrid() {
    if (this._mode.equals(PaneMode.H)) {
      await this.refreshGridH();
    } else {
      await this.refreshGridV();
    }
    await this.viewer.refresh();
  }
  async refreshGridH() {
    let map = {};
    let count = 0;
    let count2 = 0;
    let unnamed = 0;
    let value = 0;
    this._border = 0;
    let border;
    let value2;
    for (let cell of this._cells) {
      while (map[count + "_" + count2]) {
        count2++;
        if (count2 == this.yCount) {
          count++;
          unnamed += value;
          count2 = 0;
        }
      }
      for (let index = 0; index < cell.xCount; index++) {
        for (let index2 = 0; index2 < cell.yCount; index2++) {
          map[count + index + "_" + (count2 + index2)] = 1;
        }
      }
      value2 = unnamed + this.begShift + count * this.cellWidth + (this.cellWidth * cell.xCount) / 2;
      cell.position.set(value2, count2 * (this._padding + this.cellHeight) + (this.cellHeight * cell.yCount) / 2);
      value = this._padding / cell.xCount;
      border = value2 + (cell.xCount * this.cellWidth) / 2;
      if (border > this._border) {
        this._border = border;
      }
    }
    this._border += this.begShift + this.endShift;
    await this.viewer.refresh();
  }
  async refreshGridV() {
    let map = {};
    let count = 0;
    let count2 = 0;
    let unnamed = 0;
    let value = 0;
    this._border = 0;
    let border;
    let value2;
    for (let cell of this._cells) {
      while (map[count + "_" + count2]) {
        count++;
        if (count == this.xCount) {
          count2++;
          unnamed += value;
          count = 0;
        }
      }
      for (let index = 0; index < cell.yCount; index++) {
        for (let index2 = 0; index2 < cell.xCount; index2++) {
          map[count + index2 + "_" + (count2 + index)] = 1;
        }
      }
      value2 = unnamed + this.begShift + count2 * this.cellHeight + (this.cellHeight * cell.yCount) / 2;
      cell.position.set(count * (this._padding + this.cellWidth) + (this.cellWidth * cell.xCount) / 2, value2);
      value = this._padding / cell.yCount;
      border = value2 + (cell.yCount * this.cellHeight) / 2;
      if (border > this._border) {
        this._border = border;
      }
    }
    this._border += this.begShift + this.endShift;
    await this.viewer.refresh();
  }
  async setSizes(sizes, unnamed, unnamed2, unnamed3) {
    this.maskGraph.width = sizes;
    this.maskGraph.height = unnamed;
    this.shelter.width = sizes;
    this.shelter.height = unnamed;
    this._border -= this.begShift + this.endShift;
    this.begShift = unnamed2 ? unnamed2 : this.begShift;
    this.endShift = unnamed3 ? unnamed3 : this.endShift;
    this._border += this.begShift + this.endShift;
    this.maskBorder = this._mode.equals(PaneMode.H) ? sizes : unnamed;
    for (let cell of this._cells) {
      await cell.onResize();
    }
    await this.refreshGrid();
  }
  async activate() {
    if (this.isActive) {
      return;
    }
    this.isActive = true;
    for (let cell of this._cells) {
      cell.show().catch((error) => {
        Logger.warn("Show cell error:", error);
      });
    }
    this.activateCells().catch((error2) => {
      Logger.warn("Activate pane cell error:", error2);
    });
    this.viewer.activate().catch((error3) => {
      Logger.warn("Activate pane viewer error:", error3);
    });
    if (this.scroller) {
      this.scroller.activate().catch((error4) => {
        Logger.warn("Activate pane scroller error:", error4);
      });
    }
  }
  async deactivate() {
    if (!this.isActive) {
      return;
    }
    this.isActive = false;
    for (let cell of this._cells) {
      await cell.hide().catch((error) => {
        Logger.warn("Hide cell error:", error);
      });
    }
    this.deactivateCells().catch((error2) => {
      Logger.warn("Deactivate pane cell error:", error2);
    });
    await this.viewer.deactivate().catch((error3) => {
      Logger.warn("Deactivate pane viewer error:", error3);
    });
    if (this.scroller) {
      await this.scroller.deactivate().catch((error4) => {
        Logger.warn("Deactivate pane scroller error:", error4);
      });
    }
  }
  async activateCells() {
    if (this.isActiveCells) {
      return;
    }
    this.isActiveCells = true;
    for (let cell of this._cells) {
      cell.activate().catch((error) => {
        Logger.warn("Activate pane cell error:", error);
      });
    }
  }
  async deactivateCells() {
    if (!this.isActiveCells) {
      return;
    }
    this.isActiveCells = false;
    for (let cell of this._cells) {
      cell.deactivate().catch((error) => {
        Logger.warn("Deactivate pane cell error:", error);
      });
    }
  }
  async clearAll() {
    for (let cell of this._cells) {
      await cell.deactivate();
      await cell.clear().catch((error) => {
        Logger.warn("Clear pane error:", error);
      });
    }
    this._container.removeChildren();
    this._cells = [];
    this._container.position.set(0, 0);
  }
  async destroy() {
    await this.deactivate();
    await this.clearAll();
  }
  get mode() {
    return this._mode;
  }
  get border() {
    return this._border;
  }
  get container() {
    return this._container;
  }
  get padding() {
    return this._padding;
  }
  get cells() {
    return this._cells;
  }
}
export class PaneMode {
  constructor(value) {
    this.value = value;
  }
  equals(other) {
    return this.value == other.value;
  }
  static H = new PaneMode(0);
  static V = new PaneMode(1);
}
export class PaneViewer {
  constructor(target) {
    this.delta = 0;
    this.target = target;
    this.target.container.x = this.target.shelter.x = this.target.maskGraph.x;
    this.target.container.y = this.target.shelter.y = this.target.maskGraph.y;
    this.onTween = this.onTween.bind(this);
  }
  async activate() {
    if (this.target.interactive) {
      return;
    }
    this.target.interactive = true;
    this.target.on("pointerdown", this.onDown, this);
  }
  async deactivate() {
    TweenLite.killTweensOf(this);
    this.target.interactive = false;
    this.target.removeListener("pointerdown", this.onDown, this);
  }
  async refresh() {
    this.posLimit = -this.target.border + this.target.maskBorder;
    this.position = this.position;
    this.tweenBorders().catch();
  }
  async alignByItem(point, unnamed = true) {
    if (this.isDrag) {
      return;
    }
    if (this.target.border <= this.target.maskBorder) {
      return;
    }
    TweenLite.killTweensOf(this);
    let posLimit;
    if (this.target.mode.equals(PaneMode.H)) {
      posLimit = this.target.maskGraph.width / 2 - point.x;
    } else if (this.target.mode.equals(PaneMode.V)) {
      posLimit = this.target.maskGraph.height / 2 - point.y;
    }
    this.speed = 0;
    if (posLimit > 0) {
      posLimit = 0;
    } else if (posLimit < this.posLimit) {
      posLimit = this.posLimit;
    }
    if (unnamed) {
      TweenLite.to(this, PaneViewer.TWEEN_TIME, {
        position: posLimit,
      });
    } else {
      this.position = posLimit;
    }
  }
  async onDown(unnamed) {
    TweenLite.killTweensOf(this);
    this.prevPos = unnamed.data.getLocalPosition(GlobalScene.instance.globalContainer).clone();
    this.speed = 0;
    this.target.on("pointermove", this.onMove, this);
    this.target.on("pointerup", this.onStopDrag, this);
    this.target.on("pointerupoutside", this.onStopDrag, this);
  }
  async onMove(unnamed) {
    let localPosition = unnamed.data.getLocalPosition(GlobalScene.instance.globalContainer);
    let dx;
    if (this.target.mode.equals(PaneMode.H)) {
      dx = Math.abs(this.prevPos.x - localPosition.x);
    } else {
      dx = Math.abs(this.prevPos.y - localPosition.y);
    }
    if (dx > PaneViewer.MOVE_DELAY_DISTANCE) {
      this.target.removeListener("pointermove", this.onMove, this);
      await this.target.deactivateCells();
      this.prevPos = localPosition;
      this.target.shelter.visible = this.target.shelter.interactive = this.isDrag = true;
      this.target.on("pointermove", this.onDrag, this);
      await this.onTween();
    }
  }
  async onStopDrag(unnamed) {
    this.target.removeListener("pointermove", this.onMove, this);
    this.target.removeListener("pointermove", this.onDrag, this);
    this.target.removeListener("pointerup", this.onStopDrag, this);
    this.target.removeListener("pointerupoutside", this.onStopDrag, this);
    if (this.isDrag) {
      unnamed.stopPropagation();
      await this.target.activateCells();
      this.target.shelter.visible = this.target.shelter.interactive = this.isDrag = false;
      this.delta = 0;
    }
  }
  async onDrag(unnamed) {
    let localPosition = unnamed.data.getLocalPosition(GlobalScene.instance.globalContainer);
    this.delta += this.target.mode.equals(PaneMode.H)
      ? localPosition.x - this.prevPos.x
      : localPosition.y - this.prevPos.y;
    this.prevPos = localPosition;
  }
  async onTween() {
    cancelAnimationFrame(this.timer);
    if (this.isDrag) {
      this.position =
        (this.target.mode.equals(PaneMode.H) ? this.target.container.x : this.target.container.y) + this.delta;
      this.speed = this.delta;
      this.delta = 0;
    } else {
      await this.tweenBorders();
      if (Math.abs(this.speed) < PaneViewer.CAMERA_SPEED) {
        this.speed = 0;
        return;
      } else {
        this.position += this.speed;
        this.speed *= PaneViewer.CAMERA_SPEED_DELTA;
      }
    }
    this.timer = requestAnimationFrame(this.onTween);
  }
  showZeroScroll() {
    this.position -= PaneViewer.ZERO_SCROLLING;
    TweenLite.to(this, PaneViewer.ZERO_SCROLLING_TIME, {
      position: 0,
      ease: Back.easeOut,
    });
  }
  async tweenBorders() {
    if (this.position > 0 || this.target.border <= this.target.maskBorder) {
      this.speed = 0;
      TweenLite.to(this, PaneViewer.TWEEN_TIME, {
        position: 0,
      });
    } else if (this.position < this.posLimit) {
      this.speed = 0;
      TweenLite.to(this, PaneViewer.TWEEN_TIME, {
        position: this.posLimit,
      });
    }
  }
  set position(position) {
    if (this.target.mode.equals(PaneMode.H)) {
      this.target.container.x = position;
    } else {
      this.target.container.y = position;
    }
    if (this.target.scroller) {
      this.target.scroller.setValue(position / this.posLimit).catch((error) => {
        Logger.warn("Set pane position error:", error);
      });
    }
  }
  get position() {
    if (this.target.mode.equals(PaneMode.H)) {
      return this.target.container.x;
    } else {
      return this.target.container.y;
    }
  }
  static MOVE_DELAY_DISTANCE = 20;
  static CAMERA_SPEED = 1;
  static CAMERA_SPEED_DELTA = 0.9;
  static TWEEN_TIME = 0.2;
  static ZERO_SCROLLING = 300;
  static ZERO_SCROLLING_TIME = 0.8;
}
