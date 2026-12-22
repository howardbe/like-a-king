import { MapConfig } from "../MapConfig.js";
import { WorldMapMenuQuestPointInfo } from "../../gui/menu/mapMenu/WorldMapMenuQuestPointInfo.js";
import { Button } from "../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../../code/com/valsap/ui/UIComEvent.js";
import { QuestPopup } from "../../gui/popups/templates/questPopup/QuestPopup.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class MapQuestPoint extends Container {
  async init(userQuest) {
    this.userQuest = userQuest;
    let dif = this.userQuest.structure.dif;
    this.btn = new Button(new Sprite(Texture.fromImage(dif.icon)));
    this.addChild(this.btn.view);
    let pt2 = MapConfig.PTS[this.userQuest.structure.pt];
    this.position.set(pt2.x, pt2.y);
    this.ui = new WorldMapMenuQuestPointInfo();
    await this.ui.init(userQuest);
    this.ui.y = -160;
    this.addChild(this.ui);
  }
  refreshProgress() {
    this.ui.refreshProgress();
  }
  onTap() {
    QuestPopup.show(this.userQuest);
  }
  activate() {
    this.btn.enabled = true;
    this.btn.addListener(UIComEvent.TAP, this.onTap, this);
    this.ui.activate();
  }
  deactivate() {
    this.btn.enabled = false;
    this.btn.removeListener(UIComEvent.TAP, this.onTap, this);
    this.ui.deactivate();
  }
  destroy() {
    this.deactivate();
  }
}
