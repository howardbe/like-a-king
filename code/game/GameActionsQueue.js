import { Logger } from "../com/valsap/utils/Logger.js";
import { GameConfig } from "./GameConfig.js";
export class GameActionsQueue {
  constructor(game) {
    this.game = game;
  }
  init() {
    this.queue = [];
    this.story = [];
    this._lastKey = 0;
    this.lastActionTime = 0;
  }
  isReady() {
    return true;
  }
  async add(e) {
    let s_q = e.getParam("s_q");
    if (s_q < this._lastKey) {
      return;
    }
    let time = e.time;
    if (time <= this.lastActionTime) {
      time = this.lastActionTime + GameConfig.GAMEPLAY_FPS;
    }
    e.time = this.lastActionTime = time;
    this.queue[s_q] = e;
    this.story.push(e.params);
  }
  async run(gameActionData) {
    let queueItem = this.queue[this._lastKey];
    if (queueItem && queueItem.time <= gameActionData) {
      this._lastKey++;
      await this.onAction(queueItem, gameActionData);
    }
  }
  async onAction(queueItem, gameActionData) {
    await this.game.onAction(queueItem).catch((error) => {
      Logger.warn("On action from queue error:", error, queueItem.mode.key, JSON.stringify(queueItem.params));
    });
    await this.run(gameActionData);
  }
  getStory() {
    return this.story;
  }
  get lastKey() {
    if (this.story && this.story.length) {
      return this.story[this.story.length - 1].s_q;
    } else {
      return 0;
    }
  }
  destroy() {
    delete this.queue;
    delete this.story;
  }
  static QUEUE_TIME_SHIFT = 50;
}
