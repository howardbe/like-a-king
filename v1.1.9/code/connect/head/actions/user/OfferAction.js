import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { Collections } from "../../../../collections/Collections.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
export class OfferAction extends BaseAction {
  async receive() {
    let offer = Collections.offers.getById(this.data.id);
    if (!offer) {
      return;
    }
    ProcessManager.user.shop.addOffer(offer, this.data.expire, this.data.data);
  }
}
