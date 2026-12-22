import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { Collections } from "../../../../collections/Collections.js";
export class GetCupAction extends BaseAction {
  async receive() {
    let id = this.data.id;
    let cup = Collections.cups.getById(id);
    if (cup.league) {
      await ProcessManager.instance.appMenu.leaguesMenu.showInfo(this.data);
    } else {
      await ProcessManager.instance.appMenu.cupsMenu.showInfo(this.data);
    }
  }
}
