import { Platform2DEvent } from "../events/Platform2DEvent.js";
const Point = PIXI.Point;
const EventEmitter = PIXI.utils.EventEmitter;
export class TouchController extends EventEmitter {
  constructor(view) {
    super();
    this.view = view;
  }
  init() {
    this.decCoordinates = new Point();
    this.coordinates = this.prevCoordinates = this.delayedCoordinates = this.view.grid.getTile(0, 0);
    this.delayPX = PIXI.utils.isMobile.any ? this.view.cSize * 1.2 : this.view.cSize;
    this.isTouch = false;
  }
  onDown(e) {
    if (!this.isTouch) {
      this.isTouch = true;
      this.onMove(e);
      this.view.interactiveContainer.addListener("pointermove", this.onMove, this);
      this.view.interactiveContainer.removeListener("pointerdown", this.onDown, this);
      this.view.interactiveContainer.addListener("pointerup", this.onClick, this);
      this.view.emit(Platform2DEvent.DOWN, this.coordinates);
    }
  }
  onUp(e) {
    if (this.isTouch) {
      this.isTouch = false;
      this.view.emit(Platform2DEvent.UP, this.coordinates);
      this.view.interactiveContainer.addListener("pointerdown", this.onDown, this);
      this.view.interactiveContainer.removeListener("pointermove", this.onMove, this);
    }
  }
  onClick(e) {
    this.view.emit(Platform2DEvent.TAP, this.coordinates);
    this.view.interactiveContainer.removeListener("pointerup", this.onClick, this);
  }
  onMove(e) {
    let localPosition = e.data.getLocalPosition(this.view.container);
    this.decCoordinates.x = localPosition.x + this.view.cHalfSize;
    this.decCoordinates.y = localPosition.y + this.view.cHalfSize;
    let tile;
    let a = Math.floor(this.decCoordinates.x / this.view.cSize);
    let n = Math.floor(this.decCoordinates.y / this.view.cSize);
    let value = Math.abs(this.delayedCoordinates.cartX - localPosition.x) + this.view.cHalfSize;
    let value2 = Math.abs(this.delayedCoordinates.cartY - localPosition.y) + this.view.cHalfSize;
    if (value > this.delayPX) {
      tile = this.view.grid.getTile(a, this.delayedCoordinates.y);
    } else if (value2 > this.delayPX) {
      tile = this.view.grid.getTile(this.delayedCoordinates.x, n);
    }
    if (tile) {
      this.delayedCoordinates = tile;
      this.view.emit(Platform2DEvent.DELAYED_MOVE, this.delayedCoordinates);
    }
    if (this.coordinates.x != a || this.coordinates.y != n) {
      tile = this.view.grid.getTile(a, n);
      if (tile) {
        this.isOutside = false;
        this.prevCoordinates = this.coordinates;
        this.coordinates = tile;
        this.view.emit(Platform2DEvent.MOVE, this.coordinates);
        this.view.interactiveContainer.removeListener("pointerup", this.onClick, this);
      } else {
        this.onOutside();
      }
    }
  }
  onOutside() {
    this.isOutside = true;
    this.view.emit(Platform2DEvent.OUT);
  }
  activate() {
    this.view.interactiveContainer.addListener("pointerdown", this.onDown, this);
    this.view.interactiveContainer.addListener("pointerup", this.onUp, this);
    this.view.interactiveContainer.addListener("pointerupoutside", this.onOutside, this);
  }
  deactivate() {
    this.view.interactiveContainer.removeListener("pointerdown", this.onDown, this);
    this.view.interactiveContainer.removeListener("pointerup", this.onUp, this);
    this.view.interactiveContainer.removeListener("pointerupoutside", this.onOutside, this);
    this.view.interactiveContainer.removeListener("pointermove", this.onMove, this);
  }
}
