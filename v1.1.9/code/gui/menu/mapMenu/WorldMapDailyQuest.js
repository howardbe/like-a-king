import { ChestBase } from "../../assets/chest/ChestBase.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { QuestType } from "../../../collections/quests/QuestType.js";
import { Collections } from "../../../collections/Collections.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { ProgressBar } from "../../../com/valsap/ui/ProgressBar.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { QuestPopup } from "../../popups/templates/questPopup/QuestPopup.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class WorldMapDailyQuest extends Container {
  constructor(container) {
    super();
    this.container = container;
    let sprite = new Sprite(Texture.fromImage("dailyQuestBack.png"));
    this.btn = new Button(sprite);
    this.btn.view.position.set(-100, 100);
    this.addChild(this.btn.view);
    let sprite2 = new Sprite(Texture.fromImage("dailyQuestProgress.png"));
    this.progress = new ProgressBar(sprite2);
    this.progress.value = 0;
    this.progress.resizeBar(192);
    this.progress.y = 68;
    this.btn.view.addChild(this.progress);
    this.progressField = new BitmapText("", Fonts.DAILY_QUEST_VALUE);
    this.progressField.anchor = 0.5;
    this.progressField.y = 62;
    this.btn.view.addChild(this.progressField);
  }
  showInfo() {
    QuestPopup.show(this.userQuest);
  }
  async showActual() {
    let list = ProcessManager.user.quests.getByType(QuestType.DAILY_WIN);
    if (list.length) {
      await this.update(list[0]);
    } else {
      this.hide();
    }
  }
  async update(userQuest) {
    if (userQuest.structure.qType != QuestType.DAILY_WIN) {
      return;
    }
    if (!this.userQuest || (this.userQuest && !ProcessManager.user.quests.getByID(this.userQuest.id))) {
      await this.clear();
      this.userQuest = userQuest;
      this.box = new ChestBase(Collections.loots.getById(userQuest.structure.prize));
      this.box.scale.set(0.7);
      this.box.y = 30;
      this.btn.view.addChildAt(this.box, 1);
    } else if (this.userQuest && this.userQuest.id != userQuest.id) {
      return;
    }
    this.progress.value = (userQuest.value / userQuest.structure.value) * 100;
    this.progressField.text = userQuest.value + "/" + userQuest.structure.value;
    await this.show();
  }
  async removeQuest(unnamed) {
    if (!this.userQuest || unnamed.id != this.userQuest.id) {
      return;
    }
    await this.clear();
    this.hide();
  }
  activate() {
    ProcessManager.user.addListener(UserEvent.UPDATE_QUEST, this.update, this);
    ProcessManager.user.addListener(UserEvent.RESET_QUEST, this.update, this);
    ProcessManager.user.addListener(UserEvent.COMPLETE_QUEST, this.removeQuest, this);
    ProcessManager.user.addListener(UserEvent.REMOVE_QUEST, this.removeQuest, this);
    ProcessManager.user.addListener(UserEvent.NEW_QUEST, this.update, this);
    this.showActual().catch((error) => {
      Logger.warn("Activate wm daily quest error:", error);
    });
  }
  deactivate() {
    ProcessManager.user.removeListener(UserEvent.UPDATE_QUEST, this.update, this);
    ProcessManager.user.removeListener(UserEvent.RESET_QUEST, this.update, this);
    ProcessManager.user.removeListener(UserEvent.COMPLETE_QUEST, this.removeQuest, this);
    ProcessManager.user.removeListener(UserEvent.REMOVE_QUEST, this.removeQuest, this);
    ProcessManager.user.removeListener(UserEvent.NEW_QUEST, this.update, this);
    this.hide();
  }
  async show() {
    if (this.isShow) {
      return;
    }
    this.isShow = true;
    this.container.addChild(this);
    this.btn.addListener(UIComEvent.TAP, this.showInfo, this);
  }
  hide() {
    if (!this.isShow) {
      return;
    }
    this.isShow = false;
    if (this.parent) {
      this.container.removeChild(this);
    }
    this.btn.removeListener(UIComEvent.TAP, this.showInfo, this);
  }
  async clear() {
    if (this.box) {
      this.btn.view.removeChild(this.box);
      await this.box.destroy();
      delete this.box;
    }
    delete this.userQuest;
    this.progress.value = 0;
    this.progressField.text = "-/-";
  }
}
