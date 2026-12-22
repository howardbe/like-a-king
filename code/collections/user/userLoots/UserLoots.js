import { UserLootItem } from "./UserLootItem.js";
import { UserLootState } from "./UserLootState.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../UserEvent.js";
import { AppMode } from "../../../main/AppMode.js";
import { GlobalEvent } from "../../../main/GlobalEvent.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { Collections } from "../../Collections.js";
import { UserLootStory } from "./UserLootStory.js";
import { SavesManager } from "../../../main/SavesManager.js";
export class UserLoots {
  init(e) {
    this.cells = [];
    this.toShow = [];
    this.ready = [];
    this.ready = [];
    let ready = e.ready ? e.ready : [];
    for (let readyItem of ready) {
      if (readyItem.id && Collections.loots.getById(readyItem.id)) {
        this.ready.push(new UserLootOpened(readyItem.id, readyItem.from));
      }
    }
    this.nextLootIndex = e.nextLootIndex ? e.nextLootIndex : 0;
    this._story = new UserLootStory();
    this._story.update(e.story ? e.story : {});
    let cells = e.cells;
    for (let cellKey in cells) {
      if (cells[cellKey]) {
        this.cells[cellKey] = new UserLootItem(cellKey, cells[cellKey]);
      }
    }
    ProcessManager.user.emit(UserEvent.LOOT_REFRESH_EVENT, this);
    ProcessManager.instance.addListener(GlobalEvent.CHANGE_MODE, this.checkToShowLoot, this);
    this.requestOpened();
  }
  open(e) {
    let cell = this.cells[e];
    if (!cell) {
      throw new Error(this + " open loot error");
    }
    this.cells[e] = 0;
    this.addToOpen(new UserLootOpened(cell.box.id));
    ProcessManager.instance.appMenu.homeMenu.loots.removeBox(cell.id);
    SavesManager.save();
    return cell;
  }
  isFull() {
    let count = 4;
    for (let cellKey in this.cells) {
      if (this.cells[cellKey]) {
        count--;
      }
    }
    return count == 0;
  }
  addToOpen(userLootOpened) {
    this.ready.push(userLootOpened);
    SavesManager.save();
    this.requestOpened();
  }
  requestOpened() {
    for (let readyItem of this.ready) {
      if (!readyItem.requested) {
        readyItem.requested = true;
        let loot = Collections.loots.getById(readyItem.id);
        ProcessManager.user.shop.registerLoot(loot.loot, loot.id).then((t) => {
          ProcessManager.user.loots.story.update(t.story);
          this.addToShowLoot({
            id: readyItem.id,
            loot: t,
          });
        });
      }
    }
  }
  removeFromOpen(id) {
    for (let readyItem of this.ready) {
      if (readyItem.requested && readyItem.id == id) {
        this.ready.splice(this.ready.indexOf(readyItem), 1);
        SavesManager.save();
        return readyItem;
      }
    }
  }
  addToShowLoot(e) {
    e.openedData = this.removeFromOpen(e.id);
    this.toShow.push(e);
    SavesManager.save();
    this.checkToShowLoot(ProcessManager.instance.mode);
  }
  checkToShowLoot(mode) {
    if (UserLoots.MODES_TO_SHOW_MENU.indexOf(mode) != -1 && this.toShow.length) {
      ProcessManager.instance.showLoot(this.toShow.shift()).catch((error) => {
        Logger.warn("Check to show loot", error);
      });
    }
  }
  addLoot(loot, t = false) {
    if (this.cells[loot.id]) {
      throw new Error(loot.id + " add loot error");
    }
    if (t) {
      this.nextLootIndex++;
      let level = Collections.levels.getById(ProcessManager.user.level);
      if (this.nextLootIndex >= level.lootLine.length) {
        this.nextLootIndex = 0;
      }
    }
    let userLootItem = new UserLootItem(loot.id, {
      box: loot.box,
      state: loot.state,
      time: loot.time,
    });
    this.cells[userLootItem.id] = userLootItem;
    SavesManager.save();
    ProcessManager.user.emit(UserEvent.LOOT_REFRESH_EVENT, userLootItem);
    return userLootItem;
  }
  getByCellId(boxKey) {
    return this.cells[boxKey];
  }
  isUnlockPossible() {
    for (let cellKey in this.cells) {
      if (this.cells[cellKey] && this.cells[cellKey].state.isEquals(UserLootState.UNLOCKING)) {
        return false;
      }
    }
    return true;
  }
  getUnlocking() {
    let cell;
    for (let cellKey in this.cells) {
      cell = this.cells[cellKey];
      if (cell && cell.state.isEquals(UserLootState.UNLOCKING)) {
        return cell;
      }
    }
  }
  getAll() {
    return this.cells;
  }
  hasToShowLoot() {
    return this.toShow.length > 0;
  }
  get story() {
    return this._story;
  }
  async getEmptyCell() {
    let cells = Collections.loots.reg.cells;
    for (let cellKey in cells) {
      if (!this.cells[cellKey]) {
        return cellKey;
      }
    }
  }
  getData() {
    let result = {
      cells: {},
      ready: this.ready,
      nextLootIndex: this.nextLootIndex,
      story: this.story.getData(),
    };
    for (let cellKey in this.cells) {
      if (this.cells[cellKey]) {
        result.cells[cellKey] = this.cells[cellKey].getData();
      } else {
        result.cells[cellKey] = 0;
      }
    }
    return result;
  }
  static MODES_TO_SHOW_MENU = [
    AppMode.MENU_SHOP,
    AppMode.MENU_BATTLE,
    AppMode.MENU_MANAGER,
    AppMode.MENU_MANAGER_INFO,
    AppMode.SEASON,
  ];
}
export class UserLootOpened {
  constructor(id, from) {
    this.id = id;
    this.from = from;
  }
  static makeSeason(id2, t, id) {
    return new UserLootOpened(id2, {
      season: id,
      index: t,
    });
  }
  static makeBase(tutorialFinalLoot) {
    return new UserLootOpened(tutorialFinalLoot);
  }
  static makeExtraGame(id) {
    return new UserLootOpened(id, {
      placement: "gold_mode",
    });
  }
}
