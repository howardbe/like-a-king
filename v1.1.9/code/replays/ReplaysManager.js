import { ProcessManager } from "../main/ProcessManager.js";
import { GameMode } from "../main/GameMode.js";
import { GameActionData } from "../game/manage/GameActionData.js";
import { GameActionMode } from "../game/manage/GameActionMode.js";
export class ReplaysManager {
  async start(replay) {
    this.replay = replay;
    this.index = 0;
    this._replayTime = replay.data.time = Date.now();
    replay.story.sort(ReplaysManager.sort);
    await ProcessManager.instance.createGame(replay.data, GameMode.REPLAY);
    this.makeAction = this.makeAction.bind(this);
    ProcessManager.instance.startGame(replay.data, GameMode.REPLAY).then(this.makeAction);
  }
  async makeAction() {
    if (this.index < this.replay.story.length) {
      let storyItem = this.replay.story[this.index];
      let gameActionModeItem = GameActionMode.getByKey(storyItem.mode);
      let gameActionData = new GameActionData(storyItem.uid, gameActionModeItem, storyItem);
      let value = storyItem.s_t - (Date.now() - this._replayTime);
      if (value <= 0) {
        await this.onAction(gameActionData);
      } else {
        this.timer = setTimeout(this.onAction.bind(this), value, gameActionData);
      }
    }
  }
  async onAction(gameActionData) {
    this.index++;
    await ProcessManager.game.pushAction(gameActionData);
    await this.makeAction();
  }
  destroy() {
    delete this.replay;
    clearTimeout(this.timer);
  }
  get replayTime() {
    return this._replayTime;
  }
  static sort(unnamed, unnamed2) {
    let s_q = unnamed.s_q;
    let s_q2 = unnamed2.s_q;
    if (s_q < s_q2) {
      return -1;
    } else if (s_q > s_q2) {
      return 1;
    }
    return 0;
  }
}
