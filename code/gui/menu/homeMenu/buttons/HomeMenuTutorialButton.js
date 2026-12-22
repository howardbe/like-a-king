import { HomeMenuButton } from "./HomeMenuButton.js";
import { TextButton } from "../../../../com/valsap/ui/TextButton.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { LocationMode } from "../../../../collections/world/locations/LocationMode.js";
import { UIComEvent } from "../../../../com/valsap/ui/UIComEvent.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { Collections } from "../../../../collections/Collections.js";
import { CampaignsCollection } from "../../../../collections/campaigns/CampaignsCollection.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
export class HomeMenuTutorialButton extends HomeMenuButton {
  constructor() {
    super();
    this.button = new TextButton(Sprite.fromImage("battleMenu_battleButton.png"), undefined, Fonts.MAIN_MENU_ARENA);
    this.button.attachSound("snd_clickBase");
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.TO_BATTLE), Fonts.MAIN_MENU_ARENA);
    bitmapText.anchor = 0.5;
    bitmapText.position.set(40, -5);
    this.button.view.addChild(bitmapText);
    this.button.attachSound("snd_clickBase");
    this.addChild(this.button.view);
    let t = Sprite.fromImage(LocationMode.TUTORIAL.icon);
    t.position.set(-135 - t.width / 2, -t.height / 2);
    this.button.view.addChild(t);
  }
  onBattle() {
    let campaign = Collections.campaigns.getById(CampaignsCollection.TUTORIAL_CAMPAIGN);
    let campaign2 = ProcessManager.user.campaigns.getById(CampaignsCollection.TUTORIAL_CAMPAIGN);
    const list = [
      CampaignsCollection.TUTORIAL_1,
      CampaignsCollection.TUTORIAL_2,
      CampaignsCollection.TUTORIAL_3,
      CampaignsCollection.TUTORIAL_4,
    ];
    for (let s of list) {
      if (!campaign2.isLevelDone(s)) {
        ProcessManager.instance
          .prepareScenary(campaign.getLevel(s), LocationMode.TUTORIAL)
          .catch((error) => Logger.warn("Error starting tutorial level:", error));
        return;
      }
    }
  }
  activate() {
    super.activate();
    this.button.addListener(UIComEvent.TAP, this.onBattle, this);
  }
  deactivate() {
    super.deactivate();
    this.button.removeListener(UIComEvent.TAP, this.onBattle, this);
  }
}
