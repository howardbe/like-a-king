import { SocProvider } from "../../../../soc/SocProvider.js";
import { InviteButton } from "../../../assets/inviteButton/InviteButton.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const Texture = PIXI.Texture;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
export class FindByUIDPopupFriends extends Container {
  constructor() {
    super();
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("popupTextBackGray.png"), 19, 19, 19, 19);
    nineSlicePlane.width = 820;
    nineSlicePlane.height = 160;
    nineSlicePlane.pivot.set(nineSlicePlane.width / 2, nineSlicePlane.height / 2);
    nineSlicePlane.y = 130;
    nineSlicePlane.cacheAsBitmap = true;
    this.addChild(nineSlicePlane);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.FIND_ALLY_SOC_DESC), Fonts.TEXT_LEFT);
    bitmapText.maxWidth = 660;
    bitmapText.anchor = 0.5;
    bitmapText.position.set(-400 + bitmapText.textWidth / 2, nineSlicePlane.y);
    this.addChild(bitmapText);
    this.inviteButton = new InviteButton(this, SocProvider.operator.inviteFriends);
    this.inviteButton.display.position.set(350, nineSlicePlane.y);
  }
  activate() {
    this.inviteButton.show();
  }
  deactivate() {
    this.inviteButton.hide();
  }
}
