import { PaneCell } from "../../../../../com/valsap/ui/pane/PaneCell.js";
import { Button } from "../../../../../com/valsap/ui/Button.js";
import { PopupsManager } from "../../../../popups/PopupsManager.js";
import { FindByUIDPopup } from "../../../../popups/templates/findByUIDPopup/FindByUIDPopup.js";
import { PopupMode } from "../../../../../../../code/gui/popups/PopupMode.js";
import { UIComEvent } from "../../../../../../../code/com/valsap/ui/UIComEvent.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class ChatNavigationAddAlly extends PaneCell {
  constructor() {
    super(1, 2);
    this.inviteBtn = new Button(new Sprite(Texture.fromImage("chatMenuNavigationSimpleBtn.png")), null, null, false);
    this.addChild(this.inviteBtn.view);
    let sprite = new Sprite(Texture.fromImage("chatMenu_inviteButton.png"));
    sprite.position.set(-this.inviteBtn.view.width / 2 + 65, -sprite.height / 2);
    this.addChild(sprite);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.CHAT_NAVI_ADD_ALLY), Fonts.CHAT_MENU_NAVI_ADD);
    bitmapText.position.set(sprite.x + sprite.width + 15, -bitmapText.textHeight / 2);
    this.addChild(bitmapText);
  }
  static onInvite() {
    PopupsManager.addPopup(FindByUIDPopup, PopupMode.QUEUE_PUSH, {});
  }
  async activate() {
    this.inviteBtn.addListener(UIComEvent.TAP, ChatNavigationAddAlly.onInvite, this);
    return super.activate();
  }
  async deactivate() {
    this.inviteBtn.removeListener(UIComEvent.TAP, ChatNavigationAddAlly.onInvite, this);
    return super.deactivate();
  }
}
