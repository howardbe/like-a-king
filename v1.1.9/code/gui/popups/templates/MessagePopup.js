import { Popup } from "../Popup.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { TextButton } from "../../../../../code/com/valsap/ui/TextButton.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { PopupTitle } from "../../../../../code/gui/popups/PopupTitle.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const BitmapText = PIXI.extras.BitmapText;
const Container = PIXI.Container;
export class MessagePopup extends Popup {
  constructor(container2) {
    super(container2);
    let container = new Container();
    this.addChild(container);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("basePopupBack.png"), 95, 95, 95, 95);
    nineSlicePlane.interactive = true;
    nineSlicePlane.width = MessagePopup.POPUP_WIDTH;
    nineSlicePlane.height = MessagePopup.POPUP_HEIGHT;
    nineSlicePlane.pivot.x = nineSlicePlane.width / 2;
    nineSlicePlane.pivot.y = nineSlicePlane.height / 2;
    container.addChild(nineSlicePlane);
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("popupTextBackGray.png"), 19, 19, 19, 19);
    nineSlicePlane2.width = 700;
    nineSlicePlane2.height = 200;
    nineSlicePlane2.pivot.set(nineSlicePlane2.width / 2, nineSlicePlane2.height / 2);
    nineSlicePlane2.y = -20;
    container.addChild(nineSlicePlane2);
    container.cacheAsBitmap = true;
    this.header = new PopupTitle(nineSlicePlane.width + 10);
    this.header.setTitle(Locale.getByKey(LocaleMap.OPTIONS_TITLE));
    this.header.position.set(0, -nineSlicePlane.height / 2 + 30);
    this.addChild(this.header);
    this.okButton = new TextButton(new Sprite(Texture.fromImage("greenButton.png")));
    this.okButton.attachSound("snd_clickBase");
    this.okButton.view.y = MessagePopup.POPUP_HEIGHT / 2 - 90;
    this.addChild(this.okButton.view);
    this.messageField = new BitmapText("", Fonts.TEXT);
    this.messageField.maxWidth = 640;
    this.messageField.y = nineSlicePlane2.y;
    this.messageField.anchor = 0.5;
    this.addChild(this.messageField);
  }
  async init(data) {
    await super.init(data);
    this.isConfirmed = false;
    this.header.setTitle(data.title);
    this.messageField.text = data.message;
    this.confirmCallback = data.onConfirm;
    this.cancelCallback = data.onCancel;
    this.okButton.label = data.button ? data.button : Locale.getByKey(LocaleMap.OK);
  }
  async openComplete() {
    await super.openComplete();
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
    this.okButton.removeListener(UIComEvent.TAP, this.agreeHandler, this);
    await super.close();
    if (!this.isConfirmed && this.cancelCallback) {
      this.cancelCallback();
    }
  }
  static POPUP_WIDTH = 800;
  static POPUP_HEIGHT = 500;
}
