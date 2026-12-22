import { ObjectsController } from "./controllers/ObjectsController.js";
import { GridController } from "./controllers/GridController.js";
import { TouchController } from "./controllers/TouchController.js";
import { Platform2DEvent } from "./events/Platform2DEvent.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class View extends EventEmitter {
  constructor(container, interactiveContainer) {
    super();
    this.container = container;
    this.interactiveContainer = interactiveContainer;
    this.objects = new ObjectsController(this);
    this.grid = new GridController(this);
    this.touch = new TouchController(this);
  }
  create(e, t, cSize) {
    this.cSize = cSize;
    this.cHalfSize = cSize / 2;
    this.grid.create(e, t);
    this.touch.init();
    this.container.x = -this.grid.cartDimension.x / 2 + this.cHalfSize;
    this.container.y = -this.grid.cartDimension.y / 2 + this.cHalfSize;
  }
  async onTick(deltaMs) {
    await this.objects.onTick(deltaMs);
  }
  async addObject(item, t, layer) {
    if (t) {
      item.setGuide(t, layer);
    } else if (item.guide) {
      this.grid.addObject(item);
    }
    this.objects.addObject(item);
    this.emit(Platform2DEvent.ADD_ITEM, item);
    this.emit(Platform2DEvent.REFRESH_SCENE);
  }
  async removeObject(item) {
    this.grid.removeObject(item);
    this.objects.removeObject(item);
    this.emit(Platform2DEvent.REMOVE_ITEM, item);
    this.emit(Platform2DEvent.REFRESH_SCENE);
  }
  activate() {
    if (!this.isActive) {
      this.container.interactive = true;
      this.touch.activate();
      this.isActive = true;
    }
  }
  deactivate() {
    if (this.isActive) {
      this.container.interactive = false;
      this.touch.deactivate();
      this.isActive = false;
    }
  }
  destroy() {
    this.deactivate();
    this.objects.dispose();
  }
}
