import { BaseMenu } from "../BaseMenu.js";
import { WorldMapDailyQuest } from "./WorldMapDailyQuest.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { AppMenu } from "../AppMenu.js";
export class WorldMapMenu extends BaseMenu {
  async init() {
    this.dailyQuest = new WorldMapDailyQuest(this.container);
    return super.init();
  }
  async show(unnamed) {
    this.dailyQuest.activate();
    return super.show(unnamed);
  }
  async hide() {
    this.dailyQuest.deactivate();
    return super.hide();
  }
  async onResize() {
    this.dailyQuest.position.set(GlobalScene.centerX - AppMenu.BORDER.width, -GlobalScene.centerY + AppMenu.BORDER.y);
    return super.onResize();
  }
}
