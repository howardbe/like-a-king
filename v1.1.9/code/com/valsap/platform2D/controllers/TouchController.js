import { Platform2DEvent } from "../../../../../../code/com/valsap/platform2D/events/Platform2DEvent.js";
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
    this.delayPX = !PIXI.utils.isMobile.any ? this.view.cSize : this.view.cSize * 1.2;
  }
  onDown(unnamed) {
    this.onMove(unnamed);
    this.view.interactiveContainer.addListener("pointermove", this.onMove, this);
    this.view.interactiveContainer.removeListener("pointerdown", this.onDown, this);
    this.view.interactiveContainer.addListener("pointerup", this.onClick, this);
    this.view.emit(Platform2DEvent.DOWN, this.coordinates);
  }
  onUp(unnamed) {
    this.view.emit(Platform2DEvent.UP, this.coordinates);
    this.view.interactiveContainer.addListener("pointerdown", this.onDown, this);
    this.view.interactiveContainer.removeListener("pointermove", this.onMove, this);
  }
  onClick(unnamed) {
    this.view.emit(Platform2DEvent.TAP, this.coordinates);
    this.view.interactiveContainer.removeListener("pointerup", this.onClick, this);
  }
  onMove(unnamed) {
    let localPosition = unnamed.data.getLocalPosition(this.view.container);
    this.decCoordinates.x = localPosition.x + this.view.cHalfSize;
    this.decCoordinates.y = localPosition.y + this.view.cHalfSize;
    let unnamed2 = Math.floor(this.decCoordinates.x / this.view.cSize);
    let unnamed3 = Math.floor(this.decCoordinates.y / this.view.cSize);
    let value = Math.abs(this.delayedCoordinates.cartX - localPosition.x) + this.view.cHalfSize;
    let value2 = Math.abs(this.delayedCoordinates.cartY - localPosition.y) + this.view.cHalfSize;
    let tile;
    if (value > this.delayPX) {
      tile = this.view.grid.getTile(unnamed2, this.delayedCoordinates.y);
    } else if (value2 > this.delayPX) {
      tile = this.view.grid.getTile(this.delayedCoordinates.x, unnamed3);
    }
    if (tile) {
      this.delayedCoordinates = tile;
      this.view.emit(Platform2DEvent.DELAYED_MOVE, this.delayedCoordinates);
    }
    if (this.coordinates.x == unnamed2 && this.coordinates.y == unnamed3) {
      return;
    }
    tile = this.view.grid.getTile(unnamed2, unnamed3);
    if (!tile) {
      this.onOutside();
      return;
    }
    this.isOutside = false;
    this.prevCoordinates = this.coordinates;
    this.coordinates = tile;
    this.view.emit(Platform2DEvent.MOVE, this.coordinates);
    this.view.interactiveContainer.removeListener("pointerup", this.onClick, this);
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
