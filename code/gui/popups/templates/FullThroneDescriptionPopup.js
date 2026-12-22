import { Popup } from "../Popup.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { TextButton } from "../../../com/valsap/ui/TextButton.js";
import { UIComEvent } from "../../../com/valsap/ui/UIComEvent.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { PopupTitle } from "../PopupTitle.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const BitmapText = PIXI.extras.BitmapText;
const Container = PIXI.Container;
const Spine = PIXI.spine.Spine;
export class FullThroneDescriptionPopup extends Popup {
  constructor(container2) {
    super(container2);
    let container = new Container();
    this.addChild(container);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("blackPopupBack.png"), 95, 95, 95, 95);
    nineSlicePlane.interactive = true;
    nineSlicePlane.width = FullThroneDescriptionPopup.POPUP_WIDTH;
    nineSlicePlane.height = FullThroneDescriptionPopup.POPUP_HEIGHT;
    nineSlicePlane.pivot.x = nineSlicePlane.width / 2;
    nineSlicePlane.pivot.y = nineSlicePlane.height / 2;
    container.addChild(nineSlicePlane);
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("popupTextBackBlack.png"), 19, 19, 19, 19);
    nineSlicePlane2.width = 600;
    nineSlicePlane2.height = 350;
    nineSlicePlane2.pivot.set(nineSlicePlane2.width / 2, nineSlicePlane2.height / 2);
    nineSlicePlane2.position.set(200, -40);
    container.addChild(nineSlicePlane2);
    container.cacheAsBitmap = true;
    this.messageField = new BitmapText(Locale.getByKey(LocaleMap.PVP_FARM_DESC), Fonts.START_RANDOM_MODE_DESC);
    this.messageField.maxWidth = 570;
    this.messageField.position = nineSlicePlane2.position;
    this.messageField.anchor = 0.5;
    this.addChild(this.messageField);
    this.header = new PopupTitle(nineSlicePlane.width + 10);
    this.header.setTitle(Locale.getByKey(LocaleMap.PVP_FARM_NAME));
    this.header.position.set(0, -nineSlicePlane.height / 2 + 30);
    this.addChild(this.header);
    let nineSlicePlane3 = new NineSlicePlane(Texture.fromImage("yellowButton.png"), 25, 25, 25, 25);
    nineSlicePlane3.width = 300;
    nineSlicePlane3.height = 120;
    this.okButton = new TextButton(nineSlicePlane3, null, Fonts.START_RANDOM_MODE_BTN);
    this.okButton.attachSound("snd_clickBase");
    this.okButton.label = Locale.getByKey(LocaleMap.TO_BATTLE);
    this.okButton.view.position.set(200, FullThroneDescriptionPopup.POPUP_HEIGHT / 2 - 120);
    this.addChild(this.okButton.view);
    this.closeButton = new Button(new Sprite(Texture.fromImage("closeButton.png")));
    this.closeButton.attachSound("snd_clickBase");
    this.closeButton.view.position.set(
      nineSlicePlane.width / 2 - this.closeButton.view.width / 2 - 10,
      this.header.y - 4,
    );
    this.addChild(this.closeButton.view);
    this.animation = new Spine(StaticStore.getResource("goldMode").spineData);
    this.animation.state.setAnimation(0, "idle", true);
    this.animation.position.set(-320, 10);
    this.addChild(this.animation);
  }
  async init(data) {
    await super.init(data);
    this.isConfirmed = false;
    this.confirmCallback = data.onConfirm;
    this.cancelCallback = data.onCancel;
  }
  async open() {
    this.animation.autoUpdate = true;
    return super.open();
  }
  async openComplete() {
    await super.openComplete();
    this.closeButton.addListener(UIComEvent.TAP, this.close, this);
    this.okButton.addListener(UIComEvent.TAP, this.agreeHandler, this);
  }
  async agreeHandler() {
    this.isConfirmed = true;
    await this.close();
    if (this.confirmCallback) {
      this.confirmCallback();
    }
  }
  async close() {
    this.animation.autoUpdate = false;
    this.closeButton.removeListener(UIComEvent.TAP, this.close, this);
    this.okButton.removeListener(UIComEvent.TAP, this.agreeHandler, this);
    await super.close();
    if (!this.isConfirmed && this.cancelCallback) {
      this.cancelCallback();
    }
  }
  static POPUP_WIDTH = 1100;
  static POPUP_HEIGHT = 700;
}
