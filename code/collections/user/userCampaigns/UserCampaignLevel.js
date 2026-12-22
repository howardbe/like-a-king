import { UserCampaignLevelState } from "./UserCampaignItem.js";
export class UserCampaignLevel {
  constructor(e) {
    this.state = e.state ? e.state : UserCampaignLevelState.NEW;
    this.loot = e.loot ? e.loot : [];
  }
  openLoot(e) {
    this.loot.push(e);
  }
}
