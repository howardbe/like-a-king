import { HomeMenuLootBox } from "./HomeMenuLootBox.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { AppMode } from "../../../../main/AppMode.js";
import { UserLootState } from "../../../../collections/user/userLoots/UserLootState.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { TutorialManager } from "../../../../tutorial/TutorialManager.js";
import { TutorialConf } from "../../../../tutorial/TutorialConf.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
const Point = PIXI.Point;
export class HomeMenuLoots {
  constructor(container) {
    this.container = container;
    this.boxes = [];
    for (let allItemKey in ProcessManager.user.loots.getAll()) {
      this.addBox(ProcessManager.user.loots.getByCellId(allItemKey)).catch((error) => {
        Logger.warn("Add box to home error:", error);
      });
    }
  }
  async addBox(data, t = false) {
    if (this.boxes[data.id]) {
      throw new Error(this + " position of loot box is full.");
    }
    let cell = HomeMenuLoots.CELLS[data.id];
    let homeMenuLootBox = new HomeMenuLootBox(data, cell.scale);
    let position = cell.position;
    homeMenuLootBox.position.set(position.x, position.y);
    if (t) {
      homeMenuLootBox.refreshState(data);
      homeMenuLootBox.showNew();
      this.selectToUnlock().catch((error) => {
        Logger.warn("Select home box error:", error);
      });
    }
    if (cell.depth) {
      this.container.addChild(homeMenuLootBox);
    } else {
      this.container.addChildAt(homeMenuLootBox, 0);
    }
    this.boxes[data.id] = homeMenuLootBox;
    this.checkTutorial();
  }
  removeBox(id) {
    let box = this.boxes[id];
    if (!box) {
      throw new Error(this + " remove box error");
    }
    this.container.removeChild(box);
    delete this.boxes[id];
    return box;
  }
  changeMode(e) {
    if (e.equals(AppMode.MENU_BATTLE)) {
      this.activate();
    } else {
      this.deactivate();
    }
  }
  async selectToUnlock() {
    let e;
    let box;
    let loots = ProcessManager.user.loots;
    for (let boxKey in this.boxes) {
      e = loots.getByCellId(boxKey);
      if (e.state.isEquals(UserLootState.UNLOCKING)) {
        return;
      }
    }
    for (let boxKey2 in this.boxes) {
      box = this.boxes[boxKey2];
      e = loots.getByCellId(boxKey2);
      if (e.state.isEquals(UserLootState.LOCKED)) {
        box.selectBox();
        return;
      }
    }
  }
  async refreshBoxesStates() {
    let box;
    let t;
    let loots = ProcessManager.user.loots;
    for (let boxKey in this.boxes) {
      t = loots.getByCellId(boxKey);
      if (t) {
        box = this.boxes[boxKey];
        box.refreshState(t);
      } else {
        this.removeBox(boxKey);
      }
    }
  }
  activate() {
    this.refreshBoxesStates().catch((error) => {
      Logger.warn("Refresh home boxes error:", error);
    });
    this.selectToUnlock().catch((error2) => {
      Logger.warn("Select home box error:", error2);
    });
    ProcessManager.user.addListener(UserEvent.LOOT_REFRESH_EVENT, this.refreshBoxesStates, this);
    ProcessManager.user.addListener(UserEvent.LOOT_TIME_REFRESH_EVENT, this.refreshBoxesStates, this);
    this.checkTutorial();
  }
  checkTutorial() {
    let box;
    for (let boxKey in this.boxes) {
      box = this.boxes[boxKey];
      switch (box.data.box.id) {
        case "tutorLoot1":
          if (box.data.state.isEquals(UserLootState.LOCKED)) {
            TutorialManager.trigger(TutorialConf.TUTORIAL_2, TutorialConf.T2_2, {
              box: box,
            }).catch((error) => Logger.warn("Tutorial trigger error:", error));
          } else if (box.data.state.isEquals(UserLootState.READY)) {
            box.data.open();
          }
          return;
        case "tutorLoot2":
          if (box.data.state.isEquals(UserLootState.LOCKED)) {
            TutorialManager.trigger(TutorialConf.TUTORIAL_5, TutorialConf.T5_1, {
              box: box,
            }).catch((error2) => Logger.warn("Tutorial trigger error:", error2));
          } else if (box.data.state.isEquals(UserLootState.READY)) {
            box.data.open();
          }
          return;
      }
    }
  }
  deactivate() {
    for (let boxKey in this.boxes) {
      this.boxes[boxKey].deactivate();
    }
    ProcessManager.user.removeListener(UserEvent.LOOT_REFRESH_EVENT, this.refreshBoxesStates, this);
    ProcessManager.user.removeListener(UserEvent.LOOT_TIME_REFRESH_EVENT, this.refreshBoxesStates, this);
  }
  static CELLS = {
    1: {
      position: new Point(-515, 140),
      scale: 1.05,
      depth: 1,
    },
    2: {
      position: new Point(515, 140),
      scale: 1.05,
      depth: 1,
    },
    3: {
      position: new Point(-285, 0),
      scale: 0.85,
      depth: 0,
    },
    4: {
      position: new Point(285, 0),
      scale: 0.85,
      depth: 0,
    },
  };
}
