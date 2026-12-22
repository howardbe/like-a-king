import { TextUtility } from "../../../../collections/assets/TextUtility.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { Collections } from "../../../../collections/Collections.js";
import { QuestsMenuLootbox } from "./pane/QuestsMenuLootbox.js";
const Container = PIXI.Container;
export class LevelInfoLoot extends Container {
  constructor() {
    super();
    this.items = [];
    this.emptyField = TextUtility.make(Locale.getByKey(LocaleMap.CAMPAIGN_MENU_DONE), 60, 7194911);
    this.emptyField.anchor = 0.5;
    this.emptyField.y = 30;
    this.addChild(this.emptyField);
    this.descField = TextUtility.make(Locale.getByKey(LocaleMap.CAMPAIGN_LOOT_LOOT), 32, 3344649);
    this.descField.anchor = 0.5;
    this.descField.position.set(-235, -90);
    this.addChild(this.descField);
  }
  async init(e) {
    this.clear();
    let levelInfoLootItem;
    let campaign = ProcessManager.user.campaigns.getById(e.campaign);
    campaign.getLevelState(e.id);
    let level = campaign.getLevel(e.id);
    let count = 0;
    for (let lootItem of e.loot) {
      if (!level || level.loot.indexOf(count) == -1) {
        levelInfoLootItem = new LevelInfoLootItem();
        await levelInfoLootItem.init(Collections.loots.getById(lootItem), 1);
        this.items.push(levelInfoLootItem);
        this.addChild(levelInfoLootItem);
      }
      count++;
    }
    count = 0;
    this.emptyField.visible = this.items.length == 0;
    this.descField.visible = this.items.length > 0;
    let o = (-this.items.length * LevelInfoLootItem.WIDTH) / 2 + LevelInfoLootItem.WIDTH / 2;
    for (levelInfoLootItem of this.items) {
      levelInfoLootItem.position.set(o, 40);
      o += LevelInfoLootItem.WIDTH;
    }
    if (this.isActive) {
      this.activateCells();
    }
  }
  clear() {
    this.emptyField.visible = true;
    this.deactivateCells();
    for (let item of this.items) {
      this.removeChild(item);
    }
    this.items = [];
  }
  activate() {
    this.isActive = true;
    this.activateCells();
  }
  deactivate() {
    this.isActive = false;
    this.deactivateCells();
  }
  activateCells() {
    for (let item of this.items) {
      item.activate();
    }
  }
  deactivateCells() {
    for (let item of this.items) {
      item.deactivate();
    }
  }
}
export class LevelInfoLootItem extends Container {
  async init(structure, t) {
    this.loot = new QuestsMenuLootbox();
    this.loot.y = 80;
    this.addChild(this.loot);
    await this.loot.make(structure);
  }
  activate() {
    this.loot.activate();
  }
  deactivate() {
    this.loot.deactivate();
  }
  static WIDTH = 230;
}
