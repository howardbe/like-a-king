import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { UserStates } from "../../../../collections/user/UserStatus.js";
export class GetUsersStateAction extends BaseAction {
  async receive() {
    let info = this.data.info;
    await UserStates.refresh(info);
    ProcessManager.user.emit(UserEvent.USER_STATES, info);
  }
}
