import { UserLootItem } from "./UserLootItem.js";
import { UserLootState } from "../../../../../code/collections/user/userLoots/UserLootState.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../UserEvent.js";
import { GameMode } from "../../../main/GameMode.js";
import { ActionMode } from "../../../connect/ActionMode.js";
import { GlobalEvent } from "../../../main/GlobalEvent.js";
import { MainConnection } from "../../../connect/MainConnection.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { PushManager } from "../../../main/push/PushManager.js";
export class UserLoots {
  init(unnamed) {
    this.loots = [];
    this.toShow = [];
    this.opened = [];
    for (let openedItem of unnamed.opened) {
      this.opened.push({
        requested: false,
        id: openedItem,
      });
    }
    let cells = unnamed.cells;
    for (let cellKey in cells) {
      if (cells[cellKey]) {
        this.loots[cellKey] = new UserLootItem(cellKey, cells[cellKey]);
      }
    }
    ProcessManager.user.emit(UserEvent.LOOT_REFRESH_EVENT, this);
    ProcessManager.instance.addListener(GlobalEvent.CHANGE_GAME_MODE, this.checkToShowLoot, this);
    this.requestOpened();
  }
  open(unnamed) {
    let loot = this.loots[unnamed];
    if (!loot) {
      throw new Error(this + " open loot error");
    }
    this.loots[unnamed] = 0;
    this.addToOpen(loot.box.id);
    PushManager.refreshBoxes();
    return loot;
  }
  isFull() {
    let count = 4;
    for (let lootKey in this.loots) {
      if (this.loots[lootKey]) {
        count--;
      }
    }
    return count == 0;
  }
  addToOpen(id) {
    this.opened.push({
      requested: false,
      id: id,
    });
    this.requestOpened();
  }
  requestOpened() {
    for (let openedItem of this.opened) {
      if (!openedItem.requested) {
        openedItem.requested = true;
        MainConnection.instance.send(ActionMode.GET_LOOT, {
          id: openedItem.id,
        });
      }
    }
  }
  removeFromOpen(id) {
    for (let openedItem of this.opened) {
      if (openedItem.requested && openedItem.id == id) {
        this.opened.splice(this.opened.indexOf(openedItem), 1);
        break;
      }
    }
  }
  addToShowLoot(data) {
    this.toShow.push(data);
    this.removeFromOpen(data.id);
    this.checkToShowLoot(ProcessManager.instance.gameMode);
  }
  checkToShowLoot(gameMode) {
    if (UserLoots.MODES_TO_SHOW_MENU.indexOf(gameMode) != -1 && this.toShow.length) {
      ProcessManager.instance.showLoot(this.toShow.shift()).catch((error) => {
        Logger.warn("Check to show loot", error);
      });
    }
  }
  addLoot(loot) {
    if (this.loots[loot.id]) {
      throw new Error(loot.id + " add loot error");
    }
    let userLootItem = new UserLootItem(loot.id, {
      box: loot.box,
      state: loot.state,
      time: loot.time,
    });
    this.loots[userLootItem.id] = userLootItem;
    PushManager.refreshBoxes();
    return userLootItem;
  }
  getByCellId(boxKey) {
    return this.loots[boxKey];
  }
  isUnlockPossible() {
    for (let lootKey in this.loots) {
      if (this.loots[lootKey] && this.loots[lootKey].state.isEquals(UserLootState.UNLOCKING)) {
        return false;
      }
    }
    return true;
  }
  getUnlocking() {
    let loot;
    for (let lootKey in this.loots) {
      loot = this.loots[lootKey];
      if (loot && loot.state.isEquals(UserLootState.UNLOCKING)) {
        return loot;
      }
    }
  }
  getAll() {
    return this.loots;
  }
  static MODES_TO_SHOW_MENU = [GameMode.MENU_SHOP, GameMode.MENU_BATTLE, GameMode.MENU_RATINGS];
}
