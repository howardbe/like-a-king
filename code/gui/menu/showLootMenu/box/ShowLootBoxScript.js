import { ShowLootMenuBox } from "./ShowLootMenuBox.js";
import { ShowLootContent } from "../ShowLootContent.js";
import { Collections } from "../../../../collections/Collections.js";
import { ChestState } from "../../../assets/chest/ChestState.js";
export class ShowLootBoxScript extends ShowLootContent {
  async init(container, t, skin, posFrom, point, showDelay) {
    await super.init(container, t, skin, posFrom, point, showDelay);
    this.boxStructure = Collections.loots.getById(t.loot.box);
    this.box = new ShowLootMenuBox();
    await this.box.init(this.boxStructure);
    this.box.setCount(this.dataList.length);
    this.box.box.setState(ChestState.TAP_ME);
    this.container.addChild(this.box);
    this.box.setColor(skin.color);
  }
  async next() {
    await super.next();
    this.box.setCount(this.dataList.length, true);
  }
  async showFinal() {
    this.box.showFinal();
    return super.showFinal();
  }
  async clear() {
    this.container.removeChild(this.box);
    this.box.destroy();
    await super.clear();
  }
}
