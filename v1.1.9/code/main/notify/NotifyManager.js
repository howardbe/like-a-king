import { InvToBattleNotifyItem } from "../../gui/assets/notify/InvToBattleNotifyItem.js";
import { GameMode } from "../GameMode.js";
import { NewQuestNotifyItem } from "../../gui/assets/notify/NewQuestNotifyItem.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class NotifyManager extends EventEmitter {
  constructor() {
    super();
    if (NotifyManager._instance) {
      throw new Error("Notify manager is singleton");
    }
    this.current = [];
    this.queue = [];
  }
  static get instance() {
    if (!this._instance) {
      this._instance = new NotifyManager();
    }
    return this._instance;
  }
  add(unnamed, unnamed2) {
    let instance = new unnamed.instance(unnamed, unnamed2);
    this.queue.push(instance);
    this.next();
  }
  next() {
    if (!this.isActive) {
      return;
    }
    if (this.current.length < NotifyManager.MAX && this.queue.length) {
      let unnamed = this.queue.shift();
      this.current.push(unnamed);
      unnamed.show(this.current.length - 1);
    }
  }
  removeFromQueue(unnamed) {
    let index = this.queue.indexOf(unnamed);
    if (index == -1) {
      throw new Error("Remove notify from queue error");
    }
    this.queue.splice(index, 1);
  }
  remove(unnamed) {
    let index2 = this.current.indexOf(unnamed);
    if (index2 == -1) {
      throw new Error("Remove notify error");
    }
    this.current.splice(index2, 1);
    for (let index = 0; index < this.current.length; index++) {
      this.current[index].shiftToIndex(index);
    }
    this.next();
  }
  async setGameMode(mode) {
    if (mode.equals(GameMode.WAITING)) {
      this.removeAllByMode(NotifyType.INVITE_TO_BATTLE);
    }
    if (NotifyManager.MODES.indexOf(mode) == -1) {
      this.hideAll();
      this.isActive = false;
    } else if (!this.isActive) {
      this.isActive = true;
      this.next();
    }
  }
  removeAllByMode(inviteToBattle) {
    let queueItem;
    for (queueItem of this.current) {
      if (queueItem.mode == inviteToBattle) {
        queueItem.hide();
      }
    }
    for (let lastIndex = this.queue.length - 1; lastIndex >= 0; lastIndex--) {
      queueItem = this.queue[lastIndex];
      if (queueItem.mode == inviteToBattle) {
        this.queue.splice(lastIndex, 1);
        queueItem.destroy();
      }
    }
  }
  hideAll() {
    let currentItem;
    for (let lastIndex = this.current.length - 1; lastIndex >= 0; lastIndex--) {
      currentItem = this.current[lastIndex];
      if (currentItem.isShow) {
        currentItem.hideTemporary();
        this.queue.unshift(currentItem);
        this.current.splice(lastIndex, 1);
      }
    }
  }
  static MAX = 2;
  static MODES = [
    GameMode.CHAT,
    GameMode.MENU_BATTLE,
    GameMode.MENU_MANAGER,
    GameMode.MENU_CARD_INFO,
    GameMode.WORLD_MAP,
    GameMode.MENU_LEAGUES,
    GameMode.MENU_RACES,
    GameMode.MENU_RATINGS,
  ];
}
export class NotifyType {
  constructor(key, instance) {
    this.key = key;
    this.instance = instance;
  }
  static INVITE_TO_BATTLE = new NotifyType("itb", InvToBattleNotifyItem);
  static QUEST_NEW = new NotifyType("qn", NewQuestNotifyItem);
}
