import { Collections } from "../../Collections.js";
import { UserCampaignLevel } from "./UserCampaignLevel.js";
import { SavesManager } from "../../../main/SavesManager.js";
export class UserCampaignItem {
  constructor(id, t) {
    this.id = id;
    this.structure = Collections.campaigns.getById(id);
    this.levels = {};
    let levels = t.levels;
    for (let levelKey in levels) {
      this.levels[levelKey] = new UserCampaignLevel(levels[levelKey]);
    }
  }
  completeLevel(id, done) {
    let level = this.levels[id];
    if (level) {
      level.state = UserCampaignLevelState.DONE;
    } else {
      level = new UserCampaignLevel({
        state: done,
      });
      this.levels[id] = level;
    }
    SavesManager.save();
    return level;
  }
  getLevel(e) {
    return this.levels[e];
  }
  getLevelState(id) {
    let level = this.levels[id];
    if (level) {
      return level.state;
    } else {
      return UserCampaignLevelState.CLOSED;
    }
  }
  isLevelDone(id) {
    return this.getLevelState(id) == UserCampaignLevelState.DONE;
  }
  getData() {
    return {
      levels: this.levels,
    };
  }
}
export class UserCampaignLevelState {
  static CLOSED = 0;
  static NEW = 1;
  static DONE = 2;
}
