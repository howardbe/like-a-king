import { UserLootState } from "../../../../../code/collections/user/userLoots/UserLootState.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../UserEvent.js";
import { ActionMode } from "../../../connect/ActionMode.js";
import { GlobalTimer } from "../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../../../code/main/time/TimerEvent.js";
import { Collections } from "../../Collections.js";
import { MainConnection } from "../../../connect/MainConnection.js";
export class UserLootItem {
  constructor(id, unnamed) {
    this.id = id;
    this._box = Collections.loots.getById(unnamed.box);
    this.changeTime(UserLootState.getByKey(unnamed.state), unnamed.time, false);
  }
  unlock() {
    MainConnection.instance.send(ActionMode.UNLOCK_LOOTBOX, {
      id: this.id,
    });
    ProcessManager.user.emit(UserEvent.LOOT_REFRESH_EVENT, this);
  }
  open(unnamed = false) {
    this.setState(UserLootState.BLOCK);
    if (unnamed) {
      MainConnection.instance.send(ActionMode.EXPRESS_OPEN_LOOTBOX, {
        id: this.id,
      });
    } else {
      MainConnection.instance.send(ActionMode.OPEN_LOOTBOX, {
        id: this.id,
      });
    }
    ProcessManager.user.emit(UserEvent.LOOT_REFRESH_EVENT, this);
  }
  changeTime(state, time = 0, unnamed = true) {
    if (this._state && state.isEquals(this._state)) {
      return;
    }
    this._state = state;
    this._time = time;
    if (unnamed) {
      ProcessManager.user.emit(UserEvent.LOOT_REFRESH_EVENT, this);
    }
    GlobalTimer.instance.removeListener(TimerEvent.TICK, this.unlocking, this);
    if (state.isEquals(UserLootState.UNLOCKING)) {
      GlobalTimer.instance.addListener(TimerEvent.TICK, this.unlocking, this);
      this.unlocking();
    }
  }
  unlocking() {
    if (this.box.time < (GlobalTimer.sTime - this._time) / 1000) {
      GlobalTimer.instance.removeListener(TimerEvent.TICK, this.unlocking, this);
      this.changeTime(UserLootState.READY);
    }
  }
  setState(state) {
    this._state = state;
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
}
