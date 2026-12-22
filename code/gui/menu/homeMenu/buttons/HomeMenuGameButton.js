import { HomeMenuButton } from "./HomeMenuButton.js";
import { TextButton } from "../../../../com/valsap/ui/TextButton.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { LocationMode } from "../../../../collections/world/locations/LocationMode.js";
import { PopupsManager } from "../../../popups/PopupsManager.js";
import { FullThroneDescriptionPopup } from "../../../popups/templates/FullThroneDescriptionPopup.js";
import { PopupMode } from "../../../popups/PopupMode.js";
import { UIComEvent } from "../../../../com/valsap/ui/UIComEvent.js";
import { Collections } from "../../../../collections/Collections.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
const Texture = PIXI.Texture;
export class HomeMenuGameButton extends HomeMenuButton {
  constructor() {
    super();
    this.fullShowed = false;
    this.battleButton = new TextButton(
      new Sprite(Texture.fromImage("battleMenu_battleButton.png")),
      undefined,
      Fonts.MAIN_MENU_ARENA,
    );
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.TO_BATTLE), Fonts.MAIN_MENU_ARENA);
    bitmapText.anchor = 0.5;
    bitmapText.position.set(40, -30);
    this.battleButton.view.addChild(bitmapText);
    this.battleButton.attachSound("snd_clickBase");
    this.addChild(this.battleButton.view);
    let t = Sprite.fromImage(LocationMode.P2P.icon);
    t.anchor.set(0.5);
    t.x = -150;
    this.battleButton.view.addChild(t);
    this.battleButtonDesc = new BitmapText(Locale.getByKey(LocationMode.P2P.name), Fonts.MAIN_MENU_ARENA_DESC);
    this.battleButtonDesc.anchor = 0.5;
    this.battleButtonDesc.position.set(40, 25);
    this.battleButton.view.addChild(this.battleButtonDesc);
  }
  onBattle() {
    let p2p = LocationMode.P2P;
    if (ProcessManager.user.loots.isFull()) {
      if (this.fullShowed) {
        ProcessManager.instance
          .prepareScenary(Collections.campaigns.getTraining(), p2p)
          .catch((error) => Logger.warn("Error start scenary game:", error));
      } else {
        this.fullShowed = true;
        PopupsManager.add(FullThroneDescriptionPopup, PopupMode.POPUP, {
          onConfirm: () => {
            ProcessManager.instance
              .prepareScenary(Collections.campaigns.getTraining(), p2p)
              .catch((error2) => Logger.warn("Error start scenary game:", error2));
          },
        });
      }
    } else {
      this.fullShowed = false;
      ProcessManager.instance
        .prepareScenary(Collections.campaigns.getTraining(), p2p)
        .catch((error3) => Logger.warn("Error start scenary game:", error3));
    }
  }
  activate() {
    super.activate();
    this.battleButton.addListener(UIComEvent.TAP, this.onBattle, this);
  }
  deactivate() {
    super.deactivate();
    this.battleButton.removeListener(UIComEvent.TAP, this.onBattle, this);
  }
}
