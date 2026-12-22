import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
export class GetStateAction extends BaseAction {
  async receive() {
    ProcessManager.user.emit(UserEvent.GS_EVENT, this.data);
  }
}
