import { CampaignStructure } from "./CampaignStructure.js";
import { CampaignLevelStructure } from "./CampaignLevelStructure.js";
import { ArrayUtils } from "../../com/valsap/utils/ArrayUtils.js";
export class CampaignsCollection {
  async init(e) {
    this.reg = e.reg;
    this.campaigns = [];
    let campaignStructure;
    let campaignLevelStructure;
    let campaigns = e.campaigns;
    for (let campaign of campaigns) {
      campaignStructure = new CampaignStructure(campaign);
      this.campaigns[campaignStructure.id] = campaignStructure;
    }
    this.trainings = [];
    campaigns = e.trainings;
    for (let campaign2 of campaigns) {
      campaignLevelStructure = new CampaignLevelStructure("trainings", campaign2);
      this.trainings.push(campaignLevelStructure);
    }
    this._instantPrice = e.instantPrice;
  }
  getById(id) {
    return this.campaigns[id];
  }
  getTraining() {
    return ArrayUtils.getRandom(this.trainings);
  }
  get instantPrice() {
    return this._instantPrice;
  }
  getReg() {
    return this.reg;
  }
  static TUTORIAL_CAMPAIGN = "tutorial";
  static BASE_CAMPAIGN = "chapter_1";
  static TUTORIAL_1 = 1;
  static TUTORIAL_2 = 2;
  static TUTORIAL_3 = 3;
  static TUTORIAL_4 = 4;
}
