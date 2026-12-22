import { AppScene } from "../../../../main/scene/AppScene.js";
import { ScrollLine } from "./ScrollLine.js";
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
  align(e, t = true, i = 0, s = true) {
    return this.viewer.alignByItem(e, t, i, s);
  }
  showZeroScroll() {
    this.viewer.showZeroScroll();
  }
  async addScrollLine(back, btn, mode) {
    if (this.scroller) {
      throw new Error("Pane scroller was created twice");
    }
    this.scroller = new ScrollLine(this, back, btn, mode);
    return this.scroller;
  }
  async add(list, t = -1) {
    let i;
    if (t == -1 || t > this._cells.length) {
      t = this._cells.length;
    }
    for (let index = 0; index < list.length; index++) {
      i = list[index];
      this._cells.splice(t + index, 0, i);
      await this.showItem(i).catch((error) => {
        Logger.warn("Add pane cell to display error:", error);
      });
      if (this.isActiveCells) {
        i.activate().catch((error2) => {
          Logger.warn("Activate pane cell error:", error2);
        });
      }
    }
    await this.refreshGrid();
  }
  async showItem(e) {
    AppScene.prepare(e, () => {
      let index = this._cells.indexOf(e);
      if (this._cells.indexOf(e) != -1) {
        if (this._container.children.length > index) {
          this._container.addChildAt(e, index);
        } else {
          this._container.addChild(e);
        }
        if (this.isActive) {
          e.show();
        }
      }
    });
  }
  async remove(list) {
    let index;
    let i;
    for (let lastIndex = list.length - 1; lastIndex >= 0; lastIndex--) {
      i = list[lastIndex];
      index = this._cells.indexOf(i);
      if (index != -1) {
        await i.deactivate();
        this._cells.splice(index, 1);
        this._container.removeChild(i);
      }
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
    let border;
    let value;
    let map = {};
    let count = 0;
    let count2 = 0;
    let n = 0;
    let value2 = 0;
    this._border = 0;
    for (let cell of this._cells) {
      while (map[count + "_" + count2]) {
        count2++;
        if (count2 == this.yCount) {
          count++;
          n += value2;
          count2 = 0;
        }
      }
      for (let index = 0; index < cell.xCount; index++) {
        for (let index2 = 0; index2 < cell.yCount; index2++) {
          map[count + index + "_" + (count2 + index2)] = 1;
        }
      }
      value = n + this.begShift + count * this.cellWidth + (this.cellWidth * cell.xCount) / 2;
      cell.position.set(value, count2 * (this._padding + this.cellHeight) + (this.cellHeight * cell.yCount) / 2);
      value2 = this._padding / cell.xCount;
      border = value + (cell.xCount * this.cellWidth) / 2;
      if (border > this._border) {
        this._border = border;
      }
    }
    this._border += this.begShift + this.endShift;
    await this.viewer.refresh();
  }
  async refreshGridV() {
    let border;
    let value;
    let map = {};
    let count = 0;
    let count2 = 0;
    let n = 0;
    let value2 = 0;
    this._border = 0;
    for (let cell of this._cells) {
      while (map[count + "_" + count2]) {
        count++;
        if (count == this.xCount) {
          count2++;
          n += value2;
          count = 0;
        }
      }
      for (let index = 0; index < cell.yCount; index++) {
        for (let index2 = 0; index2 < cell.xCount; index2++) {
          map[count + index2 + "_" + (count2 + index)] = 1;
        }
      }
      value = n + this.begShift + count2 * this.cellHeight + (this.cellHeight * cell.yCount) / 2;
      cell.position.set(count * (this._padding + this.cellWidth) + (this.cellWidth * cell.xCount) / 2, value);
      value2 = this._padding / cell.yCount;
      border = value + (cell.yCount * this.cellHeight) / 2;
      if (border > this._border) {
        this._border = border;
      }
    }
    this._border += this.begShift + this.endShift;
    await this.viewer.refresh();
  }
  async setSizes(sizes, t, i, s) {
    this.maskGraph.width = sizes;
    this.maskGraph.height = t;
    this.shelter.width = sizes;
    this.shelter.height = t;
    this._border -= this.begShift + this.endShift;
    this.begShift = i || this.begShift;
    this.endShift = s || this.endShift;
    this._border += this.begShift + this.endShift;
    this.maskBorder = this._mode.equals(PaneMode.H) ? sizes : t;
    for (let cell of this._cells) {
      await cell.onResize();
    }
    await this.refreshGrid();
  }
  async activate() {
    if (!this.isActive) {
      this.isActive = true;
      for (let cell of this._cells) {
        cell.show().catch((error) => {
          Logger.warn("Show cell error:", error);
        });
      }
      await this.activateCells().catch((error2) => {
        Logger.warn("Activate pane cell error:", error2);
      });
      await this.viewer.activate().catch((error3) => {
        Logger.warn("Activate pane viewer error:", error3);
      });
      if (this.scroller) {
        await this.scroller.activate().catch((error4) => {
          Logger.warn("Activate pane scroller error:", error4);
        });
      }
    }
  }
  async deactivate() {
    if (this.isActive) {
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
  }
  async activateCells() {
    if (!this.isActiveCells) {
      this.isActiveCells = true;
      for (let cell of this._cells) {
        cell.activate().catch((error) => {
          Logger.warn("Activate pane cell error:", error);
        });
      }
    }
  }
  async deactivateCells() {
    if (this.isActiveCells) {
      this.isActiveCells = false;
      for (let cell of this._cells) {
        cell.deactivate().catch((error) => {
          Logger.warn("Deactivate pane cell error:", error);
        });
      }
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
    if (!this.target.interactive) {
      this.target.interactive = true;
      this.target.on("pointerdown", this.onDown, this);
    }
  }
  async deactivate() {
    TweenLite.killTweensOf(this);
    this.target.interactive = false;
    this.target.removeListener("pointerdown", this.onDown, this);
  }
  async refresh() {
    TweenLite.killTweensOf(this);
    this.posLimit = -this.target.border + this.target.begShift + this.target.maskBorder;
    this.position = this.position;
    this.tweenBorders().catch();
  }
  async alignByItem(point, t = true, i = 0, s = true) {
    if (this.isDrag) {
      return;
    }
    if (this.target.border <= this.target.maskBorder) {
      return;
    }
    let posLimit;
    TweenLite.killTweensOf(this);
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
    if (t) {
      if (!posLimit && s) {
        this.showZeroScroll();
      } else {
        TweenLite.to(this, PaneViewer.TWEEN_TIME, {
          position: posLimit,
          delay: i,
        });
      }
    } else {
      this.position = posLimit;
    }
    point.onAlign();
  }
  async onDown(e) {
    TweenLite.killTweensOf(this);
    this.prevPos = e.data.getLocalPosition(AppScene.instance.container).clone();
    this.speed = 0;
    this.target.on("pointermove", this.onMove, this);
    this.target.on("pointerup", this.onStopDrag, this);
    this.target.on("pointerupoutside", this.onStopDrag, this);
  }
  async onMove(e) {
    let t;
    let localPosition = e.data.getLocalPosition(AppScene.instance.container);
    t = this.target.mode.equals(PaneMode.H)
      ? Math.abs(this.prevPos.x - localPosition.x)
      : Math.abs(this.prevPos.y - localPosition.y);
    if (t > PaneViewer.MOVE_DELAY_DISTANCE) {
      this.target.removeListener("pointermove", this.onMove, this);
      await this.target.deactivateCells();
      this.prevPos = localPosition;
      this.target.shelter.visible = this.target.shelter.interactive = this.isDrag = true;
      this.target.on("pointermove", this.onDrag, this);
      await this.onTween();
    }
  }
  async onStopDrag(e) {
    this.target.removeListener("pointermove", this.onMove, this);
    this.target.removeListener("pointermove", this.onDrag, this);
    this.target.removeListener("pointerup", this.onStopDrag, this);
    this.target.removeListener("pointerupoutside", this.onStopDrag, this);
    if (this.isDrag) {
      e.stopPropagation();
      await this.target.activateCells();
      this.target.shelter.visible = this.target.shelter.interactive = this.isDrag = false;
      this.delta = 0;
    }
  }
  async onDrag(e) {
    let localPosition = e.data.getLocalPosition(AppScene.instance.container);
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
      }
      this.position += this.speed;
      this.speed *= PaneViewer.CAMERA_SPEED_DELTA;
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
  static TWEEN_TIME = 0.35;
  static ZERO_SCROLLING = 300;
  static ZERO_SCROLLING_TIME = 0.8;
}
