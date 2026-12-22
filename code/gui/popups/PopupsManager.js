import { PopupQueueData } from "./PopupQueueData.js";
import { PopupMode } from "./PopupMode.js";
import { PopupShelter } from "../Shelter.js";
import { PopupEvent } from "./PopupEvent.js";
import { AppScene } from "../../main/scene/AppScene.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class PopupsManager extends EventEmitter {
  constructor() {
    super();
    if (PopupsManager._instance) {
      throw new Error("PopupsManager is duplicated!");
    }
  }
  static get instance() {
    this._instance ||= new PopupsManager();
    return this._instance;
  }
  static init(popupsContainer, popupsContainerBack) {
    if (PopupsManager.instance.isInit) {
      throw new Error("Init is not available");
    }
    PopupsManager.instance.shelter = new PopupShelter(popupsContainerBack);
    PopupsManager.instance.container = popupsContainer;
    PopupsManager.instance.active = [];
    PopupsManager.instance.processed = [];
    PopupsManager.instance.queue = [];
    PopupsManager.instance.pool = [];
  }
  static add(instance, queuePush, data = {}) {
    switch (queuePush) {
      case PopupMode.POPUP:
        let activeItem = this.instance.active[0];
        if (activeItem && activeItem.isShow) {
          PopupsManager.instance.queue.unshift(
            PopupQueueData.convert(activeItem.constructor, PopupMode.QUEUE_UNSHIFT, activeItem.data),
          );
          activeItem.close().catch((error) => Logger.warn("Error close popup:", error));
        }
        PopupsManager.instance.queue.unshift(PopupQueueData.convert(instance, queuePush, data));
        break;
      case PopupMode.QUEUE_UNSHIFT:
        PopupsManager.instance.queue.unshift(PopupQueueData.convert(instance, queuePush, data));
        break;
      case PopupMode.QUEUE_PUSH:
        PopupsManager.instance.queue.push(PopupQueueData.convert(instance, queuePush, data));
    }
    PopupsManager.instance.nextTurn().catch((error2) => {
      Logger.warn("Popup manager next turn error:", error2);
    });
  }
  async nextTurn() {
    if (this.processed.length) {
      return;
    }
    if (this.active.length) {
      return true;
    }
    if (!this.queue.length) {
      return false;
    }
    let e = this.queue.shift();
    this.processed.push(e);
    await this.open(e).catch((error) => {
      Logger.warn("Open next popup error:", error);
    });
    return true;
  }
  async open(e) {
    let instance;
    if (this.active.length && this.active[0].isShow) {
      throw new Error("!!! popup open not available: " + e.instance.constructor);
    }
    if (!this.pool[e.instance]) {
      instance = new e.instance(this.container);
      this.pool[e.instance] = instance;
    }
    instance = this.pool[e.instance];
    await instance.init(e.data).catch((error) => {
      Logger.warn("Init popup error:", error);
    });
    this.shelter.show(instance.hasAutoClose() ? this.closeCurrent.bind(this) : null);
    let promise = new Promise((resolve) => {
      AppScene.prepare(instance, resolve);
    });
    await promise;
    this.active.unshift(instance);
    this.on(PopupEvent.CLOSE, this.onPopupClose, this);
    this.container.addChild(instance);
    this.processed.splice(this.processed.indexOf(e), 1);
    instance.onResize();
    await instance.open().catch((error2) => {
      Logger.warn("Open popup error:", error2);
    });
  }
  closeCurrent() {
    if (this.active.length && this.active[0].isShow) {
      this.active[0].close().catch((error) => {
        Logger.warn("Close current popup error:", error);
      });
    }
  }
  onPopupClose() {
    this.removeListener(PopupEvent.CLOSE, this.onPopupClose, this);
    this.on(PopupEvent.CLOSE_COMPLETE, this.onPopupCloseComplete, this);
    if (this.active.length <= 1 && !this.queue.length) {
      this.shelter.hide();
    }
  }
  async onPopupCloseComplete(e) {
    this.removeListener(PopupEvent.CLOSE_COMPLETE, this.onPopupCloseComplete, this);
    let index = this.active.indexOf(e);
    if (this.active.indexOf(e) == -1) {
      throw new Error(e + " popup is closed error! Undefined popup");
    }
    this.container.removeChild(e);
    this.active.splice(index, 1);
    await this.nextTurn();
  }
  getActive() {
    if (this.active.length) {
      return this.active[0];
    } else {
      return null;
    }
  }
  onResize() {
    this.shelter.onResize();
    if (this.active.length) {
      this.active[0].onResize();
    }
  }
  static POPUP_SHOW_TIME = 0.3;
  static POPUP_HIDE_TIME = 0.2;
}
