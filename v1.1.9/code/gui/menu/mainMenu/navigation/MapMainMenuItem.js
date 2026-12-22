import { BaseMainMenuItem } from "./BaseMainMenuItem.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { StaticStore } from "../../../../com/valsap/net/sources/StaticStore.js";
import { QuestStarTween } from "../../../effects/splashes/QuestStarTween.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { QuestType } from "../../../../collections/quests/QuestType.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
const Spine = PIXI.spine.Spine;
const Container = PIXI.Container;
const Graphics = PIXI.Graphics;
export class MapMainMenuItem extends BaseMainMenuItem {
  constructor(unnamed) {
    super(unnamed, "mainMenu_eventsIconBack_up.png", "mainMenu_eventsIconBack_check.png");
    this.currentValue = 0;
    this.progress = new Container();
    this.button.view.addChild(this.progress);
    let sprite = new Sprite(Texture.fromImage("mainMenu_eventsIconFront.png"));
    sprite.anchor.set(0.5);
    sprite.y = -13;
    this.progress.addChild(sprite);
    this.maskGraph = new Graphics();
    this.maskGraph.beginFill(16711680);
    this.maskGraph.drawRect(-sprite.width / 2, 0, sprite.width, sprite.height);
    this.maskGraph.endFill();
    this.maskGraph.pivot.set(0, sprite.height + 10);
    this.maskGraph.y = sprite.height / 2 - 3;
    this.progress.addChild(this.maskGraph);
    sprite.mask = this.maskGraph;
    this.maskGraph.scale.y = 0;
    this.animation = new Spine(StaticStore.getResource("starCup").spineData);
    this.animation.y = -5;
    this.button.view.addChild(this.animation);
    this.animation.interactiveChildren = this.maskGraph.interactiveChildren = false;
    this.progressField = new BitmapText("", Fonts.MAIN_MENU_QUEST_PROGRESS);
    this.progressField.anchor = 0.5;
    this.progressField.y = -10;
    this.progressField.interactiveChildren = false;
    this.progress.addChild(this.progressField);
  }
  update(length) {
    if (this.structure && length && this.structure.id != length.id) {
      return;
    }
    let list = ProcessManager.user.quests.getByType(QuestType.DAILY_WIN);
    if (!list.length) {
      this.progressField.text = "";
      this.maskGraph.scale.set(1);
      this.animate("idle", true);
      return;
    }
    let item = list[0];
    if (this.structure && this.structure.id == item.id && this.currentValue == item.value) {
      this.showIdle();
      return;
    }
    if (!this.structure || this.structure.id != item.id) {
      this.structure = item.structure;
      this.currentValue = item.value;
      this.showIdle();
    } else if (this.currentValue < item.value) {
      this.currentValue = item.value;
      this.appendValue();
    } else if (this.currentValue > item.value) {
      this.currentValue = item.value;
      requestAnimationFrame(this.resetQuest.bind(this));
    }
  }
  showProgress(currentValue, value) {
    const value2 = 127;
    this.progressField.text = currentValue + "/" + value;
    this.maskGraph.height = (value2 * currentValue) / value + 1;
  }
  resetQuest() {
    this.animate("loseStar", false);
  }
  appendValue() {
    new QuestStarTween(this, this.appendValueComplete.bind(this));
  }
  appendValueComplete() {
    this.animate("getStar", false);
  }
  setProgress() {
    this.showProgress(this.currentValue, this.structure.value);
  }
  animate(current, unnamed) {
    this.current = current;
    this.animation.state.clearListeners();
    if (!unnamed) {
      this.animation.state.clearTrack(0);
      this.animation.skeleton.setToSetupPose();
      this.animation.state.addListener({
        complete: this.showIdle.bind(this),
      });
    }
    this.animation.state.setAnimation(0, current, unnamed);
  }
  showIdle() {
    this.animate("idle", true);
    this.setProgress();
  }
  activate() {
    super.activate();
    this.animation.autoUpdate = true;
    ProcessManager.user.addListener(UserEvent.UPDATE_QUEST, this.update, this);
    ProcessManager.user.addListener(UserEvent.RESET_QUEST, this.update, this);
    ProcessManager.user.addListener(UserEvent.COMPLETE_QUEST, this.update, this);
    ProcessManager.user.addListener(UserEvent.REMOVE_QUEST, this.update, this);
    ProcessManager.user.addListener(UserEvent.NEW_QUEST, this.update, this);
    this.update();
  }
  deactivate() {
    super.deactivate();
    this.animation.autoUpdate = false;
    this.animation.state.clearListeners();
    ProcessManager.user.removeListener(UserEvent.UPDATE_QUEST, this.update, this);
    ProcessManager.user.removeListener(UserEvent.RESET_QUEST, this.update, this);
    ProcessManager.user.removeListener(UserEvent.COMPLETE_QUEST, this.update, this);
    ProcessManager.user.removeListener(UserEvent.REMOVE_QUEST, this.update, this);
    ProcessManager.user.removeListener(UserEvent.NEW_QUEST, this.update, this);
  }
}
