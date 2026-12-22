import { CampaignLevelStructure } from "./CampaignLevelStructure.js";
export class CampaignStructure {
  constructor(campaign) {
    this.id = campaign.id;
    this.skin = campaign.skin;
    this.levels = [];
    let campaignLevelStructure;
    let levels = campaign.levels;
    let count = 0;
    for (let level of levels) {
      count++;
      campaignLevelStructure = new CampaignLevelStructure(this.id, level, count.toString());
      this.levels[campaignLevelStructure.id] = campaignLevelStructure;
    }
  }
  getLevel(e) {
    return this.levels[e];
  }
  isLast(e) {
    return !this.levels[e + 1];
  }
}
