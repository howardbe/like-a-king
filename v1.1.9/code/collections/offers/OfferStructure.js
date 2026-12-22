import { Locale } from "../locale/Locale.js";
import { LootData } from "../loots/LootData.js";
export class OfferStructure {
  constructor(unnamed) {
    this.id = unnamed.id;
    this.platform = unnamed.platform;
    this.name = unnamed.name ? Locale.getByKey(unnamed.name) : "";
    this.desc = unnamed.desc ? Locale.getByKey(unnamed.desc) : "";
    this.img = unnamed.img;
    this.type = unnamed.type;
    this.groups = unnamed.groups;
    this.start = unnamed.start;
    this.expire = unnamed.expire;
    this.price = unnamed.price;
    this.sale = unnamed.sale;
    this.m = unnamed.m;
    this.pack = unnamed.pack ? unnamed.pack : 1000;
    this.box = unnamed.box;
    this.icon = unnamed.icon;
    this.loot = new LootData(unnamed.loot ? unnamed.loot : {});
    this.pack = unnamed.pack;
    this.levels = unnamed.levels && unnamed.levels.length == 2 ? unnamed.levels : undefined;
  }
  static isLevelEnough(staticValueItem, level) {
    if (!staticValueItem.levels) {
      return true;
    }
    return staticValueItem.levels[0] <= level && staticValueItem.levels[1] >= level;
  }
}
export class OfferType {
  static STATIC = 1;
  static PERSONAL = 2;
  static MASS = 3;
}
