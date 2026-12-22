import { UserCampaignItem } from "./UserCampaignItem.js";
export class UserCampaigns {
  init(e) {
    let userCampaignItem;
    this.list = {};
    for (let s in e) {
      userCampaignItem = new UserCampaignItem(s, e[s]);
      this.list[userCampaignItem.id] = userCampaignItem;
    }
  }
  getById(id) {
    return this.list[id];
  }
  getData() {
    let result = {};
    for (let listItemKey in this.list) {
      result[listItemKey] = this.list[listItemKey].getData();
    }
    return result;
  }
}
