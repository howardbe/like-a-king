import { UserQuestItem } from "./UserQuestItem.js";
import { Collections } from "../../Collections.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { QuestType } from "../../quests/QuestType.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../UserEvent.js";
import { GlobalTimer } from "../../../main/time/GlobalTimer.js";
import { NotifyManager, NotifyType } from "../../../main/notify/NotifyManager.js";
import { MainConnection } from "../../../connect/MainConnection.js";
import { ActionMode } from "../../../connect/ActionMode.js";
import { GameMode } from "../../../main/GameMode.js";
export class UserQuests {
  constructor() {
    this.isInit = false;
    this.active = [];
    this.completed = [];
  }
  async update() {
    if (UserQuests.NON_UPDATE_MODES.indexOf(ProcessManager.instance.gameMode) != -1) {
      return;
    }
    let activeItem;
    let flag;
    let list = [];
    for (let activeItemKey in this.active) {
      activeItem = this.active[activeItemKey];
      if (
        (activeItem.structure.time && GlobalTimer.sTime - activeItem.time > activeItem.structure.time) ||
        activeItem.structure.value <= activeItem.value
      ) {
        list.push(activeItem.id);
      }
    }
    if (list.length) {
      for (let unnamed of list) {
        delete this.active[unnamed];
      }
      flag = true;
      ProcessManager.user.emit(UserEvent.REMOVE_QUEST, activeItem);
    }
    list = [];
    for (let completedItemKey in this.completed) {
      activeItem = this.completed[completedItemKey];
      if (!QuestType.isPeriodic(activeItem.structure.qType.id) || !activeItem.isDone()) {
        continue;
      }
      if (activeItem.time + activeItem.structure.time < GlobalTimer.sTime) {
        list.push(activeItem.id);
      }
    }
    if (list.length) {
      for (let unnamed2 of list) {
        delete this.completed[unnamed2];
      }
      flag = true;
    }
    if (flag) {
      MainConnection.instance.send(ActionMode.USER_QUESTS_ACTUALIZE, {});
    } else {
      this.checkTimer();
    }
  }
  async actualize(unnamed) {
    let active = unnamed.active;
    let unnamed2;
    let list = [];
    for (let activeItemKey in this.active) {
      if (!active[activeItemKey]) {
        list.push(this.active[activeItemKey]);
      }
    }
    for (let unnamed3 of list) {
      delete this.active[unnamed3.id];
      ProcessManager.user.emit(UserEvent.REMOVE_QUEST, unnamed2);
    }
    let value;
    let activeItem;
    for (let activeItemKey2 in active) {
      activeItem = active[activeItemKey2];
      unnamed2 = this.getByID(activeItemKey2);
      if (!unnamed2) {
        await this.startQuest(activeItem, this.isInit).catch((error) => {
          Logger.warn("Start quest error:", error);
        });
        continue;
      }
      value = activeItem.value;
      if (unnamed2.value < value) {
        unnamed2.value = value;
        ProcessManager.user.emit(UserEvent.UPDATE_QUEST, unnamed2);
      } else if (unnamed2.value > value) {
        unnamed2.value = value;
        ProcessManager.user.emit(UserEvent.RESET_QUEST, unnamed2);
      }
    }
    let completed = unnamed.completed;
    this.completed = [];
    for (let completedItemKey in completed) {
      this.addToComplete(completed[completedItemKey]);
    }
    this.checkTimer();
    this.cleanQuest();
    this.isInit = true;
  }
  checkTimer() {
    clearTimeout(this.timer);
    let infinity = Infinity;
    let activeItem;
    let value;
    for (let activeItemKey in this.active) {
      activeItem = this.active[activeItemKey];
      value = activeItem.time + activeItem.structure.time;
      if (activeItem.structure.time && activeItem.time && value < infinity) {
        infinity = value;
      }
    }
    for (let completedItemKey in this.completed) {
      activeItem = this.completed[completedItemKey];
      if (!QuestType.isPeriodic(activeItem.structure.qType.id)) {
        continue;
      }
      value = activeItem.time + activeItem.structure.time;
      if (value < infinity) {
        infinity = value;
        break;
      }
    }
    if (isFinite(infinity)) {
      let value2 = infinity - GlobalTimer.sTime;
      this.timer = setTimeout(this.update.bind(this), value2 > 0 ? value2 : 1000);
    }
  }
  async startQuest(activeItem, isInit = true) {
    let quest = Collections.quests.getById(activeItem.id);
    let userQuestItem = new UserQuestItem(activeItem.id, activeItem.time, activeItem.value);
    this.active[quest.id] = userQuestItem;
    if (quest.qType != QuestType.VIRAL && isInit) {
      NotifyManager.instance.add(NotifyType.QUEST_NEW, {
        quest: quest,
      });
    }
    ProcessManager.user.emit(UserEvent.NEW_QUEST, userQuestItem);
  }
  addToComplete(completedItem) {
    this.completed[completedItem.id] = new UserQuestItem(completedItem.id, completedItem.time, completedItem.value);
  }
  cleanQuest() {
    for (let completedItemKey in this.completed) {
      if (!this.completed[completedItemKey].isDone()) {
        MainConnection.instance.send(ActionMode.CLEAN_QUESTS, {});
        return;
      }
    }
  }
  getByType(type) {
    let result = [];
    let activeItem;
    for (let activeItemKey in this.active) {
      activeItem = this.active[activeItemKey];
      if (activeItem.structure.qType == type) {
        result.push(activeItem);
      }
    }
    return result;
  }
  getByID(id) {
    return this.active[id];
  }
  getCurrent() {
    return this.active;
  }
  static NON_UPDATE_MODES = [GameMode.GAME];
}
