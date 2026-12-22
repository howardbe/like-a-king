import { UserLootState } from "../../../../../../code/collections/user/userLoots/UserLootState.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { PopupsManager } from "../../../popups/PopupsManager.js";
import { ChestPopup } from "../../../popups/templates/lootbox/ChestPopup.js";
import { PopupMode } from "../../../../../../code/gui/popups/PopupMode.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { LootMenuBoxLockedInfo } from "./info/LootMenuBoxLockedInfo.js";
import { LootMenuBoxUnlockingInfo } from "./info/LootMenuBoxUnlockingInfo.js";
import { LootMenuBoxOpenedInfo } from "../../../../../../code/gui/menu/homeMenu/loots/info/LootMenuBoxOpenedInfo.js";
import { ChestBase } from "../../../assets/chest/ChestBase.js";
import { ChestState } from "../../../assets/chest/ChestState.js";
const Container = PIXI.Container;
const Graphics = PIXI.Graphics;
export class HomeMenuLootBox extends Container {
  constructor(data, scale) {
    super();
    this.toShowNew = false;
    this.isActive = false;
    this.data = data;
    this.box = new ChestBase(data.box);
    this.box.scale.set(scale, scale);
    this.addChild(this.box);
    this.uiContainer = new Container();
    let graphics = new Graphics();
    graphics.beginFill(16740363, 0);
    graphics.drawRect(0, -100, 250, 200);
    this.uiContainer.addChild(graphics);
    this.button = new Button(this.uiContainer);
    this.addChild(this.button.view);
  }
  refreshState(userLootItem) {
    if (userLootItem.id != this.data.id) {
      return;
    }
    this.currentState = userLootItem.state;
    this.clearInfo();
    switch (this.currentState) {
      case UserLootState.LOCKED:
        this.info = new LootMenuBoxLockedInfo(userLootItem, this.button.view);
        this.box.setState(ChestState.LOCKED);
        break;
      case UserLootState.UNLOCKING:
        this.info = new LootMenuBoxUnlockingInfo(userLootItem, this.button.view);
        this.box.setState(ChestState.UNLOCKING);
        break;
      case UserLootState.READY:
        this.info = new LootMenuBoxOpenedInfo(userLootItem, this.button.view);
        this.box.setState(ChestState.READY);
        break;
      case UserLootState.BLOCK:
        this.box.setState(ChestState.READY);
        return;
    }
    this.activate();
  }
  selectBox() {
    this.box.setState(ChestState.UNLOCK_ME);
  }
  showNew() {
    if (this.isActive) {
      this.box.setState(ChestState.APPEAR);
    } else {
      this.toShowNew = true;
    }
  }
  onTap() {
    PopupsManager.addPopup(ChestPopup, PopupMode.QUEUE_PUSH, {
      userLootItem: this.data,
      structure: this.data.box,
    });
  }
  activate() {
    if (this.isActive) {
      return;
    }
    this.isActive = true;
    this.box.play();
    this.button.enabled = true;
    if (this.info) {
      this.info.show();
    }
    if (!this.currentState.isEquals(UserLootState.BLOCK)) {
      this.button.addListener(UIComEvent.TAP, this.onTap, this);
    }
    if (this.toShowNew) {
      this.toShowNew = false;
      this.showNew();
    }
    ProcessManager.user.addListener(UserEvent.LOOT_REFRESH_EVENT, this.refreshState, this);
  }
  deactivate() {
    if (!this.isActive) {
      return;
    }
    this.isActive = false;
    this.box.pause();
    this.button.enabled = false;
    if (this.info) {
      this.info.hide();
    }
    this.button.removeListener(UIComEvent.TAP, this.onTap, this);
  }
  clearInfo() {
    this.deactivate();
    if (this.info) {
      this.info.destroy();
      delete this.info;
    }
    ProcessManager.user.removeListener(UserEvent.LOOT_REFRESH_EVENT, this.refreshState, this);
  }
  destroy() {
    this.deactivate();
    super.destroy();
  }
}
