import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { ScreenLocker } from "../../../../gui/assets/ScreenLocker.js";
import { PushManager } from "../../../../main/push/PushManager.js";
export class GetLoyaltyBonusAction extends BaseAction {
  async prepare() {
    ScreenLocker.instance.show();
    return super.prepare();
  }
  async receive() {
    ProcessManager.user.loots.addToShowLoot(this.data);
    ProcessManager.user.shop.setLoyaltyBonus(this.data.loyalty);
    ScreenLocker.instance.hide();
    PushManager.refreshDaily();
  }
}
