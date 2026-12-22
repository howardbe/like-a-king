import { HomeMenuButton } from "./HomeMenuButton.js";
import { TextButton } from "../../../../com/valsap/ui/TextButton.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { UIComEvent } from "../../../../com/valsap/ui/UIComEvent.js";
import { ProgressBar } from "../../../../com/valsap/ui/ProgressBar.js";
import { AppMode } from "../../../../main/AppMode.js";
import { Collections } from "../../../../collections/Collections.js";
import { CampaignsCollection } from "../../../../collections/campaigns/CampaignsCollection.js";
import { UserCampaignLevelState } from "../../../../collections/user/userCampaigns/UserCampaignItem.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
export class HomeMenuCampaignButton extends HomeMenuButton {
  constructor() {
    super();
    this.campaignButton = new TextButton(
      new Sprite(Texture.fromImage("battleMenu_campaignButton.png")),
      undefined,
      Fonts.MAIN_MENU_ARENA,
    );
    this.campaignButton.attachSound("snd_clickBase");
    this.campaignButton.label = Locale.getByKey(LocaleMap.TO_CAMPAIGN);
    this.addChild(this.campaignButton.view);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("battleMenu_campaignButton_progress.png"), 5, 5, 5, 5);
    nineSlicePlane.width = 360;
    this.progressBar = new ProgressBar(nineSlicePlane, undefined, 0.3, 10);
    this.progressBar.y = 40;
    this.campaignButton.view.addChild(this.progressBar);
  }
  onTap() {
    ProcessManager.setMode(AppMode.CAMPAIGN).catch((error) => Logger.warn("Error open campaign:", error));
  }
  getButton() {
    return this.campaignButton;
  }
  activate() {
    super.activate();
    this.campaignButton.addListener(UIComEvent.TAP, this.onTap, this);
    let level;
    let levelState;
    let campaign = Collections.campaigns.getById(CampaignsCollection.BASE_CAMPAIGN);
    let campaign2 = ProcessManager.user.campaigns.getById(CampaignsCollection.BASE_CAMPAIGN);
    let a = 0;
    let n = 0;
    for (let levelKey in campaign.levels) {
      level = campaign.getLevel(levelKey);
      levelState = campaign2.getLevelState(levelKey);
      if (level.id > n && levelState >= UserCampaignLevelState.DONE) {
        n = level.id;
      }
      if (a < level.id) {
        a = level.id;
      }
    }
    this.progressBar.value = Math.floor((n / a) * 100);
  }
  deactivate() {
    super.deactivate();
    this.campaignButton.removeListener(UIComEvent.TAP, this.onTap, this);
  }
}
