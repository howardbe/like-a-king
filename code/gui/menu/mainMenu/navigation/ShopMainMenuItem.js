import { BaseMainMenuItem } from "./BaseMainMenuItem.js";
import { WarnIcon } from "../../../assets/WarnIcon.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
export class ShopMainMenuItem extends BaseMainMenuItem {
  constructor(data) {
    super(data, "mainMenu_shopIcon_up.png", "mainMenu_shopIcon_check.png");
    this.warnIcon = new WarnIcon(this.button.view);
    this.warnIcon.skin.position.set(60, -60);
  }
  refresh() {
    if (ProcessManager.user.shop.isChanged) {
      this.warnIcon.show();
    } else {
      this.warnIcon.hide();
    }
  }
  activate() {
    super.activate();
    this.refresh();
    ProcessManager.user.addListener(UserEvent.SHOP_CHANGED, this.refresh, this);
  }
  deactivate() {
    super.deactivate();
    ProcessManager.user.addListener(UserEvent.SHOP_CHANGED, this.refresh, this);
  }
}
