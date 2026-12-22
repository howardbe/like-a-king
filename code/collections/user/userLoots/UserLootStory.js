import { Collections } from "../../Collections.js";
import { SavesManager } from "../../../main/SavesManager.js";
export class UserLootStory {
  update(story) {
    this.find = story.find ? story.find : {};
    this.story = story.story ? story.story : {};
    SavesManager.save();
  }
  getChanceToFind(openItem) {
    let value = Collections.loots.getFindChance(openItem) * this.getFind(openItem);
    if (value >= 1) {
      return 100;
    } else {
      return Math.floor(value * 100);
    }
  }
  addFind(openItem) {
    if (this.find[openItem]) {
      this.find[openItem]++;
    } else {
      this.find[openItem] = 1;
    }
    SavesManager.save();
  }
  getFind(openItem) {
    if (this.find[openItem]) {
      return this.find[openItem];
    } else {
      return 0;
    }
  }
  cleanFind(openItem) {
    this.find[openItem] = 0;
    SavesManager.save();
  }
  addStory(coins) {
    if (this.story[coins]) {
      this.story[coins]++;
    } else {
      this.story[coins] = 1;
    }
    SavesManager.save();
  }
  getStory(e) {
    if (this.story[e]) {
      return this.story[e];
    } else {
      return 0;
    }
  }
  cleanStory(coins) {
    this.story[coins] = 0;
  }
  getData() {
    return {
      find: this.find,
      story: this.story,
    };
  }
}
