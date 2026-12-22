import { GameConfig } from "../../../../game/GameConfig.js";
import { Logger } from "../../utils/Logger.js";
export class ObjectsController {
  constructor(view) {
    this.stackId = 0;
    this.delayer = 0;
    this.view = view;
    this.items = [];
    this.remove = [];
  }
  async onTick(delayer) {
    this.delayer -= delayer;
    if (this.delayer <= 0) {
      if (this.remove.length) {
        for (let removeItem of this.remove) {
          this.destroyItem(removeItem);
        }
        this.remove = [];
      }
      this.delayer = GameConfig.SORT_DELAY;
      this.updateDepths().catch((error) => {
        Logger.warn("Update deph error:", error);
      });
    }
  }
  addObject(e) {
    if (this.items.indexOf(e) != -1) {
      throw new Error(this + " add object method error");
    }
    e.stackId = this.stackId;
    this.stackId++;
    this.items.push(e);
    this.view.container.addChild(e);
    this.updateDepths().catch((error) => {
      Logger.warn("Update deph error:", error);
    });
  }
  removeObject(item) {
    let index = this.items.indexOf(item);
    if (index == -1) {
      throw new Error(this + " remove object method error");
    }
    this.items.splice(index, 1);
    item.visible = false;
    this.remove.push(item);
  }
  async updateDepths() {
    this.items.sort(ObjectsController.sortObjects);
    let count = 0;
    for (let item of this.items) {
      if (item.parent == this.view.container) {
        this.view.container.setChildIndex(item, count);
        count++;
      }
    }
  }
  static sortObjects(e, t) {
    if (e.layer < t.layer) {
      return -1;
    } else if (e.layer > t.layer) {
      return 1;
    } else if (e.y < t.y) {
      return -1;
    } else if (e.y > t.y) {
      return 1;
    } else if (e.stackId < t.stackId) {
      return -1;
    } else if (e.stackId > t.stackId) {
      return 1;
    } else {
      return 0;
    }
  }
  destroyItem(removeItem) {
    this.view.container.removeChild(removeItem);
    removeItem.destroy();
  }
  dispose() {
    this.delayer = 0;
    this.remove = [];
    for (let lastIndex = this.items.length - 1; lastIndex >= 0; lastIndex--) {
      this.removeObject(this.items[lastIndex]);
    }
  }
}
