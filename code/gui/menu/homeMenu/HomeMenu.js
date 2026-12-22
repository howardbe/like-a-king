import { BaseMenu } from "../BaseMenu.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { HomeMenuTutorialPane } from "./HomeMenuTutorialPane.js";
import { HomeMenuCampaignButton } from "./buttons/HomeMenuCampaignButton.js";
import { HomeMenuGameButton } from "./buttons/HomeMenuGameButton.js";
import { HomeMenuKing } from "./HomeMenuKing.js";
import { HomeMenuLoots } from "./loots/HomeMenuLoots.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { HomeMenuSeasonBlock } from "./HomeMenuSeasonBlock.js";
import { HomeMenuTutorialButton } from "./buttons/HomeMenuTutorialButton.js";
import { CampaignsCollection } from "../../../collections/campaigns/CampaignsCollection.js";
export class HomeMenu extends BaseMenu {
  async init() {
    await super.init();
    this.gameBtn = new HomeMenuGameButton();
    this.container.addChild(this.gameBtn);
    this.campaignBtn = new HomeMenuCampaignButton();
    this.container.addChild(this.campaignBtn);
    this.tutorialBtn = new HomeMenuTutorialButton();
    this.container.addChild(this.tutorialBtn);
    this.buttons = [this.gameBtn, this.campaignBtn, this.tutorialBtn];
    this.king = new HomeMenuKing(this.container);
    this._loots = new HomeMenuLoots(this.container);
    this.season = new HomeMenuSeasonBlock(this.container);
    await this.season.init().catch((error) => Logger.warn(error));
    if (!ProcessManager.user.isTutorialDone()) {
      this.tutorialPane = new HomeMenuTutorialPane(this.container);
      await this.tutorialPane.init();
    }
  }
  async checkStatesByMode(e) {
    this._loots.changeMode(e);
    return super.checkStatesByMode(e);
  }
  updateButtons() {
    let campaign = ProcessManager.user.campaigns.getById(CampaignsCollection.TUTORIAL_CAMPAIGN);
    let isTutorialDone = ProcessManager.user.isTutorialDone() || campaign.isLevelDone(CampaignsCollection.TUTORIAL_4);
    this.campaignBtn.visible = this.gameBtn.visible = isTutorialDone;
    this.tutorialBtn.visible = !isTutorialDone;
    let i = 0;
    for (let button of this.buttons) {
      if (button.visible) {
        i += button.getWidth();
      }
    }
    let a = -i / 2;
    for (let button2 of this.buttons) {
      if (button2.visible) {
        a += button2.getWidth();
        button2.position.set(a - button2.getWidth() / 2, 255);
      }
    }
  }
  async show() {
    await super.show();
    this.updateButtons();
    if (ProcessManager.user.isTutorialDone()) {
      this.season.show();
    } else {
      this.tutorialPane.show();
    }
    for (let button of this.buttons) {
      button.activate();
    }
    await this.king.activate().catch((error) => {
      Logger.warn("Activate king error:", error);
    });
  }
  async hide() {
    await super.hide();
    if (this.tutorialPane) {
      this.tutorialPane.hide();
    }
    for (let button of this.buttons) {
      button.deactivate();
    }
    this.king.deactivate();
    this.season.hide();
  }
  get loots() {
    return this._loots;
  }
}
