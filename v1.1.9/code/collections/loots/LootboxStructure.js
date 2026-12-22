import { Locale } from "../locale/Locale.js";
import { LootData } from "./LootData.js";
export class LootboxStructure {
  constructor(id, box) {
    this.id = id;
    this.name = box.name ? Locale.getByKey(box.name) : "";
    this.img = box.img;
    this.pack = box.pack;
    this.time = box.timeToOpen;
    this.league = box.league;
    this.from = box.from;
    this.loot = new LootData(box.loot ? box.loot : {});
  }
}
