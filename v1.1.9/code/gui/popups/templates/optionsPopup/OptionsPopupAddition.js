import { TextButton } from "../../../../../../code/com/valsap/ui/TextButton.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import * as sprintf from "sprintf";
import { PopupsManager } from "../../PopupsManager.js";
import { ImportProfilePopup } from "../ImportProfilePopup/ImportProfilePopup.js";
import { PopupMode } from "../../../../../../code/gui/popups/PopupMode.js";
import { ConfirmPopup } from "../ConfirmPopup.js";
import { SocProvider } from "../../../../soc/SocProvider.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
export class OptionsPopupAddition extends Container {
  constructor() {
    super();
    const value = 350;
    this.importMessage = new BitmapText("", Fonts.TEXT);
    this.importMessage.anchor = 0.5;
    this.importMessage.position.set(365, -30);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("greenButton.png"), 25, 25, 25, 25);
    nineSlicePlane.width = value;
    nineSlicePlane.height = 100;
    nineSlicePlane.cacheAsBitmap = true;
    this.importBtn = new TextButton(nineSlicePlane, null, Fonts.OPTIONS_BTN);
    this.importBtn.view.position.set(
      this.importMessage.x,
      this.importMessage.y + this.importBtn.view.height / 2 + this.importMessage.textHeight / 2,
    );
    this.importIcon = new Container();
    this.importBtn.view.addChild(this.importIcon);
    this.addChild(this.importMessage, this.importBtn.view);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.OPTIONS_POLICY), Fonts.TEXT);
    bitmapText.anchor = 0.5;
    bitmapText.position.set(365, 130);
    nineSlicePlane = new NineSlicePlane(Texture.fromImage("blueButton.png"), 25, 25, 25, 25);
    nineSlicePlane.width = value;
    nineSlicePlane.height = 100;
    nineSlicePlane.cacheAsBitmap = true;
    this.policyBtn = new TextButton(nineSlicePlane, null, Fonts.OPTIONS_BTN);
    this.policyBtn.label = Locale.getByKey(LocaleMap.OPTIONS_POLICY_BTN);
    this.policyBtn.view.position.set(
      bitmapText.x,
      bitmapText.y + this.policyBtn.view.height / 2 + bitmapText.textHeight / 2,
    );
    this.policyBtn.attachSound("snd_clickBase");
    this.addChild(bitmapText, this.policyBtn.view);
  }
  init() {
    this.importIcon.removeChildren();
    if (SocProvider.instance.imported) {
      const value = 350;
      this.importBtn.label = SocProvider.instance.imported.name;
      let sprite = new Sprite(Texture.fromImage(SocProvider.instance.imported.icon));
      sprite.scale.set(0.5);
      sprite.position.set(-value / 2 + 20, -sprite.height / 2);
      this.importIcon.addChild(sprite);
      this.importMessage.text = Locale.getByKey(LocaleMap.OPTIONS_IMPORT_PROFILE);
    } else {
      this.importMessage.text = Locale.getByKey(LocaleMap.OPTIONS_IMPORT);
      this.importBtn.label = Locale.getByKey(LocaleMap.OPTIONS_IMPORT_SELECT);
    }
  }
  onProfile() {
    if (SocProvider.instance.imported) {
      PopupsManager.addPopup(ConfirmPopup, PopupMode.POPUP, {
        title: Locale.getByKey(LocaleMap.WARNING),
        message: sprintf.sprintf(Locale.getByKey(LocaleMap.LOGOUT_WARN), SocProvider.instance.imported.name),
        confirmCallback: SocProvider.instance.logout,
      });
    } else {
      PopupsManager.addPopup(ImportProfilePopup, PopupMode.POPUP, {});
    }
  }
  openPolicy() {
    let unnamed = window.open(Locale.getByKey(LocaleMap.POLICY_URL), "_blank");
    unnamed.focus();
  }
  activate() {
    this.init();
    this.importBtn.addListener(UIComEvent.TAP, this.onProfile, this);
    this.policyBtn.addListener(UIComEvent.TAP, this.openPolicy, this);
  }
  deactivate() {
    this.importBtn.removeListener(UIComEvent.TAP, this.onProfile, this);
    this.policyBtn.removeListener(UIComEvent.TAP, this.openPolicy, this);
  }
}
