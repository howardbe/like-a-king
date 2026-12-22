import { Logger } from "../com/valsap/utils/Logger.js";
export class GameActionsQueue {
  constructor(game) {
    this.game = game;
  }
  init() {
    this.queue = [];
    this.story = [];
    this._lastKey = 0;
  }
  async add(unnamed) {
    let s_q = unnamed.getParam("s_q");
    if (s_q < this._lastKey) {
      return;
    }
    this.queue[s_q] = unnamed;
    this.story.push(unnamed.params);
  }
  async run() {
    let queueItem = this.queue[this._lastKey];
    if (queueItem) {
      this._lastKey++;
      await this.onAction(queueItem);
    }
  }
  async onAction(queueItem) {
    await this.game.onAction(queueItem).catch((error) => {
      Logger.warn("On action from queue error:", error, queueItem.mode.key, JSON.stringify(queueItem.params));
    });
    await this.run();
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
}
