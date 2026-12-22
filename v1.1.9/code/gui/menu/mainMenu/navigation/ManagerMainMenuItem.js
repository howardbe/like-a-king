import { BaseMainMenuItem } from "./BaseMainMenuItem.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { Collections } from "../../../../collections/Collections.js";
import { WarnIcon } from "../../../../../../code/gui/assets/WarnIcon.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class ManagerMainMenuItem extends BaseMainMenuItem {
  constructor(unnamed) {
    super(unnamed, "mainMenu_deckIcon_up.png", "mainMenu_deckIcon_check.png");
    this.warnIcon = new WarnIcon(this.button.view);
    this.warnIcon.skin.position.set(60, -60);
    this.update().catch((error) => {
      Logger.warn("Update manager main menu btn error:", error);
    });
  }
  async update() {
    let activeDeck = ProcessManager.user.decks.getActiveDeck();
    let race = Collections.races.getById(activeDeck.race);
    this.clearCurrent();
    this.icon = new Sprite(Texture.fromImage(race.tIcon));
    this.icon.y = -10;
    this.icon.anchor.set(0.5, 0.5);
    this.button.view.addChild(this.icon);
    this.refreshWarnIcon();
  }
  refreshWarnIcon() {
    if (ProcessManager.user.cards.isChanged) {
      this.warnIcon.show();
    } else {
      this.warnIcon.hide();
    }
  }
  clearCurrent() {
    if (this.icon) {
      this.icon.parent.removeChild(this.icon);
      delete this.icon;
    }
  }
  activate() {
    super.activate();
    this.refreshWarnIcon();
    ProcessManager.user.addListener(UserEvent.CHANGE_RACE, this.update, this);
    ProcessManager.user.addListener(UserEvent.NEW_CARD, this.refreshWarnIcon, this);
    ProcessManager.user.addListener(UserEvent.CARD_EXP_CHANGE, this.refreshWarnIcon, this);
    ProcessManager.user.addListener(UserEvent.NEW_REMOVE, this.refreshWarnIcon, this);
  }
  deactivate() {
    super.deactivate();
    this.warnIcon.hide();
    ProcessManager.user.removeListener(UserEvent.CHANGE_RACE, this.update, this);
    ProcessManager.user.removeListener(UserEvent.NEW_CARD, this.refreshWarnIcon, this);
    ProcessManager.user.removeListener(UserEvent.CARD_EXP_CHANGE, this.refreshWarnIcon, this);
    ProcessManager.user.removeListener(UserEvent.NEW_REMOVE, this.refreshWarnIcon, this);
  }
}
