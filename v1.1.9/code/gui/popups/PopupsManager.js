import { PopupQueueData } from "../../../../code/gui/popups/PopupQueueData.js";
import { PopupMode } from "../../../../code/gui/popups/PopupMode.js";
import { PopupShelter } from "../../../../code/gui/Shelter.js";
import { PopupEvent } from "../../../../code/gui/popups/PopupEvent.js";
import { GlobalScene } from "../../main/scene/GlobalScene.js";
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
    if (!this._instance) {
      this._instance = new PopupsManager();
    }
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
  static addPopup(messagePopup, queuePush, data = {}) {
    switch (queuePush) {
      case PopupMode.POPUP:
        PopupsManager.instance.open(PopupQueueData.convert(messagePopup, queuePush, data)).catch((error) => {
          Logger.warn("Open popup error:", error);
        });
        return;
      case PopupMode.QUEUE_UNSHIFT:
        PopupsManager.instance.queue.unshift(PopupQueueData.convert(messagePopup, queuePush, data));
        break;
      case PopupMode.QUEUE_PUSH:
        PopupsManager.instance.queue.push(PopupQueueData.convert(messagePopup, queuePush, data));
        break;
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
    let unnamed = this.queue.shift();
    this.processed.push(unnamed);
    await this.open(unnamed).catch((error) => {
      Logger.warn("Open next popup error:", error);
    });
    return true;
  }
  async open(unnamed) {
    let activeItem;
    for (let lastIndex = this.active.length - 1; lastIndex >= 0; lastIndex--) {
      activeItem = this.active[lastIndex];
      if (activeItem.isShow) {
        await activeItem.close();
        PopupsManager.addPopup(activeItem.constructor, PopupMode.QUEUE_UNSHIFT, activeItem.data);
      }
    }
    if (!this.pool[unnamed.instance]) {
      activeItem = new unnamed.instance(this.container);
      this.pool[unnamed.instance] = activeItem;
    }
    activeItem = this.pool[unnamed.instance];
    await activeItem.init(unnamed.data).catch((error) => {
      Logger.warn("Init popup error:", error);
    });
    let promise = new Promise((resolve) => {
      GlobalScene.instance.app.renderer.plugins.prepare.upload(this, resolve);
    });
    await promise;
    this.active.unshift(activeItem);
    this.on(PopupEvent.CLOSE, this.onPopupClose, this);
    this.shelter.show(this.closeCurrent.bind(this));
    this.container.addChild(activeItem);
    this.processed.splice(this.processed.indexOf(unnamed), 1);
    await activeItem.open().catch((error2) => {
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
  async onPopupCloseComplete(unnamed) {
    this.removeListener(PopupEvent.CLOSE_COMPLETE, this.onPopupCloseComplete, this);
    let index = this.active.indexOf(unnamed);
    if (this.active.indexOf(unnamed) == -1) {
      throw new Error(unnamed + " popup is closed error! Undefined popup");
    }
    this.container.removeChild(unnamed);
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
  }
  static POPUP_SHOW_TIME = 0.3;
  static POPUP_HIDE_TIME = 0.2;
}
