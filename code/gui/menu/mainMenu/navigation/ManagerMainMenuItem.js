import { BaseMainMenuItem } from "./BaseMainMenuItem.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { WarnIcon } from "../../../assets/WarnIcon.js";
export class ManagerMainMenuItem extends BaseMainMenuItem {
  constructor(data) {
    super(data, "mainMenu_deckIcon_up.png", "mainMenu_deckIcon_check.png");
    this.warnIcon = new WarnIcon(this.button.view);
    this.warnIcon.skin.position.set(60, -60);
  }
  refreshWarnIcon() {
    if (ProcessManager.user.cards.isChanged) {
      this.warnIcon.show();
    } else {
      this.warnIcon.hide();
    }
  }
  activate() {
    super.activate();
    this.refreshWarnIcon();
    ProcessManager.user.addListener(UserEvent.NEW_CARD, this.refreshWarnIcon, this);
    ProcessManager.user.addListener(UserEvent.CARD_EXP_CHANGE, this.refreshWarnIcon, this);
    ProcessManager.user.addListener(UserEvent.NEW_REMOVE, this.refreshWarnIcon, this);
  }
  deactivate() {
    super.deactivate();
    this.warnIcon.hide();
    ProcessManager.user.removeListener(UserEvent.NEW_CARD, this.refreshWarnIcon, this);
    ProcessManager.user.removeListener(UserEvent.CARD_EXP_CHANGE, this.refreshWarnIcon, this);
    ProcessManager.user.removeListener(UserEvent.NEW_REMOVE, this.refreshWarnIcon, this);
  }
}
