import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { NotifyManager } from "../../../../main/notify/NotifyManager.js";
import { NotifyEvent } from "../../../../main/notify/NotifyEvent.js";
export class CancelInviteToBattleAction extends BaseAction {
  async receive() {
    NotifyManager.instance.emit(NotifyEvent.CANCEL_INVITING, this.data.user);
  }
}
