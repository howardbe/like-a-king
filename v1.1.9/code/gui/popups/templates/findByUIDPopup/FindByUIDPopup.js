import { Popup } from "../../Popup.js";
import { TextButton } from "../../../../../../code/com/valsap/ui/TextButton.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { TextBlock, TextBlockEvent } from "../../../../com/valsap/ui/TextBlock.js";
import { Config } from "../../../../collections/Config.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { MainConnection } from "../../../../connect/MainConnection.js";
import { ActionMode } from "../../../../connect/ActionMode.js";
import { FindByUIDPopupFriends } from "./FindByUIDPopupFriends.js";
import { InviteButton } from "../../../assets/inviteButton/InviteButton.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { SocProvider } from "../../../../soc/SocProvider.js";
import * as sprintf from "sprintf";
import { GlobalScene } from "../../../../main/scene/GlobalScene.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
export class FindByUIDPopup extends Popup {
  constructor(container) {
    super(container);
    let popupHeightFull;
    if (InviteButton.isAvailableForInvite()) {
      popupHeightFull = FindByUIDPopup.POPUP_HEIGHT_FULL;
      this.viralBlock = new FindByUIDPopupFriends();
    } else {
      popupHeightFull = FindByUIDPopup.POPUP_HEIGHT_EMPTY;
    }
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("basePopupBack.png"), 95, 95, 95, 95);
    nineSlicePlane.interactive = true;
    nineSlicePlane.width = FindByUIDPopup.POPUP_WIDTH;
    nineSlicePlane.height = popupHeightFull;
    nineSlicePlane.pivot.x = nineSlicePlane.width / 2;
    nineSlicePlane.pivot.y = nineSlicePlane.height / 2;
    nineSlicePlane.cacheAsBitmap = true;
    this.addChild(nineSlicePlane);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.FIND_ALLY_FIELD), Fonts.OPTIONS_NAME_BLOCK);
    bitmapText.anchor = 0.5;
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("inputBack_base.png"), 14, 14, 14, 14);
    nineSlicePlane2.width = 820;
    nineSlicePlane2.height = 100;
    nineSlicePlane2.pivot.set(nineSlicePlane2.width / 2, nineSlicePlane2.height / 2);
    let nineSlicePlane3 = new NineSlicePlane(Texture.fromImage("inputBack_input.png"), 14, 14, 14, 14);
    nineSlicePlane3.width = nineSlicePlane2.width;
    nineSlicePlane3.height = nineSlicePlane2.height;
    nineSlicePlane3.pivot.set(nineSlicePlane3.width / 2, nineSlicePlane3.height / 2);
    this.idBlock = new TextBlock(bitmapText, nineSlicePlane2, nineSlicePlane3, Config.UID_FILTER, 24, true);
    this.idBlock.view.y = -popupHeightFull / 2 + 90;
    this.addChild(this.idBlock.view);
    this.idBlock
      .makeMobile(
        Fonts.MOBILE_TEXT_INPUT,
        Fonts.MOBILE_TEXT_INPUT_DESC,
        "mobileAssetWriteBack.png",
        GlobalScene.instance.globalContainer,
        Locale.getByKey(LocaleMap.UID_INPUT_DESC),
      )
      .catch((error) => {
        Logger.warn("Make mobile text input error:", error);
      });
    this.okButton = new TextButton(new Sprite(Texture.fromImage("greenButton.png")));
    this.okButton.label = Locale.getByKey(LocaleMap.FIND_ALLY_BTN);
    this.okButton.view.y = this.idBlock.view.y + 120;
    this.okButton.attachSound("snd_clickBase");
    this.addChild(this.okButton.view);
    if (this.viralBlock) {
      this.addChild(this.viralBlock);
    }
  }
  async init(data) {
    if (data.uid) {
      this.idBlock.setValue(data.uid);
    }
    return super.init(data);
  }
  onInvite() {
    if (this.idBlock.isDefault()) {
      return;
    }
    MainConnection.instance.send(ActionMode.INVITE_FRIEND, {
      uid: this.idBlock.getValue(),
    });
    this.close().catch((error) => {
      Logger.warn(error);
    });
    let suid = this.data.suid;
    if (suid) {
      let dataItem = SocProvider.data.data[suid];
      if (dataItem) {
        SocProvider.operator.sendRequest(
          suid,
          sprintf.sprintf(Locale.getByKey(LocaleMap.INVITE_ALLY_REQUEST), dataItem.fName),
        );
      }
    }
  }
  async openComplete() {
    await super.openComplete();
    if (this.viralBlock) {
      this.viralBlock.activate();
    }
    this.idBlock.activate();
    this.idBlock.addListener(TextBlockEvent.ENTER, this.onInvite, this);
    this.okButton.addListener(UIComEvent.TAP, this.onInvite, this);
  }
  async close() {
    await super.close();
    if (this.viralBlock) {
      this.viralBlock.deactivate();
    }
    this.idBlock.deactivate();
    this.okButton.removeListener(UIComEvent.TAP, this.onInvite, this);
    this.idBlock.removeListener(TextBlockEvent.ENTER, this.onInvite, this);
  }
  closeComplete() {
    this.idBlock.setDefault();
    super.closeComplete();
  }
  static POPUP_WIDTH = 900;
  static POPUP_HEIGHT_EMPTY = 300;
  static POPUP_HEIGHT_FULL = 500;
}
