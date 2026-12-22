import { BaseEmptyInfo } from "./BaseEmptyInfo.js";
import { TextButton } from "../../../../../../../code/com/valsap/ui/TextButton.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { UIComEvent } from "../../../../../../../code/com/valsap/ui/UIComEvent.js";
import { PopupsManager } from "../../../../popups/PopupsManager.js";
import { MessagePopup } from "../../../../popups/templates/MessagePopup.js";
import { PopupMode } from "../../../../../../../code/gui/popups/PopupMode.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class ClanEmptyInfo extends BaseEmptyInfo {
  async init() {
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.CHAT_CLAN_EMPTY), Fonts.CHAT_MENU_EMPTY_CLAN);
    bitmapText.maxWidth = 700;
    bitmapText.x = -bitmapText.textWidth / 2;
    this.addChild(bitmapText);
    this.btn = new TextButton(new Sprite(Texture.fromImage("greenButton.png")));
    this.btn.label = Locale.getByKey(LocaleMap.CHAT_CLAN_EMPTY_BTN);
    this.btn.attachSound("snd_clickBase");
    this.btn.view.y = bitmapText.textHeight + 40 + this.btn.view.height / 2;
    this.addChild(this.btn.view);
    this.position.set(215, -this.height / 2);
    return super.init();
  }
  onCreate() {
    PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
      title: Locale.getByKey(LocaleMap.DISABLED_MENU_TITLE),
      message: Locale.getByKey(LocaleMap.DISABLED_MENU_MESSAGE),
    });
  }
  async show() {
    await super.show();
    this.btn.addListener(UIComEvent.TAP, this.onCreate, this);
  }
  async hide() {
    await super.hide();
    this.btn.removeListener(UIComEvent.TAP, this.onCreate, this);
  }
}
