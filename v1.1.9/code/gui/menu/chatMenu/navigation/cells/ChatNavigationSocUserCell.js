import { PaneCell } from "../../../../../com/valsap/ui/pane/PaneCell.js";
import { Button } from "../../../../../com/valsap/ui/Button.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { UIComEvent } from "../../../../../../../code/com/valsap/ui/UIComEvent.js";
import { PopupsManager } from "../../../../popups/PopupsManager.js";
import { FindByUIDPopup } from "../../../../popups/templates/findByUIDPopup/FindByUIDPopup.js";
import { PopupMode } from "../../../../../../../code/gui/popups/PopupMode.js";
import { SocProvider } from "../../../../../soc/SocProvider.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class ChatNavigationSocUserCell extends PaneCell {
  constructor(userData) {
    super(1, 2);
    this.userData = userData;
    this.btn = new Button(new Sprite(Texture.fromImage("chatMenuNavigationSimpleBtn.png")), null, null, false);
    this.addChild(this.btn.view);
    let sprite = new Sprite(Texture.fromImage("chatMenu_socInviteButton.png"));
    sprite.position.set(-this.btn.view.width / 2 + 65, -sprite.height / 2);
    this.addChild(sprite);
    let list = userData.fName + " " + userData.lName;
    list = list.length > 18 ? list.slice(0, 15) + "..." : list;
    let bitmapText = new BitmapText(list, Fonts.CHAT_MENU_NAVI_SOC_FRIEND_NAME);
    bitmapText.position.set(sprite.x + sprite.width + 15, -bitmapText.textHeight / 2);
    this.addChild(bitmapText);
  }
  invite() {
    PopupsManager.addPopup(FindByUIDPopup, PopupMode.QUEUE_PUSH, {
      uid: SocProvider.instance.platform.prefix + this.userData.uid,
      suid: this.userData.uid,
    });
  }
  async activate() {
    this.btn.addListener(UIComEvent.TAP, this.invite, this);
    return super.activate();
  }
  async deactivate() {
    this.btn.removeListener(UIComEvent.TAP, this.invite, this);
    return super.deactivate();
  }
}
