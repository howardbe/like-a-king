import { Locale } from "../locale/Locale.js";
import { LootData } from "../loots/LootData.js";
import { Collections } from "../Collections.js";
export class OfferStructure {
  constructor(listItem) {
    this.id = listItem.id;
    this.name = listItem.name ? Locale.getByKey(listItem.name) : "";
    this.desc = listItem.desc ? Locale.getByKey(listItem.desc) : "";
    this.img = listItem.img;
    this.type = listItem.type;
    this.start = listItem.start;
    this.expire = listItem.expire;
    this.pack = listItem.pack ? listItem.pack : 1000;
    this.box = listItem.box;
    this.icon = listItem.icon;
    this.pack = listItem.pack;
    this.levels = listItem.levels && listItem.levels.length == 2 ? listItem.levels : undefined;
    this.period = listItem.period;
    this.trial = listItem.trial;
    this.display = listItem.display;
    if (listItem.loot) {
      this.loot = listItem.loot ? new LootData(listItem.loot) : null;
    } else if (this.box) {
      let loot = Collections.loots.getById(this.box);
      this.loot = loot.loot;
    }
    this.pass = listItem.pass;
    if (listItem.free) {
      this.freeTime = listItem.free.time;
    }
  }
  static isLevelEnough(e, level) {
    return !e.levels || (e.levels[0] <= level && e.levels[1] >= level);
  }
}
export class OfferType {
  static STATIC = 1;
}
