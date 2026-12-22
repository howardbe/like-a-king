import { ProgressBar } from "../../../com/valsap/ui/ProgressBar.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { QuestPopup } from "../../popups/templates/questPopup/QuestPopup.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { GlobalTimer } from "../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../../../code/main/time/TimerEvent.js";
import { QuestType } from "../../../collections/quests/QuestType.js";
const BitmapText = PIXI.extras.BitmapText;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
export class WorldMapMenuQuestPointInfo extends Container {
  async init(userQuest) {
    this.userQuest = userQuest;
    this.back = new NineSlicePlane(Texture.fromImage("mapMenuQuestInfoBack.png"), 51, 10, 51, 10);
    this.back.width = 360;
    this.btn = new Button(this.back);
    this.addChild(this.btn.view);
    this.progress = new ProgressBar(new Sprite(Texture.fromImage("mapMenuQuestInfoProgress.png")));
    this.progress.resizeBar(330);
    this.progress.y = -43;
    this.btn.view.addChild(this.progress);
    this.progressField = new BitmapText("", Fonts.MAP_MENU_QUEST_PROGRESS);
    this.progressField.anchor = 0.5;
    this.progressField.y = this.progress.y - 8;
    this.btn.view.addChild(this.progressField);
    let sprite = new Sprite(Texture.fromImage("timeIcon.png"));
    sprite.scale.set(0.6);
    sprite.position.set(-110, 0);
    this.btn.view.addChild(sprite);
    this.timerField = new BitmapText("", Fonts.MAP_MENU_QUEST_TIMER);
    this.timerField.position.set(
      sprite.x + sprite.width + 10,
      sprite.y + sprite.height / 2 - this.timerField.textHeight / 2,
    );
    this.btn.view.addChild(this.timerField);
  }
  refreshProgress() {
    if (this.userQuest.structure.qType != QuestType.BUILD_TYPE_PER_GAME) {
      this.progressField.text = this.userQuest.value + "/" + this.userQuest.structure.value;
    } else {
      this.progressField.text = "0/1";
    }
    this.progress.value = (this.userQuest.value / this.userQuest.structure.value) * 100;
  }
  refreshTime() {
    let unnamed = this.userQuest.structure.time - (GlobalTimer.sTime - this.userQuest.time);
    unnamed = unnamed < 0 ? 0 : Math.ceil(unnamed / 1000);
    if (unnamed >= 86400) {
      this.timerField.text = Locale.getTimeStr(unnamed, true, true, false, false);
    } else {
      this.timerField.text = Locale.getTimeStr(unnamed, false, true, true, unnamed < 60);
    }
  }
  onTap() {
    QuestPopup.show(this.userQuest);
  }
  activate() {
    this.refreshTime();
    this.btn.enabled = true;
    this.btn.addListener(UIComEvent.TAP, this.onTap, this);
    GlobalTimer.instance.addListener(TimerEvent.TICK, this.refreshTime, this);
  }
  deactivate() {
    this.btn.enabled = false;
    this.btn.removeListener(UIComEvent.TAP, this.onTap, this);
    GlobalTimer.instance.removeListener(TimerEvent.TICK, this.refreshTime, this);
  }
}
