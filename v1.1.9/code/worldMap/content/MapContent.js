import { MapConfig } from "../MapConfig.js";
import { MapQuestPoint } from "./MapQuestPoint.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { UserEvent } from "../../collections/user/UserEvent.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class MapContent extends Container {
  async init() {
    this.questsPts = [];
    this.quests = [];
    let sprite;
    let pt2;
    for (let ptKey in MapConfig.PTS) {
      pt2 = MapConfig.PTS[ptKey];
      sprite = new Sprite(Texture.fromImage("mapEmptyQuest.png"));
      sprite.anchor.set(0.5, 0.4);
      sprite.position.set(pt2.x, pt2.y);
      this.addChild(sprite);
      this.questsPts[ptKey] = sprite;
    }
  }
  async update() {
    let quest;
    let list = [];
    let item;
    for (let lastIndex = this.quests.length - 1; lastIndex >= 0; lastIndex--) {
      quest = this.quests[lastIndex];
      item = ProcessManager.user.quests.getByID(quest.userQuest.id);
      if (!item || item.time != quest.userQuest.time) {
        this.questsPts[quest.userQuest.structure.pt].visible = true;
        this.quests.splice(lastIndex, 1);
        this.removeChild(quest);
        quest.destroy();
      } else {
        list.push(quest.userQuest.id);
      }
    }
    for (let currentItemKey in ProcessManager.user.quests.getCurrent()) {
      if (list.indexOf(currentItemKey) != -1) {
        continue;
      }
      item = ProcessManager.user.quests.getByID(currentItemKey);
      if (!item.structure.dif) {
        continue;
      }
      this.questsPts[item.structure.pt].visible = false;
      quest = new MapQuestPoint();
      await quest.init(item);
      quest.refreshProgress();
      if (this.isActive) {
        quest.activate();
      }
      this.addChild(quest);
      this.quests.push(quest);
    }
  }
  async refresh() {
    await this.update();
    for (let quest of this.quests) {
      quest.refreshProgress();
    }
  }
  async activate() {
    if (this.isActive) {
      return;
    }
    this.isActive = true;
    for (let quest of this.quests) {
      quest.activate();
    }
  }
  async deactivate() {
    if (!this.isActive) {
      return;
    }
    this.isActive = false;
    for (let quest of this.quests) {
      quest.deactivate();
    }
  }
  addListeners() {
    ProcessManager.user.addListener(UserEvent.UPDATE_QUEST, this.refresh, this);
    ProcessManager.user.addListener(UserEvent.RESET_QUEST, this.refresh, this);
    ProcessManager.user.addListener(UserEvent.NEW_QUEST, this.update, this);
    ProcessManager.user.addListener(UserEvent.REMOVE_QUEST, this.update, this);
  }
  removeListeners() {
    ProcessManager.user.removeListener(UserEvent.UPDATE_QUEST, this.refresh, this);
    ProcessManager.user.removeListener(UserEvent.RESET_QUEST, this.refresh, this);
    ProcessManager.user.removeListener(UserEvent.NEW_QUEST, this.update, this);
    ProcessManager.user.removeListener(UserEvent.REMOVE_QUEST, this.update, this);
  }
  getQuest(questId) {
    for (let quest of this.quests) {
      if (quest.userQuest.id == questId) {
        return quest;
      }
    }
    return null;
  }
}
