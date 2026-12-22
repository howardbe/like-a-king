import { UserLootState } from "./UserLootState.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../UserEvent.js";
import { GlobalTimer } from "../../../main/time/GlobalTimer.js";
import { Collections } from "../../Collections.js";
import { SavesManager } from "../../../main/SavesManager.js";
export class UserLootItem {
  constructor(id, t) {
    this.id = id;
    this._box = Collections.loots.getById(t.box);
    this.changeState(UserLootState.getByKey(t.state), t.time, false);
  }
  unlock() {
    this.changeState(UserLootState.UNLOCKING, GlobalTimer.sTime);
    SavesManager.save();
    ProcessManager.user.emit(UserEvent.LOOT_REFRESH_EVENT, this);
  }
  open(e = false) {
    this.setState(UserLootState.BLOCK);
    ProcessManager.user.loots.open(this.id);
    SavesManager.save();
    ProcessManager.user.emit(UserEvent.LOOT_REFRESH_EVENT, this);
  }
  changeState(state, time = 0, n = true) {
    if (!this._state || !state.isEquals(this._state)) {
      clearTimeout(this.timer);
      this._state = state;
      if (state.isEquals(UserLootState.UNLOCKING)) {
        this.changeTime(time, n);
      }
      SavesManager.save();
      if (n) {
        ProcessManager.user.emit(UserEvent.LOOT_REFRESH_EVENT, this);
      }
    }
  }
  changeTime(time, t = true) {
    if (this._time != time) {
      clearTimeout(this.timer);
      this._time = time;
      if (this.state.isEquals(UserLootState.UNLOCKING)) {
        let value = this._time + this.box.time * 1000 - GlobalTimer.sTime;
        if (value <= 0) {
          this.changeState(UserLootState.READY, time, t);
        } else {
          this.timer = setTimeout(this.unlockComplete.bind(this), value);
          if (t) {
            ProcessManager.user.emit(UserEvent.LOOT_TIME_REFRESH_EVENT, this);
          }
        }
      }
      SavesManager.save();
    }
  }
  unlockComplete() {
    this.changeState(UserLootState.READY);
    SavesManager.save();
  }
  setState(state) {
    this._state = state;
    SavesManager.save();
  }
  get time() {
    return this._time;
  }
  get state() {
    return this._state;
  }
  get box() {
    return this._box;
  }
  getData() {
    return {
      id: this.id,
      box: this.box.id,
      state: this.state.key,
      time: this.time,
    };
  }
}
