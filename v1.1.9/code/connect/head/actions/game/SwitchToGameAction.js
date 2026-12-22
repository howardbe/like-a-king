import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { MainConnection } from "../../../MainConnection.js";
export class SwitchToGameAction extends BaseAction {
  async receive() {
    MainConnection.instance.connectGS(this.data);
  }
}
