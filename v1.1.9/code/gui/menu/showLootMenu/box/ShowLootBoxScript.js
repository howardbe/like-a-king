import { ShowLootMenuBox } from "./ShowLootMenuBox.js";
import { ShowLootContent } from "../ShowLootContent.js";
import { Collections } from "../../../../collections/Collections.js";
import { ChestState } from "../../../assets/chest/ChestState.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import * as sprintf from "sprintf";
import { Locale } from "../../../../collections/locale/Locale.js";
import { ShareStructure } from "../../../../collections/shares/ShareStructure.js";
export class ShowLootBoxScript extends ShowLootContent {
  async init(container, unnamed, skin, posFrom, point, showDelay) {
    await super.init(container, unnamed, skin, posFrom, point, showDelay);
    this.boxStructure = Collections.loots.getById(unnamed.loot.box);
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
    let share = Collections.shares.getById(ShareStructure.LOOT);
    this.shareButton.show(
      {
        uid: ProcessManager.user.uid,
        title: Locale.getByKey(share.title),
        message: sprintf.sprintf(Locale.getByKey(share.message), this.boxStructure.name),
        img: share.src,
      },
      0.5,
    );
    return super.showFinal();
  }
  async clear() {
    this.container.removeChild(this.box);
    this.box.destroy();
    await super.clear();
  }
}
